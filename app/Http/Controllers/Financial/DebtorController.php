<?php

namespace App\Http\Controllers\Financial;

use App\Http\Controllers\Controller;
use App\Models\Student;
use App\Models\SchoolClass;
use App\Models\TuitionFee;
use App\Models\Payment;
use App\Models\AcademicYear;
use Illuminate\Http\Request;
use Inertia\Inertia;

/**
 * Contrôleur destiné au suivi des élèves insolvables (Impayés).
 */
class DebtorController extends Controller
{
    /**
     * Affiche le tableau de bord des impayés avec filtres.
     */
    public function index(Request $request)
    {
        $currentYear = AcademicYear::where('is_current', true)->first();
        $selectedClassId = $request->query('class_id');
        
        $classes = SchoolClass::where('year_id', $currentYear?->id)->orderBy('libelle')->get();
        $tuitionFees = TuitionFee::where('year_id', $currentYear?->id)->get()->keyBy('class_level_id');
        
        $debtors = [];
        $totalSchoolDebt = 0;

        $search = $request->query('search');
        
        // Requête de base pour les élèves
        $query = Student::with(['person', 'currentClass.level'])
            ->where('is_enrolled', true);
            
        if ($selectedClassId) {
            $query->where('class_id', $selectedClassId);
        }

        if ($search) {
            $query->whereHas('person', function($q) use ($search) {
                $q->where('firstname', 'like', "%{$search}%")
                  ->orWhere('lastname', 'like', "%{$search}%");
            })->orWhere('matricule', 'like', "%{$search}%");
        }

        $students = $query->get();

        foreach ($students as $student) {
            $totalDue = 0;
            $totalPaid = Payment::where('student_id', $student->id)->sum('amount_paid');
            
            // On vérifie le tarif configuré pour sa classe/niveau
            if ($student->currentClass && $student->currentClass->level) {
                $levelId = $student->currentClass->level->id;
                $fee = $tuitionFees->get($levelId);
                if ($fee) {
                    $totalDue = $fee->amount;
                }
            }

            $remaining = max(0, $totalDue - $totalPaid);

            // S'il lui reste de l'argent à payer, on l'ajoute à la liste des impayés
            if ($remaining > 0) {
                $totalSchoolDebt += $remaining;
                $debtors[] = [
                    'id' => $student->id,
                    'matricule' => $student->matricule,
                    'name' => mb_strtoupper($student->person?->lastname) . ' ' . $student->person?->firstname,
                    'class_name' => $student->currentClass?->libelle,
                    'total_due' => $totalDue,
                    'total_paid' => $totalPaid,
                    'remaining' => $remaining,
                    'completeness_percentage' => $totalDue > 0 ? round(($totalPaid / $totalDue) * 100) : 0
                ];
            }
        }

        // Tri des impayés : Les plus grosses dettes en premier
        usort($debtors, function($a, $b) {
            return $b['remaining'] - $a['remaining'];
        });

        return Inertia::render('Financial/Debtors/Index', [
            'classes' => $classes,
            'debtors' => $debtors,
            'totalSchoolDebt' => $totalSchoolDebt,
            'filters' => [
                'class_id' => $selectedClassId,
                'search' => $search,
            ]
        ]);
    }
}
