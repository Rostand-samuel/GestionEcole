<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Modèle pour les paiements effectués.
 */
class Payment extends Model
{
    use HasFactory;

    protected $fillable = [
        'student_id',
        'installment_id',
        'year_id',
        'amount_paid',
        'status',
        'payment_type',
        'payment_mode',
        'payment_date',
        'reference',
        'payment_method',
        'notes',
        'received_by'
    ];

    protected $casts = [
        'payment_date' => 'date',
    ];

    /**
     * L'élève ayant effectué le paiement.
     */
    public function student()
    {
        return $this->belongsTo(Student::class);
    }

    /**
     * La tranche de paiement concernée (si applicable).
     */
    public function installment()
    {
        return $this->belongsTo(PaymentInstallment::class, 'installment_id');
    }

    /**
     * L'utilisateur (généralement le comptable) ayant enregistré le paiement.
     */
    public function receiver()
    {
        return $this->belongsTo(User::class, 'received_by');
    }
}
