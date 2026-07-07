<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Modèle pour les classes (ex: CP Anglophone A)
 * C'est l'intersection d'un niveau, d'une section et d'une année académique.
 */
class SchoolClass extends Model
{
    use HasFactory;

    // Nom de la table car 'classes' est un mot réservé dans SQL et Laravel attendrait 'classes'
    protected $table = 'classes';

    protected $fillable = [
        'libelle',
        'code',
        'level_id',
        'section_id',
        'year_id',
        'teacher_id',
        'is_active'
    ];

    /**
     * Une classe appartient à un niveau (ex: CP).
     */
    public function level()
    {
        return $this->belongsTo(Level::class);
    }

    /**
     * Une classe appartient à une section (ex: Anglophone).
     */
    public function section()
    {
        return $this->belongsTo(Section::class);
    }

    /**
     * Une classe appartient à une année académique spécifique.
     */
    public function academicYear()
    {
        return $this->belongsTo(AcademicYear::class, 'year_id');
    }

    /**
     * Une classe a plusieurs matières rattachées.
     */
    public function subjects()
    {
        return $this->belongsToMany(Subject::class, 'class_subject', 'class_id', 'subject_id')
                    ->withPivot('teacher_id');
    }

    /**
     * Liste des élèves inscrits dans cette classe.
     */
    public function students()
    {
        return $this->hasMany(Student::class, 'class_id');
    }

    /**
     * L'enseignant titulaire de la classe.
     */
    public function teacher()
    {
        return $this->belongsTo(Teacher::class, 'teacher_id');
    }
}
