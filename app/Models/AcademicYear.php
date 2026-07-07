<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Modèle pour les années académiques (ex: 2024-2025)
 * C'est la table centrale pour filtrer les données par période.
 */
class AcademicYear extends Model
{
    use HasFactory;

    // Nom de la table précisé car personnalisé dans SQL
    protected $table = 'years';

    protected $fillable = [
        'libelle',
        'is_current',
        'start_date',
        'end_date',
        'is_closed'
    ];

    /**
     * Une année académique contient plusieurs classes.
     */
    public function classes()
    {
        return $this->hasMany(SchoolClass::class, 'year_id');
    }

    /**
     * Une année contient plusieurs périodes de notation (trimestres, etc.)
     */
    public function gradingPeriods()
    {
        return $this->hasMany(GradingPeriod::class, 'year_id');
    }
}
