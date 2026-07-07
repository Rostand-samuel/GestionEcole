<?php

namespace App\Http\Controllers\Pedagogy;

use App\Http\Controllers\Controller;
use App\Models\ExamSubject;
use App\Models\Subject;
use App\Models\SchoolClass;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class ExamSubjectController extends Controller
{
    public function index(Request $request)
    {
        $classId    = $request->input('class_id');
        $subjectId  = $request->input('subject_id');

        $query = ExamSubject::with(['subject', 'schoolClass']);

        if ($classId) {
            $query->where('class_id', $classId);
        }
        if ($subjectId) {
            $query->where('subject_id', $subjectId);
        }

        $examSubjects = $query->orderByDesc('created_at')->get();
        $classes      = SchoolClass::orderBy('libelle')->get();
        $subjects     = Subject::orderBy('libelle')->get();

        return Inertia::render('Pedagogy/ExamSubjects/Index', [
            'examSubjects'      => $examSubjects,
            'classes'           => $classes,
            'subjects'          => $subjects,
            'selectedClassId'   => $classId,
            'selectedSubjectId' => $subjectId,
            'status'            => session('status'),
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'subject_id'  => 'required|exists:subjects,id',
            'class_id'    => 'nullable|exists:classes,id',
            'title'       => 'required|string|max:200',
            'year_label'  => 'nullable|string|max:20',
            'exam_type'   => 'required|in:composition,devoir,concours,examen_officiel,autre',
            'file'        => 'required|file|mimes:pdf|max:10240',
            'description' => 'nullable|string',
        ]);

        $path = $request->file('file')->store('exam-subjects', 'public');

        ExamSubject::create([
            'subject_id'  => $request->subject_id,
            'class_id'    => $request->class_id,
            'title'       => $request->title,
            'year_label'  => $request->year_label,
            'exam_type'   => $request->exam_type,
            'file_path'   => $path,
            'description' => $request->description,
        ]);

        return redirect()->back()->with('status', 'Sujet d\'examen ajouté avec succès !');
    }

    public function destroy(ExamSubject $examSubject)
    {
        Storage::disk('public')->delete($examSubject->file_path);
        $examSubject->delete();
        return redirect()->back()->with('status', 'Sujet supprimé.');
    }
}
