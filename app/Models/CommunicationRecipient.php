<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Modèle pour les destinataires individuels des communications.
 */
class CommunicationRecipient extends Model
{
    use HasFactory;

    protected $table = 'communication_recipients';

    protected $fillable = [
        'communication_id',
        'parent_id',
        'is_read',
        'read_date'
    ];

    protected $casts = [
        'is_read' => 'boolean',
        'read_date' => 'datetime',
    ];

    /**
     * La communication parente.
     */
    public function communication()
    {
        return $this->belongsTo(Communication::class);
    }

    /**
     * Le parent destinataire.
     */
    public function parent()
    {
        return $this->belongsTo(SchoolParent::class);
    }
}
