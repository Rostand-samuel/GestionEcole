<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Modèle pour les matières scolaires.
 */
class Subject extends Model
{
    use HasFactory;

    protected $fillable = [
        'libelle',
        'code',
        'coefficient',
        'grading_type' // alpha, french, numeric
    ];

    /**
     * Une matière peut être enseignée dans plusieurs classes.
     */
    public function classes()
    {
        return $this->belongsToMany(SchoolClass::class, 'class_subject', 'subject_id', 'class_id')
                    ->withPivot('teacher_id');
    }

    /**
     * Liste des notes enregistrées pour cette matière.
     */
    public function grades()
    {
        return $this->hasMany(Grade::class);
    }

    /**
     * Créneaux d'emploi du temps associés à cette matière.
     */
    public function timetables()
    {
        return $this->hasMany(Timetable::class);
    }

    /**
     * Supports pédagogiques associés à cette matière.
     */
    public function resources()
    {
        return $this->hasMany(AcademicResource::class);
    }
}
