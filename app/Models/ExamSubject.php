<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ExamSubject extends Model
{
    use HasFactory;

    protected $fillable = [
        'subject_id',
        'class_id',
        'title',
        'year_label',
        'exam_type',
        'file_path',
        'description',
    ];

    protected $appends = ['file_url', 'subject_area'];

    public function getFileUrlAttribute()
    {
        return $this->file_path ? asset('storage/' . $this->file_path) : null;
    }

    public function getSubjectAreaAttribute()
    {
        return $this->subject ? $this->subject->libelle : null;
    }

    public function subject()
    {
        return $this->belongsTo(Subject::class);
    }

    public function schoolClass()
    {
        return $this->belongsTo(SchoolClass::class, 'class_id');
    }
}
