<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Modèle pour les activités de la pharmacie scolaire.
 */
class PharmacyActivity extends Model
{
    use HasFactory;

    protected $fillable = [
        'manager_id',
        'student_id',
        'incident_date',
        'incident_type',
        'description',
        'medication_given',
        'parent_notified',
        'sent_to_inbox',
    ];

    protected $casts = [
        'incident_date' => 'date',
        'parent_notified' => 'boolean',
        'sent_to_inbox' => 'boolean',
    ];

    public function manager()
    {
        return $this->belongsTo(User::class, 'manager_id');
    }

    public function student()
    {
        return $this->belongsTo(Student::class);
    }
}
