<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TeacherCourseAttendance extends Model
{
    use HasFactory;

    protected $table = 'teacher_course_attendances';

    protected $fillable = [
        'timetable_id',
        'teacher_id',
        'date',
        'status',
        'comments',
    ];

    protected $casts = [
        'date' => 'date',
    ];

    public function timetable()
    {
        return $this->belongsTo(Timetable::class);
    }

    public function teacher()
    {
        return $this->belongsTo(Teacher::class);
    }
}
