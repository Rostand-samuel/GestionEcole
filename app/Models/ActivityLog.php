<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Modèle pour les journaux d'audit (Audit Logs).
 * Enregistre qui a fait quoi, quand et sur quel enregistrement.
 */
class ActivityLog extends Model
{
    use HasFactory;

    protected $table = 'logs';

    protected $fillable = [
        'user_id',
        'action',
        'table_name',
        'record_id',
        'old_value',
        'new_value',
        'ip_address'
    ];

    /**
     * L'utilisateur ayant effectué l'action.
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
