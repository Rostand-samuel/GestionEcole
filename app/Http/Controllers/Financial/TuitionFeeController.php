<?php

namespace App\Http\Controllers\Financial;

use App\Http\Controllers\Controller;
use App\Models\TuitionFee;
use App\Models\Level;
use App\Models\AcademicYear;
use Illuminate\Http\Request;
use Inertia\Inertia;

/**
 * Contrôleur pour la configuration des frais de scolarité par niveau.
 */
class TuitionFeeController extends Controller
{
    /**
     * Affiche les tarifs pour l'année en cours.
     */
    public function index()
    {
        $currentYear = AcademicYear::where('is_current', true)->first();

        // Récupérer les tarifs existants avec les informations du niveau associé
        $fees = TuitionFee::where('year_id', $currentYear?->id)
            ->where('level_type', 'level') // Simplification: on gère actuellement par Niveau
            ->get();

        // On associe manuellement le libellé du niveau car c'est une relation polymorphe simplifiée
        $levels = Level::all();
        $fees = $fees->map(function ($fee) use ($levels) {
            $level = $levels->firstWhere('id', $fee->class_level_id);
            $fee->level_name = $level ? $level->libelle : 'Inconnu';
            return $fee;
        });

        // Niveaux disponibles pour créer de nouveaux tarifs (qui n'ont pas encore de tarif fixé)
        $existingLevelIds = $fees->pluck('class_level_id')->toArray();
        $availableLevels = $levels->whereNotIn('id', $existingLevelIds)->values();

        return Inertia::render('Financial/Fees/Index', [
            'fees' => $fees,
            'availableLevels' => $availableLevels,
            'currentYear' => $currentYear,
            'status' => session('status')
        ]);
    }

    /**
     * Enregistre un nouveau tarif.
     */
    public function store(Request $request)
    {
        $currentYear = AcademicYear::where('is_current', true)->first();

        if (!$currentYear) {
            return redirect()->back()->withErrors(['error' => 'Aucune année académique active.']);
        }

        $request->validate([
            'class_level_id' => 'required|exists:levels,id',
            'amount' => 'required|numeric|min:0',
            'registration_amount' => 'nullable|numeric|min:0',
            'description' => 'required|string|max:255',
        ]);

        // Vérification de la non-existence d'un tarif pour ce niveau cette année
        $exists = TuitionFee::where('year_id', $currentYear->id)
            ->where('level_type', 'level')
            ->where('class_level_id', $request->class_level_id)
            ->exists();

        if ($exists) {
            return redirect()->back()->withErrors(['error' => 'Un tarif est déjà défini pour ce niveau. Modifiez-le plutôt que d\'en créer un nouveau.']);
        }

        TuitionFee::create([
            'class_level_id' => $request->class_level_id,
            'level_type' => 'level',
            'year_id' => $currentYear->id,
            'amount' => $request->amount,
            'registration_amount' => $request->registration_amount ?? 0,
            'description' => $request->description,
        ]);

        return redirect()->back()->with('status', 'Le tarif a été configuré avec succès !');
    }

    /**
     * Met à jour le montant d'un tarif existant.
     */
    public function update(Request $request, TuitionFee $fee)
    {
        $request->validate([
            'amount' => 'required|numeric|min:0',
            'registration_amount' => 'nullable|numeric|min:0',
            'description' => 'required|string|max:255',
        ]);

        $fee->update([
            'amount' => $request->amount,
            'registration_amount' => $request->registration_amount ?? 0,
            'description' => $request->description,
        ]);

        return redirect()->back()->with('status', 'Le tarif a été mis à jour.');
    }
}
