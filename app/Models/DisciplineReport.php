<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Modèle pour les signalements disciplinaires.
 */
class DisciplineReport extends Model
{
    use HasFactory;

    protected $fillable = [
        'student_id',
        'reported_by',
        'report_date',
        'behavior_type',
        'severity',
        'description',
        'action_taken'
    ];

    protected $casts = [
        'report_date' => 'date',
    ];

    /**
     * L'élève concerné par le signalement.
     */
    public function student()
    {
        return $this->belongsTo(Student::class);
    }

    /**
     * L'enseignant ayant effectué le signalement.
     */
    public function teacher()
    {
        return $this->belongsTo(Teacher::class, 'reported_by');
    }

    /**
     * Correspondances (lettres aux parents) liées à ce signalement.
     */
    public function correspondences()
    {
        return $this->hasMany(Correspondence::class);
    }
}
