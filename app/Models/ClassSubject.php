<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Modèle pour l'attribution des matières aux classes.
 * Définit quel enseignant s'occupe de quelle matière pour une classe donnée.
 */
class ClassSubject extends Model
{
    use HasFactory;

    protected $table = 'class_subject';

    protected $fillable = [
        'class_id',
        'subject_id',
        'teacher_id'
    ];

    /**
     * La classe concernée.
     */
    public function schoolClass()
    {
        return $this->belongsTo(SchoolClass::class, 'class_id');
    }

    /**
     * La matière concernée.
     */
    public function subject()
    {
        return $this->belongsTo(Subject::class);
    }

    /**
     * L'enseignant responsable de cette matière dans cette classe.
     */
    public function teacher()
    {
        return $this->belongsTo(Teacher::class);
    }

    /**
     * Les notes enregistrées pour cette attribution spécifique.
     */
    public function grades()
    {
        return $this->hasMany(Grade::class);
    }
}
