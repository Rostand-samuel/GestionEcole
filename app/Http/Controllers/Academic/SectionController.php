<?php

namespace App\Http\Controllers\Academic;

use App\Http\Controllers\Controller;
use App\Models\Section;
use Illuminate\Http\Request;
use Inertia\Inertia;

/**
 * Contrôleur pour la gestion des sections linguistiques.
 * Accessible uniquement par le Directeur.
 */
class SectionController extends Controller
{
    /**
     * Affiche la liste des sections.
     */
    public function index()
    {
        $sections = Section::all();

        return Inertia::render('Academic/Sections/Index', [
            'sections' => $sections,
            'status' => session('status'),
        ]);
    }

    /**
     * Affiche les détails d'une section (ses salles de classe).
     */
    public function show(Section $section)
    {
        $section->load(['classes.level']);

        return Inertia::render('Academic/Sections/Show', [
            'section' => $section,
        ]);
    }

    /**
     * Enregistre une nouvelle section.
     */
    public function store(Request $request)
    {
        $request->validate([
            'libelle' => 'required|string|max:50|unique:sections,libelle',
            'description' => 'nullable|string',
        ]);

        Section::create([
            'libelle' => $request->libelle,
            'description' => $request->description,
            'is_active' => true,
        ]);

        return redirect()->back()->with('status', 'Section créée avec succès !');
    }

    /**
     * Met à jour une section existante.
     */
    public function update(Request $request, Section $section)
    {
        $request->validate([
            'libelle' => 'required|string|max:50|unique:sections,libelle,' . $section->id,
            'description' => 'nullable|string',
            'is_active' => 'required|boolean',
        ]);

        $section->update($request->only('libelle', 'description', 'is_active'));

        return redirect()->back()->with('status', 'Section mise à jour !');
    }

    /**
     * Désactive ou supprime une section.
     */
    public function destroy(Section $section)
    {
        // On préfère souvent désactiver pour garder l'intégrité des données historiques
        $section->update(['is_active' => false]);

        return redirect()->back()->with('status', 'Section désactivée.');
    }
}
