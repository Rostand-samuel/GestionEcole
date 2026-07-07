<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Modèle pour les paramètres de configuration de l'école.
 */
class SchoolSetting extends Model
{
    use HasFactory;

    protected $fillable = ['key', 'value', 'label'];

    /**
     * Récupère une valeur de configuration par clé.
     */
    public static function get(string $key, $default = null)
    {
        $setting = static::where('key', $key)->first();
        return $setting ? $setting->value : $default;
    }

    /**
     * Définit ou met à jour une valeur de configuration.
     */
    public static function set(string $key, string $value, string $label = null): void
    {
        static::updateOrCreate(
            ['key' => $key],
            ['value' => $value, 'label' => $label]
        );
    }
}
