<?php

namespace App\Http\Controllers\Academic;

use App\Http\Controllers\Controller;
use App\Models\Subject;
use Illuminate\Http\Request;
use Inertia\Inertia;

/**
 * Contrôleur pour la gestion du catalogue des matières.
 */
class SubjectController extends Controller
{
    /**
     * Liste des matières.
     */
    public function index()
    {
        $subjects = Subject::all();

        return Inertia::render('Academic/Subjects/Index', [
            'subjects' => $subjects,
            'status' => session('status'),
        ]);
    }

    /**
     * Enregistre une nouvelle matière.
     */
    public function store(Request $request)
    {
        $request->validate([
            'libelle' => 'required|string|max:100',
            'code' => 'nullable|string|max:20|unique:subjects,code',
            'coefficient' => 'required|numeric|min:1',
            'grading_type' => 'required|string|in:alpha,french,numeric',
        ]);

        Subject::create($request->all());

        return redirect()->back()->with('status', 'Matière créée avec succès !');
    }

    /**
     * Met à jour une matière.
     */
    public function update(Request $request, Subject $subject)
    {
        $request->validate([
            'libelle' => 'required|string|max:100',
            'code' => 'nullable|string|max:20|unique:subjects,code,' . $subject->id,
            'coefficient' => 'required|numeric|min:1',
            'grading_type' => 'required|string|in:alpha,french,numeric',
        ]);

        $subject->update($request->all());

        return redirect()->back()->with('status', 'Matière mise à jour !');
    }

    /**
     * Supprime une matière.
     */
    public function destroy(Subject $subject)
    {
        $subject->delete();
        return redirect()->back()->with('status', 'Matière supprimée.');
    }
}
