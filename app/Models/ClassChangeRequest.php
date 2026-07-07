<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Modèle pour les demandes de changement de classe.
 */
class ClassChangeRequest extends Model
{
    use HasFactory;

    protected $fillable = [
        'student_id',
        'parent_id',
        'current_class_id',
        'requested_class_id',
        'reason',
        'status', // pending, approved, rejected
        'reviewed_by',
        'review_comment',
        'request_date',
        'review_date'
    ];

    protected $casts = [
        'request_date' => 'datetime',
        'review_date' => 'datetime',
    ];

    public function student() { return $this->belongsTo(Student::class); }
    public function parent() { return $this->belongsTo(SchoolParent::class); }
    public function currentClass() { return $this->belongsTo(SchoolClass::class, 'current_class_id'); }
    public function requestedClass() { return $this->belongsTo(SchoolClass::class, 'requested_class_id'); }
    public function reviewer() { return $this->belongsTo(User::class, 'reviewed_by'); }
}
