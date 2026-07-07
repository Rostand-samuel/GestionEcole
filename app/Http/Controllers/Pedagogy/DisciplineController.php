<?php

namespace App\Http\Controllers\Pedagogy;

use App\Http\Controllers\Controller;
use App\Models\DisciplineReport;
use App\Models\Student;
use App\Models\SchoolClass;
use App\Models\Correspondence;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Auth;

/**
 * Contrôleur pour la gestion de la discipline (Avertissements, Blâmes, Rapports).
 */
class DisciplineController extends Controller
{
    /**
     * Affiche l'interface de gestion de la discipline.
     */
    public function index(Request $request)
    {
        $selectedClassId = $request->query('class_id');
        $classes = SchoolClass::orderBy('libelle')->get();
        $students = [];

        // Si une classe est sélectionnée, on charge les élèves et l'historique de leur discipline
        if ($selectedClassId) {
            $students = Student::with(['person', 'disciplineReports.teacher.person'])
                ->where('class_id', $selectedClassId)
                ->where('is_enrolled', true)
                ->get();
        }

        return Inertia::render('Pedagogy/Discipline/Index', [
            'classes' => $classes,
            'students' => $students,
            'filters' => [
                'class_id' => $selectedClassId,
            ],
            'status' => session('status')
        ]);
    }

    /**
     * Enregistre un nouveau signalement disciplinaire.
     */
    public function store(Request $request)
    {
        $request->validate([
            'student_id'             => 'required|exists:students,id',
            'report_date'            => 'required|date',
            'behavior_type'          => 'required|string|max:100',
            'severity'               => 'required|in:minor,moderate,severe',
            'description'            => 'required|string',
            'action_taken'           => 'nullable|string',
            'request_correspondence' => 'boolean',
        ]);

        $user = Auth::user();
        $teacherId = $user->person?->teacher?->id;

        $report = DisciplineReport::create([
            'student_id'   => $request->student_id,
            'reported_by'  => $teacherId,
            'report_date'  => $request->report_date,
            'behavior_type'=> $request->behavior_type,
            'severity'     => $request->severity,
            'description'  => $request->description,
            'action_taken' => $request->action_taken,
        ]);

        // Si l'enseignant demande l'envoi d'une correspondance formelle aux parents
        if ($request->boolean('request_correspondence')) {
            $student = Student::with('person')->find($request->student_id);
            $studentName = $student->person->firstname . ' ' . $student->person->lastname;

            $severityLabel = match($request->severity) {
                'severe'   => 'Grave',
                'moderate' => 'Moyenne',
                default    => 'Mineure',
            };

            Correspondence::create([
                'student_id'          => $student->id,
                'discipline_report_id'=> $report->id,
                'subject'             => "Incident disciplinaire : {$request->behavior_type} — {$studentName}",
                'content'             => "Madame, Monsieur,\n\nNous vous informons qu'un incident disciplinaire de niveau {$severityLabel} a été constaté " .
                                         "concernant votre enfant {$studentName} en date du {$request->report_date}.\n\n" .
                                         "Nature de l'incident : {$request->behavior_type}\n" .
                                         "Détails : {$request->description}\n" .
                                         ($request->action_taken ? "Mesure prise : {$request->action_taken}\n" : '') .
                                         "\nNous comptons sur votre soutien pour accompagner votre enfant dans le respect du règlement intérieur.\n\n" .
                                         "Cordialement,\n" . $user->name,
                'status'              => 'draft',
                'created_by'          => $user->id,
            ]);
        }

        $msg = $request->boolean('request_correspondence')
            ? 'Rapport disciplinaire ajouté et brouillon de correspondance créé pour les parents.'
            : 'Le rapport disciplinaire a été ajouté au dossier de l\'élève.';

        return redirect()->back()->with('status', $msg);
    }

    /**
     * Supprime ou annule une sanction/un rapport.
     */
    public function destroy(DisciplineReport $discipline)
    {
        $discipline->delete();
        return redirect()->back()->with('status', 'Le rapport disciplinaire a été supprimé.');
    }
}
