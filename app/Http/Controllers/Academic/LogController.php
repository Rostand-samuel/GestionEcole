<?php

namespace App\Http\Controllers\Academic;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use Illuminate\Http\Request;
use Inertia\Inertia;

/**
 * Contrôleur pour la visualisation des journaux d'audit.
 */
class LogController extends Controller
{
    /**
     * Affiche la liste des activités système.
     */
    public function index()
    {
        $logs = ActivityLog::with('user.person')
            ->orderBy('created_at', 'desc')
            ->paginate(100);

        return Inertia::render('Admin/Logs/Index', [
            'logs' => $logs,
        ]);
    }
}
