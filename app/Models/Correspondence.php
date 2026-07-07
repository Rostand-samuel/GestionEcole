<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Modèle pour les correspondances formelles (lettres aux parents).
 */
class Correspondence extends Model
{
    use HasFactory;

    protected $fillable = [
        'student_id',
        'discipline_report_id',
        'subject',
        'content',
        'status', // draft, sent, acknowledged
        'sent_date',
        'acknowledged_date',
        'created_by'
    ];

    protected $casts = [
        'sent_date' => 'date',
        'acknowledged_date' => 'date',
    ];

    /**
     * L'élève concerné.
     */
    public function student()
    {
        return $this->belongsTo(Student::class);
    }

    /**
     * Le signalement disciplinaire à l'origine de cette correspondance.
     */
    public function disciplineReport()
    {
        return $this->belongsTo(DisciplineReport::class);
    }

    /**
     * L'utilisateur (admin ou enseignant) ayant créé la lettre.
     */
    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}
