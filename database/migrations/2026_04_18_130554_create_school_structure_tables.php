<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // =====================================================
        // 1. PERSONS (table centrale des données personnelles)
        // =====================================================
        Schema::create('persons', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained()->onDelete('set null');
            $table->string('firstname');
            $table->string('lastname');
            $table->enum('gender', ['M', 'F'])->nullable();
            $table->date('birth_date')->nullable();
            $table->string('phone', 20)->nullable();
            $table->string('address')->nullable();
            $table->string('photo')->nullable();
            $table->timestamps();
        });

        // =====================================================
        // 2. STRUCTURE ACADÉMIQUE
        // =====================================================
        Schema::create('years', function (Blueprint $table) {
            $table->id();
            $table->string('libelle', 20); // ex: 2025-2026
            $table->date('start_date');
            $table->date('end_date');
            $table->boolean('is_current')->default(false);
            $table->boolean('is_closed')->default(false);
            $table->timestamps();
        });

        Schema::create('sections', function (Blueprint $table) {
            $table->id();
            $table->string('libelle'); // Francophone, Anglophone
            $table->text('description')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('levels', function (Blueprint $table) {
            $table->id();
            $table->string('libelle'); // PS, MS, GS, Sil, CP, CE1…
            $table->enum('option_type', ['creche', 'maternelle', 'primaire'])->default('primaire');
            $table->integer('order_index')->default(0);
            $table->timestamps();
        });

        Schema::create('classes', function (Blueprint $table) {
            $table->id();
            $table->string('libelle'); // ex: CP A
            $table->string('code', 10)->nullable();
            $table->foreignId('level_id')->constrained()->onDelete('cascade');
            $table->foreignId('section_id')->nullable()->constrained()->onDelete('set null');
            $table->foreignId('year_id')->constrained('years')->onDelete('cascade');
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        // =====================================================
        // 3. PERTSONNEL
        // =====================================================
        Schema::create('teachers', function (Blueprint $table) {
            $table->id();
            $table->string('matricule', 30)->nullable()->unique();
            $table->foreignId('person_id')->constrained('persons')->onDelete('cascade');
            $table->foreignId('section_id')->nullable()->constrained()->onDelete('set null');
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('non_teaching_staff', function (Blueprint $table) {
            $table->id();
            $table->foreignId('person_id')->constrained('persons')->onDelete('cascade');
            $table->string('role_name'); // Surveillant, Caissier, …
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        // =====================================================
        // 4. ÉLÈVES & PARENTS
        // =====================================================
        Schema::create('parents', function (Blueprint $table) {
            $table->id();
            $table->foreignId('person_id')->constrained('persons')->onDelete('cascade');
            $table->string('profession')->nullable();
            $table->boolean('is_tutor')->default(false);
            $table->timestamps();
        });

        Schema::create('students', function (Blueprint $table) {
            $table->id();
            $table->string('matricule', 30)->nullable()->unique();
            $table->foreignId('person_id')->constrained('persons')->onDelete('cascade');
            $table->foreignId('class_id')->nullable()->constrained('classes')->onDelete('set null');
            $table->foreignId('year_id')->constrained('years')->onDelete('cascade');
            $table->boolean('is_enrolled')->default(true);
            $table->date('enrollment_date')->nullable();
            $table->timestamps();
        });

        Schema::create('parent_student', function (Blueprint $table) {
            $table->id();
            $table->foreignId('parent_id')->constrained('parents')->onDelete('cascade');
            $table->foreignId('student_id')->constrained()->onDelete('cascade');
            $table->boolean('is_primary_contact')->default(false);
            $table->timestamps();
        });

        // =====================================================
        // 5. MATIÈRES
        // =====================================================
        Schema::create('subjects', function (Blueprint $table) {
            $table->id();
            $table->string('libelle');
            $table->string('code', 20)->nullable();
            $table->decimal('coefficient', 4, 2)->default(1);
            $table->enum('grading_type', ['numeric', 'alpha', 'french'])->default('numeric');
            $table->timestamps();
        });

        Schema::create('class_subject', function (Blueprint $table) {
            $table->id();
            $table->foreignId('class_id')->constrained('classes')->onDelete('cascade');
            $table->foreignId('subject_id')->constrained()->onDelete('cascade');
            $table->foreignId('teacher_id')->nullable()->constrained()->onDelete('set null');
            $table->timestamps();
        });

        // =====================================================
        // 6. EMPLOI DU TEMPS
        // =====================================================
        Schema::create('timetables', function (Blueprint $table) {
            $table->id();
            $table->foreignId('class_id')->constrained('classes')->onDelete('cascade');
            $table->foreignId('subject_id')->constrained()->onDelete('cascade');
            $table->foreignId('teacher_id')->nullable()->constrained()->onDelete('set null');
            $table->foreignId('year_id')->constrained('years')->onDelete('cascade');
            $table->string('day_of_week', 15); // monday, tuesday, …
            $table->time('start_time');
            $table->time('end_time');
            $table->string('room', 50)->nullable();
            $table->timestamps();
        });

        // =====================================================
        // 7. PÉDAGOGIE : NOTES & BULLETINS
        // =====================================================
        Schema::create('grading_periods', function (Blueprint $table) {
            $table->id();
            $table->foreignId('year_id')->constrained('years')->onDelete('cascade');
            $table->string('libelle'); // Trimestre 1, …
            $table->date('start_date');
            $table->date('end_date');
            $table->boolean('is_closed')->default(false);
            $table->timestamps();
        });

        Schema::create('grades', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->constrained()->onDelete('cascade');
            $table->foreignId('subject_id')->constrained()->onDelete('cascade');
            $table->foreignId('class_subject_id')->nullable()->constrained('class_subject')->onDelete('set null');
            $table->foreignId('grading_period_id')->constrained()->onDelete('cascade');
            $table->decimal('value', 5, 2);
            $table->decimal('max_value', 5, 2)->default(20);
            $table->string('grade_type')->nullable(); // devoir1, compo, …
            $table->text('comment')->nullable();
            $table->foreignId('recorded_by')->nullable()->constrained('teachers')->onDelete('set null');
            $table->timestamps();
        });

        Schema::create('report_cards', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->constrained()->onDelete('cascade');
            $table->foreignId('grading_period_id')->constrained()->onDelete('cascade');
            $table->string('pdf_path')->nullable();
            $table->boolean('has_stamp')->default(false);
            $table->boolean('has_signature')->default(false);
            $table->foreignId('generated_by')->nullable()->constrained('users')->onDelete('set null');
            $table->timestamp('generated_at')->nullable();
            $table->boolean('is_sent_to_parent')->default(false);
            $table->timestamp('sent_at')->nullable();
            $table->timestamps();
        });

        Schema::create('appreciations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->constrained()->onDelete('cascade');
            $table->foreignId('grading_period_id')->constrained()->onDelete('cascade');
            $table->text('teacher_appreciation')->nullable();
            $table->text('principal_appreciation')->nullable();
            $table->text('general_comment')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->onDelete('set null');
            $table->timestamps();
        });

        // =====================================================
        // 8. PRÉSENCES ÉLÈVES & PERSONNEL
        // =====================================================
        Schema::create('attendances', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->constrained()->onDelete('cascade');
            $table->foreignId('class_id')->constrained('classes')->onDelete('cascade');
            $table->date('attendance_date');
            $table->enum('status', ['present', 'absent', 'late', 'excused']);
            $table->text('justification')->nullable();
            $table->foreignId('recorded_by')->nullable()->constrained('teachers')->onDelete('set null');
            $table->timestamps();
        });

        Schema::create('staff_attendances', function (Blueprint $table) {
            $table->id();
            $table->foreignId('person_id')->constrained('persons')->onDelete('cascade');
            $table->date('attendance_date');
            $table->enum('status', ['present', 'absent', 'late', 'excused']);
            $table->time('check_in_time')->nullable();
            $table->time('check_out_time')->nullable();
            $table->text('justification')->nullable();
            $table->foreignId('recorded_by')->nullable()->constrained('users')->onDelete('set null');
            $table->timestamps();
        });

        // =====================================================
        // 9. DISCIPLINE
        // =====================================================
        Schema::create('discipline_reports', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->constrained()->onDelete('cascade');
            $table->foreignId('reported_by')->nullable()->constrained('teachers')->onDelete('set null');
            $table->date('report_date');
            $table->string('behavior_type');
            $table->enum('severity', ['minor', 'moderate', 'severe'])->default('minor');
            $table->text('description');
            $table->text('action_taken')->nullable();
            $table->timestamps();
        });

        Schema::create('correspondences', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->constrained()->onDelete('cascade');
            $table->foreignId('discipline_report_id')->nullable()->constrained()->onDelete('set null');
            $table->string('subject');
            $table->text('content');
            $table->enum('status', ['draft', 'sent', 'acknowledged'])->default('draft');
            $table->date('sent_date')->nullable();
            $table->date('acknowledged_date')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->onDelete('set null');
            $table->timestamps();
        });

        // =====================================================
        // 10. FINANCES
        // =====================================================
        Schema::create('tuition_fees', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('class_level_id'); // peut référencer niveau ou classe
            $table->string('level_type', 20)->default('level'); // 'level' ou 'class'
            $table->foreignId('year_id')->constrained('years')->onDelete('cascade');
            $table->decimal('amount', 12, 2);
            $table->text('description')->nullable();
            $table->timestamps();
        });

        Schema::create('payment_installments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tuition_fee_id')->constrained()->onDelete('cascade');
            $table->string('libelle');
            $table->integer('percentage');
            $table->integer('installment_number')->nullable();
            $table->decimal('amount', 12, 2)->nullable();
            $table->date('due_date');
            $table->decimal('late_fee', 8, 2)->default(0);
            $table->timestamps();
        });

        Schema::create('payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->constrained()->onDelete('cascade');
            $table->foreignId('installment_id')->nullable()->constrained('payment_installments')->onDelete('set null');
            $table->foreignId('year_id')->constrained('years')->onDelete('cascade');
            $table->decimal('amount_paid', 12, 2);
            $table->date('payment_date');
            $table->string('reference', 50)->nullable()->unique();
            $table->enum('payment_method', ['cash', 'mobile_money', 'bank_transfer', 'other'])->default('cash');
            $table->text('notes')->nullable();
            $table->foreignId('received_by')->nullable()->constrained('users')->onDelete('set null');
            $table->timestamps();
        });

        // =====================================================
        // 11. COMMUNICATION
        // =====================================================
        Schema::create('communications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('sender_id')->constrained('users')->onDelete('cascade');
            $table->string('recipient_type'); // all_parents, class, specific_parents
            $table->foreignId('class_id')->nullable()->constrained('classes')->onDelete('set null');
            $table->string('subject');
            $table->text('message');
            $table->string('communication_type')->default('announcement');
            $table->boolean('is_sent')->default(false);
            $table->timestamp('sent_date')->nullable();
            $table->timestamps();
        });

        Schema::create('communication_recipients', function (Blueprint $table) {
            $table->id();
            $table->foreignId('communication_id')->constrained()->onDelete('cascade');
            $table->foreignId('parent_id')->constrained('parents')->onDelete('cascade');
            $table->boolean('is_read')->default(false);
            $table->timestamp('read_date')->nullable();
            $table->timestamps();
        });

        // =====================================================
        // 12. DEMANDES DE CHANGEMENT DE CLASSE
        // =====================================================
        Schema::create('class_change_requests', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->constrained()->onDelete('cascade');
            $table->foreignId('parent_id')->constrained('parents')->onDelete('cascade');
            $table->foreignId('current_class_id')->constrained('classes')->onDelete('cascade');
            $table->foreignId('requested_class_id')->constrained('classes')->onDelete('cascade');
            $table->text('reason');
            $table->enum('status', ['pending', 'approved', 'rejected'])->default('pending');
            $table->foreignId('reviewed_by')->nullable()->constrained('users')->onDelete('set null');
            $table->text('review_comment')->nullable();
            $table->timestamp('request_date')->nullable();
            $table->timestamp('review_date')->nullable();
            $table->timestamps();
        });

        // =====================================================
        // 13. JOURNAUX D'AUDIT
        // =====================================================
        Schema::create('logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained()->onDelete('set null');
            $table->string('action');
            $table->string('table_name')->nullable();
            $table->unsignedBigInteger('record_id')->nullable();
            $table->json('old_value')->nullable();
            $table->json('new_value')->nullable();
            $table->string('ip_address', 45)->nullable();
            $table->timestamps();
        });

        // =====================================================
        // 14. BIBLIOTHÈQUE NUMÉRIQUE (Ressources PDF)
        // =====================================================
        Schema::create('academic_resources', function (Blueprint $table) {
            $table->id();
            $table->foreignId('subject_id')->constrained()->onDelete('cascade');
            $table->string('title');
            $table->enum('type', ['textbook', 'exercise', 'manual', 'other'])->default('textbook');
            $table->string('file_path');
            $table->text('description')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        // Suppression dans l'ordre inverse des dépendances
        Schema::dropIfExists('academic_resources');
        Schema::dropIfExists('logs');
        Schema::dropIfExists('class_change_requests');
        Schema::dropIfExists('communication_recipients');
        Schema::dropIfExists('communications');
        Schema::dropIfExists('payments');
        Schema::dropIfExists('payment_installments');
        Schema::dropIfExists('tuition_fees');
        Schema::dropIfExists('correspondences');
        Schema::dropIfExists('discipline_reports');
        Schema::dropIfExists('staff_attendances');
        Schema::dropIfExists('attendances');
        Schema::dropIfExists('appreciations');
        Schema::dropIfExists('report_cards');
        Schema::dropIfExists('grades');
        Schema::dropIfExists('grading_periods');
        Schema::dropIfExists('timetables');
        Schema::dropIfExists('class_subject');
        Schema::dropIfExists('subjects');
        Schema::dropIfExists('parent_student');
        Schema::dropIfExists('students');
        Schema::dropIfExists('parents');
        Schema::dropIfExists('non_teaching_staff');
        Schema::dropIfExists('teachers');
        Schema::dropIfExists('classes');
        Schema::dropIfExists('levels');
        Schema::dropIfExists('sections');
        Schema::dropIfExists('years');
        Schema::dropIfExists('persons');
    }
};
