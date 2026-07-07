<?php

namespace App\Http\Controllers\Pedagogy;

use App\Http\Controllers\Controller;
use App\Models\AcademicResource;
use App\Models\Subject;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class AcademicResourceController extends Controller
{
    /**
     * Affiche la liste des ressources groupées par matière.
     */
    public function index(Request $request)
    {
        $classId = $request->input('class_id');
        $subjectId = $request->input('subject_id');

        $subjectsQuery = Subject::query();
        if ($subjectId) {
            $subjectsQuery->where('id', $subjectId);
        }

        $subjects = $subjectsQuery->with(['resources' => function ($query) use ($classId) {
            $query->with('schoolClass');
            if ($classId) {
                $query->where('class_id', $classId);
            }
        }])->get();

        $classes = \App\Models\SchoolClass::all();
        $allSubjects = Subject::all();

        return Inertia::render('Pedagogy/Resources/Index', [
            'subjects' => $subjects,
            'allSubjects' => $allSubjects,
            'classes' => $classes,
            'selectedClassId' => $classId,
            'selectedSubjectId' => $subjectId,
            'status' => session('status'),
        ]);
    }

    /**
     * Enregistre une nouvelle ressource (upload PDF).
     */
    public function store(Request $request)
    {
        $request->validate([
            'subject_id' => 'required|exists:subjects,id',
            'class_id' => 'nullable|exists:classes,id',
            'title' => 'required|string|max:150',
            'type' => 'required|in:textbook,exercise,manual,other',
            'file' => 'required|file|mimes:pdf|max:10240', // Max 10Mo
            'description' => 'nullable|string',
        ]);

        $path = $request->file('file')->store('resources', 'public');

        AcademicResource::create([
            'subject_id' => $request->subject_id,
            'class_id' => $request->class_id,
            'title' => $request->title,
            'type' => $request->type,
            'file_path' => $path,
            'description' => $request->description,
        ]);

        return redirect()->back()->with('status', 'Ressource ajoutée avec succès !');
    }

    /**
     * Supprime une ressource.
     */
    public function destroy(AcademicResource $resource)
    {
        // Suppression du fichier physique
        Storage::disk('public')->delete($resource->file_path);
        
        // Suppression de l'entrée en base
        $resource->delete();

        return redirect()->back()->with('status', 'Ressource supprimée.');
    }
}
