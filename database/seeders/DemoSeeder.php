<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\Person;
use App\Models\AcademicYear;
use App\Models\Section;
use App\Models\Level;
use App\Models\SchoolClass;
use App\Models\Teacher;
use App\Models\SchoolParent;
use App\Models\Student;
use App\Models\Payment;
use App\Models\Subject;
use App\Models\TuitionFee;
use App\Models\DisciplineReport;
use App\Models\Attendance;
use App\Models\NonTeachingStaff;
use App\Models\ClassChangeRequest;
use App\Models\Correspondence;
use App\Models\Communication;
use App\Models\CommunicationRecipient;
use App\Models\GradingPeriod;
use App\Models\Grade;
use App\Models\CanteenActivity;
use App\Models\PharmacyActivity;
use Illuminate\Support\Facades\Hash;
use Faker\Factory as Faker;

class DemoSeeder extends Seeder
{
    public function run(): void
    {
        $faker = Faker::create('fr_FR');

        // =====================================================
        // 1. ANNÉES ACADÉMIQUES (Passée + Actuelle)
        // =====================================================
        $yearPrev = AcademicYear::create([
            'libelle'    => '2024-2025',
            'start_date' => '2024-09-01',
            'end_date'   => '2025-06-30',
            'is_current' => false,
            'is_closed'  => true,
        ]);

        $year = AcademicYear::create([
            'libelle'    => '2025-2026',
            'start_date' => '2025-09-01',
            'end_date'   => '2026-06-30',
            'is_current' => true,
            'is_closed'  => false,
        ]);

        // =====================================================
        // 2. SECTIONS
        // =====================================================
        $secFR = Section::create(['libelle' => 'Section Francophone', 'description' => 'Enseignement en français', 'is_active' => true]);
        $secEN = Section::create(['libelle' => 'Section Anglophone', 'description' => 'Teaching in English', 'is_active' => true]);

        // =====================================================
        // 3. NIVEAUX
        // =====================================================
        $levelCreche = Level::create(['libelle' => 'Crèche', 'option_type' => 'creche', 'order_index' => 0]);

        $levelsMat = [];
        foreach (['Petite Section', 'Moyenne Section', 'Grande Section'] as $idx => $lib) {
            $levelsMat[] = Level::create(['libelle' => $lib, 'option_type' => 'maternelle', 'order_index' => $idx + 1]);
        }

        $levelsPriFR = [];
        foreach (['Sil', 'CP', 'CE1', 'CE2', 'CM1', 'CM2'] as $idx => $lib) {
            $levelsPriFR[] = Level::create(['libelle' => $lib, 'option_type' => 'primaire', 'order_index' => $idx + 1]);
        }

        $levelsPriEN = [];
        foreach (range(1, 6) as $idx) {
            $levelsPriEN[] = Level::create(['libelle' => "Class $idx", 'option_type' => 'primaire', 'order_index' => $idx]);
        }

        // =====================================================
        // 4. MATIÈRES (avec types de notation variés)
        // =====================================================
        $subjectsData = [
            ['libelle' => 'Mathématiques',          'code' => 'MATH', 'coefficient' => 3, 'grading_type' => 'numeric'],
            ['libelle' => 'Français',                'code' => 'FR',   'coefficient' => 3, 'grading_type' => 'numeric'],
            ['libelle' => 'English Language',        'code' => 'ENG',  'coefficient' => 3, 'grading_type' => 'numeric'],
            ['libelle' => 'Sciences',                'code' => 'SCI',  'coefficient' => 2, 'grading_type' => 'numeric'],
            ['libelle' => 'Histoire-Géographie',     'code' => 'HIST', 'coefficient' => 2, 'grading_type' => 'numeric'],
            ['libelle' => 'Éducation Physique',      'code' => 'EPS',  'coefficient' => 1, 'grading_type' => 'numeric'],
            ['libelle' => 'Arts Plastiques',         'code' => 'ART',  'coefficient' => 1, 'grading_type' => 'numeric'],
            ['libelle' => 'Musique',                 'code' => 'MUS',  'coefficient' => 1, 'grading_type' => 'numeric'],
            ['libelle' => 'Comportement & Discipline','code' => 'DISC', 'coefficient' => 1, 'grading_type' => 'numeric'],
        ];
        $subjects = [];
        foreach ($subjectsData as $subData) {
            $subjects[] = Subject::create($subData);
        }

        // =====================================================
        // 5. DIRECTEUR
        // =====================================================
        $userAdm = User::create([
            'username' => 'directeur',
            'email'    => 'admin@ecole.com',
            'password' => Hash::make('password'),
            'role'     => 'directeur',
            'is_active' => true,
        ]);
        Person::create(['user_id' => $userAdm->id, 'firstname' => 'Jean', 'lastname' => 'Directeur', 'gender' => 'M', 'phone' => '655000001']);

        // =====================================================
        // 6. ENSEIGNANTS (11 dont 1 de test)
        // =====================================================
        $teachers = [];

        // Enseignant de test (compte dédié)
        $userTchTest = User::create(['username' => 'professeur', 'email' => 'teacher@ecole.com', 'password' => Hash::make('password'), 'role' => 'enseignant', 'is_active' => true]);
        $persTchTest = Person::create(['user_id' => $userTchTest->id, 'firstname' => 'Marc', 'lastname' => 'Enseignant', 'gender' => 'M', 'phone' => '655000002']);
        $tPrincipal = Teacher::create(['person_id' => $persTchTest->id, 'is_active' => true, 'matricule' => 'TCH-001']);
        $teachers[] = $tPrincipal;

        for ($i = 0; $i < 10; $i++) {
            $userTch = User::create([
                'username'  => "professeur$i",
                'email'     => "teacher$i@ecole.com",
                'password'  => Hash::make('password'),
                'role'      => 'enseignant',
                'is_active' => true,
            ]);
            $persTch = Person::create([
                'user_id'    => $userTch->id,
                'firstname'  => $faker->firstName,
                'lastname'   => $faker->lastName,
                'gender'     => $faker->randomElement(['M', 'F']),
                'birth_date' => $faker->date('Y-m-d', '1995-01-01'),
                'phone'      => $faker->phoneNumber
            ]);
            $teachers[] = Teacher::create(['person_id' => $persTch->id, 'is_active' => true, 'matricule' => 'TCH-' . str_pad($i + 2, 3, '0', STR_PAD_LEFT)]);
        }

        // =====================================================
        // 7. PERSONNEL NON-ENSEIGNANT (Surveillant, Caissier, Cuisinier)
        // =====================================================
        $staffRoles = ['Surveillant Général', 'Comptable', 'Responsable Cantine', 'Gardien'];
        foreach ($staffRoles as $idx => $roleName) {
            $uStaff = User::create([
                'username'  => 'staff' . $idx,
                'email'     => 'staff' . $idx . '@ecole.com',
                'password'  => Hash::make('password'),
                'role'      => 'admin_personnel',
                'is_active' => true,
            ]);
            $pStaff = Person::create([
                'user_id'   => $uStaff->id,
                'firstname' => $faker->firstName,
                'lastname'  => $faker->lastName,
                'gender'    => $faker->randomElement(['M', 'F']),
                'phone'     => $faker->phoneNumber,
            ]);
            NonTeachingStaff::create([
                'person_id' => $pStaff->id,
                'role_name' => $roleName,
                'is_active' => true,
            ]);
        }

        // =====================================================
        // 8. CLASSES (avec enseignant principal et matières)
        // =====================================================
        $classes = [];
        $classConfigs = [
            ['level' => $levelCreche,      'section' => $secFR, 'libelle' => 'Classe Crèche',  'code' => 'CRE'],
            ['level' => $levelsMat[0],     'section' => $secFR, 'libelle' => 'Petite Section A','code' => 'PSA'],
            ['level' => $levelsPriFR[0],   'section' => $secFR, 'libelle' => 'Sil A',           'code' => 'SILA'],
            ['level' => $levelsPriFR[1],   'section' => $secFR, 'libelle' => 'CP A',            'code' => 'CPA'],
            ['level' => $levelsPriFR[1],   'section' => $secFR, 'libelle' => 'CP B',            'code' => 'CPB'],
            ['level' => $levelsPriFR[2],   'section' => $secFR, 'libelle' => 'CE1 A',           'code' => 'CE1A'],
            ['level' => $levelsPriFR[3],   'section' => $secFR, 'libelle' => 'CE2 A',           'code' => 'CE2A'],
            ['level' => $levelsPriFR[4],   'section' => $secFR, 'libelle' => 'CM1 A',           'code' => 'CM1A'],
            ['level' => $levelsPriFR[5],   'section' => $secFR, 'libelle' => 'CM2 B',           'code' => 'CM2B'],
            ['level' => $levelsPriEN[0],   'section' => $secEN, 'libelle' => 'Class One',        'code' => 'CL1'],
            ['level' => $levelsPriEN[2],   'section' => $secEN, 'libelle' => 'Class Three',      'code' => 'CL3'],
        ];

        foreach ($classConfigs as $idx => $cfg) {
            $teacher = $teachers[$idx % count($teachers)];
            $class = SchoolClass::create([
                'level_id'   => $cfg['level']->id,
                'section_id' => $cfg['section']->id,
                'year_id'    => $year->id,
                'libelle'    => $cfg['libelle'],
                'code'       => $cfg['code'],
                'teacher_id' => $teacher->id,
                'is_active'  => true
            ]);

            // Mettre à jour la section de l'enseignant pour correspondre à celle de sa classe
            $teacher->section_id = $cfg['section']->id;
            $teacher->save();

            // Assigner toutes les matières à la classe (enseignant enseigne tout)
            $syncData = [];
            foreach ($subjects as $sub) {
                $syncData[$sub->id] = ['teacher_id' => $teacher->id];
            }
            $class->subjects()->sync($syncData);

            $classes[] = $class;
        }

        // =====================================================
        // 9. TARIFS DE SCOLARITÉ par niveau
        // =====================================================
        $feeByLevel = [
            $levelCreche->id     => 80000,
            $levelsMat[0]->id    => 90000,
            $levelsMat[1]->id    => 90000,
            $levelsMat[2]->id    => 90000,
            $levelsPriFR[0]->id  => 100000,
            $levelsPriFR[1]->id  => 110000,
            $levelsPriFR[2]->id  => 110000,
            $levelsPriFR[3]->id  => 120000,
            $levelsPriFR[4]->id  => 130000,
            $levelsPriFR[5]->id  => 140000,
            $levelsPriEN[0]->id  => 150000,
            $levelsPriEN[2]->id  => 160000,
        ];

        foreach ($feeByLevel as $levelId => $amount) {
            TuitionFee::create([
                'class_level_id' => $levelId,
                'level_type'     => 'level',
                'year_id'        => $year->id,
                'amount'         => $amount,
                'description'    => 'Frais annuels de scolarité'
            ]);
        }

        // =====================================================
        // 10. SÉQUENCES DE NOTATION (6 séquences = 2 par trimestre)
        // =====================================================
        $periods = [];
        $periodsData = [
            ['libelle' => 'Séquence 1', 'start_date' => '2025-09-01', 'end_date' => '2025-10-15'],
            ['libelle' => 'Séquence 2', 'start_date' => '2025-10-16', 'end_date' => '2025-11-30'],
            ['libelle' => 'Séquence 3', 'start_date' => '2025-12-01', 'end_date' => '2026-01-15'],
            ['libelle' => 'Séquence 4', 'start_date' => '2026-01-16', 'end_date' => '2026-02-28'],
            ['libelle' => 'Séquence 5', 'start_date' => '2026-03-01', 'end_date' => '2026-04-30'],
            ['libelle' => 'Séquence 6', 'start_date' => '2026-05-01', 'end_date' => '2026-06-30'],
        ];
        foreach ($periodsData as $pData) {
            $periods[] = GradingPeriod::create([...$pData, 'year_id' => $year->id, 'is_closed' => false]);
        }

        // =====================================================
        // 11. PARENTS (22 total)
        // =====================================================
        $parents = [];

        // Parent de test dédié
        $userParTest = User::create(['username' => 'parent_test', 'email' => 'parent@ecole.com', 'password' => Hash::make('password'), 'role' => 'parent', 'is_active' => true]);
        $persParTest = Person::create(['user_id' => $userParTest->id, 'firstname' => 'Sophie', 'lastname' => 'Parent', 'gender' => 'F', 'phone' => '655000010']);
        $parentTest = SchoolParent::create(['person_id' => $persParTest->id, 'profession' => 'Commerçante']);
        $parents[] = $parentTest;

        for ($i = 0; $i < 21; $i++) {
            $userPar = User::create([
                'username'  => "parent$i",
                'email'     => "parent$i@ecole.com",
                'password'  => Hash::make('password'),
                'role'      => 'parent',
                'is_active' => true,
            ]);
            $persPar = Person::create([
                'user_id'   => $userPar->id,
                'firstname' => $faker->firstName,
                'lastname'  => $faker->lastName,
                'gender'    => $faker->randomElement(['M', 'F']),
                'phone'     => $faker->phoneNumber
            ]);
            $parents[] = SchoolParent::create(['person_id' => $persPar->id, 'profession' => $faker->jobTitle]);
        }

        // =====================================================
        // 12. ÉLÈVES (55 dont 1 de test)
        // =====================================================
        // Élève de test dédié
        $persStuTest = Person::create(['firstname' => 'Rostand', 'lastname' => 'Élève', 'gender' => 'M', 'birth_date' => '2012-05-15']);
        $studentTest = Student::create([
            'matricule'       => 'STU-001',
            'person_id'       => $persStuTest->id,
            'class_id'        => $classes[3]->id, // CP A
            'year_id'         => $year->id,
            'is_enrolled'     => true,
            'enrollment_date' => now(),
        ]);
        $parentTest->students()->attach($studentTest->id, ['is_primary_contact' => true]);
        Payment::create([
            'student_id'     => $studentTest->id,
            'year_id'        => $year->id,
            'amount_paid'    => 60000, // Paiement partiel pour tester les impayés
            'payment_date'   => now(),
            'payment_method' => 'cash',
            'reference'      => 'PAY-TEST',
            'received_by'    => $userAdm->id,
        ]);

        $allStudents = [$studentTest];

        // 54 autres élèves
        for ($i = 0; $i < 54; $i++) {
            $persStu = Person::create([
                'firstname'  => $faker->firstName,
                'lastname'   => $faker->lastName,
                'gender'     => $faker->randomElement(['M', 'F']),
                'birth_date' => $faker->date('Y-m-d', '2018-01-01')
            ]);

            $class = $faker->randomElement($classes);
            $isEnrolled = $faker->boolean(88); // 12% non inscrits pour simuler la file d'attente

            $student = Student::create([
                'matricule'       => 'STU-' . str_pad($i + 2, 3, '0', STR_PAD_LEFT),
                'person_id'       => $persStu->id,
                'class_id'        => $class->id,
                'year_id'         => $year->id,
                'is_enrolled'     => $isEnrolled,
                'enrollment_date' => $isEnrolled ? $faker->dateTimeBetween('-3 months', 'now') : null,
            ]);

            // Lier à 1 ou 2 parents
            $randomParents = $faker->randomElements($parents, $faker->numberBetween(1, 2));
            foreach ($randomParents as $pIdx => $p) {
                $p->students()->attach($student->id, ['is_primary_contact' => $pIdx === 0]);
            }

            // Paiements variés (certains paient moins que prévu = impayés)
            $levelFee = $feeByLevel[$class->level_id] ?? 120000;
            $payPercent = $faker->randomElement([0, 30, 50, 70, 80, 100]);
            $amountPaid = intval($levelFee * $payPercent / 100);

            if ($amountPaid > 0) {
                Payment::create([
                    'student_id'     => $student->id,
                    'year_id'        => $year->id,
                    'amount_paid'    => $amountPaid,
                    'payment_date'   => $faker->dateTimeBetween('-2 months', 'now'),
                    'payment_method' => $faker->randomElement(['cash', 'mobile_money', 'bank_transfer']),
                    'reference'      => 'PAY-' . strtoupper($faker->bothify('?????-#####')),
                    'received_by'    => $userAdm->id,
                ]);
            }

            if ($isEnrolled) {
                $allStudents[] = $student;
            }
        }

        // =====================================================
        // 13. PRÉSENCES (30 jours passés)
        // =====================================================
        $sampleStudents = array_slice($allStudents, 0, 30);
        for ($d = 20; $d >= 1; $d--) {
            $date = now()->subDays($d)->toDateString();
            foreach ($sampleStudents as $student) {
                $status = $faker->randomElement(['present', 'present', 'present', 'present', 'absent', 'late']);
                Attendance::create([
                    'student_id'      => $student->id,
                    'class_id'        => $student->class_id,
                    'attendance_date' => $date,
                    'status'          => $status,
                    'justification'   => $status === 'absent' ? $faker->sentence(4) : null,
                    'recorded_by'     => $tPrincipal->id,
                ]);
            }
        }

        // =====================================================
        // 14. RAPPORTS DISCIPLINAIRES (15 incidents)
        // =====================================================
        $behaviorTypes = [
            'Bagarre en cour de récré', 'Insolence envers un professeur', 'Triche lors d\'une composition',
            'Absentéisme répété non justifié', 'Dégradation du matériel scolaire', 'Téléphone en classe',
            'Langage inapproprié', 'Vol d\'affaires d\'un autre élève',
        ];
        $enrolledStudents = array_values(array_filter($allStudents, fn($s) => $s->is_enrolled));
        for ($i = 0; $i < 15; $i++) {
            $student = $faker->randomElement($enrolledStudents);
            $teacher = $faker->randomElement($teachers);
            DisciplineReport::create([
                'student_id'    => $student->id,
                'reported_by'   => $teacher->id,
                'report_date'   => $faker->dateTimeBetween('-2 months', 'now')->format('Y-m-d'),
                'behavior_type' => $faker->randomElement($behaviorTypes),
                'severity'      => $faker->randomElement(['minor', 'moderate', 'moderate', 'severe']),
                'description'   => $faker->sentences(2, true),
                'action_taken'  => $faker->randomElement(['Avertissement oral', 'Convocation parent', 'Retenue 2h', 'Suspension 3 jours', null]),
            ]);
        }

        // =====================================================
        // 14.b CORRESPONDANCES DISCIPLINAIRES
        // =====================================================
        $reports = DisciplineReport::where('severity', 'severe')->get();
        foreach ($reports as $report) {
            $student = Student::with(['person', 'parents'])->findOrFail($report->student_id);
            $subject = 'Convocation disciplinaire : ' . $student->person->firstname . ' ' . $student->person->lastname;
            $content = 'Nous vous informons d\'un incident disciplinaire concernant votre enfant : ' . $report->description . '. Veuillez vous présenter à la direction.';
            
            Correspondence::create([
                'student_id' => $student->id,
                'discipline_report_id' => $report->id,
                'subject' => $subject,
                'content' => $content,
                'status' => 'sent',
                'sent_date' => $report->report_date,
                'created_by' => $userAdm->id,
            ]);

            // Envoyer aussi une communication
            $comm = Communication::create([
                'sender_id' => $userAdm->id,
                'recipient_type' => 'specific_parents',
                'subject' => $subject,
                'message' => $content,
                'communication_type' => 'discipline',
                'is_sent' => true,
                'sent_date' => $report->report_date
            ]);

            foreach ($student->parents as $p) {
                CommunicationRecipient::create([
                    'communication_id' => $comm->id,
                    'parent_id' => $p->id,
                    'is_read' => $faker->boolean(70),
                ]);
            }
            
            $report->action_taken = 'Correspondance disciplinaire générée et envoyée';
            $report->save();
        }

        // =====================================================
        // 15. DEMANDES DE CHANGEMENT DE CLASSE (5 demandes)
        // =====================================================
        for ($i = 0; $i < 5; $i++) {
            $student = $faker->randomElement($enrolledStudents);
            if (!$student->class_id) continue;
            $currentClass = $faker->randomElement($classes);
            $requestedClass = $faker->randomElement(array_filter($classes, fn($c) => $c->id !== $currentClass->id));
            $parentLink = $student->parents()->first();
            if (!$parentLink) continue;
            ClassChangeRequest::create([
                'student_id'          => $student->id,
                'parent_id'           => $parentLink->id,
                'current_class_id'    => $currentClass->id,
                'requested_class_id'  => $requestedClass->id,
                'reason'              => $faker->sentence(8),
                'status'              => 'pending',
                'request_date'        => now()->subDays(rand(1, 10)),
            ]);
        }

        // =====================================================
        // 16. NOTES (6 séquences) pour tous les élèves inscrits
        // =====================================================
        $appreciations = [
            'Excellent travail, continuez ainsi.',
            'Très bon trimestre, bravo !',
            'Bon travail dans l\'ensemble.',
            'Résultats satisfaisants, mais peut mieux faire.',
            'Trimestre moyen, des efforts sont attendus.',
            'Des difficultés, il faut travailler plus régulièrement.',
            'Manque de concentration en classe.',
            'Doit s\'investir davantage pour progresser.',
            'Bon niveau, des progrès constants.',
            'Continue sur cette belle lancée.',
        ];

        foreach ($enrolledStudents as $student) {
            $classSubjects = $student->currentClass?->subjects ?? collect($subjects);
            foreach ($classSubjects as $sub) {
                // Une note par séquence (6 séquences au total)
                foreach ($periods as $period) {
                    Grade::create([
                        'student_id'        => $student->id,
                        'subject_id'        => $sub->id,
                        'grading_period_id' => $period->id,
                        'score_value'       => $faker->randomFloat(2, 7, 20),
                        'appreciation'      => $faker->randomElement($appreciations),
                        'recorded_by'       => $student->currentClass?->teacher_id ?? $tPrincipal->id,
                    ]);
                }
            }
        }

        // =====================================================
        // 17. COMMUNICATIONS de la direction
        // =====================================================
        $comms = [
            ['subject' => 'Réunion de parents du Trimestre 1', 'message' => 'Nous avons l\'honneur de vous inviter à la réunion de remise des bulletins du 1er trimestre le samedi 30 novembre 2025 à 9h. Votre présence est obligatoire.'],
            ['subject' => 'Rappel : Paiements de scolarité', 'message' => 'Nous vous rappelons que les frais de scolarité du deuxième trimestre sont attendus avant le 15 décembre 2025. Merci de régulariser votre situation.'],
            ['subject' => 'Fermeture exceptionnelle vendredi', 'message' => 'L\'école sera fermée ce vendredi 22 novembre pour cause de formation du personnel. Les élèves reprendront lundi.'],
        ];
        foreach ($comms as $commData) {
            $comm = Communication::create([
                'sender_id'          => $userAdm->id,
                'recipient_type'     => 'all_parents',
                'subject'            => $commData['subject'],
                'message'            => $commData['message'],
                'communication_type' => 'announcement',
                'is_sent'            => true,
                'sent_date'          => now()->subDays(rand(1, 20)),
            ]);

            // Lier aux parents
            foreach (array_slice($parents, 0, 10) as $p) {
                CommunicationRecipient::create([
                    'communication_id' => $comm->id,
                    'parent_id'        => $p->id,
                    'is_read'          => $faker->boolean(60),
                ]);
            }
        }

        // =====================================================
        // 18. EMPLOIS DU TEMPS (jours de la semaine en Français)
        // =====================================================
        $days = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi'];
        $timeSlots = [
            ['08:00', '10:00'],
            ['10:30', '12:30'],
            ['13:30', '15:30'],
        ];

        foreach ($classes as $class) {
            $classSubjects = $class->subjects;
            if ($classSubjects->isEmpty()) continue;
            
            $subjectIdx = 0;
            foreach ($days as $day) {
                foreach ($timeSlots as $slot) {
                    $sub = $classSubjects[$subjectIdx % count($classSubjects)];
                    \App\Models\Timetable::create([
                        'class_id' => $class->id,
                        'subject_id' => $sub->id,
                        'teacher_id' => $class->teacher_id,
                        'day_of_week' => $day,
                        'start_time' => $slot[0],
                        'end_time' => $slot[1],
                        'room' => 'Salle ' . strtoupper(substr($class->code, 0, 3)),
                        'year_id' => $year->id,
                    ]);
                    $subjectIdx++;
                }
            }
        }

        // =====================================================
        // 19. TRANCHES DE PAIEMENT
        // =====================================================
        $fees = \App\Models\TuitionFee::all();
        foreach ($fees as $fee) {
            \App\Models\PaymentInstallment::create([
                'tuition_fee_id' => $fee->id,
                'libelle' => '1ère Tranche',
                'percentage' => 40,
                'due_date' => '2025-10-15',
            ]);
            \App\Models\PaymentInstallment::create([
                'tuition_fee_id' => $fee->id,
                'libelle' => '2ème Tranche',
                'percentage' => 30,
                'due_date' => '2026-01-15',
            ]);
            \App\Models\PaymentInstallment::create([
                'tuition_fee_id' => $fee->id,
                'libelle' => '3ème Tranche',
                'percentage' => 30,
                'due_date' => '2026-04-15',
            ]);
        }

        // =====================================================
        // 20. GESTIONNAIRE CANTINE + ACTIVITÉS DE DÉMO
        // =====================================================
        $userCantine = User::create([
            'username'  => 'cantine',
            'email'     => 'cantine@ecole.com',
            'password'  => Hash::make('password'),
            'role'      => 'gestionnaire_cantine',
            'is_active' => true,
        ]);
        Person::create([
            'user_id'   => $userCantine->id,
            'firstname' => 'Marthe',
            'lastname'  => 'Cantine',
            'gender'    => 'F',
            'phone'     => '655000050',
        ]);

        $menus = [
            'Riz sauce arachide, plantain frit, eau minérale',
            'Haricot rouge au poisson fumé, bâton de manioc',
            'Poulet rôti, pommes de terre sautées, jus',
            'Eru et waterfufu, boisson gazeuse',
            'Spaghetti bolognaise, yaourt, fruit',
            'Couscous de maïs, légumes sautés, eau',
            'Plantain bouilli, sauce épinard, poisson grillé',
            'Riz jollof au poulet, salade de chou, jus de fruits',
            'Ndolé aux crevettes, miondo, eau minérale',
            'Beignets de maïs, sauce tomate au bœuf, jus d\'orange',
        ];
        $observationsCanteen = [
            'Service fluide, aucun incident.',
            'Légère attente à la caisse, résolue rapidement.',
            'Rupture de boissons en fin de service.',
            'Bonne ambiance, élèves satisfaits.',
            'Retard de livraison du poisson frais — substitution effectuée.',
            null, null,
        ];

        for ($d = 20; $d >= 1; $d--) {
            // Exclure week-ends (samedi=6, dimanche=0)
            $date = now()->subDays($d);
            if ($date->isWeekend()) continue;
            CanteenActivity::create([
                'manager_id'           => $userCantine->id,
                'activity_date'        => $date->toDateString(),
                'menu'                 => $faker->randomElement($menus),
                'total_students_served'=> $faker->numberBetween(180, 320),
                'total_revenue'        => $faker->randomElement([45000, 55000, 62500, 71000, 80000, 95000]),
                'notes'                => $faker->randomElement($observationsCanteen),
            ]);
        }

        // =====================================================
        // 21. GESTIONNAIRE PHARMACIE + INCIDENTS DE DÉMO
        // =====================================================
        $userPharma = User::create([
            'username'  => 'pharmacie',
            'email'     => 'pharmacie@ecole.com',
            'password'  => Hash::make('password'),
            'role'      => 'gestionnaire_pharmacie',
            'is_active' => true,
        ]);
        Person::create([
            'user_id'   => $userPharma->id,
            'firstname' => 'Bernadette',
            'lastname'  => 'Pharmacie',
            'gender'    => 'F',
            'phone'     => '655000055',
        ]);

        $incidentTypes = [
            'Malaise général', 'Fièvre légère', 'Blessure mineure', 'Maux de ventre',
            'Céphalée intense', 'Chute en cour de récré', 'Allergie cutanée',
            'Saignement de nez', 'Douleur dentaire', 'Nausée', 'Coupure légère',
        ];
        $treatmentsPharm = [
            'Paracétamol + repos en infirmerie',
            'Nettoyage et pansement',
            'Antihistaminique oral administré',
            'Compresse froide, surveillance 30 min',
            'Paracétamol 500 mg, information parents',
            'Transport à l\'hôpital de référence (cas grave)',
            'Antispasmodique + repos',
        ];
        $severities = ['mild', 'mild', 'mild', 'moderate', 'moderate', 'severe'];

        $enrolledForPharm = array_slice($enrolledStudents, 0, 30);
        for ($i = 0; $i < 12; $i++) {
            $student = $faker->randomElement($enrolledForPharm);
            PharmacyActivity::create([
                'manager_id'      => $userPharma->id,
                'student_id'      => $student->id,
                'incident_date'   => $faker->dateTimeBetween('-3 months', 'now')->format('Y-m-d'),
                'incident_type'   => $faker->randomElement($incidentTypes),
                'description'     => $faker->sentence(10),
                'medication_given'=> $faker->randomElement($treatmentsPharm),
                'parent_notified' => $faker->boolean(70),
                'sent_to_inbox'   => $faker->boolean(40),
            ]);
        }

        // =====================================================
        // 22. PARAMÈTRES ÉCOLE (Géolocalisation)
        // =====================================================
        \App\Models\SchoolSetting::updateOrCreate(
            ['key' => 'school_name'],
            ['key' => 'school_name', 'value' => 'École SmartDigiSchool']
        );
        \App\Models\SchoolSetting::updateOrCreate(
            ['key' => 'school_address'],
            ['key' => 'school_address', 'value' => 'Bastos, Yaoundé, Cameroun']
        );
        \App\Models\SchoolSetting::updateOrCreate(
            ['key' => 'school_latitude'],
            ['key' => 'school_latitude', 'value' => '3.8667']
        );
        \App\Models\SchoolSetting::updateOrCreate(
            ['key' => 'school_longitude'],
            ['key' => 'school_longitude', 'value' => '11.5167']
        );
        \App\Models\SchoolSetting::updateOrCreate(
            ['key' => 'school_phone'],
            ['key' => 'school_phone', 'value' => '+237 655 000 000']
        );
        \App\Models\SchoolSetting::updateOrCreate(
            ['key' => 'school_email'],
            ['key' => 'school_email', 'value' => 'contact@smartdigischool.cm']
        );
    }
}
