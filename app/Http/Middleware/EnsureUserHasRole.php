<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Middleware pour sécuriser les routes en fonction du rôle de l'utilisateur.
 */
class EnsureUserHasRole
{
    /**
     * Gère une requête entrante.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     * @param  string  ...$roles  Liste des rôles autorisés (ex: directeur, enseignant)
     */
    public function handle(Request $request, Closure $next, ...$roles): Response
    {
        // 1. Vérifier si l'utilisateur est connecté
        if (!$request->user()) {
            return redirect()->route('login');
        }

        // 2. Vérifier si le rôle de l'utilisateur est présent dans la liste des rôles autorisés
        if (!in_array($request->user()->role, $roles)) {
            // Si l'accès est refusé, on renvoie une erreur 403 (Interdit)
            // ou on peut rediriger vers le dashboard spécifique de l'utilisateur
            abort(403, "Vous n'avez pas l'autorisation d'accéder à cette page.");
        }

        return $next($request);
    }
}
