<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Modèle pour la configuration des frais de scolarité.
 * Définit le montant total dû pour un niveau ou une classe.
 */
class TuitionFee extends Model
{
    use HasFactory;

    protected $fillable = [
        'class_level_id',
        'level_type', // 'level' ou 'class'
        'year_id',
        'amount',
        'registration_amount',
        'description'
    ];

    /**
     * L'année académique concernée par ce tarif.
     */
    public function academicYear()
    {
        return $this->belongsTo(AcademicYear::class, 'year_id');
    }

    /**
     * Les tranches (échéances) de paiement associées à ce tarif.
     */
    public function installments()
    {
        return $this->hasMany(PaymentInstallment::class);
    }
}
