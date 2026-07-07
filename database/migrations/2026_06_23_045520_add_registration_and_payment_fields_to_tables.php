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
        Schema::table('students', function (Blueprint $table) {
            $table->enum('student_type', ['nouveau', 'ancien'])->default('nouveau')->after('matricule');
            $table->boolean('registration_paid')->default(false)->after('is_enrolled');
        });

        Schema::table('payments', function (Blueprint $table) {
            $table->enum('status', ['pending', 'validated', 'rejected'])->default('validated')->after('amount_paid');
            $table->enum('payment_type', ['inscription', 'scolarite'])->default('scolarite')->after('status');
            $table->enum('payment_mode', ['tranche', 'total'])->default('total')->after('payment_type');
        });

        Schema::table('tuition_fees', function (Blueprint $table) {
            $table->decimal('registration_amount', 12, 2)->default(0)->after('amount');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('tuition_fees', function (Blueprint $table) {
            $table->dropColumn('registration_amount');
        });

        Schema::table('payments', function (Blueprint $table) {
            $table->dropColumn(['status', 'payment_type', 'payment_mode']);
        });

        Schema::table('students', function (Blueprint $table) {
            $table->dropColumn(['student_type', 'registration_paid']);
        });
    }
};
