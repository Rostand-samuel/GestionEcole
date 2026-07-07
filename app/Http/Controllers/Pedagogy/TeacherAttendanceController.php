<?php

namespace App\Http\Controllers\Pedagogy;

use App\Http\Controllers\Controller;
use App\Models\Teacher;
use App\Models\Timetable;
use App\Models\TeacherCourseAttendance;
use App\Models\SchoolClass;
use App\Models\AcademicYear;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Carbon\Carbon;
use Illuminate\Support\Facades\Auth;

class TeacherAttendanceController extends Controller
{
    /**
     * Admin view: list teacher attendances by class/date.
     */
    public function adminIndex(Request $request)
    {
        $classId  = $request->input('class_id');
        $week     = $request->input('week', Carbon::today()->startOfWeek()->toDateString());
        $weekStart = Carbon::parse($week)->startOfWeek();
        $weekEnd   = $weekStart->copy()->endOfWeek();

        $classes = SchoolClass::orderBy('libelle')->get();

        // Fetch timetable slots for the selected class
        $timetables = collect();
        $attendances = collect();

        if ($classId) {
            $timetables = Timetable::with(['teacher.person', 'subject', 'schoolClass'])
                ->where('class_id', $classId)
                ->get();

            // Fetch all attendance records for these timetable slots in the week range
            $attendances = TeacherCourseAttendance::whereIn('timetable_id', $timetables->pluck('id'))
                ->whereBetween('date', [$weekStart->toDateString(), $weekEnd->toDateString()])
                ->get()
                ->keyBy(fn($a) => $a->timetable_id . '_' . $a->date->toDateString());
        }

        // Stats by teacher taking into account the "unmarked implies absent" logic
        $currentYear = AcademicYear::where('is_current', true)->first();
        $teacherStats = collect();

        if ($currentYear) {
            $startDate = Carbon::parse($currentYear->start_date);
            $endDate = Carbon::today()->min(Carbon::parse($currentYear->end_date));

            // French day name to Carbon day of week mapping
            $frenchDayToCarbon = [
                'Lundi'    => Carbon::MONDAY,
                'Mardi'    => Carbon::TUESDAY,
                'Mercredi' => Carbon::WEDNESDAY,
                'Jeudi'    => Carbon::THURSDAY,
                'Vendredi' => Carbon::FRIDAY,
                'Samedi'   => Carbon::SATURDAY,
                'Dimanche' => Carbon::SUNDAY,
            ];

            $teachers = Teacher::with('person')->get();
            $statsArray = [];

            foreach ($teachers as $t) {
                // Get all timetables for this teacher
                $timetablesForTeacher = Timetable::where('teacher_id', $t->id)
                    ->where('year_id', $currentYear->id)
                    ->get();

                $expectedLessons = 0;
                foreach ($timetablesForTeacher as $tt) {
                    $dayNum = $frenchDayToCarbon[$tt->day_of_week] ?? null;
                    if ($dayNum !== null) {
                        $expectedLessons += $this->countWeekdayOccurrences($startDate, $endDate, $dayNum);
                    }
                }

                // Get count of marked present
                $presentCount = TeacherCourseAttendance::where('teacher_id', $t->id)
                    ->where('status', 'present')
                    ->whereBetween('date', [$startDate->toDateString(), $endDate->toDateString()])
                    ->count();

                $absentCount = max(0, $expectedLessons - $presentCount);

                $statsArray[] = [
                    'teacher_id'    => $t->id,
                    'teacher'       => $t,
                    'total'         => $expectedLessons,
                    'present_count' => $presentCount,
                    'absent_count'  => $absentCount,
                ];
            }

            // Sort by teacher's name
            usort($statsArray, function ($a, $b) {
                return strcmp($a['teacher']->person->lastname ?? '', $b['teacher']->person->lastname ?? '');
            });
            $teacherStats = collect($statsArray);
        }

        return Inertia::render('Pedagogy/Discipline/TeacherAttendance', [
            'classes'      => $classes,
            'timetables'   => $timetables,
            'attendances'  => $attendances,
            'teacherStats' => $teacherStats,
            'filters'      => [
                'class_id' => $classId,
                'week'     => $weekStart->toDateString(),
            ],
            'weekDays' => $this->buildWeekDays($weekStart),
            'status'   => session('status'),
        ]);
    }

    /**
     * Teacher marks their own presence for a specific timetable slot.
     */
    public function markPresence(Request $request)
    {
        $request->validate([
            'timetable_id' => 'required|exists:timetables,id',
            'date'         => 'required|date',
            'status'       => 'required|in:present,absent',
            'comments'     => 'nullable|string|max:500',
        ]);

        $user      = Auth::user();
        $teacher   = $user->person?->teacher;

        if (!$teacher) {
            return back()->with('error', 'Profil enseignant introuvable.');
        }

        // Verify this timetable slot belongs to this teacher
        $timetable = Timetable::findOrFail($request->timetable_id);
        if ($timetable->teacher_id !== $teacher->id && !$user->isDirecteur()) {
            return back()->with('error', 'Action non autorisée.');
        }

        TeacherCourseAttendance::updateOrCreate(
            [
                'timetable_id' => $request->timetable_id,
                'date'         => $request->date,
            ],
            [
                'teacher_id' => $teacher->id,
                'status'     => $request->status,
                'comments'   => $request->comments,
            ]
        );

        return back()->with('status', 'Présence enregistrée avec succès.');
    }

    /**
     * Admin override: force-set attendance.
     */
    public function adminOverride(Request $request)
    {
        $request->validate([
            'timetable_id' => 'required|exists:timetables,id',
            'date'         => 'required|date',
            'status'       => 'required|in:present,absent',
            'comments'     => 'nullable|string|max:500',
        ]);

        $timetable = Timetable::findOrFail($request->timetable_id);

        TeacherCourseAttendance::updateOrCreate(
            [
                'timetable_id' => $request->timetable_id,
                'date'         => $request->date,
            ],
            [
                'teacher_id' => $timetable->teacher_id,
                'status'     => $request->status,
                'comments'   => $request->comments,
            ]
        );

        return back()->with('status', 'Présence mise à jour.');
    }

    private function countWeekdayOccurrences(Carbon $start, Carbon $end, int $weekday): int
    {
        $count = 0;
        $temp = $start->copy();
        if ($temp->dayOfWeek !== $weekday) {
            $temp->next($weekday);
        }
        if ($temp->lte($end)) {
            $count = (int)floor($temp->diffInDays($end) / 7) + 1;
        }
        return $count;
    }

    private function buildWeekDays(Carbon $weekStart): array
    {
        $days = [];
        $dayNames = ['monday' => 'Lundi', 'tuesday' => 'Mardi', 'wednesday' => 'Mercredi', 'thursday' => 'Jeudi', 'friday' => 'Vendredi', 'saturday' => 'Samedi'];
        $i = 0;
        foreach ($dayNames as $key => $label) {
            $days[] = [
                'key'   => $key,
                'label' => $label,
                'date'  => $weekStart->copy()->addDays($i)->toDateString(),
            ];
            $i++;
        }
        return $days;
    }
}
