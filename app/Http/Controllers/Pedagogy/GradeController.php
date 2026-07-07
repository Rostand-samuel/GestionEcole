<?php

namespace App\Http\Controllers\Pedagogy;

use App\Http\Controllers\Controller;
use App\Models\Grade;
use App\Models\Student;
use App\Models\SchoolClass;
use App\Models\Subject;
use App\Models\GradingPeriod;
use App\Models\AcademicYear;
use App\Models\Appreciation;
use App\Models\Attendance;
use App\Models\Communication;
use App\Models\Timetable;
use App\Models\TeacherCourseAttendance;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Auth;

/**
 * Contrôleur pour la saisie et la gestion des notes.
 */
class GradeController extends Controller
{
    /**
     * Affiche l'interface de saisie des notes.
     */
    public function index(Request $request)
    {
        $currentYear = AcademicYear::where('is_current', true)->first();
        
        $selectedClassId = $request->query('class_id');
        $selectedSubjectId = $request->query('subject_id');
        $selectedPeriodId = $request->query('period_id');

        $user = Auth::user();

        if ($user->isEnseignant()) {
            return redirect()->route('pedagogy.teacher.classes', [
                'class_id' => $selectedClassId,
                'subject_id' => $selectedSubjectId,
                'period_id' => $selectedPeriodId,
                'tab' => 'grades'
            ]);
        }
        if ($user->isEnseignant()) {
            $teacherId = $user->person->teacher->id;
            $classes = SchoolClass::where('year_id', $currentYear?->id)
                ->where(function($query) use ($teacherId) {
                    $query->where('teacher_id', $teacherId)
                          ->orWhereHas('subjects', function($subQuery) use ($teacherId) {
                              $subQuery->where('class_subject.teacher_id', $teacherId);
                          });
                })->orderBy('libelle')->get();
        } else {
            $classes = SchoolClass::where('year_id', $currentYear?->id)->orderBy('libelle')->get();
        }
        $subjects = Subject::orderBy('libelle')->get();
        $periods = GradingPeriod::where('year_id', $currentYear?->id)->get();

        $students = [];
        $existingGrades = [];
        $selectedSubject = null;

        // Si l'enseignant a choisi la classe, la matière et la période
        if ($selectedClassId && $selectedSubjectId && $selectedPeriodId) {
            $selectedSubject = Subject::find($selectedSubjectId);

            // 1. Récupérer tous les élèves de la classe
            $students = Student::with('person')
                ->where('class_id', $selectedClassId)
                ->where('is_enrolled', true)
                ->get();

            // 2. Récupérer les notes DEJA saisies pour ces élèves dans cette matière/période
            $existingGrades = Grade::whereIn('student_id', $students->pluck('id'))
                ->where('subject_id', $selectedSubjectId)
                ->where('grading_period_id', $selectedPeriodId)
                ->get()
                ->keyBy('student_id'); // Permet de structurer l'objet JSON par ID d'élève
        }

        return Inertia::render('Pedagogy/Grades/Index', [
            'classes' => $classes,
            'subjects' => $subjects,
            'periods' => $periods,
            'students' => $students,
            'existingGrades' => $existingGrades,
            'selectedSubject' => $selectedSubject,
            'filters' => [
                'class_id' => $selectedClassId,
                'subject_id' => $selectedSubjectId,
                'period_id' => $selectedPeriodId,
            ],
            'status' => session('status')
        ]);
    }

    /**
     * Enregistre en masse les notes d'une classe entière.
     */
    public function storeBatch(Request $request)
    {
        $request->validate([
            'class_id' => 'required|exists:classes,id',
            'subject_id' => 'required|exists:subjects,id',
            'period_id' => 'required|exists:grading_periods,id',
            'grades' => 'required|array', // Tableau contenant les notes par student_id
        ]);

        $subjectId = $request->subject_id;
        $periodId = $request->period_id;
        $gradesData = $request->grades;

        $user = Auth::user();
        $teacherId = $user->person?->teacher?->id;

        foreach ($gradesData as $studentId => $gradeInfo) {

            // Mise à jour ou Création (Sert à la fois pour la première saisie et les corrections)
            Grade::updateOrCreate(
                [
                    'student_id' => $studentId,
                    'subject_id' => $subjectId,
                    'grading_period_id' => $periodId,
                ],
                [
                    // On enregistre les différentes valeurs possibles selon le système
                    'score_value' => (isset($gradeInfo['score_value']) && $gradeInfo['score_value'] !== '') ? $gradeInfo['score_value'] : null,
                    'alpha_grade' => (isset($gradeInfo['alpha_grade']) && $gradeInfo['alpha_grade'] !== '') ? $gradeInfo['alpha_grade'] : null,
                    'french_grade'=> (isset($gradeInfo['french_grade']) && $gradeInfo['french_grade'] !== '') ? $gradeInfo['french_grade'] : null,
                    'appreciation' => (isset($gradeInfo['appreciation']) && $gradeInfo['appreciation'] !== '') ? $gradeInfo['appreciation'] : null,
                    'recorded_by' => $teacherId, // Trace de sécurité : ID Enseignant correct
                ]
            );
        }

        return redirect()->back()->with('status', 'Les notes ont été enregistrées avec succès.');
    }

    /**
     * Liste des classes enseignées et fiches élèves détaillées.
     */
    public function teacherClasses(Request $request)
    {
        $user = Auth::user();
        if (!$user->isEnseignant() && !$user->isDirecteur()) {
            abort(403);
        }

        $currentYear = AcademicYear::where('is_current', true)->first();
        $teacherId = $user->person->teacher->id ?? null;

        if ($user->isDirecteur()) {
            $classes = SchoolClass::where('year_id', $currentYear?->id)->orderBy('libelle')->get();
        } else {
            $classes = SchoolClass::where('year_id', $currentYear?->id)
                ->where(function($query) use ($teacherId) {
                    $query->where('teacher_id', $teacherId)
                          ->orWhereHas('subjects', function($subQuery) use ($teacherId) {
                              $subQuery->where('class_subject.teacher_id', $teacherId);
                          });
                })->orderBy('libelle')->get();
        }

        $selectedClassId = $request->query('class_id', $classes->first()?->id);
        $selectedSubjectId = $request->query('subject_id');
        $selectedPeriodId = $request->query('period_id');
        $selectedDate = $request->query('attendance_date', now()->toDateString());

        $students = [];
        $periods = GradingPeriod::where('year_id', $currentYear?->id)->get();
        $subjects = [];
        $existingGrades = [];
        $existingAttendances = [];
        $selectedSubject = null;

        if ($selectedClassId) {
            $students = Student::with([
                    'person', 
                    'parents.person.user', 
                    'grades.subject', 
                    'grades.gradingPeriod',
                    'disciplineReports.teacher.person',
                    'attendances'
                ])
                ->where('class_id', $selectedClassId)
                ->where('is_enrolled', true)
                ->get()
                ->map(function ($student) use ($periods) {
                    $student->appreciations = Appreciation::where('student_id', $student->id)->get();
                    return $student;
                });

            // Get subjects of this class
            $class = SchoolClass::find($selectedClassId);
            if ($class) {
                if ($user->isEnseignant()) {
                    if ($class->teacher_id == $teacherId) {
                        $subjects = $class->subjects()->orderBy('libelle')->get();
                    } else {
                        $subjects = $class->subjects()
                            ->where('class_subject.teacher_id', $teacherId)
                            ->orderBy('libelle')
                            ->get();
                    }
                } else {
                    $subjects = $class->subjects()->orderBy('libelle')->get();
                }
            }

            // Get existing grades if filter selected
            if ($selectedSubjectId && $selectedPeriodId) {
                $selectedSubject = Subject::find($selectedSubjectId);
                $existingGrades = Grade::whereIn('student_id', $students->pluck('id'))
                    ->where('subject_id', $selectedSubjectId)
                    ->where('grading_period_id', $selectedPeriodId)
                    ->get()
                    ->keyBy('student_id');
            }

            // Get existing attendances for the selected date
            $existingAttendances = Attendance::whereIn('student_id', $students->pluck('id'))
                ->where('class_id', $selectedClassId)
                ->whereDate('attendance_date', $selectedDate)
                ->get()
                ->keyBy('student_id');
        }

        // ── Teacher's own timetable & presence records ─────────────────
        $myTimetables = [];
        $myAttendances = collect();
        $presenceWeek = $request->query('presence_week', Carbon::today()->startOfWeek()->toDateString());
        $weekStart = Carbon::parse($presenceWeek)->startOfWeek();
        $weekEnd   = $weekStart->copy()->endOfWeek();
        $weekDays  = [];
        $dayNames  = [
            'monday' => 'Lundi', 'tuesday' => 'Mardi', 'wednesday' => 'Mercredi',
            'thursday' => 'Jeudi', 'friday' => 'Vendredi', 'saturday' => 'Samedi'
        ];
        $i = 0;
        foreach ($dayNames as $key => $label) {
            $weekDays[] = [
                'key'   => $key,
                'label' => $label,
                'date'  => $weekStart->copy()->addDays($i)->toDateString(),
            ];
            $i++;
        }

        if ($teacherId) {
            $myTimetables = Timetable::with(['subject', 'schoolClass'])
                ->where('teacher_id', $teacherId)
                ->where('year_id', $currentYear?->id)
                ->orderBy('start_time')
                ->get();

            $myAttendances = TeacherCourseAttendance::whereIn('timetable_id', $myTimetables->pluck('id'))
                ->whereBetween('date', [$weekStart->toDateString(), $weekEnd->toDateString()])
                ->get()
                ->keyBy(fn($a) => $a->timetable_id . '_' . Carbon::parse($a->date)->toDateString());
        }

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

        return Inertia::render('Pedagogy/TeacherClasses', [
            'classes'              => $classes,
            'students'             => $students,
            'periods'              => $periods,
            'trimesters'           => $trimesters,
            'subjects'             => $subjects,
            'existingGrades'       => (object)$existingGrades,
            'existingAttendances'  => (object)$existingAttendances,
            'selectedSubject'      => $selectedSubject,
            'myTimetables'         => $myTimetables,
            'myAttendances'        => $myAttendances,
            'presenceWeekDays'     => $weekDays,
            'presenceWeek'         => $weekStart->toDateString(),
            'filters' => [
                'class_id'        => $selectedClassId,
                'subject_id'      => $selectedSubjectId,
                'period_id'       => $selectedPeriodId,
                'attendance_date' => $selectedDate,
            ],
            'status' => session('status')
        ]);
    }

    /**
     * Enregistre l'appréciation globale d'un élève.
     */
    public function saveAppreciation(Request $request)
    {
        $request->validate([
            'student_id' => 'required|exists:students,id',
            'grading_period_id' => 'required|exists:grading_periods,id',
            'teacher_appreciation' => 'required|string|max:1000',
        ]);

        Appreciation::updateOrCreate(
            [
                'student_id' => $request->student_id,
                'grading_period_id' => $request->grading_period_id,
            ],
            [
                'teacher_appreciation' => $request->teacher_appreciation,
                'created_by' => Auth::id(),
            ]
        );

        return redirect()->back()->with('status', 'L\'appréciation a été enregistrée avec succès.');
    }

    /**
     * Envoie les notes enregistrées aux parents.
     */
    public function notifyParents(Request $request)
    {
        $request->validate([
            'class_id' => 'required|exists:classes,id',
            'subject_id' => 'required|exists:subjects,id',
            'period_id' => 'required|exists:grading_periods,id',
            'student_id' => 'nullable|exists:students,id',
        ]);

        $class = SchoolClass::findOrFail($request->class_id);
        $subject = Subject::findOrFail($request->subject_id);
        $period = GradingPeriod::findOrFail($request->period_id);
        $user = Auth::user();

        $studentsQuery = Student::with('parents.person')->where('class_id', $class->id)->where('is_enrolled', true);
        if ($request->filled('student_id')) {
            $studentsQuery->where('id', $request->student_id);
        }
        $students = $studentsQuery->get();
        $sentCount = 0;

        foreach ($students as $student) {
            $grade = Grade::where('student_id', $student->id)
                ->where('subject_id', $subject->id)
                ->where('grading_period_id', $period->id)
                ->first();

            if ($grade) {
                $scoreStr = '';
                if ($subject->grading_type === 'numeric' && $grade->score_value !== null) {
                    $scoreStr = $grade->score_value . '/20';
                } elseif ($subject->grading_type === 'alpha' && $grade->alpha_grade !== null) {
                    $scoreStr = $grade->alpha_grade;
                } elseif ($subject->grading_type === 'french' && $grade->french_grade !== null) {
                    $scoreStr = $grade->french_grade;
                }

                if (empty($scoreStr)) {
                    continue;
                }

                $appreciation = $grade->appreciation ? " avec la remarque : \"{$grade->appreciation}\"" : "";

                foreach ($student->parents as $parent) {
                    $subjectText = "🔔 Nouvelle Note disponible : " . $student->person->firstname . " " . $student->person->lastname;
                    $messageText = "Bonjour,\n\nL'enseignant " . $user->name . " a publié une nouvelle note pour votre enfant " . $student->person->firstname . ".\n\n" .
                                   "Matière : " . $subject->libelle . "\n" .
                                   "Période : " . $period->libelle . "\n" .
                                   "Note obtenue : " . $scoreStr . $appreciation . "\n\n" .
                                   "Vous pouvez consulter le suivi scolaire complet depuis votre espace parent.\n\n" .
                                   "Cordialement,\n" . $user->name;

                    $communication = Communication::create([
                        'sender_id' => $user->id,
                        'recipient_type' => 'parent',
                        'subject' => $subjectText,
                        'message' => $messageText,
                        'communication_type' => 'message',
                        'is_sent' => true,
                        'sent_date' => now(),
                    ]);

                    $communication->recipients()->attach($parent->id);
                    $sentCount++;
                }
            }
        }

        return redirect()->back()->with('status', "Les notifications de notes ont été envoyées aux parents ({$sentCount} messages expédiés).");
    }
}
