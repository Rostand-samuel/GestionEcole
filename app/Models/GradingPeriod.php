<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Modèle pour les périodes de notation (ex: Trimestre 1, Semestre 2).
 */
class GradingPeriod extends Model
{
    use HasFactory;

    protected $fillable = [
        'year_id',
        'libelle',
        'start_date',
        'end_date',
        'is_closed'
    ];

    protected $casts = [
        'start_date' => 'date',
        'end_date' => 'date',
        'is_closed' => 'boolean',
    ];

    /**
     * Une période appartient à une année académique précise.
     */
    public function academicYear()
    {
        return $this->belongsTo(AcademicYear::class, 'year_id');
    }

    /**
     * Les notes enregistrées durant cette période.
     */
    public function grades()
    {
        return $this->hasMany(Grade::class);
    }
}
