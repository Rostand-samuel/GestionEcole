<?php

namespace App\Http\Controllers;

use App\Models\PharmacyActivity;
use App\Models\Student;
use App\Models\Communication;
use App\Models\CommunicationRecipient;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

/**
 * Contrôleur pour la gestion de la pharmacie scolaire.
 * Accessible aux gestionnaires de pharmacie.
 */
class PharmacyController extends Controller
{
    /**
     * Tableau de bord du gestionnaire de pharmacie.
     */
    public function index()
    {
        $user = Auth::user();

        $activities = PharmacyActivity::with(['student.person', 'student.currentClass', 'student.parents.person.user'])
            ->where('manager_id', $user->id)
            ->orderBy('incident_date', 'desc')
            ->get();

        $students = Student::with('person')
            ->where('is_enrolled', true)
            ->get();

        $stats = [
            'total_incidents'   => $activities->count(),
            'parents_notified'  => $activities->where('parent_notified', true)->count(),
            'this_month'        => $activities->where('incident_date', '>=', now()->startOfMonth())->count(),
        ];

        // Chart 1 : Incidents par mois (12 derniers mois)
        $incidentsByMonth = $activities
            ->groupBy(fn($a) => $a->incident_date->format('Y-m'))
            ->map(fn($group, $month) => [
                'month'    => \Carbon\Carbon::createFromFormat('Y-m', $month)->locale('fr')->isoFormat('MMM YY'),
                'total'    => $group->count(),
                'maladie'  => $group->where('incident_type', 'maladie')->count(),
                'blessure' => $group->where('incident_type', 'blessure')->count(),
                'allergie' => $group->where('incident_type', 'allergie')->count(),
                'autre'    => $group->whereNotIn('incident_type', ['maladie','blessure','allergie'])->count(),
            ])
            ->sortKeys()
            ->values()
            ->slice(-12)->values();

        // Chart 2 : Cas les plus fréquents par type
        $incidentsByType = $activities
            ->groupBy(fn($a) => $a->incident_type ?? 'autre')
            ->map(fn($group, $type) => [
                'type'  => ucfirst($type),
                'count' => $group->count(),
            ])
            ->sortByDesc('count')
            ->values();

        // Chart 3 : Incidents par classe
        $incidentsByClass = $activities
            ->filter(fn($a) => $a->student?->currentClass)
            ->groupBy(fn($a) => $a->student->currentClass->libelle)
            ->map(fn($group, $class) => [
                'class'    => $class,
                'total'    => $group->count(),
                'maladie'  => $group->where('incident_type', 'maladie')->count(),
                'blessure' => $group->where('incident_type', 'blessure')->count(),
                'allergie' => $group->where('incident_type', 'allergie')->count(),
                'autre'    => $group->whereNotIn('incident_type', ['maladie','blessure','allergie'])->count(),
            ])
            ->sortByDesc('total')
            ->values();

        return Inertia::render('Pharmacy/Dashboard', [
            'activities'       => $activities,
            'stats'            => $stats,
            'students'         => $students,
            'incidentsByMonth' => $incidentsByMonth,
            'incidentsByType'  => $incidentsByType,
            'incidentsByClass' => $incidentsByClass,
        ]);
    }

    /**
     * Enregistre un incident de pharmacie et notifie les parents via l'inbox.
     */
    public function store(Request $request)
    {
        $request->validate([
            'student_id'       => 'nullable|exists:students,id',
            'incident_date'    => 'required|date',
            'incident_type'    => 'required|string',
            'description'      => 'required|string',
            'medication_given' => 'nullable|string',
            'notify_parent'    => 'boolean',
        ]);

        $pharmacyUser = Auth::user();
        $notifyParent = $request->boolean('notify_parent');
        $sentToInbox  = false;

        // Si un élève est concerné et qu'on notifie les parents
        if ($notifyParent && $request->student_id) {
            $student = Student::with(['person', 'parents'])->find($request->student_id);

            if ($student && $student->parents->count() > 0) {
                // Créer le message dans le système de communication
                $subject = "🏥 Incident Pharmacie : {$student->person->firstname} {$student->person->lastname}";
                $message = "Un incident de santé a été enregistré pour votre enfant " .
                    "{$student->person->firstname} {$student->person->lastname} " .
                    "le " . date('d/m/Y', strtotime($request->incident_date)) . ".\n\n" .
                    "Type : {$request->incident_type}\n" .
                    "Description : {$request->description}" .
                    ($request->medication_given ? "\n\nMédicament(s) administré(s) : {$request->medication_given}" : "");

                $comm = Communication::create([
                    'sender_id'          => $pharmacyUser->id,
                    'recipient_type'     => 'specific_parents',
                    'subject'            => $subject,
                    'message'            => $message,
                    'communication_type' => 'pharmacie',
                    'is_sent'            => true,
                    'sent_date'          => now(),
                ]);

                // Envoyer à tous les parents de l'élève
                foreach ($student->parents as $parent) {
                    CommunicationRecipient::create([
                        'communication_id' => $comm->id,
                        'parent_id'        => $parent->id,
                        'is_read'          => false,
                    ]);
                }

                $sentToInbox = true;
            }
        }

        PharmacyActivity::create([
            'manager_id'       => $pharmacyUser->id,
            'student_id'       => $request->student_id,
            'incident_date'    => $request->incident_date,
            'incident_type'    => $request->incident_type,
            'description'      => $request->description,
            'medication_given' => $request->medication_given,
            'parent_notified'  => $notifyParent && $sentToInbox,
            'sent_to_inbox'    => $sentToInbox,
        ]);

        $msg = 'Incident enregistré.';
        if ($sentToInbox) {
            $msg .= ' Notification envoyée aux parents dans leur messagerie.';
        }

        return redirect()->back()->with('success', $msg);
    }

    /**
     * Supprime un incident.
     */
    public function destroy(PharmacyActivity $pharmacyActivity)
    {
        if ($pharmacyActivity->manager_id !== Auth::id()) {
            abort(403);
        }
        $pharmacyActivity->delete();
        return redirect()->back()->with('success', 'Incident supprimé.');
    }
}
