<?php

namespace App\Http\Controllers;

use App\Models\CanteenActivity;
use App\Models\SchoolClass;
use App\Models\Student;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

/**
 * Contrôleur pour la gestion de la cantine scolaire.
 * Accessible aux gestionnaires de cantine.
 */
class CanteenController extends Controller
{
    /**
     * Tableau de bord du gestionnaire de cantine.
     */
    public function index()
    {
        $user = Auth::user();

        $activities = CanteenActivity::where('manager_id', $user->id)
            ->orderBy('activity_date', 'desc')
            ->get();

        $stats = [
            'total_activities'    => $activities->count(),
            'total_served'        => $activities->sum('total_students_served'),
            'total_revenue'       => $activities->sum('total_revenue'),
            'this_month_served'   => $activities->where('activity_date', '>=', now()->startOfMonth())->sum('total_students_served'),
            'last_activity_date'  => $activities->first()?->activity_date,
        ];

        // Chart 1 : Élèves servis par mois (12 derniers mois)
        $mensByMonth = $activities
            ->groupBy(fn($a) => $a->activity_date->format('Y-m'))
            ->map(fn($group, $month) => [
                'month'   => \Carbon\Carbon::createFromFormat('Y-m', $month)->locale('fr')->isoFormat('MMM YY'),
                'served'  => $group->sum('total_students_served'),
                'revenue' => (float) $group->sum('total_revenue'),
                'count'   => $group->count(),
            ])
            ->sortKeys()
            ->values()
            ->slice(-12)->values();

        // Chart 2 : Menus les plus servis (fréquence par nom de menu)
        $topMenus = $activities
            ->whereNotNull('menu')
            ->where('menu', '!=', '')
            ->groupBy(fn($a) => trim($a->menu))
            ->map(fn($group, $menu) => [
                'menu'    => strlen($menu) > 30 ? substr($menu, 0, 28) . '…' : $menu,
                'times'   => $group->count(),
                'served'  => $group->sum('total_students_served'),
            ])
            ->sortByDesc('times')
            ->values()
            ->take(10);

        // Chart 3 : Menus servis par classe (basé sur class_id enregistré)
        $classesList = SchoolClass::orderBy('libelle')->get(['id', 'libelle']);

        $menusByClass = $activities
            ->whereNotNull('class_id')
            ->groupBy('class_id')
            ->map(function ($group, $classId) use ($classesList) {
                $className = $classesList->find($classId)?->libelle ?? "Classe #{$classId}";
                return [
                    'class'  => $className,
                    'served' => $group->sum('total_students_served'),
                    'count'  => $group->count(),
                ];
            })
            ->values();

        return Inertia::render('Canteen/Dashboard', [
            'activities'   => $activities,
            'stats'        => $stats,
            'manager'      => $user,
            'mensByMonth'  => $mensByMonth,
            'topMenus'     => $topMenus,
            'menusByClass' => $menusByClass,
            'classesList'  => $classesList,
        ]);
    }

    /**
     * Enregistre une nouvelle activité de cantine.
     */
    public function store(Request $request)
    {
        $request->validate([
            'activity_date'        => 'required|date',
            'class_id'             => 'nullable|exists:classes,id',
            'menu'                 => 'nullable|string',
            'total_students_served'=> 'required|integer|min:0',
            'total_revenue'        => 'nullable|numeric|min:0',
            'notes'                => 'nullable|string',
        ]);

        CanteenActivity::create([
            'manager_id'            => Auth::id(),
            'activity_date'         => $request->activity_date,
            'class_id'              => $request->class_id,
            'menu'                  => $request->menu,
            'total_students_served' => $request->total_students_served,
            'total_revenue'         => $request->total_revenue ?? 0,
            'notes'                 => $request->notes,
        ]);

        return redirect()->back()->with('success', 'Activité de cantine enregistrée.');
    }

    /**
     * Supprime une activité.
     */
    public function destroy(CanteenActivity $canteenActivity)
    {
        if ($canteenActivity->manager_id !== Auth::id()) {
            abort(403);
        }
        $canteenActivity->delete();
        return redirect()->back()->with('success', 'Activité supprimée.');
    }
}
