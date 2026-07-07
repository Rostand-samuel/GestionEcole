<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasColumn('canteen_activities', 'class_id')) {
            Schema::table('canteen_activities', function (Blueprint $table) {
                $table->unsignedBigInteger('class_id')->nullable()->after('activity_date');
                $table->foreign('class_id')->references('id')->on('classes')->nullOnDelete();
            });
        }
    }

    public function down(): void
    {
        Schema::table('canteen_activities', function (Blueprint $table) {
            $table->dropForeign(['class_id']);
            $table->dropColumn('class_id');
        });
    }
};
