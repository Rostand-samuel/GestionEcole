<?php

namespace App\Http\Controllers\Academic;

use App\Http\Controllers\Controller;
use App\Models\SchoolClass;
use App\Models\Level;
use App\Models\Section;
use App\Models\AcademicYear;
use App\Models\Teacher;
use Illuminate\Http\Request;
use Inertia\Inertia;

/**
 * Contrôleur pour la gestion des classes physiques.
 */
class SchoolClassController extends Controller
{
    /**
     * Liste des classes de l'année en cours.
     */
    public function index()
    {
        // On récupère l'année en cours (is_current = true)
        $currentYear = AcademicYear::where('is_current', true)->first();

        $classes = SchoolClass::with(['level', 'section', 'teacher.person'])
            ->where('year_id', $currentYear?->id)
            ->get();

        $levels = Level::all();
        $sections = Section::where('is_active', true)->get();
        $teachers = Teacher::with('person')->get();

        return Inertia::render('Academic/Classes/Index', [
            'classes' => $classes,
            'levels' => $levels,
            'sections' => $sections,
            'teachers' => $teachers,
            'currentYear' => $currentYear,
            'status' => session('status'),
        ]);
    }

    /**
     * Enregistre une nouvelle classe.
     */
    public function store(Request $request)
    {
        $request->validate([
            'libelle' => 'required|string|max:100',
            'level_id' => 'required|exists:levels,id',
            'section_id' => 'required|exists:sections,id',
            'teacher_id' => 'nullable|exists:teachers,id',
            'year_id' => 'required|exists:years,id',
        ]);

        SchoolClass::create($request->all());

        return redirect()->back()->with('status', 'Classe créée avec succès !');
    }

    /**
     * Met à jour une classe.
     */
    public function update(Request $request, SchoolClass $schoolClass)
    {
        $request->validate([
            'libelle' => 'required|string|max:100',
            'level_id' => 'required|exists:levels,id',
            'section_id' => 'required|exists:sections,id',
            'teacher_id' => 'nullable|exists:teachers,id',
        ]);

        $schoolClass->update($request->all());

        return redirect()->back()->with('status', 'Classe mise à jour !');
    }

    /**
     * Supprime une classe.
     */
    public function destroy(SchoolClass $schoolClass)
    {
        $schoolClass->delete();
        return redirect()->back()->with('status', 'Classe supprimée.');
    }
}
