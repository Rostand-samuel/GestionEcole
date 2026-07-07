<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Modèle pour le personnel non enseignant (administratif, surveillants, etc.).
 */
class NonTeachingStaff extends Model
{
    use HasFactory;

    protected $table = 'non_teaching_staff';

    protected $fillable = [
        'person_id',
        'role_name',
        'is_active'
    ];

    protected $casts = [
        'is_active' => 'boolean',
    ];

    /**
     * Lien vers les informations personnelles (biodata).
     */
    public function person()
    {
        return $this->belongsTo(Person::class);
    }
}
