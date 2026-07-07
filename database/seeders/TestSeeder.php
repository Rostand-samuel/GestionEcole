<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\Person;
use App\Models\Grade;
use App\Models\Timetable;
use App\Models\GradingPeriod;
use App\Models\Subject;
use App\Models\AcademicYear;
use Faker\Factory as Faker;

class TestSeeder extends Seeder
{
    public function run(): void
    {
        $faker = Faker::create('fr_FR');
        $year = AcademicYear::where('is_current', true)->first();
        if (!$year) return;

        $classes = SchoolClass::with('subjects')->get();
        $periods = GradingPeriod::where('year_id', $year->id)->get();

        // 1. Ensure all classes have at least 2 students
        foreach ($classes as $class) {
            $studentCount = Student::where('class_id', $class->id)->count();
            for ($i = $studentCount; $i < 2; $i++) {
                $pers = Person::create([
                    'firstname'  => $faker->firstName,
                    'lastname'   => $faker->lastName . ' (Test)',
                    'gender'     => $faker->randomElement(['M', 'F']),
                    'birth_date' => $faker->date('Y-m-d', '2015-01-01')
                ]);
                Student::create([
                    'matricule'       => 'STU-TST-' . $class->id . '-' . $i,
                    'person_id'       => $pers->id,
                    'class_id'        => $class->id,
                    'year_id'         => $year->id,
                    'is_enrolled'     => true,
                    'enrollment_date' => now(),
                ]);
            }
        }

        // 2. Generate Grades
        $students = Student::where('is_enrolled', true)->with('currentClass.subjects')->get();
        foreach ($students as $student) {
            if (!$student->currentClass) continue;
            
            $subjects = collect($student->currentClass->subjects);
            if ($subjects->isEmpty()) {
                $subjects = Subject::all();
                $student->currentClass->subjects()->sync($subjects->pluck('id')->toArray());
            }

            foreach ($subjects as $sub) {
                foreach ($periods as $period) {
                    $exists = Grade::where('student_id', $student->id)
                        ->where('subject_id', $sub->id)
                        ->where('grading_period_id', $period->id)
                        ->exists();

                    if (!$exists) {
                        Grade::create([
                            'student_id'        => $student->id,
                            'subject_id'        => $sub->id,
                            'grading_period_id' => $period->id,
                            'score_value'       => $faker->randomFloat(2, 8, 20),
                            'appreciation'      => 'Bon travail (généré)',
                            'recorded_by'       => $student->currentClass->teacher_id ?? 1,
                        ]);
                    }
                }
            }
        }

        // 3. Generate Timetables
        $days = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi'];
        $timeSlots = [
            ['08:00', '10:00'],
            ['10:30', '12:30'],
            ['13:30', '15:30'],
        ];

        foreach ($classes as $class) {
            $classSubjects = $class->subjects;
            if ($classSubjects->isEmpty()) {
                $classSubjects = Subject::all();
            }

            $subjectIdx = 0;
            foreach ($days as $day) {
                foreach ($timeSlots as $slot) {
                    $sub = $classSubjects[$subjectIdx % count($classSubjects)];
                    
                    $exists = Timetable::where('class_id', $class->id)
                        ->where('day_of_week', $day)
                        ->where('start_time', $slot[0])
                        ->exists();
                        
                    if (!$exists) {
                        Timetable::create([
                            'class_id' => $class->id,
                            'subject_id' => $sub->id,
                            'teacher_id' => $class->teacher_id ?? 1,
                            'day_of_week' => $day,
                            'start_time' => $slot[0],
                            'end_time' => $slot[1],
                            'room' => 'Salle ' . strtoupper(substr($class->code ?? 'A', 0, 3)),
                            'year_id' => $year->id,
                        ]);
                    }
                    $subjectIdx++;
                }
            }
        }
    }
}
