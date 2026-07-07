<?php

namespace App\Http\Controllers;

use App\Models\SchoolParent;
use App\Models\Student;
use App\Models\Payment;
use App\Models\TuitionFee;
use App\Models\AcademicYear;
use App\Models\SchoolClass;
use App\Models\ClassChangeRequest;
use App\Models\Correspondence;
use App\Models\AcademicResource;
use App\Models\ExamSubject;
use App\Models\SchoolSetting;
use App\Models\Communication;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Barryvdh\DomPDF\Facade\Pdf;

/**
 * Contrôleur pour le Portail Parent.
 */
class ParentPortalController extends Controller
{
    /** Récupère le profil parent de l'utilisateur connecté (ou abort 403). */
    private function getParent()
    {
        $user = Auth::user();
        $parent = SchoolParent::where('person_id', $user->person?->id)->first();
        if (!$parent) abort(403, 'Profil parent non trouvé.');
        return $parent;
    }

    /** Calcule la situation financière d'un élève. */
    private function getFinancial(Student $student, ?AcademicYear $year): array
    {
        $totalPaid = Payment::where('student_id', $student->id)
            ->where('status', 'validated')
            ->sum('amount_paid');
        $totalDue  = 0;
        $registrationFee = 0;
        $installments = [];

        if ($student->currentClass && $student->currentClass->level) {
            $fee = TuitionFee::with('installments')->where('year_id', $year?->id)
                ->where('class_level_id', $student->currentClass->level->id)
                ->first();
            $totalDue = $fee ? $fee->amount : 0;
            $registrationFee = $fee ? $fee->registration_amount : 0;
            $installments = $fee ? $fee->installments()->orderBy('installment_number')->get() : [];
        }

        $payments = Payment::where('student_id', $student->id)
            ->orderByDesc('payment_date')
            ->get(['id', 'amount_paid', 'status', 'payment_type', 'payment_mode', 'payment_date', 'payment_method', 'reference']);

        return [
            'totalDue'        => $totalDue,
            'registrationFee' => $registrationFee,
            'totalPaid'       => $totalPaid,
            'remaining'       => max(0, $totalDue - $totalPaid),
            'payments'        => $payments,
            'installments'    => $installments,
        ];
    }

    /**
     * Tableau de bord parent.
     */
    public function index()
    {
        $parent      = $this->getParent();
        $currentYear = AcademicYear::where('is_current', true)->first();
        $children    = $parent->students()->with(['person', 'currentClass.level'])->get();

        $childrenData = $children->map(function ($student) use ($currentYear) {
            $financial    = $this->getFinancial($student, $currentYear);
            $recentGrades = $student->grades()->with('subject')->latest()->take(5)->get();
            $absencesCount = $student->attendances()->where('status', 'absent')->count();

            return [
                'id'          => $student->id,
                'name'        => $student->person->firstname . ' ' . $student->person->lastname,
                'matricule'   => $student->matricule,
                'class'       => $student->currentClass?->libelle,
                'financial'   => $financial,
                'recentGrades'=> $recentGrades,
                'absencesCount' => $absencesCount,
            ];
        });

        $unreadMessagesCount = $parent->communications()
            ->wherePivot('is_read', false)->count();

        return Inertia::render('Portal/ParentDashboard', [
            'children'           => $childrenData,
            'currentYear'        => $currentYear,
            'unreadMessagesCount'=> $unreadMessagesCount,
        ]);
    }

    /**
     * Dossier complet d'un enfant (onglets).
     */
    public function showChild(Student $student)
    {
        $parent = $this->getParent();
        if (!$parent->students->contains($student->id)) {
            abort(403, "Cet élève n'est pas rattaché à votre compte.");
        }

        $student->load([
            'person',
            'currentClass.level',
            'currentClass.section',
            'grades.subject',
            'grades.gradingPeriod',
            'attendances',
            'disciplineReports',
            'correspondences',
        ]);

        $currentYear = AcademicYear::where('is_current', true)->first();
        $financial   = $this->getFinancial($student, $currentYear);
        $unread      = $parent->communications()->wherePivot('is_read', false)->count();

        $schoolSettings = [
            'latitude'  => SchoolSetting::get('school_latitude', '3.8480'),
            'longitude' => SchoolSetting::get('school_longitude', '11.5021'),
            'name'      => SchoolSetting::get('school_name', 'Mon École'),
            'address'   => SchoolSetting::get('school_address', 'Yaoundé, Cameroun'),
        ];

        $periods = \App\Models\GradingPeriod::where('year_id', $currentYear?->id)->orderBy('start_date')->get();
        $trimesters = [];
        $chunks = $periods->chunk(2);
        $i = 1;
        foreach ($chunks as $chunk) {
            $trimesters[] = [
                'id' => 'T' . $i,
                'libelle' => 'Trimestre ' . $i,
                'period_ids' => $chunk->pluck('id')->toArray(),
            ];
            $i++;
        }

        return Inertia::render('Portal/ChildDetails', [
            'student'            => $student,
            'financial'          => $financial,
            'unreadMessagesCount'=> $unread,
            'schoolSettings'     => $schoolSettings,
            'trimesters'         => $trimesters,
            'periods'            => $periods,
        ]);
    }

    /**
     * Page de paiement simulé.
     */
    public function paymentPortal(Student $student)
    {
        $parent = $this->getParent();
        if (!$parent->students->contains($student->id)) abort(403);

        $student->load(['person', 'currentClass.level']);
        $currentYear = AcademicYear::where('is_current', true)->first();
        $financial   = $this->getFinancial($student, $currentYear);
        $unread      = $parent->communications()->wherePivot('is_read', false)->count();

        // Déterminer si l'élève a déjà payé ses frais d'inscription
        $registrationPaid = Payment::where('student_id', $student->id)
            ->where('payment_type', 'inscription')
            ->where('status', 'validated')
            ->exists();

        // Paiements en attente de validation
        $pendingPayments = Payment::where('student_id', $student->id)
            ->where('status', 'pending')
            ->get(['id', 'amount_paid', 'payment_type', 'payment_mode', 'payment_date', 'reference']);

        return Inertia::render('Portal/PaymentPortal', [
            'student'             => $student,
            'financial'           => $financial,
            'registrationPaid'    => $registrationPaid,
            'pendingPayments'     => $pendingPayments,
            'unreadMessagesCount' => $unread,
        ]);
    }

    /**
     * Enregistre un paiement simulé.
     */
    public function simulatePayment(Request $request, Student $student)
    {
        $parent = $this->getParent();
        if (!$parent->students->contains($student->id)) abort(403);

        $validated = $request->validate([
            'amount'         => 'required|numeric|min:1000',
            'payment_method' => 'required|in:mobile_money,bank_transfer,cash,other',
            'payment_type'   => 'required|in:inscription,scolarite',
            'payment_mode'   => 'required|in:tranche,total',
            'notes'          => 'nullable|string|max:255',
        ]);

        $currentYear = AcademicYear::where('is_current', true)->first();
        $reference   = 'PAY-' . strtoupper(Str::random(8));

        // Créer le paiement avec statut 'pending' (en attente de validation admin)
        $payment = Payment::create([
            'student_id'     => $student->id,
            'year_id'        => $currentYear->id,
            'amount_paid'    => $validated['amount'],
            'payment_date'   => now(),
            'payment_method' => $validated['payment_method'],
            'payment_type'   => $validated['payment_type'],
            'payment_mode'   => $validated['payment_mode'],
            'status'         => 'pending',
            'reference'      => $reference,
            'notes'          => $validated['notes'] ?? 'Paiement portail parent',
            'received_by'    => null,
        ]);

        // Notifier le directeur via une Communication
        $director = User::where('role', 'directeur')->first();
        if ($director) {
            Communication::create([
                'sender_id'        => Auth::id(),
                'recipient_type'   => 'admin',
                'subject'          => '💳 Nouveau paiement en attente de validation',
                'message'          => sprintf(
                    'Le parent %s a effectué un paiement de %s FCFA (%s - %s) pour l\'élève %s %s. Référence : %s. Veuillez valider dans l\'onglet "Inscriptions" du tableau de bord.',
                    Auth::user()->person?->firstname . ' ' . Auth::user()->person?->lastname,
                    number_format($validated['amount'], 0, ',', ' '),
                    $validated['payment_type'] === 'inscription' ? 'Frais d\'inscription' : 'Scolarité',
                    $validated['payment_mode'] === 'tranche' ? 'Acompte' : 'Paiement total',
                    $student->person->firstname,
                    $student->person->lastname,
                    $reference
                ),
                'communication_type' => 'payment_notification',
                'is_sent'            => true,
                'sent_date'          => now(),
            ]);
        }

        return redirect()->route('portal.child.payment', $student->id)
            ->with('success', 'Votre paiement de ' . number_format($validated['amount'], 0, ',', ' ') . ' FCFA (Réf: ' . $reference . ') a été soumis avec succès et est en attente de validation par la direction.');
    }

    /**
     * Formulaire d'initiation de paiement par matricule (nouveau workflow).
     */
    public function initiatePaymentForm()
    {
        $parent = $this->getParent();
        $unread = $parent->communications()->wherePivot('is_read', false)->count();

        return Inertia::render('Portal/PaymentInitiate', [
            'unreadMessagesCount' => $unread,
        ]);
    }

    /**
     * Recherche un enfant par matricule et prépare la page de paiement.
     */
    public function processInitiatePayment(Request $request)
    {
        $parent = $this->getParent();

        $request->validate([
            'matricule' => 'required|string',
        ]);

        $student = Student::where('matricule', $request->matricule)
            ->with(['person', 'currentClass.level', 'currentClass.section'])
            ->first();

        if (!$student) {
            return back()->withErrors(['matricule' => 'Aucun élève trouvé avec ce matricule. Vérifiez et réessayez.']);
        }

        // Vérifier que l'élève appartient au parent
        if (!$parent->students->contains($student->id)) {
            return back()->withErrors(['matricule' => 'Cet élève n\'est pas rattaché à votre compte parent.']);
        }

        $currentYear = AcademicYear::where('is_current', true)->first();
        $financial   = $this->getFinancial($student, $currentYear);
        $unread      = $parent->communications()->wherePivot('is_read', false)->count();

        // Déterminer si l'élève a déjà payé ses frais d'inscription
        $registrationPaid = Payment::where('student_id', $student->id)
            ->where('payment_type', 'inscription')
            ->where('status', 'validated')
            ->exists();

        // Paiements en attente de validation
        $pendingPayments = Payment::where('student_id', $student->id)
            ->where('status', 'pending')
            ->get(['id', 'amount_paid', 'payment_type', 'payment_mode', 'payment_date', 'reference']);

        return Inertia::render('Portal/PaymentPortal', [
            'student'             => $student,
            'financial'           => $financial,
            'registrationPaid'    => $registrationPaid,
            'pendingPayments'     => $pendingPayments,
            'unreadMessagesCount' => $unread,
        ]);
    }

    /**
     * Télécharger le reçu d'un paiement validé (accès parent).
     */
    public function downloadPaymentReceipt(Payment $payment)
    {
        $parent = $this->getParent();

        // Vérifier que le paiement concerne bien un enfant du parent
        if (!$parent->students->contains($payment->student_id)) {
            abort(403, 'Accès refusé.');
        }

        if ($payment->status !== 'validated') {
            return back()->with('error', 'Ce reçu n\'est disponible qu\'après validation par la direction.');
        }

        $currentYear = AcademicYear::where('is_current', true)->first();
        $payment->load(['student.person', 'student.currentClass', 'student.academicYear', 'receiver']);

        $parentPerson = Auth::user()->person;
        $parentName   = $parentPerson ? ($parentPerson->firstname . ' ' . $parentPerson->lastname) : 'N/A';

        $pdf = Pdf::loadView('pdf.receipt', [
            'payment'     => $payment,
            'currentYear' => $currentYear,
            'parentName'  => $parentName,
        ]);

        return $pdf->download('Recu_' . $payment->reference . '.pdf');
    }

    /**
     * Formulaire de demande de changement de classe.
     */
    public function classChangeForm(Student $student)
    {
        $parent = $this->getParent();
        if (!$parent->students->contains($student->id)) abort(403);

        $student->load(['person', 'currentClass']);
        $currentYear    = AcademicYear::where('is_current', true)->first();
        $classes        = SchoolClass::where('year_id', $currentYear?->id)->get(['id', 'libelle']);
        $existingRequest= ClassChangeRequest::where('student_id', $student->id)
            ->with(['requestedClass'])
            ->latest()->first();
        $unread = $parent->communications()->wherePivot('is_read', false)->count();

        return Inertia::render('Portal/ClassChangeRequest', [
            'student'            => $student,
            'classes'            => $classes,
            'existingRequest'    => $existingRequest,
            'unreadMessagesCount'=> $unread,
        ]);
    }

    /**
     * Soumet une demande de changement de classe.
     */
    public function requestClassChange(Request $request, Student $student)
    {
        $parent = $this->getParent();
        if (!$parent->students->contains($student->id)) abort(403);

        $validated = $request->validate([
            'requested_class_id' => 'required|exists:classes,id',
            'reason'             => 'required|string|min:10|max:1000',
        ]);

        ClassChangeRequest::create([
            'student_id'         => $student->id,
            'parent_id'          => $parent->id,
            'current_class_id'   => $student->class_id,
            'requested_class_id' => $validated['requested_class_id'],
            'reason'             => $validated['reason'],
            'status'             => 'pending',
            'request_date'       => now(),
        ]);

        return redirect()->route('portal.child.class-change', $student->id)
            ->with('success', 'Votre demande a été soumise avec succès.');
    }

    /**
     * Télécharger le justificatif de scolarité (PDF simplifié).
     */
    public function downloadCertificate(Student $student)
    {
        $parent = $this->getParent();
        if (!$parent->students->contains($student->id)) abort(403);

        $student->load(['person', 'currentClass.level', 'academicYear']);
        $currentYear = AcademicYear::where('is_current', true)->first();

        // Génération d'un PDF simple via une vue Blade
        try {
            $pdf = Pdf::loadView('pdf.school_certificate', [
                'student'     => $student,
                'currentYear' => $currentYear,
                'generatedAt' => now()->format('d/m/Y'),
            ]);
            return $pdf->download("certificat_scolarite_{$student->matricule}.pdf");
        } catch (\Exception $e) {
            // Fallback si DomPDF non installé
            return response()->json([
                'message' => 'PDF non disponible. Veuillez contacter l\'administration.',
            ], 501);
        }
    }

    /**
     * Accuser réception d'une correspondance.
     */
    public function acknowledgeCorrespondence(Correspondence $correspondence)
    {
        $parent = $this->getParent();
        // Vérifier que la correspondance appartient à un enfant du parent
        if (!$parent->students->contains($correspondence->student_id)) abort(403);

        $correspondence->update([
            'status'             => 'acknowledged',
            'acknowledged_date'  => now()->toDateString(),
        ]);

        return back()->with('success', 'Accusé de réception envoyé.');
    }

    /**
     * Page paramètres du compte.
     */
    public function settings()
    {
        $parent = $this->getParent();
        $person = Auth::user()->person;
        $unread = $parent->communications()->wherePivot('is_read', false)->count();

        return Inertia::render('Portal/ProfileSettings', [
            'person'             => $person,
            'unreadMessagesCount'=> $unread,
        ]);
    }

    /**
     * Mettre à jour les coordonnées du parent.
     */
    public function updateSettings(Request $request)
    {
        $validated = $request->validate([
            'phone'   => 'nullable|string|max:20',
            'address' => 'nullable|string|max:500',
            'email'   => 'required|email|unique:users,email,' . Auth::id(),
        ]);

        // Mettre à jour l'email sur l'utilisateur
        Auth::user()->update(['email' => $validated['email']]);

        // Mettre à jour le profil person
        $person = Auth::user()->person;
        if ($person) {
            $person->update([
                'phone'   => $validated['phone'],
                'address' => $validated['address'],
            ]);
        }

        return back()->with('success', 'Coordonnées mises à jour avec succès.');
    }

    public function library(Request $request)
    {
        $parent = $this->getParent();
        $unread = $parent->communications()->wherePivot('is_read', false)->count();

        $classId   = $request->input('class_id');
        $subjectId = $request->input('subject_id');

        // All classes and subjects for dropdown filters
        $classes = SchoolClass::orderBy('libelle')->get();
        $subjects = \App\Models\Subject::orderBy('libelle')->get();

        // Query for all resources
        $allQuery = AcademicResource::with(['subject', 'schoolClass']);
        if ($classId) {
            $allQuery->where('class_id', $classId);
        }
        if ($subjectId) {
            $allQuery->where('subject_id', $subjectId);
        }
        $allResources = $allQuery->orderBy('title')->get();

        // Classes of all children of the parent
        $children = $parent->students()->with(['person', 'currentClass'])->get();
        $classIds = $children->pluck('class_id')->filter()->unique()->values()->toArray();

        // Finding the IDs of subjects taught in these classes
        $subjectIds = \DB::table('class_subject')
            ->whereIn('class_id', $classIds)
            ->pluck('subject_id')
            ->unique()
            ->toArray();

        // Query for class resources
        $classQuery = AcademicResource::with(['subject', 'schoolClass'])
            ->where(function ($query) use ($classIds, $subjectIds) {
                $query->whereIn('class_id', $classIds)
                      ->orWhereIn('subject_id', $subjectIds);
            });

        if ($classId) {
            $classQuery->where('class_id', $classId);
        }
        if ($subjectId) {
            $classQuery->where('subject_id', $subjectId);
        }
        $classResources = $classQuery->orderBy('title')->get();

        // School settings for map geolocation
        $schoolSettings = [
            'latitude'  => SchoolSetting::get('school_latitude', '3.8480'),
            'longitude' => SchoolSetting::get('school_longitude', '11.5021'),
            'name'      => SchoolSetting::get('school_name', 'Mon École'),
            'address'   => SchoolSetting::get('school_address', 'Yaoundé, Cameroun'),
        ];

        return Inertia::render('Portal/Library', [
            'allResources'       => $allResources,
            'classResources'     => $classResources,
            'classes'            => $classes,
            'subjects'           => $subjects,
            'children'           => $children,
            'selectedClassId'    => $classId,
            'selectedSubjectId'  => $subjectId,
            'schoolSettings'     => $schoolSettings,
            'unreadMessagesCount'=> $unread,
        ]);
    }
    public function examSubjects(Request $request)
    {
        $parent  = $this->getParent();
        $unread  = $parent->communications()->wherePivot('is_read', false)->count();
        $children = $parent->students()->with(['person', 'currentClass'])->get();
        $classIds = $children->pluck('class_id')->filter()->unique()->values()->toArray();

        $subjectIds = \DB::table('class_subject')
            ->whereIn('class_id', $classIds)
            ->pluck('subject_id')
            ->unique()
            ->toArray();

        $classId   = $request->input('class_id');
        $subjectId = $request->input('subject_id');

        $query = ExamSubject::with(['subject', 'schoolClass'])
            ->where(function ($q) use ($classIds, $subjectIds) {
                $q->whereIn('class_id', $classIds)
                  ->orWhereIn('subject_id', $subjectIds);
            });

        if ($classId) {
            $query->where('class_id', $classId);
        }
        if ($subjectId) {
            $query->where('subject_id', $subjectId);
        }

        $examSubjects = $query->orderByDesc('created_at')->get();

        // Classes of children only (for filter dropdown)
        $childClasses = \App\Models\SchoolClass::whereIn('id', $classIds)->get();
        $childSubjects = \App\Models\Subject::whereIn('id', $subjectIds)->get();

        return Inertia::render('Portal/ExamSubjects', [
            'examSubjects'       => $examSubjects,
            'childClasses'       => $childClasses,
            'childSubjects'      => $childSubjects,
            'children'           => $children,
            'selectedClassId'    => $classId,
            'selectedSubjectId'  => $subjectId,
            'unreadMessagesCount'=> $unread,
        ]);
    }
}

