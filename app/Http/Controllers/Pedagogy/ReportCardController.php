<?php

namespace App\Http\Controllers\Pedagogy;

use App\Http\Controllers\Controller;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\GradingPeriod;
use App\Models\Grade;
use App\Models\AcademicYear;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Barryvdh\DomPDF\Facade\Pdf;

/**
 * Contrôleur pour la génération des bulletins scolaires individuels.
 */
class ReportCardController extends Controller
{
    /**
     * Affiche l'interface pour générer les bulletins.
     */
    public function index(Request $request)
    {
        $currentYear = AcademicYear::where('is_current', true)->first();
        $selectedClassId = $request->query('class_id');
        $selectedPeriodId = $request->query('period_id');

        $classes = SchoolClass::where('year_id', $currentYear?->id)->get();
        $periods = GradingPeriod::where('year_id', $currentYear?->id)->get();
        $students = [];

        if ($selectedClassId) {
            $students = Student::with('person')
                ->where('class_id', $selectedClassId)
                ->where('is_enrolled', true)
                ->get();
        }

        return Inertia::render('Pedagogy/ReportCards/Index', [
            'classes' => $classes,
            'periods' => $periods,
            'students' => $students,
            'filters' => [
                'class_id' => $selectedClassId,
                'period_id' => $selectedPeriodId,
            ]
        ]);
    }

    /**
     * Génère et télécharge le bulletin PDF d'un élève pour une période donnée.
     */
    public function downloadPersonalReport(Request $request, Student $student)
    {
        $periodId = $request->query('period_id');
        $trimesterId = $request->query('trimester_id');
        
        $currentYear = AcademicYear::where('is_current', true)->first();
        $student->load(['person', 'currentClass.level']);

        $periodsToQuery = [];
        $title = '';

        if ($periodId) {
            $period = GradingPeriod::findOrFail($periodId);
            $periodsToQuery = [$period->id];
            $title = $period->libelle;
        } elseif ($trimesterId) {
            $allPeriods = GradingPeriod::where('year_id', $currentYear?->id)->orderBy('start_date')->get();
            $chunks = $allPeriods->chunk(2);
            $index = (int) str_replace('T', '', $trimesterId) - 1;
            
            // To be safe, if we get chunks like this, get() requires the chunk index.
            // chunk() returns a collection of collections keyed by their index 0, 1, 2...
            // $chunks is a collection of collections. $chunks->values() resets the keys.
            $trimesterPeriods = $chunks->values()->get($index);
            
            if ($trimesterPeriods) {
                $periodsToQuery = $trimesterPeriods->pluck('id')->toArray();
                $title = 'Trimestre ' . ($index + 1);
            }
        }

        if (empty($periodsToQuery)) {
            return redirect()->back()->withErrors('Veuillez sélectionner un trimestre ou une séquence.');
        }

        // Récupérer toutes les notes de l'élève pour la/les période(s)
        $grades = Grade::with('subject')
            ->where('student_id', $student->id)
            ->whereIn('grading_period_id', $periodsToQuery)
            ->get();

        // Calcul de la moyenne générale
        $totalScores = 0;
        $totalCoeffs = 0;
        $hasNumericGrades = false;

        foreach ($grades as $grade) {
            if ($grade->subject && $grade->subject->grading_type === 'numeric' && $grade->score_value !== null) {
                $coeff = $grade->subject->coefficient ?? 1;
                $totalScores += ($grade->score_value * $coeff);
                $totalCoeffs += $coeff;
                $hasNumericGrades = true;
            }
        }

        $average = $totalCoeffs > 0 ? round($totalScores / $totalCoeffs, 2) : 0;

        // ── Calcul du rang dans la classe ──────────────────────────────────────
        $classmates = \App\Models\Student::where('class_id', $student->class_id)
            ->where('is_enrolled', true)
            ->pluck('id');

        $classSize = $classmates->count();
        $rank = null;

        if ($classmates->isNotEmpty()) {
            $averages = [];
            foreach ($classmates as $classmateId) {
                $cGrades = Grade::with('subject')
                    ->where('student_id', $classmateId)
                    ->whereIn('grading_period_id', $periodsToQuery)
                    ->get();
                $cTotal = 0;
                $cCoeff = 0;
                foreach ($cGrades as $g) {
                    if ($g->subject && $g->subject->grading_type === 'numeric' && $g->score_value !== null) {
                        $c = $g->subject->coefficient ?? 1;
                        $cTotal += $g->score_value * $c;
                        $cCoeff += $c;
                    }
                }
                if ($cCoeff > 0) {
                    $averages[$classmateId] = round($cTotal / $cCoeff, 2);
                }
            }

            // Sort descending
            arsort($averages);
            $position = 1;
            foreach ($averages as $sid => $avg) {
                if ($sid == $student->id) {
                    $rank = $position;
                    break;
                }
                $position++;
            }
        }
        // ──────────────────────────────────────────────────────────────────────

        // Mention selon la moyenne
        $mention = '';
        if ($hasNumericGrades) {
            if ($average >= 18)      $mention = 'Félicitations du Jury';
            elseif ($average >= 16)  $mention = 'Très Bien';
            elseif ($average >= 14)  $mention = 'Bien';
            elseif ($average >= 12)  $mention = 'Assez Bien';
            elseif ($average >= 10)  $mention = 'Passable';
            else                     $mention = 'Insuffisant';
        }

        $data = [
            'student'          => $student,
            'period_title'     => $title,
            'current_year'     => $currentYear,
            'grades'           => $grades,
            'average'          => $average,
            'hasNumericGrades' => $hasNumericGrades,
            'rank'             => $rank,
            'class_size'       => $classSize,
            'mention'          => $mention,
            'date'             => now()->format('d/m/Y'),
        ];

        // Charger la vue Blade et générer le PDF
        $pdf = Pdf::loadView('pdf.report_card', $data);

        // Nom du fichier : Bulletin_Trimestre1_NomPrenom.pdf
        $filename = 'Bulletin_' . str_replace(' ', '_', $title) . '_' . str_replace(' ', '_', $student->person->lastname) . '.pdf';

        return $pdf->download($filename);
    }
}
