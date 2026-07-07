<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Modèle pour les sections linguistiques (Anglophone, Francophone, Bilingue)
 */
class Section extends Model
{
    use HasFactory;

    protected $fillable = [
        'libelle',
        'description',
        'is_active'
    ];

    /**
     * Une section peut avoir plusieurs classes.
     */
    public function classes()
    {
        return $this->hasMany(SchoolClass::class);
    }

    /**
     * Plusieurs enseignants peuvent être rattachés à une section spécifique.
     */
    public function teachers()
    {
        return $this->hasMany(Teacher::class);
    }
}
