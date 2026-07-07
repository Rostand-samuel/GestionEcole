<?php

namespace App\Http\Controllers\Academic;

use App\Http\Controllers\Controller;
use App\Models\Level;
use App\Models\Section;
use Illuminate\Http\Request;
use Inertia\Inertia;

/**
 * Contrôleur pour la gestion des niveaux pédagogiques (ex: SIL, CP, CM2).
 */
class LevelController extends Controller
{
    /**
     * Liste des niveaux.
     */
    public function index()
    {
        // On récupère les niveaux avec leurs sections liées
        $levels = Level::all();
        $sections = Section::where('is_active', true)->get();

        return Inertia::render('Academic/Levels/Index', [
            'levels' => $levels,
            'sections' => $sections,
            'status' => session('status'),
        ]);
    }

    /**
     * Enregistre un nouveau niveau.
     */
    public function store(Request $request)
    {
        $request->validate([
            'libelle' => 'required|string|max:100|unique:levels,libelle',
            'type_cycle' => 'required|string', // crèche, maternelle, primaire
            'ordre' => 'required|integer',
        ]);

        Level::create($request->all());

        return redirect()->back()->with('status', 'Niveau créé avec succès !');
    }

    /**
     * Met à jour un niveau.
     */
    public function update(Request $request, Level $level)
    {
        $request->validate([
            'libelle' => 'required|string|max:100|unique:levels,libelle,' . $level->id,
            'type_cycle' => 'required|string',
            'ordre' => 'required|integer',
        ]);

        $level->update($request->all());

        return redirect()->back()->with('status', 'Niveau mis à jour !');
    }

    /**
     * Supprime un niveau.
     */
    public function destroy(Level $level)
    {
        $level->delete();
        return redirect()->back()->with('status', 'Niveau supprimé.');
    }
}
