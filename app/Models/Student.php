<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Models\Correspondence;

/**
 * Modèle pour les élèves.
 * Un élève est rattaché à une personne, une classe et une année académique.
 */
class Student extends Model
{
    use HasFactory;

    protected $fillable = [
        'matricule',
        'student_type',
        'person_id',
        'class_id',
        'year_id',
        'is_enrolled',
        'registration_paid',
        'enrollment_date',
        'previous_school',
        'previous_school_city',
        'residence_neighborhood'
    ];

    protected $casts = [
        'is_enrolled' => 'boolean',
        'registration_paid' => 'boolean',
        'enrollment_date' => 'date',
    ];

    /**
     * Lien vers les informations personnelles (biodata).
     */
    public function person()
    {
        return $this->belongsTo(Person::class);
    }

    /**
     * Classe actuelle de l'élève.
     */
    public function currentClass()
    {
        return $this->belongsTo(SchoolClass::class, 'class_id');
    }

    /**
     * Année académique d'inscription.
     */
    public function academicYear()
    {
        return $this->belongsTo(AcademicYear::class, 'year_id');
    }

    /**
     * Les parents de l'élève.
     */
    public function parents()
    {
        return $this->belongsToMany(SchoolParent::class, 'parent_student', 'student_id', 'parent_id')
                    ->withPivot('is_primary_contact');
    }

    /**
     * Historique des notes de l'élève.
     */
    public function grades()
    {
        return $this->hasMany(Grade::class);
    }

    /**
     * Bulletins numériques générés pour l'élève.
     */
    public function reportCards()
    {
        return $this->hasMany(ReportCard::class);
    }

    /**
     * Signalements disciplinaires.
     */
    public function disciplineReports()
    {
        return $this->hasMany(DisciplineReport::class);
    }

    /**
     * Historique des présences.
     */
    public function attendances()
    {
        return $this->hasMany(Attendance::class);
    }

    /**
     * Correspondances formelles (lettres de l'école).
     */
    public function correspondences()
    {
        return $this->hasMany(Correspondence::class);
    }
}
