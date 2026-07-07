<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Modèle pour les tranches de paiement (échéances).
 */
class PaymentInstallment extends Model
{
    use HasFactory;

    protected $fillable = [
        'tuition_fee_id',
        'libelle',
        'percentage',
        'installment_number',
        'amount',
        'due_date',
        'late_fee'
    ];

    protected $casts = [
        'due_date' => 'date',
    ];

    /**
     * Le tarif de scolarité parent.
     */
    public function tuitionFee()
    {
        return $this->belongsTo(TuitionFee::class);
    }

    /**
     * Les paiements reçus pour cette tranche spécifique.
     */
    public function payments()
    {
        return $this->hasMany(Payment::class, 'installment_id');
    }
}
