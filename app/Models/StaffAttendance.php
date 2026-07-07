<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Modèle pour le pointage du personnel (enseignant et administratif).
 */
class StaffAttendance extends Model
{
    use HasFactory;

    protected $table = 'staff_attendances';

    protected $fillable = [
        'person_id',
        'attendance_date',
        'status', // present, absent, late, excused
        'check_in_time',
        'check_out_time',
        'justification',
        'recorded_by'
    ];

    protected $casts = [
        'attendance_date' => 'date',
    ];

    /**
     * Le membre du personnel concerné.
     */
    public function person()
    {
        return $this->belongsTo(Person::class);
    }
}
