<?php

namespace App\Http\Controllers;

use App\Models\Student;
use App\Models\Teacher;
use App\Models\SchoolClass;
use App\Models\Payment;
use App\Models\TuitionFee;
use App\Models\DisciplineReport;
use App\Models\AcademicYear;
use App\Models\Attendance;
use App\Models\Section;
use App\Models\Level;
use App\Models\SchoolParent;
use App\Models\User;
use App\Models\Person;
use App\Models\Subject;
use App\Models\NonTeachingStaff;
use App\Models\ClassChangeRequest;
use App\Models\Correspondence;
use App\Models\PaymentInstallment;
use App\Models\ActivityLog;
use App\Models\Communication;
use App\Models\CommunicationRecipient;
use App\Models\Timetable;
use App\Models\GradingPeriod;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Auth;
use Carbon\Carbon;

/**
 * Contrôleur pour le tableau de bord principal.
 * Fournit des statistiques globales pour la direction.
 */
class DashboardController extends Controller
{
    /**
     * Affiche les statistiques consolidées sur le tableau de bord.
     */
    public function index(Request $request)
    {
        $user = $request->user();

        if ($user->role === 'parent') {
            return redirect()->route('portal.dashboard');
        }

        if ($user->role === 'enseignant') {
            return redirect()->route('pedagogy.teacher.classes');
        }

        if ($user->role === 'gestionnaire_cantine') {
            return redirect()->route('canteen.dashboard');
        }

        if ($user->role === 'gestionnaire_pharmacie') {
            return redirect()->route('pharmacy.dashboard');
        }

        $currentYear = AcademicYear::where('is_current', true)->first();
        
        // 1. Statistiques de base
        $totalStudents = Student::where('is_enrolled', true)->count();
        $totalTeachers = Teacher::count();
        $totalClasses = SchoolClass::where('year_id', $currentYear?->id)->count();

        // 2. Statistiques Financières (Vue simplifiée)
        $totalCollected = Payment::whereYear('payment_date', Carbon::now()->year)->sum('amount_paid');
        
        // Calcul du potentiel (Total théorique attendu selon les inscriptions)
        $feesByLevel = TuitionFee::where('year_id', $currentYear?->id)->pluck('amount', 'class_level_id');
        
        $totalExpected = 0;
        $activeStudents = Student::with('currentClass.level')->where('is_enrolled', true)->get();
        
        foreach ($activeStudents as $student) {
            if ($student->currentClass && $student->currentClass->level) {
                $totalExpected += $feesByLevel[$student->currentClass->level->id] ?? 0;
            }
        }

        $recoveryRate = $totalExpected > 0 ? round(($totalCollected / $totalExpected) * 100, 1) : 0;

        // 3. Activité Récente
        $recentDiscipline = DisciplineReport::with(['student.person', 'teacher.person'])
            ->latest()
            ->take(5)
            ->get();

        // 4. Présences d'aujourd'hui
        $todayPresenceCount = Attendance::whereDate('attendance_date', Carbon::today())
            ->where('status', 'present')
            ->count();
        
        $attendanceRate = $totalStudents > 0 ? round(($todayPresenceCount / $totalStudents) * 100, 1) : 0;

        // --- Données pour les Graphiques ---
        // 5. Élèves par Classe
        $studentsPerClass = DB::table('students')
            ->join('classes', 'students.class_id', '=', 'classes.id')
            ->where('students.is_enrolled', true)
            ->where('students.year_id', $currentYear?->id)
            ->select('classes.libelle as name', DB::raw('count(students.id) as count'))
            ->groupBy('classes.id', 'classes.libelle')
            ->get();

        // 6. Revenus par Mois (sur l'année civile en cours)
        $paymentsPerMonth = DB::table('payments')
            ->whereYear('payment_date', Carbon::now()->year)
            ->select(DB::raw('MONTH(payment_date) as month'), DB::raw('SUM(amount_paid) as total'))
            ->groupBy('month')
            ->orderBy('month')
            ->get()
            ->map(function ($item) {
                return [
                    'name' => Carbon::create()->month($item->month)->translatedFormat('M'),
                    'total' => $item->total,
                ];
            });

        // 7. Données d'administration pour la simulation cockpit
        $years = AcademicYear::orderBy('start_date', 'desc')->get();
        $sections = Section::get();
        $levels = Level::orderBy('order_index')->get();
        $classes = SchoolClass::with(['teacher.person', 'level', 'section', 'subjects'])->orderBy('libelle')->get();
        $teachers = Teacher::with(['person', 'section', 'classSubjects.schoolClass'])->get();
        $staff = NonTeachingStaff::with('person')->get();
        $parents = SchoolParent::with(['person', 'students.person'])->get();
        $subjects = Subject::orderBy('libelle')->get();
        
        $tuitionFees = TuitionFee::get()->map(function($fee) {
            $fee->level_name = Level::find($fee->class_level_id)?->libelle ?? 'Niveau inconnu';
            return $fee;
        });

        // Inscriptions en attente de validation (élèves avec is_enrolled = false ou class_change_requests)
        $pendingRegistrations = Student::with('person')->where('is_enrolled', false)->get();
        $classChangeRequests = ClassChangeRequest::with(['student.person', 'currentClass', 'requestedClass'])->where('status', 'pending')->get();
        $pendingPayments = Payment::with(['student.person', 'student.currentClass.level'])
            ->where('status', 'pending')
            ->latest()
            ->get();

        // Absences élèves globales
        $studentAbsences = Attendance::with(['student.person', 'schoolClass'])
            ->where('status', 'absent')
            ->latest()
            ->get();

        // Suivi des impayés
        $debtors = Student::with(['person', 'currentClass.level', 'parents.person'])->where('is_enrolled', true)->get()->map(function($student) use ($feesByLevel) {
            $expected = $feesByLevel[$student->currentClass?->level_id] ?? 120000; // tarif par défaut si non configuré
            $paid = Payment::where('student_id', $student->id)->sum('amount_paid');
            $student->expected_fee = $expected;
            $student->paid_fee = $paid;
            $student->debt = max(0, $expected - $paid);
            return $student;
        })->filter(function($student) {
            return $student->debt > 0;
        })->values();

        $allDiscipline = DisciplineReport::with(['student.person', 'teacher.person'])->latest()->get();
        $usersList = User::with('person')->orderBy('username')->get();
        $auditLogs = ActivityLog::with('user.person')->latest()->take(30)->get();

        $gradingPeriods = GradingPeriod::where('year_id', $currentYear?->id)->orderBy('start_date')->get();
        $trimesters = [];
        $chunks = $gradingPeriods->chunk(2);
        $i = 1;
        foreach ($chunks as $chunk) {
            $trimesters[] = [
                'id' => 'T' . $i,
                'libelle' => 'Trimestre ' . $i,
                'period_ids' => $chunk->pluck('id')->toArray(),
            ];
            $i++;
        }

        return Inertia::render('Dashboard', [
            'stats' => [
                'totalStudents' => $totalStudents,
                'totalTeachers' => $totalTeachers,
                'totalClasses' => $totalClasses,
                'totalCollected' => $totalCollected,
                'totalExpected' => $totalExpected,
                'recoveryRate' => $recoveryRate,
                'attendanceRate' => $attendanceRate,
            ],
            'chartData' => [
                'studentsPerClass' => $studentsPerClass,
                'paymentsPerMonth' => $paymentsPerMonth,
            ],
            'recentDiscipline' => $recentDiscipline,
            'currentYear' => $currentYear,
            'years' => $years,
            'sections' => $sections,
            'levels' => $levels,
            'classesList' => $classes,
            'teachers' => $teachers,
            'staff' => $staff,
            'parents' => $parents,
            'subjects' => $subjects,
            'tuitionFees' => $tuitionFees,
            'pendingRegistrations' => $pendingRegistrations,
            'classChangeRequests' => $classChangeRequests,
            'pendingPayments' => $pendingPayments,
            'studentAbsences' => $studentAbsences,
            'debtors' => $debtors,
            'allDiscipline' => $allDiscipline,
            'usersList' => $usersList,
            'auditLogs' => $auditLogs,
            'timetables' => Timetable::with(['schoolClass', 'subject', 'teacher.person'])->get(),
            'correspondences' => Correspondence::with(['student.person'])->latest()->get(),
            'gradingPeriods' => $gradingPeriods,
            'trimesters' => $trimesters,
            'studentsList' => Student::with(['person', 'currentClass.teacher.person', 'parents.person', 'grades.subject', 'grades.gradingPeriod'])->where('is_enrolled', true)->get(),
            'canteenActivities' => \App\Models\CanteenActivity::with('manager.person')->orderBy('activity_date', 'desc')->get(),
            'pharmacyActivities' => \App\Models\PharmacyActivity::with(['manager.person', 'student.person'])->orderBy('incident_date', 'desc')->get(),
        ]);
    }

    /**
     * Traite les actions de simulation lancées depuis le cockpit du directeur.
     */
    public function handleAction(Request $request)
    {
        $action = $request->input('action');
        $user = Auth::user();

        // Validation de sécurité : Directeur uniquement
        if ($user->role !== 'directeur') {
            abort(403, 'Action non autorisée');
        }

        switch ($action) {
            case 'create_year':
                $request->validate([
                    'libelle' => 'required|string',
                    'start_date' => 'required|date',
                    'end_date' => 'required|date',
                ]);
                $newYear = AcademicYear::create([
                    'libelle' => $request->input('libelle'),
                    'start_date' => $request->input('start_date'),
                    'end_date' => $request->input('end_date'),
                    'is_current' => false,
                    'is_closed' => false,
                ]);
                ActivityLog::create([
                    'user_id' => $user->id,
                    'action' => 'Création Année Académique ' . $newYear->libelle,
                    'table_name' => 'years',
                    'record_id' => $newYear->id,
                ]);
                return redirect()->route('dashboard')->with('success', 'Année académique créée avec succès.');

            case 'toggle_year':
                $yearId = $request->input('year_id');
                $year = AcademicYear::findOrFail($yearId);
                
                if ($request->input('toggle_type') === 'current') {
                    AcademicYear::query()->update(['is_current' => false]);
                    $year->is_current = true;
                    $year->save();
                    $msg = "Année définie comme l'année en cours.";
                } else {
                    $year->is_closed = !$year->is_closed;
                    $year->save();
                    $msg = $year->is_closed ? "Année clôturée avec succès." : "Année réouverte.";
                }
                
                ActivityLog::create([
                    'user_id' => $user->id,
                    'action' => 'Modification statut année ' . $year->libelle,
                    'table_name' => 'years',
                    'record_id' => $year->id,
                ]);
                return redirect()->route('dashboard')->with('success', $msg);

            case 'create_section':
                $section = Section::create([
                    'libelle' => $request->input('libelle'),
                    'description' => $request->input('description'),
                    'is_active' => true
                ]);
                ActivityLog::create([
                    'user_id' => $user->id,
                    'action' => 'Création Section ' . $section->libelle,
                    'table_name' => 'sections',
                    'record_id' => $section->id,
                ]);
                return redirect()->route('dashboard')->with('success', 'Section ajoutée avec succès.');

            case 'toggle_section':
                $sec = Section::findOrFail($request->input('section_id'));
                $sec->is_active = !$sec->is_active;
                $sec->save();
                return redirect()->route('dashboard')->with('success', 'Statut de la section mis à jour.');

            case 'create_level':
                Level::create([
                    'libelle' => $request->input('libelle'),
                    'option_type' => $request->input('option_type'),
                    'order_index' => Level::count() + 1
                ]);
                return redirect()->route('dashboard')->with('success', 'Niveau créé avec succès.');

            case 'reorder_levels':
                $orders = $request->input('orders', []);
                foreach ($orders as $id => $orderVal) {
                    Level::where('id', $id)->update(['order_index' => $orderVal]);
                }
                return redirect()->route('dashboard')->with('success', 'Ordre des niveaux enregistré.');

            case 'create_class':
                $newClass = SchoolClass::create([
                    'libelle' => $request->input('libelle'),
                    'code' => $request->input('code') ?: strtoupper(substr($request->input('libelle'), 0, 3)),
                    'level_id' => $request->input('level_id'),
                    'section_id' => $request->input('section_id'),
                    'year_id' => AcademicYear::where('is_current', true)->first()?->id ?? 1,
                    'teacher_id' => $request->input('teacher_id'),
                    'is_active' => true
                ]);
                
                // Si des matières sont spécifiées
                if ($request->has('subject_ids')) {
                    $syncData = [];
                    foreach ($request->input('subject_ids') as $subId) {
                        $syncData[$subId] = ['teacher_id' => $newClass->teacher_id];
                    }
                    $newClass->subjects()->sync($syncData);
                }
                return redirect()->route('dashboard')->with('success', 'Classe créée avec succès.');

            case 'assign_class_teacher':
                $class = SchoolClass::findOrFail($request->input('class_id'));
                $class->teacher_id = $request->input('teacher_id');
                $class->save();
                
                // Un enseignant enseigne toutes les matières à la fois dans sa classe (si demandé)
                $syncData = [];
                foreach ($class->subjects as $sub) {
                    $syncData[$sub->id] = ['teacher_id' => $class->teacher_id];
                }
                $class->subjects()->sync($syncData);

                return redirect()->route('dashboard')->with('success', 'Enseignant principal assigné avec mise à jour des matières.');

            case 'assign_class_subjects':
                $class = SchoolClass::findOrFail($request->input('class_id'));
                $subjectIds = $request->input('subject_ids', []);
                
                $syncData = [];
                foreach ($subjectIds as $subId) {
                    $syncData[$subId] = ['teacher_id' => $class->teacher_id];
                }
                $class->subjects()->sync($syncData);
                return redirect()->route('dashboard')->with('success', 'Matières de la classe mises à jour.');

            case 'handle_registration':
                $studentId = $request->input('student_id');
                $decision = $request->input('decision');
                $student = Student::findOrFail($studentId);
                
                if ($decision === 'approve') {
                    $student->is_enrolled = true;
                    $student->class_id = $request->input('class_id', $student->class_id);
                    $student->enrollment_date = now();
                    $student->save();
                    
                    // Logger l'audit
                    ActivityLog::create([
                        'user_id' => $user->id,
                        'action' => 'Validation inscription élève: ' . $student->person->firstname . ' ' . $student->person->lastname,
                        'table_name' => 'students',
                        'record_id' => $student->id
                    ]);
                    $msg = "Inscription de l'élève validée.";
                } elseif ($decision === 'refuse') {
                    $student->delete();
                    $msg = "Inscription refusée.";
                } else { // unenroll
                    $student->is_enrolled = false;
                    $student->save();
                    $msg = "L'élève a été désinscrit.";
                }
                return redirect()->route('dashboard')->with('success', $msg);

            case 'validate_payment':
                $paymentId = $request->input('payment_id');
                $payment = \App\Models\Payment::with(['student.person', 'student.parents'])->findOrFail($paymentId);

                $payment->status = 'validated';
                $payment->received_by = $user->id;
                $payment->save();

                // Si c'est un paiement d'inscription validé, marquer l'élève
                if ($payment->payment_type === 'inscription') {
                    $payment->student->registration_paid = true;
                    $payment->student->save();
                }

                // Notifier le parent par Communication
                $parentUser = $payment->student->parents->first()?->person?->user ?? null;
                if ($parentUser) {
                    $comm = \App\Models\Communication::create([
                        'sender_id'          => $user->id,
                        'recipient_type'     => 'specific_parent',
                        'subject'            => '✅ Paiement validé par la direction',
                        'message'            => sprintf(
                            'Votre paiement de %s FCFA (%s - %s) pour l\'élève %s %s a été validé par la direction. Référence : %s. Vous pouvez télécharger votre reçu depuis votre portail.',
                            number_format($payment->amount_paid, 0, ',', ' '),
                            $payment->payment_type === 'inscription' ? 'Frais d\'inscription' : 'Scolarité',
                            $payment->payment_mode === 'tranche' ? 'Acompte' : 'Paiement total',
                            $payment->student->person->firstname,
                            $payment->student->person->lastname,
                            $payment->reference
                        ),
                        'communication_type' => 'payment_validated',
                        'is_sent'            => true,
                        'sent_date'          => now(),
                    ]);
                    // Rattacher aux destinataires pour la boîte de réception parent
                    $targetParent = $payment->student->parents->first();
                    if ($targetParent) {
                        $comm->recipients()->attach($targetParent->id);
                    }
                }

                ActivityLog::create([
                    'user_id'    => $user->id,
                    'action'     => 'Validation paiement Réf:' . $payment->reference . ' - ' . $payment->student->person->firstname,
                    'table_name' => 'payments',
                    'record_id'  => $payment->id,
                ]);
                return redirect()->route('dashboard')->with('success', 'Paiement validé et parent notifié. Réf : ' . $payment->reference);

            case 'reject_payment':
                $paymentId = $request->input('payment_id');
                $payment = \App\Models\Payment::with(['student.person', 'student.parents'])->findOrFail($paymentId);

                $payment->status = 'rejected';
                $payment->save();

                // Notifier le parent du refus
                $targetParent = $payment->student->parents->first();
                if ($targetParent) {
                    $comm = \App\Models\Communication::create([
                        'sender_id'          => $user->id,
                        'recipient_type'     => 'specific_parent',
                        'subject'            => '❌ Paiement refusé – Action requise',
                        'message'            => sprintf(
                            'Votre paiement de %s FCFA (Réf: %s) pour l\'élève %s %s a été refusé par la direction. Veuillez contacter l\'administration pour plus d\'informations.',
                            number_format($payment->amount_paid, 0, ',', ' '),
                            $payment->reference,
                            $payment->student->person->firstname,
                            $payment->student->person->lastname
                        ),
                        'communication_type' => 'payment_rejected',
                        'is_sent'            => true,
                        'sent_date'          => now(),
                    ]);
                    $comm->recipients()->attach($targetParent->id);
                }

                ActivityLog::create([
                    'user_id'    => $user->id,
                    'action'     => 'Refus paiement Réf:' . $payment->reference,
                    'table_name' => 'payments',
                    'record_id'  => $payment->id,
                ]);
                return redirect()->route('dashboard')->with('success', 'Paiement refusé. Le parent a été notifié.');

            case 'change_student_class':
                $student = Student::findOrFail($request->input('student_id'));
                $student->class_id = $request->input('class_id');
                $student->save();
                return redirect()->route('dashboard')->with('success', 'Classe et section de l\'élève mises à jour.');

            case 'create_parent':
                $request->validate([
                    'firstname' => 'required|string',
                    'lastname' => 'required|string',
                    'email' => 'required|email|unique:users,email',
                ]);

                $u = User::create([
                    'username' => 'parent_' . strtolower(str_replace(' ', '', $request->input('lastname'))) . rand(10, 99),
                    'email' => $request->input('email'),
                    'password' => Hash::make('password'),
                    'role' => 'parent',
                    'is_active' => true
                ]);

                $p = Person::create([
                    'user_id' => $u->id,
                    'firstname' => $request->input('firstname'),
                    'lastname' => $request->input('lastname'),
                    'phone' => $request->input('phone'),
                ]);

                $parent = SchoolParent::create([
                    'person_id' => $p->id,
                    'profession' => $request->input('profession'),
                ]);

                if ($request->has('student_ids')) {
                    $parent->students()->sync($request->input('student_ids'));
                }

                return redirect()->route('dashboard')->with('success', 'Parent d\'élève créé.');

            case 'create_teacher':
                $request->validate([
                    'firstname' => 'required|string',
                    'lastname' => 'required|string',
                    'email' => 'required|email|unique:users,email',
                ]);

                // Bloquer la double fonction : empêcher qu'un enseignant soit aussi admin
                $role = $request->input('role', 'enseignant');
                if ($role === 'directeur' || $role === 'admin') {
                    return redirect()->route('dashboard')->withErrors(['role' => 'Sécurité : Bloquer la double fonction. Un enseignant ne peut pas avoir de rôle administratif ou directeur.']);
                }

                $u = User::create([
                    'username' => 'prof_' . strtolower(str_replace(' ', '', $request->input('lastname'))) . rand(10, 99),
                    'email' => $request->input('email'),
                    'password' => Hash::make('password'),
                    'role' => 'enseignant',
                    'is_active' => true
                ]);

                $p = Person::create([
                    'user_id' => $u->id,
                    'firstname' => $request->input('firstname'),
                    'lastname' => $request->input('lastname'),
                    'phone' => $request->input('phone'),
                ]);

                Teacher::create([
                    'person_id' => $p->id,
                    'is_active' => true,
                    'section_id' => $request->input('section_id'),
                    'matricule' => 'TCH-' . rand(100, 999)
                ]);

                return redirect()->route('dashboard')->with('success', 'Enseignant enregistré.');

            case 'create_staff':
                $request->validate([
                    'firstname' => 'required|string',
                    'lastname' => 'required|string',
                    'email' => 'required|email|unique:users,email',
                ]);

                $u = User::create([
                    'username' => 'staff_' . strtolower(str_replace(' ', '', $request->input('lastname'))) . rand(10, 99),
                    'email' => $request->input('email'),
                    'password' => Hash::make('password'),
                    'role' => 'admin_personnel',
                    'is_active' => true
                ]);

                $p = Person::create([
                    'user_id' => $u->id,
                    'firstname' => $request->input('firstname'),
                    'lastname' => $request->input('lastname'),
                    'phone' => $request->input('phone'),
                ]);

                NonTeachingStaff::create([
                    'person_id' => $p->id,
                    'role_name' => $request->input('role_name'),
                    'is_active' => true,
                ]);

                return redirect()->route('dashboard')->with('success', 'Membre du personnel administratif/surveillant créé.');

            case 'create_subject':
                Subject::create([
                    'libelle' => $request->input('libelle'),
                    'code' => $request->input('code') ?: strtoupper(substr($request->input('libelle'), 0, 3)),
                    'coefficient' => $request->input('coefficient', 1),
                    'grading_type' => $request->input('grading_type', 'numeric')
                ]);
                return redirect()->route('dashboard')->with('success', 'Matière avec type de notation enregistrée.');

            case 'create_fee':
                TuitionFee::create([
                    'class_level_id' => $request->input('class_level_id'),
                    'level_type' => $request->input('level_type', 'level'),
                    'year_id' => AcademicYear::where('is_current', true)->first()?->id ?? 1,
                    'amount' => $request->input('amount'),
                    'registration_amount' => $request->input('registration_amount') ?? 0,
                    'description' => $request->input('description')
                ]);
                return redirect()->route('dashboard')->with('success', 'Tarif de scolarité configuré par classe/niveau.');

            case 'create_payment':
                Payment::create([
                    'student_id' => $request->input('student_id'),
                    'year_id' => AcademicYear::where('is_current', true)->first()?->id ?? 1,
                    'amount_paid' => $request->input('amount_paid'),
                    'payment_date' => now()->toDateString(),
                    'payment_method' => $request->input('payment_method', 'cash'),
                    'reference' => 'PAY-REC-' . rand(1000, 9999) . '-' . rand(1000, 9999),
                    'received_by' => $user->id
                ]);
                return redirect()->route('dashboard')->with('success', 'Paiement de scolarité reçu et enregistré.');

            case 'cancel_sanction':
                $rep = DisciplineReport::findOrFail($request->input('report_id'));
                $rep->delete();
                return redirect()->route('dashboard')->with('success', 'Sanction disciplinaire annulée.');

            case 'send_communication':
                Communication::create([
                    'sender_id' => $user->id,
                    'recipient_type' => $request->input('recipient_type'),
                    'class_id' => $request->input('class_id'),
                    'subject' => $request->input('subject'),
                    'message' => $request->input('message'),
                    'communication_type' => $request->input('communication_type', 'announcement'),
                    'is_sent' => true,
                    'sent_date' => now()
                ]);
                return redirect()->route('dashboard')->with('success', 'Communication envoyée aux parents.');

            case 'toggle_user_status':
                $u = User::findOrFail($request->input('user_id'));
                $u->is_active = !$u->is_active;
                $u->save();
                return redirect()->route('dashboard')->with('success', 'Statut du compte utilisateur mis à jour.');

            
            case 'edit_teacher':
                $tch = Teacher::with('person.user')->findOrFail($request->input('teacher_id'));
                $person = $tch->person;
                $userAccount = $person?->user;
                
                $request->validate([
                    'teacher_id' => 'required|exists:teachers,id',
                    'firstname' => 'required|string',
                    'lastname' => 'required|string',
                    'email' => 'required|email|unique:users,email,' . ($userAccount ? $userAccount->id : 'NULL'),
                    'phone' => 'nullable|string',
                    'matricule' => 'required|string',
                    'section_id' => 'required|exists:sections,id',
                ]);

                $tch->matricule = $request->input('matricule');
                $tch->section_id = $request->input('section_id');
                $tch->save();

                if ($person) {
                    $person->firstname = $request->input('firstname');
                    $person->lastname = $request->input('lastname');
                    $person->phone = $request->input('phone');
                    $person->save();

                    if ($userAccount) {
                        $userAccount->email = $request->input('email');
                        $userAccount->role = 'enseignant'; // enforce double role restriction
                        $userAccount->save();
                    }
                }
                return redirect()->route('dashboard')->with('success', 'Enseignant modifié avec succès.');

            case 'delete_teacher':
                $tch = Teacher::findOrFail($request->input('teacher_id'));
                $person = $tch->person;
                $userAccount = $person?->user;
                $tch->delete();
                $person?->delete();
                $userAccount?->delete();
                return redirect()->route('dashboard')->with('success', 'Enseignant supprimé.');

            case 'edit_parent':
                $prt = SchoolParent::with('person.user')->findOrFail($request->input('parent_id'));
                $person = $prt->person;
                $userAccount = $person?->user;

                $request->validate([
                    'parent_id' => 'required|exists:school_parents,id',
                    'firstname' => 'required|string',
                    'lastname' => 'required|string',
                    'email' => 'required|email|unique:users,email,' . ($userAccount ? $userAccount->id : 'NULL'),
                    'phone' => 'nullable|string',
                    'profession' => 'required|string',
                ]);

                $prt->profession = $request->input('profession');
                $prt->save();

                if ($person) {
                    $person->firstname = $request->input('firstname');
                    $person->lastname = $request->input('lastname');
                    $person->phone = $request->input('phone');
                    $person->save();

                    if ($userAccount) {
                        $userAccount->email = $request->input('email');
                        $userAccount->role = 'parent';
                        $userAccount->save();
                    }
                }
                if ($request->has('student_ids')) {
                    $prt->students()->sync($request->input('student_ids'));
                }
                return redirect()->route('dashboard')->with('success', 'Parent modifié avec succès.');

            case 'delete_parent':
                $prt = SchoolParent::findOrFail($request->input('parent_id'));
                $person = $prt->person;
                $userAccount = $person?->user;
                $prt->delete();
                $person?->delete();
                $userAccount?->delete();
                return redirect()->route('dashboard')->with('success', 'Parent supprimé.');

            case 'edit_class':
                $request->validate([
                    'class_id' => 'required|exists:classes,id',
                    'libelle' => 'required|string',
                    'code' => 'required|string',
                    'level_id' => 'required|exists:levels,id',
                    'section_id' => 'required|exists:sections,id',
                    'teacher_id' => 'nullable|exists:teachers,id',
                ]);
                $class = SchoolClass::findOrFail($request->input('class_id'));
                $class->update([
                    'libelle' => $request->input('libelle'),
                    'code' => $request->input('code'),
                    'level_id' => $request->input('level_id'),
                    'section_id' => $request->input('section_id'),
                    'teacher_id' => $request->input('teacher_id'),
                ]);
                return redirect()->route('dashboard')->with('success', 'Classe modifiée avec succès.');

            case 'delete_class':
                $class = SchoolClass::findOrFail($request->input('class_id'));
                $class->delete();
                return redirect()->route('dashboard')->with('success', 'Classe supprimée.');

            case 'generate_correspondence':
                $report = DisciplineReport::findOrFail($request->input('report_id'));
                $student = Student::with(['person', 'parents.person'])->findOrFail($report->student_id);
                
                $subject = 'Convocation disciplinaire : ' . $student->person->firstname . ' ' . $student->person->lastname;
                $content = 'Nous vous informons d\'un incident disciplinaire concernant votre enfant : ' . $report->description . '. Veuillez vous présenter à la direction.';
                
                // 1. Créer la correspondance officielle
                $correspondence = Correspondence::create([
                    'student_id' => $student->id,
                    'discipline_report_id' => $report->id,
                    'subject' => $subject,
                    'content' => $content,
                    'status' => 'sent',
                    'sent_date' => now(),
                    'created_by' => $user->id,
                ]);

                // 2. Envoyer la communication aux parents (Inbox)
                $comm = Communication::create([
                    'sender_id' => $user->id,
                    'recipient_type' => 'specific_parents',
                    'subject' => $subject,
                    'message' => $content,
                    'communication_type' => 'discipline',
                    'is_sent' => true,
                    'sent_date' => now()
                ]);

                foreach ($student->parents as $p) {
                    CommunicationRecipient::create([
                        'communication_id' => $comm->id,
                        'parent_id' => $p->id,
                        'is_read' => false,
                    ]);
                }
                
                $report->action_taken = 'Correspondance disciplinaire envoyée';
                $report->save();

                return redirect()->route('dashboard')->with('success', 'Correspondance disciplinaire générée et envoyée aux parents.');

            case 'create_payment_installment':
                $request->validate([
                    'tuition_fee_id' => 'required|exists:tuition_fees,id',
                    'libelle' => 'required|string',
                    'percentage' => 'required|integer|min:1|max:100',
                    'due_date' => 'required|date',
                ]);
                $fee = TuitionFee::findOrFail($request->input('tuition_fee_id'));
                $amount = ($fee->amount * $request->input('percentage')) / 100;
                
                PaymentInstallment::create([
                    'tuition_fee_id' => $fee->id,
                    'libelle' => $request->input('libelle'),
                    'percentage' => $request->input('percentage'),
                    'amount' => $amount,
                    'due_date' => $request->input('due_date'),
                    'installment_number' => PaymentInstallment::where('tuition_fee_id', $fee->id)->count() + 1,
                ]);
                return redirect()->route('dashboard')->with('success', 'Tranche de paiement configurée.');

            case 'delete_payment_installment':
                $inst = PaymentInstallment::findOrFail($request->input('installment_id'));
                $inst->delete();
                return redirect()->route('dashboard')->with('success', 'Tranche de paiement supprimée.');

            case 'create_timetable':
                $request->validate([
                    'class_id' => 'required|exists:classes,id',
                    'subject_id' => 'required|exists:subjects,id',
                    'teacher_id' => 'required|exists:teachers,id',
                    'day_of_week' => 'required|string',
                    'start_time' => 'required|string',
                    'end_time' => 'required|string',
                    'room' => 'nullable|string',
                ]);
                
                $currentYear = AcademicYear::where('is_current', true)->first();
                
                Timetable::create([
                    'class_id' => $request->input('class_id'),
                    'subject_id' => $request->input('subject_id'),
                    'teacher_id' => $request->input('teacher_id'),
                    'day_of_week' => $request->input('day_of_week'),
                    'start_time' => $request->input('start_time'),
                    'end_time' => $request->input('end_time'),
                    'room' => $request->input('room'),
                    'year_id' => $currentYear?->id ?? 1,
                ]);
                return redirect()->route('dashboard')->with('success', 'Créneau d\'emploi du temps ajouté.');

            case 'delete_timetable':
                $slot = Timetable::findOrFail($request->input('timetable_id'));
                $slot->delete();
                return redirect()->route('dashboard')->with('success', 'Créneau supprimé.');

            case 'reset_user_password':
                $u = User::findOrFail($request->input('user_id'));
                $u->password = Hash::make('password');
                $u->save();
                return redirect()->route('dashboard')->with('success', 'Mot de passe réinitialisé par défaut à "password".');
        }

        return redirect()->route('dashboard')->with('error', 'Action inconnue.');
    }
}
