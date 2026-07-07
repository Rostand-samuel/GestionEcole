<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Modèle central pour les informations personnelles.
 * Tous les acteurs (profs, élèves, parents, admins) sont reliés à cette table.
 */
class Person extends Model
{
    use HasFactory;

    protected $table = 'persons';

    protected $fillable = [
        'user_id',
        'firstname',
        'lastname',
        'phone',
        'address',
        'gender',
        'birth_date',
        'photo'
    ];

    /**
     * Une personne peut être reliée à un compte utilisateur.
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Si la personne est un enseignant.
     */
    public function teacher()
    {
        return $this->hasOne(Teacher::class);
    }

    /**
     * Si la personne est un élève.
     */
    public function student()
    {
        return $this->hasOne(Student::class);
    }

    /**
     * Si la personne est un parent.
     */
    public function parent()
    {
        return $this->hasOne(SchoolParent::class);
    }

    /**
     * Si la personne fait partie du personnel administratif.
     */
    public function staff()
    {
        return $this->hasOne(NonTeachingStaff::class);
    }

    /**
     * Accesseur pour obtenir le nom complet.
     */
    public function getFullNameAttribute()
    {
        return "{$this->firstname} {$this->lastname}";
    }
}
