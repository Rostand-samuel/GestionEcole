<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Modèle pour les notes (résultats scolaires).
 */
class Grade extends Model
{
    use HasFactory;

    protected $fillable = [
        'student_id',
        'subject_id',
        'class_subject_id',
        'grading_period_id',
        'score_value',
        'alpha_grade',
        'french_grade',
        'appreciation',
        'recorded_by'
    ];

    /**
     * L'élève qui a reçu cette note.
     */
    public function student()
    {
        return $this->belongsTo(Student::class);
    }

    /**
     * La matière concernée.
     */
    public function subject()
    {
        return $this->belongsTo(Subject::class);
    }

    /**
     * Le contexte de classe/matière/professeur.
     */
    public function classSubject()
    {
        return $this->belongsTo(ClassSubject::class);
    }

    /**
     * La période (trimestre/semestre) de la note.
     */
    public function gradingPeriod()
    {
        return $this->belongsTo(GradingPeriod::class);
    }

    /**
     * L'enseignant qui a enregistré la note.
     */
    public function teacher()
    {
        return $this->belongsTo(Teacher::class, 'recorded_by');
    }
}
