<?php

use App\Http\Controllers\Academic\SectionController;
use App\Http\Controllers\ProfileController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
*/

Route::get('/', function () {
    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
    ]);
});

// Espace membre — page unifiée connexion/inscription (accessible aux visiteurs non connectés)
Route::get('/espace-membre', function () {
    return inertia('Auth/MemberSpace', [
        'canResetPassword' => Route::has('password.request'),
        'status' => session('status'),
    ]);
})->middleware('guest')->name('member.space');

Route::get('/dashboard', [\App\Http\Controllers\DashboardController::class, 'index'])
    ->middleware(['auth', 'verified'])->name('dashboard');
Route::post('/admin/dashboard/action', [\App\Http\Controllers\DashboardController::class, 'handleAction'])
    ->middleware(['auth', 'verified', 'role:directeur'])->name('admin.dashboard.action');

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

// --- Module Académique (Protégé par rôle Directeur) ---
Route::middleware(['auth', 'role:directeur'])->prefix('admin')->name('admin.')->group(function () {
    Route::resource('sections', SectionController::class);
    Route::resource('levels', \App\Http\Controllers\Academic\LevelController::class);
    Route::resource('school-classes', \App\Http\Controllers\Academic\SchoolClassController::class);
    Route::resource('students', \App\Http\Controllers\Academic\StudentController::class);
    Route::resource('teachers', \App\Http\Controllers\Academic\TeacherController::class);
    Route::resource('subjects', \App\Http\Controllers\Academic\SubjectController::class);
    Route::resource('timetables', \App\Http\Controllers\Academic\TimetableController::class);
    Route::get('logs', [\App\Http\Controllers\Academic\LogController::class, 'index'])->name('logs.index');
});

// --- Module Pédagogique (Directeur et Enseignants) ---
Route::middleware(['auth', 'role:directeur,enseignant'])->prefix('pedagogy')->name('pedagogy.')->group(function () {
    // Saisie des notes
    Route::get('grades', [\App\Http\Controllers\Pedagogy\GradeController::class, 'index'])->name('grades.index');
    Route::post('grades/batch', [\App\Http\Controllers\Pedagogy\GradeController::class, 'storeBatch'])->name('grades.batch');
    Route::post('grades/notify', [\App\Http\Controllers\Pedagogy\GradeController::class, 'notifyParents'])->name('grades.notify');
    Route::get('teacher/classes', [\App\Http\Controllers\Pedagogy\GradeController::class, 'teacherClasses'])->name('teacher.classes');
    Route::post('teacher/appreciations', [\App\Http\Controllers\Pedagogy\GradeController::class, 'saveAppreciation'])->name('appreciations.store');
    
    // Saisie des présences (Appel)
    Route::get('attendances', [\App\Http\Controllers\Pedagogy\AttendanceController::class, 'index'])->name('attendances.index');
    Route::post('attendances/batch', [\App\Http\Controllers\Pedagogy\AttendanceController::class, 'storeBatch'])->name('attendances.batch');
    
    // Discipline et Rapports
    Route::resource('disciplines', \App\Http\Controllers\Pedagogy\DisciplineController::class)->only(['index', 'store', 'destroy']);
    
    // Bulletins
    Route::get('report-cards', [\App\Http\Controllers\Pedagogy\ReportCardController::class, 'index'])->name('report-cards.index');
    Route::get('report-cards/{student}/download', [\App\Http\Controllers\Pedagogy\ReportCardController::class, 'downloadPersonalReport'])->name('report-cards.download');

    // Bibliothèque (Livres et supports PDF)
    Route::get('resources', [\App\Http\Controllers\Pedagogy\AcademicResourceController::class, 'index'])->name('resources.index');
    Route::post('resources', [\App\Http\Controllers\Pedagogy\AcademicResourceController::class, 'store'])->name('resources.store');
    Route::delete('resources/{resource}', [\App\Http\Controllers\Pedagogy\AcademicResourceController::class, 'destroy'])->name('resources.destroy');

    // Anciens sujets d'examens
    Route::get('exam-subjects', [\App\Http\Controllers\Pedagogy\ExamSubjectController::class, 'index'])->name('exam-subjects.index');
    Route::post('exam-subjects', [\App\Http\Controllers\Pedagogy\ExamSubjectController::class, 'store'])->name('exam-subjects.store');
    Route::delete('exam-subjects/{examSubject}', [\App\Http\Controllers\Pedagogy\ExamSubjectController::class, 'destroy'])->name('exam-subjects.destroy');

    // Assiduité enseignants (admin)
    Route::get('teacher-attendance', [\App\Http\Controllers\Pedagogy\TeacherAttendanceController::class, 'adminIndex'])->name('teacher-attendance.index');
    Route::post('teacher-attendance/override', [\App\Http\Controllers\Pedagogy\TeacherAttendanceController::class, 'adminOverride'])->name('teacher-attendance.override');

    // Emploi du temps enseignant
    Route::get('my-timetable', [\App\Http\Controllers\Academic\TimetableController::class, 'teacherTimetable'])->name('timetable.mine');
});

// --- Assiduité propre aux enseignants (role enseignant uniquement) ---
Route::middleware(['auth', 'role:enseignant'])->prefix('pedagogy')->name('pedagogy.')->group(function () {
    Route::post('mark-presence', [\App\Http\Controllers\Pedagogy\TeacherAttendanceController::class, 'markPresence'])->name('mark-presence');
});

// --- Module Financier (Directeur et Comptable) ---
Route::middleware(['auth', 'role:directeur'])->prefix('financial')->name('financial.')->group(function () {
    // Tarifs de scolarité
    Route::resource('fees', \App\Http\Controllers\Financial\TuitionFeeController::class)->only(['index', 'store', 'update']);
    
    // Caisse et Paiements
    Route::resource('payments', \App\Http\Controllers\Financial\PaymentController::class)->only(['index', 'create', 'store']);
    Route::get('payments/{payment}/receipt', [\App\Http\Controllers\Financial\PaymentController::class, 'downloadReceipt'])->name('payments.receipt');
    
    // Suivi des Impayés
    Route::get('debtors', [\App\Http\Controllers\Financial\DebtorController::class, 'index'])->name('debtors.index');
});


// --- Espace Parents (Suivi des enfants) ---
Route::middleware(['auth', 'role:parent'])->prefix('portal')->name('portal.')->group(function () {
    Route::get('dashboard', [\App\Http\Controllers\ParentPortalController::class, 'index'])->name('dashboard');

    // Dossier enfant
    Route::get('child/{student}', [\App\Http\Controllers\ParentPortalController::class, 'showChild'])->name('child.show');
    Route::get('child/{student}/timetable', [\App\Http\Controllers\Academic\TimetableController::class, 'parentTimetable'])->name('child.timetable');
    Route::get('child/{student}/certificate', [\App\Http\Controllers\ParentPortalController::class, 'downloadCertificate'])->name('child.certificate');

    // Paiement simulé / Nouveau Workflow
    Route::get('payment-initiate', [\App\Http\Controllers\ParentPortalController::class, 'initiatePaymentForm'])->name('payment-initiate');
    Route::post('payment-initiate', [\App\Http\Controllers\ParentPortalController::class, 'processInitiatePayment'])->name('payment-initiate.store');
    Route::get('receipt/{payment}', [\App\Http\Controllers\ParentPortalController::class, 'downloadPaymentReceipt'])->name('payment.receipt');
    Route::get('child/{student}/payment', [\App\Http\Controllers\ParentPortalController::class, 'paymentPortal'])->name('child.payment');
    Route::post('child/{student}/payment', [\App\Http\Controllers\ParentPortalController::class, 'simulatePayment'])->name('child.payment.store');

    // Demande de changement de classe
    Route::get('child/{student}/class-change', [\App\Http\Controllers\ParentPortalController::class, 'classChangeForm'])->name('child.class-change');
    Route::post('child/{student}/class-change', [\App\Http\Controllers\ParentPortalController::class, 'requestClassChange'])->name('child.class-change.store');

    // Correspondances
    Route::post('correspondence/{correspondence}/acknowledge', [\App\Http\Controllers\ParentPortalController::class, 'acknowledgeCorrespondence'])->name('correspondence.acknowledge');

    // Bibliothèque
    Route::get('library', [\App\Http\Controllers\ParentPortalController::class, 'library'])->name('library');

    // Anciens sujets d'examens
    Route::get('exam-subjects', [\App\Http\Controllers\ParentPortalController::class, 'examSubjects'])->name('exam-subjects');

    // Paramètres du compte
    Route::get('settings', [\App\Http\Controllers\ParentPortalController::class, 'settings'])->name('settings');
    Route::post('settings', [\App\Http\Controllers\ParentPortalController::class, 'updateSettings'])->name('settings.update');
});

// --- Module De Communication ---
Route::middleware(['auth'])->prefix('communication')->name('communication.')->group(function () {
    // Routes Direction
    Route::middleware('role:directeur')->group(function () {
        Route::get('/', [\App\Http\Controllers\CommunicationController::class, 'index'])->name('index');
        Route::get('/create', [\App\Http\Controllers\CommunicationController::class, 'create'])->name('create');
        Route::post('/', [\App\Http\Controllers\CommunicationController::class, 'store'])->name('store');
    });

    // Routes Parents
    Route::middleware('role:parent')->group(function () {
        Route::get('/inbox', [\App\Http\Controllers\CommunicationController::class, 'parentInbox'])->name('inbox');
        Route::post('/{communication}/read', [\App\Http\Controllers\CommunicationController::class, 'markAsRead'])->name('read');
        Route::post('/send', [\App\Http\Controllers\CommunicationController::class, 'parentStore'])->name('send');
        // API polling pour simuler le temps réel (retourne JSON)
        Route::get('/poll', [\App\Http\Controllers\CommunicationController::class, 'poll'])->name('poll');
    });
});

// --- Module Cantine ---
Route::middleware(['auth', 'role:gestionnaire_cantine'])->prefix('canteen')->name('canteen.')->group(function () {
    Route::get('dashboard', [\App\Http\Controllers\CanteenController::class, 'index'])->name('dashboard');
    Route::post('activities', [\App\Http\Controllers\CanteenController::class, 'store'])->name('activities.store');
    Route::delete('activities/{canteenActivity}', [\App\Http\Controllers\CanteenController::class, 'destroy'])->name('activities.destroy');
});

// --- Module Pharmacie ---
Route::middleware(['auth', 'role:gestionnaire_pharmacie'])->prefix('pharmacy')->name('pharmacy.')->group(function () {
    Route::get('dashboard', [\App\Http\Controllers\PharmacyController::class, 'index'])->name('dashboard');
    Route::post('activities', [\App\Http\Controllers\PharmacyController::class, 'store'])->name('activities.store');
    Route::delete('activities/{pharmacyActivity}', [\App\Http\Controllers\PharmacyController::class, 'destroy'])->name('activities.destroy');
});

require __DIR__.'/auth.php';

