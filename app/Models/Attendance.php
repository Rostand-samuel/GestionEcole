<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Modèle pour les présences des élèves.
 */
class Attendance extends Model
{
    use HasFactory;

    protected $fillable = [
        'student_id',
        'class_id',
        'attendance_date',
        'status', // present, absent, late, excused
        'justification',
        'recorded_by'
    ];

    protected $casts = [
        'attendance_date' => 'date',
    ];

    /**
     * L'élève concerné.
     */
    public function student()
    {
        return $this->belongsTo(Student::class);
    }

    /**
     * La classe de l'élève au moment de l'appel.
     */
    public function schoolClass()
    {
        return $this->belongsTo(SchoolClass::class, 'class_id');
    }

    /**
     * L'enseignant ou le surveillant ayant fait l'appel.
     */
    public function recorder()
    {
        return $this->belongsTo(Teacher::class, 'recorded_by');
    }
}
