<?php

namespace App\Http\Controllers\Financial;

use App\Http\Controllers\Controller;
use App\Models\Payment;
use App\Models\Student;
use App\Models\TuitionFee;
use App\Models\AcademicYear;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;

/**
 * Contrôleur "Caisse" pour la gestion des paiements.
 */
class PaymentController extends Controller
{
    /**
     * Affiche l'historique récent des paiements (Journal de Caisse).
     */
    public function index()
    {
        $currentYear = AcademicYear::where('is_current', true)->first();

        // Récent paiements (les 50 derniers, qu'on filtrera plus finement plus tard)
        $recentPayments = Payment::with(['student.person', 'student.currentClass', 'receiver'])
            ->orderBy('created_at', 'desc')
            ->take(50)
            ->get();

        return Inertia::render('Financial/Payments/Index', [
            'recentPayments' => $recentPayments,
            'currentYear' => $currentYear,
            'status' => session('status')
        ]);
    }

    /**
     * Interface de type "Point de Vente" (Caisse) pour encaisser un élève.
     */
    public function create()
    {
        $currentYear = AcademicYear::where('is_current', true)->first();

        // Pour simplifier l'auto-complétion côté React, on charge les élèves de l'année
        $students = Student::with(['person', 'currentClass.level'])
            ->where('is_enrolled', true)
            ->get();

        // On charge aussi tous les tarifs de scolarité associés aux niveaux
        $tuitionFees = TuitionFee::where('year_id', $currentYear?->id)->get()->keyBy('class_level_id');

        // On calcule l'état financier actuel de chaque élève (Solde glissant)
        $financialState = [];
        foreach ($students as $student) {
            $totalDue = 0;
            $totalPaid = Payment::where('student_id', $student->id)->sum('amount_paid');
            
            // Calcul du dû via le niveau de la classe
            if ($student->currentClass && $student->currentClass->level) {
                $levelId = $student->currentClass->level->id;
                $fee = $tuitionFees->get($levelId);
                if ($fee) {
                    $totalDue = $fee->amount;
                }
            }

            $financialState[$student->id] = [
                'totalDue' => $totalDue,
                'totalPaid' => $totalPaid,
                'remaining' => max(0, $totalDue - $totalPaid),
                'hasConfiguredFee' => $totalDue > 0
            ];
        }

        return Inertia::render('Financial/Payments/Create', [
            'students' => $students,
            'financialState' => $financialState,
            'currentYear' => $currentYear,
        ]);
    }

    /**
     * Enregistre officiellement un paiement (Encaissement).
     */
    public function store(Request $request)
    {
        $request->validate([
            'student_id' => 'required|exists:students,id',
            'amount' => 'required|numeric|min:100', // Minimum 100 Francs D'encaissement par ex
            'payment_method' => 'required|string|in:cash,check,bank_transfer,online',
            'reference' => 'nullable|string|max:100',
        ]);

        // Génération automatique d'un numéro de reçu unique (Receipt Number)
        $receiptNumber = 'REC-' . date('Ymd') . '-' . strtoupper(Str::random(5));

        $currentYear = AcademicYear::where('is_current', true)->first();

        $payment = Payment::create([
            'student_id' => $request->student_id,
            'year_id' => $currentYear->id,
            'amount_paid' => $request->amount,
            'payment_date' => now(),
            'payment_method' => $request->payment_method,
            'reference' => $receiptNumber, // Saving receipt number here since receipt_number column does not exist
            'received_by' => Auth::id(),
            'notes' => 'Paiement enregistré via le Point de Vente.'
        ]);

        return redirect()->route('financial.payments.index')->with('status', 'Paiement encaissé avec succès. Reçu généré : ' . $receiptNumber);
    }

    /**
     * Génère et télécharge le reçu en PDF.
     */
    public function downloadReceipt(Payment $payment)
    {
        $currentYear = AcademicYear::where('is_current', true)->first();
        $payment->load(['student.person', 'student.currentClass', 'student.parents.person', 'receiver']);

        $parent = $payment->student->parents->first();
        $parentName = $parent && $parent->person 
            ? ($parent->person->firstname . ' ' . $parent->person->lastname) 
            : 'N/A';

        $pdf = \Barryvdh\DomPDF\Facade\Pdf::loadView('pdf.receipt', [
            'payment' => $payment,
            'currentYear' => $currentYear,
            'parentName' => $parentName
        ]);

        return $pdf->download('Recu_Caisse_' . $payment->reference . '.pdf');
    }
}
