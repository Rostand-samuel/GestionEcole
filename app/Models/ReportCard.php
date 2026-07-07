<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Modèle pour les bulletins numériques générés.
 */
class ReportCard extends Model
{
    use HasFactory;

    protected $fillable = [
        'student_id',
        'grading_period_id',
        'pdf_path',
        'has_stamp',
        'has_signature',
        'generated_by',
        'generated_at',
        'is_sent_to_parent',
        'sent_at'
    ];

    protected $casts = [
        'generated_at' => 'datetime',
        'sent_at' => 'datetime',
        'has_stamp' => 'boolean',
        'has_signature' => 'boolean',
        'is_sent_to_parent' => 'boolean',
    ];

    public function student() { return $this->belongsTo(Student::class); }
    public function gradingPeriod() { return $this->belongsTo(GradingPeriod::class); }
    public function generator() { return $this->belongsTo(User::class, 'generated_by'); }
}
