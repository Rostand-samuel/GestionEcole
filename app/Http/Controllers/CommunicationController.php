<?php

namespace App\Http\Controllers;

use App\Models\Communication;
use App\Models\SchoolClass;
use App\Models\SchoolParent;
use App\Models\AcademicYear;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

/**
 * Contrôleur pour la gestion de la communication interne.
 */
class CommunicationController extends Controller
{
    /**
     * Liste des communications envoyées (Vue Administration).
     */
    public function index()
    {
        $communications = Communication::with(['sender.person', 'targetClass'])
            ->latest()
            ->get();

        return Inertia::render('Communication/Index', [
            'communications' => $communications,
        ]);
    }

    /**
     * Formulaire pour créer une nouvelle communication.
     */
    public function create()
    {
        $classes = SchoolClass::orderBy('libelle')->get();
        return Inertia::render('Communication/Create', [
            'classes' => $classes,
        ]);
    }

    /**
     * Enregistre et diffuse une communication.
     */
    public function store(Request $request)
    {
        $request->validate([
            'subject' => 'required|string|max:200',
            'message' => 'required|string',
            'recipient_type' => 'required|in:all_parents,class',
            'class_id' => 'required_if:recipient_type,class|exists:classes,id',
        ]);

        DB::transaction(function () use ($request) {
            $communication = Communication::create([
                'sender_id' => Auth::id(),
                'recipient_type' => $request->recipient_type,
                'class_id' => $request->class_id,
                'subject' => $request->subject,
                'message' => $request->message,
                'communication_type' => 'announcement',
                'is_sent' => true,
                'sent_date' => now(),
            ]);

            // Identification des parents destinataires
            $parentIds = [];

            if ($request->recipient_type === 'all_parents') {
                $parentIds = SchoolParent::pluck('id')->toArray();
            } elseif ($request->recipient_type === 'class') {
                // Parents ayant des enfants dans cette classe
                $parentIds = DB::table('parent_student')
                    ->join('students', 'parent_student.student_id', '=', 'students.id')
                    ->where('students.class_id', $request->class_id)
                    ->distinct()
                    ->pluck('parent_id')
                    ->toArray();
            }

            // Attacher les destinataires à la communication
            $communication->recipients()->attach($parentIds);
        });

        return redirect()->route('communication.index')->with('status', 'Le message a été diffusé avec succès.');
    }

    /**
     * Boîte de réception pour les parents.
     */
    public function parentInbox()
    {
        $user = Auth::user();
        $parent = SchoolParent::where('person_id', $user->person->id)->first();

        if (!$parent) {
            abort(403, "Vous n'avez pas de profil parent.");
        }

        // Récupérer les messages adressés à ce parent
        $messages = $parent->communications()
            ->with('sender.person')
            ->orderBy('is_sent', 'desc')
            ->latest()
            ->get();

        return Inertia::render('Communication/Inbox', [
            'messages' => $messages,
        ]);
    }

    /**
     * Marquer un message comme lu.
     */
    public function markAsRead(Communication $communication)
    {
        $user = Auth::user();
        $parent = SchoolParent::where('person_id', $user->person->id)->first();

        $communication->recipients()->updateExistingPivot($parent->id, [
            'is_read' => true,
            'read_date' => now(),
        ]);

        return redirect()->back();
    }

    /**
     * Enregistre un message envoyé par un parent à l'administration.
     */
    public function parentStore(Request $request)
    {
        $request->validate([
            'subject' => 'required|string|max:200',
            'message' => 'required|string',
        ]);

        Communication::create([
            'sender_id' => Auth::id(),
            'recipient_type' => 'admin',
            'subject' => $request->subject,
            'message' => $request->message,
            'communication_type' => 'message',
            'is_sent' => true,
            'sent_date' => now(),
        ]);

        return redirect()->back()->with('status', 'Votre message a été envoyé à la direction.');
    }

    /**
     * Endpoint de polling pour le temps réel simulé.
     * Retourne le nombre de messages non lus et les derniers messages.
     * Appelé toutes les 30 secondes par le frontend.
     */
    public function poll()
    {
        $user   = Auth::user();
        $parent = SchoolParent::where('person_id', $user->person->id)->first();

        if (!$parent) {
            return response()->json(['unread_count' => 0, 'messages' => []]);
        }

        $unreadCount = $parent->communications()
            ->wherePivot('is_read', false)
            ->count();

        $latestMessages = $parent->communications()
            ->with('sender.person')
            ->wherePivot('is_read', false)
            ->latest()
            ->take(5)
            ->get()
            ->map(fn($m) => [
                'id'      => $m->id,
                'subject' => $m->subject,
                'from'    => ($m->sender?->person?->firstname ?? '') . ' ' . ($m->sender?->person?->lastname ?? ''),
                'date'    => $m->sent_date,
            ]);

        return response()->json([
            'unread_count' => $unreadCount,
            'messages'     => $latestMessages,
        ]);
    }
}
