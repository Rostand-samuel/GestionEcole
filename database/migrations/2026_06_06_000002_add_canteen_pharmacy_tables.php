<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

/**
 * Ajoute les tables et rôles pour la gestion de la cantine et de la pharmacie scolaire.
 * - Modifie l'enum 'role' dans la table users
 * - Crée la table canteen_activities
 * - Crée la table pharmacy_activities
 * - Crée la table school_settings (pour la géolocalisation et autres configs)
 */
return new class extends Migration
{
    public function up(): void
    {
        // 1. Modifier l'enum role dans la table users
        DB::statement("ALTER TABLE users MODIFY COLUMN role ENUM(
            'directeur',
            'admin',
            'enseignant',
            'parent',
            'admin_personnel',
            'gestionnaire_cantine',
            'gestionnaire_pharmacie'
        ) NOT NULL DEFAULT 'parent'");

        // 2. Table des activités de cantine
        Schema::create('canteen_activities', function (Blueprint $table) {
            $table->id();
            $table->foreignId('manager_id')->constrained('users')->onDelete('cascade');
            $table->date('activity_date');
            $table->text('menu')->nullable();
            $table->integer('total_students_served')->default(0);
            $table->decimal('total_revenue', 10, 2)->default(0);
            $table->text('notes')->nullable();
            $table->timestamps();
        });

        // 3. Table des activités de pharmacie
        Schema::create('pharmacy_activities', function (Blueprint $table) {
            $table->id();
            $table->foreignId('manager_id')->constrained('users')->onDelete('cascade');
            $table->foreignId('student_id')->nullable()->constrained('students')->onDelete('set null');
            $table->date('incident_date');
            $table->string('incident_type'); // maladie, blessure, allergie, autre
            $table->text('description');
            $table->text('medication_given')->nullable();
            $table->boolean('parent_notified')->default(false);
            $table->boolean('sent_to_inbox')->default(false);
            $table->timestamps();
        });

        // 4. Table des paramètres de l'école
        Schema::create('school_settings', function (Blueprint $table) {
            $table->id();
            $table->string('key')->unique();
            $table->text('value')->nullable();
            $table->string('label')->nullable();
            $table->timestamps();
        });

        // Insérer des valeurs par défaut pour la géolocalisation
        DB::table('school_settings')->insert([
            ['key' => 'school_latitude',  'value' => '3.8480', 'label' => 'Latitude de l\'école'],
            ['key' => 'school_longitude', 'value' => '11.5021', 'label' => 'Longitude de l\'école'],
            ['key' => 'school_name',      'value' => 'SmartDigiSchool', 'label' => 'Nom de l\'école'],
            ['key' => 'school_address',   'value' => 'Yaoundé, Cameroun', 'label' => 'Adresse de l\'école'],
        ]);
    }

    public function down(): void
    {
        Schema::dropIfExists('pharmacy_activities');
        Schema::dropIfExists('canteen_activities');
        Schema::dropIfExists('school_settings');

        DB::statement("ALTER TABLE users MODIFY COLUMN role ENUM(
            'directeur',
            'admin',
            'enseignant',
            'parent',
            'admin_personnel'
        ) NOT NULL DEFAULT 'parent'");
    }
};
