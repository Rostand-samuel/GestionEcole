<?php

namespace App\Http\Controllers\Academic;

use App\Http\Controllers\Controller;
use App\Models\Student;
use App\Models\Person;
use App\Models\SchoolClass;
use App\Models\SchoolParent;
use App\Models\AcademicYear;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;

/**
 * Contrôleur pour la gestion des élèves et des inscriptions.
 */
class StudentController extends Controller
{
    /**
     * Liste des élèves inscrits.
     */
    public function index(Request $request)
    {
        $query = Student::with(['person', 'currentClass.level', 'currentClass.section']);

        // Recherche par nom ou matricule
        if ($request->search) {
            $query->whereHas('person', function($q) use ($request) {
                $q->where('firstname', 'like', "%{$request->search}%")
                  ->orWhere('lastname', 'like', "%{$request->search}%");
            })->orWhere('matricule', 'like', "%{$request->search}%");
        }

        // Filtre par classe
        if ($request->class_id) {
            $query->where('class_id', $request->class_id);
        }

        return Inertia::render('Academic/Students/Index', [
            'students' => $query->get(),
            'classes' => SchoolClass::where('is_active', true)->get(),
            'filters' => $request->only(['search', 'class_id']),
            'status' => session('status'),
        ]);
    }

    /**
     * Affiche le formulaire d'inscription.
     */
    public function create()
    {
        $classes = SchoolClass::with(['level', 'section'])->get();
        $parents = SchoolParent::with('person')->get();

        return Inertia::render('Academic/Students/Create', [
            'classes' => $classes,
            'parents' => $parents,
        ]);
    }

    /**
     * Enregistre un nouvel élève (Inscription).
     * Utilise une transaction pour garantir l'intégrité des données.
     */
    public function store(Request $request)
    {
        $request->validate([
            // Infos personnelles
            'firstname' => 'required|string|max:100',
            'lastname'  => 'required|string|max:100',
            'date_of_birth' => 'required|date',
            'place_of_birth' => 'nullable|string|max:150',
            'gender' => 'required|in:M,F',
            'address' => 'nullable|string',
            'photo' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:2048',
            
            // Inscription
            'school_class_id' => 'required|exists:classes,id',
            'matricule' => 'nullable|string|unique:students,matricule',
            'student_type' => 'required|in:nouveau,ancien',
            'previous_school' => 'required_if:student_type,nouveau|nullable|string',
            'previous_school_city' => 'required_if:student_type,nouveau|nullable|string',
            'residence_neighborhood' => 'required_if:student_type,nouveau|nullable|string',
            
            // Parent
            'is_new_parent' => 'boolean',
            'parent_id' => 'nullable|exists:parents,id',
            'parent_firstname' => 'required_if:is_new_parent,true|nullable|string|max:100',
            'parent_lastname' => 'required_if:is_new_parent,true|nullable|string|max:100',
            'parent_email' => 'required_if:is_new_parent,true|nullable|email|unique:users,email',
            'parent_phone' => 'nullable|string|max:20',
            'parent_profession' => 'nullable|string|max:100',
            'parent_gender' => 'nullable|in:M,F',
            'parent_photo' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:2048',
        ]);

        try {
            DB::transaction(function () use ($request) {
                // Handle student photo
                $photoPath = null;
                if ($request->hasFile('photo')) {
                    $photoPath = $request->file('photo')->store('photos/students', 'public');
                }

                // 1. Création de l'identité personnelle de l'élève
                $person = Person::create([
                    'firstname' => $request->firstname,
                    'lastname'  => $request->lastname,
                    'birth_date' => $request->date_of_birth,
                    'gender' => $request->gender,
                    'address' => $request->address,
                    'photo' => $photoPath,
                ]);

                // 2. Création de la fiche élève
                $student = Student::create([
                    'person_id' => $person->id,
                    'matricule' => $request->matricule ?? 'REG-' . time(),
                    'class_id' => $request->school_class_id,
                    'year_id' => AcademicYear::where('is_current', true)->first()?->id,
                    'enrollment_date' => now(),
                    'status' => 'active',
                    'student_type' => $request->student_type,
                    'previous_school' => $request->previous_school,
                    'previous_school_city' => $request->previous_school_city,
                    'residence_neighborhood' => $request->residence_neighborhood,
                ]);

                // 3. Gestion du parent
                $parentIdToAttach = null;

                if ($request->is_new_parent) {
                    // Handle parent photo
                    $parentPhotoPath = null;
                    if ($request->hasFile('parent_photo')) {
                        $parentPhotoPath = $request->file('parent_photo')->store('photos/parents', 'public');
                    }

                    // Création du compte utilisateur
                    $user = User::create([
                        'username' => 'parent_' . time(),
                        'email' => $request->parent_email,
                        'password' => Hash::make('password'),
                        'role' => 'parent',
                        'is_active' => true,
                    ]);

                    // Création des infos personnelles du parent
                    $parentPerson = Person::create([
                        'user_id' => $user->id,
                        'firstname' => $request->parent_firstname,
                        'lastname' => $request->parent_lastname,
                        'gender' => $request->parent_gender,
                        'phone' => $request->parent_phone,
                        'photo' => $parentPhotoPath,
                    ]);

                    // Création de la fiche parent
                    $newParent = SchoolParent::create([
                        'person_id' => $parentPerson->id,
                        'profession' => $request->parent_profession,
                        'is_tutor' => false,
                    ]);

                    $parentIdToAttach = $newParent->id;
                } else {
                    $parentIdToAttach = $request->parent_id;
                }

                // 4. Liaison avec le parent
                if ($parentIdToAttach) {
                    $student->parents()->attach($parentIdToAttach, ['is_primary_contact' => true]);
                }
            });

            return redirect()->route('admin.students.index')->with('status', 'Élève inscrit avec succès !');

        } catch (\Exception $e) {
            return redirect()->back()->withErrors(['error' => "Erreur lors de l'inscription : " . $e->getMessage()]);
        }
    }

    /**
     * Affiche les détails d'un élève.
     */
    public function show(Student $student)
    {
        return Inertia::render('Academic/Students/Show', [
            'student' => $student->load(['person', 'currentClass.level', 'parents.person.user']),
        ]);
    }

    /**
     * Affiche le formulaire de modification.
     */
    public function edit(Student $student)
    {
        $classes = SchoolClass::with(['level', 'section'])->get();
        $parents = SchoolParent::with('person')->get();
        $currentParentId = $student->parents()->wherePivot('is_primary_contact', true)->first()?->id;

        return Inertia::render('Academic/Students/Edit', [
            'student' => $student->load('person'),
            'currentParentId' => $currentParentId,
            'classes' => $classes,
            'parents' => $parents,
        ]);
    }

    /**
     * Met à jour les informations d'un élève.
     */
    public function update(Request $request, Student $student)
    {
        $request->validate([
            'firstname' => 'required|string|max:100',
            'lastname'  => 'required|string|max:100',
            'date_of_birth' => 'required|date',
            'place_of_birth' => 'nullable|string|max:150',
            'gender' => 'required|in:M,F',
            'address' => 'nullable|string',
            'photo' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:2048',
            'school_class_id' => 'required|exists:classes,id',
            'matricule' => 'required|string|unique:students,matricule,' . $student->id,
            'student_type' => 'required|in:nouveau,ancien',
            'previous_school' => 'required_if:student_type,nouveau|nullable|string',
            'previous_school_city' => 'required_if:student_type,nouveau|nullable|string',
            'residence_neighborhood' => 'required_if:student_type,nouveau|nullable|string',
            'parent_id' => 'nullable|exists:parents,id',
        ]);

        try {
            DB::transaction(function () use ($request, $student) {
                $photoPath = $student->person->photo;
                if ($request->hasFile('photo')) {
                    $photoPath = $request->file('photo')->store('photos/students', 'public');
                }

                $student->person->update([
                    'firstname' => $request->firstname,
                    'lastname'  => $request->lastname,
                    'birth_date' => $request->date_of_birth,
                    'gender' => $request->gender,
                    'address' => $request->address,
                    'photo' => $photoPath,
                ]);

                $student->update([
                    'matricule' => $request->matricule,
                    'class_id' => $request->school_class_id,
                    'student_type' => $request->student_type,
                    'previous_school' => $request->previous_school,
                    'previous_school_city' => $request->previous_school_city,
                    'residence_neighborhood' => $request->residence_neighborhood,
                ]);

                if ($request->parent_id) {
                    $student->parents()->sync([$request->parent_id => ['is_primary_contact' => true]]);
                } else {
                    $student->parents()->detach();
                }
            });

            return redirect()->route('admin.students.index')->with('status', 'Élève mis à jour avec succès !');

        } catch (\Exception $e) {
            return redirect()->back()->withErrors(['error' => "Erreur lors de la mise à jour : " . $e->getMessage()]);
        }
    }

    /**
     * Supprime un élève.
     */
    public function destroy(Student $student)
    {
        try {
            DB::transaction(function () use ($student) {
                $student->parents()->detach();
                $person = $student->person;
                $student->delete();
                if ($person) {
                    $person->delete();
                }
            });
            return redirect()->route('admin.students.index')->with('status', 'Élève supprimé avec succès.');
        } catch (\Exception $e) {
            return redirect()->back()->withErrors(['error' => "Erreur lors de la suppression : " . $e->getMessage()]);
        }
    }
}

