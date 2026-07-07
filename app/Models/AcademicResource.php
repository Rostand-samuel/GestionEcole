<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class AcademicResource extends Model
{
    use HasFactory;

    protected $fillable = [
        'subject_id',
        'class_id',
        'title',
        'type',
        'file_path',
        'description',
    ];

    protected $appends = ['file_url', 'resource_type', 'subject_area'];

    public function getFileUrlAttribute()
    {
        return $this->file_path ? asset('storage/' . $this->file_path) : null;
    }

    public function getResourceTypeAttribute()
    {
        return $this->type;
    }

    public function getSubjectAreaAttribute()
    {
        return $this->subject ? $this->subject->libelle : null;
    }

    /**
     * Une ressource appartient à une matière.
     */
    public function subject()
    {
        return $this->belongsTo(Subject::class);
    }

    /**
     * Une ressource peut appartenir à une classe.
     */
    public function schoolClass()
    {
        return $this->belongsTo(SchoolClass::class, 'class_id');
    }
}
