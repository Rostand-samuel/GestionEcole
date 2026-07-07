<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('grades', function (Blueprint $table) {
            $table->decimal('score_value', 5, 2)->nullable()->after('grading_period_id');
            $table->string('alpha_grade', 5)->nullable()->after('score_value');
            $table->string('french_grade', 10)->nullable()->after('alpha_grade');
            $table->text('appreciation')->nullable()->after('french_grade');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('grades', function (Blueprint $table) {
            $table->dropColumn(['score_value', 'alpha_grade', 'french_grade', 'appreciation']);
        });
    }
};
