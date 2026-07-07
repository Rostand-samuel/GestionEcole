<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Modèle pour les enseignants.
 * Un enseignant est rattaché à une personne et à une section linguistique.
 */
class Teacher extends Model
{
    use HasFactory;

    protected $fillable = [
        'matricule',
        'person_id',
        'section_id',
        'is_active'
    ];

    // Conversion automatique du statut actif en booléen
    protected $casts = [
        'is_active' => 'boolean',
    ];

    /**
     * Lien vers les informations personnelles (nom, prénom, photo, etc.)
     */
    public function person()
    {
        return $this->belongsTo(Person::class);
    }

    /**
     * Section principale d'enseignement (ex: Anglophone).
     */
    public function section()
    {
        return $this->belongsTo(Section::class);
    }

    /**
     * Liste des classes dont ce professeur est le titulaire.
     */
    public function classes()
    {
        return $this->hasMany(SchoolClass::class, 'teacher_id');
    }

    /**
     * Liste des matières enseignées par ce professeur dans différentes classes.
     */
    public function classSubjects()
    {
        return $this->hasMany(ClassSubject::class);
    }

    /**
     * Emploi du temps de l'enseignant.
     */
    public function timetables()
    {
        return $this->hasMany(Timetable::class);
    }
}
