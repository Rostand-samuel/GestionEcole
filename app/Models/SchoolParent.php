<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Modèle pour les parents ou tuteurs d'élèves.
 */
class SchoolParent extends Model
{
    use HasFactory;

    protected $table = 'parents';

    protected $fillable = [
        'person_id',
        'profession',
        'is_tutor'
    ];

    protected $casts = [
        'is_tutor' => 'boolean',
    ];

    /**
     * Lien vers les informations personnelles (biodata).
     */
    public function person()
    {
        return $this->belongsTo(Person::class);
    }

    /**
     * Les enfants (élèves) rattachés à ce parent.
     */
    public function students()
    {
        return $this->belongsToMany(Student::class, 'parent_student', 'parent_id', 'student_id')
                    ->withPivot('is_primary_contact');
    }

    /**
     * Demandes de changement de classe effectuées par le parent.
     */
    public function classChangeRequests()
    {
        return $this->hasMany(ClassChangeRequest::class, 'parent_id');
    }

    /**
     * Les messages adressés à ce parent.
     */
    public function communications()
    {
        return $this->belongsToMany(Communication::class, 'communication_recipients', 'parent_id', 'communication_id')
                    ->withPivot('is_read', 'read_date');
    }
}
