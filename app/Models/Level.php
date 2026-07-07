<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Modèle pour les niveaux (ex: Crèche, Moyenne Section, CM1, etc.)
 */
class Level extends Model
{
    use HasFactory;

    protected $fillable = [
        'libelle',
        'option_type', // creche, maternelle, primaire
        'order_index'
    ];

    /**
     * Un niveau (ex: CP) peut avoir plusieurs classes (CP A, CP B, etc.)
     */
    public function classes()
    {
        return $this->hasMany(SchoolClass::class);
    }
}
