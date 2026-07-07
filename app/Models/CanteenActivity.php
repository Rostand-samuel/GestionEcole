<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Modèle pour les activités de la cantine scolaire.
 */
class CanteenActivity extends Model
{
    use HasFactory;

    protected $fillable = [
        'manager_id',
        'activity_date',
        'class_id',
        'menu',
        'total_students_served',
        'total_revenue',
        'notes',
    ];

    protected $casts = [
        'activity_date' => 'date',
        'total_revenue' => 'decimal:2',
    ];

    public function manager()
    {
        return $this->belongsTo(User::class, 'manager_id');
    }
}
