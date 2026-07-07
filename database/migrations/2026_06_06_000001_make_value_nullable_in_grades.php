<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Rend la colonne 'value' (ancienne) nullable dans la table grades.
 * Cela permet l'insertion de notes via score_value/alpha_grade/french_grade
 * sans violer la contrainte NOT NULL de l'ancien champ.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('grades', function (Blueprint $table) {
            $table->decimal('value', 5, 2)->nullable()->change();
            $table->decimal('max_value', 5, 2)->nullable()->change();
        });
    }

    public function down(): void
    {
        Schema::table('grades', function (Blueprint $table) {
            $table->decimal('value', 5, 2)->nullable(false)->change();
            $table->decimal('max_value', 5, 2)->nullable(false)->default(20)->change();
        });
    }
};
