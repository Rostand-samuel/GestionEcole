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
        // 1. Add fields to students table
        Schema::table('students', function (Blueprint $table) {
            $table->text('previous_school')->nullable()->after('student_type');
            $table->string('previous_school_city')->nullable()->after('previous_school');
            $table->string('residence_neighborhood')->nullable()->after('previous_school_city');
        });

        // 2. Add class_id and change type to string in academic_resources table
        Schema::table('academic_resources', function (Blueprint $table) {
            $table->foreignId('class_id')->nullable()->after('subject_id')->constrained('classes')->onDelete('cascade');
            $table->string('type', 50)->default('textbook')->change();
        });

        // 3. Create teacher_course_attendances table
        Schema::create('teacher_course_attendances', function (Blueprint $table) {
            $table->id();
            $table->foreignId('timetable_id')->constrained('timetables')->onDelete('cascade');
            $table->foreignId('teacher_id')->constrained('teachers')->onDelete('cascade');
            $table->date('date');
            $table->enum('status', ['present', 'absent'])->default('absent');
            $table->text('comments')->nullable();
            $table->timestamps();

            $table->unique(['timetable_id', 'date']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('teacher_course_attendances');

        Schema::table('academic_resources', function (Blueprint $table) {
            $table->dropForeign(['class_id']);
            $table->dropColumn('class_id');
            // We won't revert the type change to avoid enum errors
        });

        Schema::table('students', function (Blueprint $table) {
            $table->dropColumn(['previous_school', 'previous_school_city', 'residence_neighborhood']);
        });
    }
};
