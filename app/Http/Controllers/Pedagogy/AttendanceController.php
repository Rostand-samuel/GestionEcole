<?php

namespace App\Http\Controllers\Pedagogy;

use App\Http\Controllers\Controller;
use App\Models\Attendance;
use App\Models\Student;
use App\Models\SchoolClass;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Auth;
use Carbon\Carbon;

/**
 * Contrôleur pour la gestion des présences/absences des élèves (Appel en classe).
 */
class AttendanceController extends Controller
{
    /**
     * Affiche l'interface pour faire l'appel.
     */
    public function index(Request $request)
    {
        // 1. Récupération des filtres
        $selectedClassId = $request->query('class_id');
        $selectedDate = $request->query('date', Carbon::today()->toDateString());

        $user = Auth::user();

        if ($user->isEnseignant()) {
            return redirect()->route('pedagogy.teacher.classes', [
                'class_id' => $selectedClassId,
                'attendance_date' => $selectedDate,
                'tab' => 'attendance'
            ]);
        } else {
            $classes = SchoolClass::orderBy('libelle')->get();
        }

        $students = [];
        $existingAttendances = [];

        // 2. Si une classe et une date sont fournies, on récupère les élèves
        if ($selectedClassId) {
            $students = Student::with('person')
                ->where('class_id', $selectedClassId)
                ->where('is_enrolled', true)
                ->get();

            // On récupère ce qui a déjà été saisi pour cette date
            $existingAttendances = Attendance::whereIn('student_id', $students->pluck('id'))
                ->where('class_id', $selectedClassId)
                ->whereDate('attendance_date', $selectedDate)
                ->get()
                ->keyBy('student_id');
        }

        return Inertia::render('Pedagogy/Attendances/Index', [
            'classes' => $classes,
            'students' => $students,
            'existingAttendances' => $existingAttendances,
            'filters' => [
                'class_id' => $selectedClassId,
                'date' => $selectedDate,
            ],
            'status' => session('status')
        ]);
    }

    /**
     * Enregistre l'appel pour toute la classe en une seule requête.
     */
    public function storeBatch(Request $request)
    {
        $request->validate([
            'class_id' => 'required|exists:classes,id',
            'date' => 'required|date',
            'attendances' => 'required|array', // { student_id: { status: 'present', justification: '' } }
        ]);

        $classId = $request->class_id;
        $date = $request->date;
        $attendancesData = $request->attendances;

        $user = Auth::user();
        $teacherId = $user->person?->teacher?->id;

        foreach ($attendancesData as $studentId => $data) {
            Attendance::updateOrCreate(
                [
                    'student_id' => $studentId,
                    'class_id' => $classId,
                    'attendance_date' => $date,
                ],
                [
                    'status' => $data['status'] ?? 'present', // par défaut présent
                    'justification' => $data['justification'] ?? null,
                    'recorded_by' => $teacherId,
                ]
            );
        }

        return redirect()->back()->with('status', 'Le registre d\'appel a été sauvegardé avec succès.');
    }
}
