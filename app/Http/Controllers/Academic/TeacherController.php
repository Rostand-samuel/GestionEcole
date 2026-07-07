<?php

namespace App\Http\Controllers\Academic;

use App\Http\Controllers\Controller;
use App\Models\Teacher;
use App\Models\Person;
use App\Models\Section;
use App\Models\SchoolClass;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

/**
 * Contrôleur pour la gestion du corps enseignant.
 */
class TeacherController extends Controller
{
    /**
     * Liste des enseignants.
     */
    public function index(Request $request)
    {
        $query = Teacher::with(['person', 'section', 'classes']);

        // Recherche par nom ou matricule
        if ($request->search) {
            $query->whereHas('person', function($q) use ($request) {
                $q->where('firstname', 'like', "%{$request->search}%")
                  ->orWhere('lastname', 'like', "%{$request->search}%");
            })->orWhere('matricule', 'like', "%{$request->search}%");
        }

        // Filtre par section
        if ($request->section_id) {
            $query->where('section_id', $request->section_id);
        }

        return Inertia::render('Academic/Teachers/Index', [
            'teachers' => $query->get(),
            'sections' => Section::all(),
            'filters' => $request->only(['search', 'section_id']),
            'status' => session('status'),
        ]);
    }

    /**
     * Formulaire de création d'un enseignant.
     */
    public function create()
    {
        return Inertia::render('Academic/Teachers/Create', [
            'sections' => Section::all(),
            'classes' => SchoolClass::where('is_active', true)->get(),
        ]);
    }

    /**
     * Enregistre un nouvel enseignant.
     */
    public function store(Request $request)
    {
        $request->validate([
            'firstname' => 'required|string|max:100',
            'lastname'  => 'required|string|max:100',
            'gender' => 'required|in:M,F',
            'matricule' => 'required|string|unique:teachers,matricule',
            'section_id' => 'required|exists:sections,id',
            'titulaire_class_id' => 'nullable|exists:classes,id',
        ]);

        try {
            DB::transaction(function () use ($request) {
                // 1. Créer l'identité
                $person = Person::create([
                    'firstname' => $request->firstname,
                    'lastname'  => $request->lastname,
                    'gender' => $request->gender,
                    // Autres champs optionnels si besoin
                ]);

                // 2. Créer la fiche enseignant
                $teacher = Teacher::create([
                    'person_id' => $person->id,
                    'matricule' => $request->matricule,
                    'section_id' => $request->section_id,
                    'is_active' => true,
                ]);

                // 3. Affectation comme titulaire si demandé
                if ($request->titulaire_class_id) {
                    $class = SchoolClass::find($request->titulaire_class_id);
                    $class->teacher_id = $teacher->id;
                    $class->save();
                }
            });

            return redirect()->route('admin.teachers.index')->with('status', 'Enseignant ajouté avec succès !');

        } catch (\Exception $e) {
            return redirect()->back()->withErrors(['error' => "Erreur lors de l'ajout : " . $e->getMessage()]);
        }
    }

    /**
     * Formulaire d'édition.
     */
    public function edit(Teacher $teacher)
    {
        return Inertia::render('Academic/Teachers/Edit', [
            'teacher' => $teacher->load('person'),
            'sections' => Section::all(),
            'classes' => SchoolClass::where('is_active', true)->get(),
            'current_class' => SchoolClass::where('teacher_id', $teacher->id)->first(),
        ]);
    }

    /**
     * Mise à jour des informations.
     */
    public function update(Request $request, Teacher $teacher)
    {
        $request->validate([
            'firstname' => 'required|string|max:100',
            'lastname'  => 'required|string|max:100',
            'gender' => 'required|in:M,F',
            'matricule' => 'required|string|unique:teachers,matricule,' . $teacher->id,
            'section_id' => 'required|exists:sections,id',
            'titulaire_class_id' => 'nullable|exists:classes,id',
        ]);

        try {
            DB::transaction(function () use ($request, $teacher) {
                // Mettre à jour l'identité
                $teacher->person->update([
                    'firstname' => $request->firstname,
                    'lastname'  => $request->lastname,
                    'gender' => $request->gender,
                ]);

                // Mettre à jour la fiche enseignant
                $teacher->update([
                    'matricule' => $request->matricule,
                    'section_id' => $request->section_id,
                ]);

                // Gérer le changement de classe titulaire
                // Retirer l'ancienne affectation
                SchoolClass::where('teacher_id', $teacher->id)->update(['teacher_id' => null]);
                
                // Nouvelle affectation
                if ($request->titulaire_class_id) {
                    $class = SchoolClass::find($request->titulaire_class_id);
                    $class->teacher_id = $teacher->id;
                    $class->save();
                }
            });

            return redirect()->route('admin.teachers.index')->with('status', 'Informations mises à jour !');

        } catch (\Exception $e) {
            return redirect()->back()->withErrors(['error' => "Erreur lors de la mise à jour : " . $e->getMessage()]);
        }
    }

    /**
     * Suppression (Désactivation).
     */
    public function destroy(Teacher $teacher)
    {
        $teacher->update(['is_active' => false]);
        return redirect()->back()->with('status', 'Enseignant désactivé.');
    }
}
