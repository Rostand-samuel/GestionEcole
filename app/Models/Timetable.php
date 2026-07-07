<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Modèle pour les emplois du temps.
 */
class Timetable extends Model
{
    use HasFactory;

    protected $fillable = [
        'class_id',
        'subject_id',
        'teacher_id',
        'day_of_week', // monday, tuesday, etc.
        'start_time',
        'end_time',
        'room',
        'year_id'
    ];

    /**
     * La classe concernée par ce créneau.
     */
    public function schoolClass()
    {
        return $this->belongsTo(SchoolClass::class, 'class_id');
    }

    /**
     * La matière enseignée.
     */
    public function subject()
    {
        return $this->belongsTo(Subject::class);
    }

    /**
     * L'enseignant qui anime le cours.
     */
    public function teacher()
    {
        return $this->belongsTo(Teacher::class);
    }

    /**
     * L'année académique rattachée.
     */
    public function academicYear()
    {
        return $this->belongsTo(AcademicYear::class, 'year_id');
    }
}
