<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Modèle pour les communications groupées (annonces, relances).
 */
class Communication extends Model
{
    use HasFactory;

    protected $fillable = [
        'sender_id',
        'recipient_type', // all_parents, class, specific_parents, etc.
        'class_id',
        'subject',
        'message',
        'communication_type',
        'is_sent',
        'sent_date'
    ];

    protected $casts = [
        'is_sent' => 'boolean',
        'sent_date' => 'datetime',
    ];

    /**
     * L'expéditeur du message.
     */
    public function sender()
    {
        return $this->belongsTo(User::class, 'sender_id');
    }

    /**
     * Si la communication cible une classe spécifique.
     */
    public function targetClass()
    {
        return $this->belongsTo(SchoolClass::class, 'class_id');
    }

    /**
     * Liste des destinataires individuels.
     */
    public function recipients()
    {
        return $this->belongsToMany(SchoolParent::class, 'communication_recipients', 'communication_id', 'parent_id')
                    ->withPivot('is_read', 'read_date');
    }
}
