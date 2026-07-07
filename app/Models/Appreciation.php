<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Modèle pour les appréciations globales sur les bulletins.
 */
class Appreciation extends Model
{
    use HasFactory;

    protected $fillable = [
        'student_id',
        'grading_period_id',
        'teacher_appreciation',
        'principal_appreciation',
        'general_comment',
        'created_by'
    ];

    /**
     * L'élève concerné.
     */
    public function student()
    {
        return $this->belongsTo(Student::class);
    }

    /**
     * La période de notation.
     */
    public function gradingPeriod()
    {
        return $this->belongsTo(GradingPeriod::class);
    }

    /**
     * L'auteur de l'appréciation.
     */
    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}
