<?php

namespace App\Http\Controllers\Academic;

use App\Http\Controllers\Controller;
use App\Models\Timetable;
use App\Models\SchoolClass;
use App\Models\Subject;
use App\Models\Teacher;
use App\Models\Student;
use App\Models\AcademicYear;
use Illuminate\Http\Request;
use Inertia\Inertia;

/**
 * Contrôleur gérant les emplois du temps hebdomadaires des classes.
 */
class TimetableController extends Controller
{
    /**
     * Affiche l'interface de gestion de l'emploi du temps avec la grille visuelle.
     */
    public function index(Request $request)
    {
        $currentYear = AcademicYear::where('is_current', true)->first();
        
        // Si l'utilisateur sélectionne une classe spécifique pour voir son emploi du temps
        $selectedClassId = $request->query('class_id');

        $classes = SchoolClass::with('level')->where('year_id', $currentYear?->id)->get();
        $subjects = Subject::orderBy('libelle')->get();
        $teachers = Teacher::with('person')->get();

        $timetables = [];
        if ($selectedClassId) {
            $timetables = Timetable::with(['subject', 'teacher.person'])
                ->where('class_id', $selectedClassId)
                ->where('year_id', $currentYear?->id)
                ->orderBy('start_time')
                ->get();
        }

        return Inertia::render('Academic/Timetables/Index', [
            'classes' => $classes,
            'subjects' => $subjects,
            'teachers' => $teachers,
            'timetables' => $timetables,
            'selectedClassId' => $selectedClassId,
            'currentYear' => $currentYear,
            'status' => session('status')
        ]);
    }

    /**
     * Enregistre un nouveau créneau de cours.
     */
    public function store(Request $request)
    {
        $currentYear = AcademicYear::where('is_current', true)->first();

        $request->validate([
            'class_id' => 'required|exists:classes,id',
            'subject_id' => 'required|exists:subjects,id',
            'teacher_id' => 'required|exists:teachers,id',
            'day_of_week' => 'required|in:Lundi,Mardi,Mercredi,Jeudi,Vendredi,Samedi',
            'start_time' => 'required|date_format:H:i',
            'end_time' => 'required|date_format:H:i|after:start_time',
            'room' => 'nullable|string|max:50',
        ]);

        // Optionnel : Ajouter une logique métier pour vérifier les conflits (salle occupée, prof occupé)
        // Mais nous permettons l'insertion directe pour cette étape V1

        Timetable::create(array_merge($request->all(), ['year_id' => $currentYear->id]));

        return redirect()->route('admin.timetables.index', ['class_id' => $request->class_id])
            ->with('status', 'Créneau ajouté à l\'emploi du temps !');
    }

    /**
     * Supprime un créneau horaire.
     */
    public function destroy(Timetable $timetable)
    {
        $classId = $timetable->class_id;
        $timetable->delete();

        return redirect()->route('admin.timetables.index', ['class_id' => $classId])
            ->with('status', 'Créneau horaire libéré.');
    }

    /**
     * Affiche l'emploi du temps de l'enseignant connecté.
     */
    public function teacherTimetable()
    {
        $teacher = auth()->user()->person->teacher;
        if (!$teacher) abort(404, "Enseignant non trouvé.");

        $currentYear = AcademicYear::where('is_current', true)->first();

        $timetables = Timetable::with(['subject', 'schoolClass'])
            ->where('teacher_id', $teacher->id)
            ->where('year_id', $currentYear?->id)
            ->orderBy('start_time')
            ->get();

        return Inertia::render('Pedagogy/Timetables/TeacherView', [
            'timetables' => $timetables,
            'currentYear' => $currentYear,
        ]);
    }

    /**
     * Affiche l'emploi du temps d'un enfant pour le parent.
     */
    public function parentTimetable(Student $student)
    {
        $parent = auth()->user()->person->parent;
        if (!$parent) abort(404, "Parent non trouvé.");

        // Vérification de la parenté
        if (!$student->parents->contains($parent->id)) {
            abort(403, "Accès non autorisé à cet emploi du temps.");
        }

        $currentYear = AcademicYear::where('is_current', true)->first();

        $timetables = Timetable::with(['subject', 'teacher.person'])
            ->where('class_id', $student->class_id)
            ->where('year_id', $currentYear?->id)
            ->orderBy('start_time')
            ->get();

        return Inertia::render('Portal/Timetables/StudentView', [
            'student' => $student->load(['person', 'currentClass']),
            'timetables' => $timetables,
            'currentYear' => $currentYear,
        ]);
    }
}
