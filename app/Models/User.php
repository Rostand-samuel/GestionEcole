<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

/**
 * Modèle Utilisateur personnalisé pour le projet GestionEcole.
 * Gère l'authentification et les rôles.
 */
class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    /**
     * Les attributs pouvant être assignés massivement.
     */
    protected $fillable = [
        'username',
        'email',
        'password',
        'role',
        'is_active',
        'last_login',
    ];

    /**
     * Les attributs ajoutés dynamiquement à la sérialisation.
     */
    protected $appends = ['name'];

    /**
     * Les attributs cachés pour la sérialisation.
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Conversion des types d'attributs.
     */
    protected $casts = [
        'email_verified_at' => 'datetime',
        'password' => 'hashed',
        'is_active' => 'boolean',
        'last_login' => 'datetime',
    ];

    /**
     * Relation vers les informations personnelles.
     */
    public function person()
    {
        return $this->hasOne(Person::class);
    }

    /**
     * Récupère le nom complet (prénom + nom) si disponible.
     */
    public function getNameAttribute()
    {
        if ($this->relationLoaded('person') && $this->person) {
            return $this->person->firstname . ' ' . $this->person->lastname;
        }
        $person = $this->person;
        if ($person) {
            return $person->firstname . ' ' . $person->lastname;
        }
        return $this->username;
    }

    // --- Helpers de Rôles ---

    public function isDirecteur() { return $this->role === 'directeur'; }
    public function isEnseignant() { return $this->role === 'enseignant'; }
    public function isParent() { return $this->role === 'parent'; }
    public function isEleve() { return $this->role === 'eleve'; }
    public function isAdminPersonnel() { return $this->role === 'admin_personnel'; }
    public function isComptable() { return $this->role === 'comptable'; }
    public function isGestionnaireCantine() { return $this->role === 'gestionnaire_cantine'; }
    public function isGestionnairePharmacien() { return $this->role === 'gestionnaire_pharmacie'; }

    /**
     * Vérifie si l'utilisateur a un rôle de gestionnaire (cantine ou pharmacie).
     */
    public function isManager(): bool
    {
        return in_array($this->role, ['gestionnaire_cantine', 'gestionnaire_pharmacie']);
    }

    /**
     * Détermine la route de redirection par défaut selon le rôle de l'utilisateur.
     */
    public function getHomePath()
    {
        return match($this->role) {
            'directeur'               => '/dashboard',
            'enseignant'              => '/pedagogy/teacher/classes',
            'parent'                  => '/portal/dashboard',
            'admin_personnel'         => '/dashboard',
            'gestionnaire_cantine'    => '/canteen/dashboard',
            'gestionnaire_pharmacie'  => '/pharmacy/dashboard',
            default                   => '/dashboard',
        };
    }
}
