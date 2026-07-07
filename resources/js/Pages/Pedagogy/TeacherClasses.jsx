import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import ExpandableList from '@/Components/ExpandableList';
import { Head, useForm, router, Link } from '@inertiajs/react';
import Modal from '@/Components/Modal';
import InputLabel from '@/Components/InputLabel';
import InputError from '@/Components/InputError';
import TextInput from '@/Components/TextInput';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import DangerButton from '@/Components/DangerButton';
import { useState, useEffect } from 'react';

// Verrouillage désactivé — les enseignants peuvent modifier librement leurs notes
const LOCK_DAYS = Infinity;

const BEHAVIOR_TYPES = [
    { label: '👍 Encouragements', value: 'Encouragements', positive: true },
    { label: '⭐ Participation Exemplaire', value: 'Participation Exemplaire', positive: true },
    { label: '🏆 Résultats Excellents', value: 'Résultats Excellents', positive: true },
    { label: '🤝 Esprit d\'Equipe', value: "Esprit d'Equipe", positive: true },
    { label: '⚠️ Bavardage', value: 'Bavardage', positive: false },
    { label: '❌ Retard Répété', value: 'Retard Répété', positive: false },
    { label: '🚫 Insolence', value: 'Insolence', positive: false },
    { label: '📵 Téléphone en Classe', value: 'Téléphone en Classe', positive: false },
    { label: '✏️ Tricherie / Plagiat', value: 'Tricherie / Plagiat', positive: false },
    { label: '🥊 Violence / Bagarre', value: 'Violence / Bagarre', positive: false },
    { label: '📋 Autre', value: 'Autre', positive: false },
];

export default function TeacherClasses({ 
    auth, 
    classes, 
    students = [], 
    periods = [], 
    subjects = [], 
    existingGrades = {}, 
    existingAttendances = {}, 
    selectedSubject = null, 
    filters = {}, 
    myTimetables = [],
    myAttendances = {},
    presenceWeekDays = [],
    presenceWeek = '',
    trimesters = [],
    status 
}) {
    const [activeTab, setActiveTab] = useState(() => {
        if (typeof window !== 'undefined') {
            const params = new URLSearchParams(window.location.search);
            const tab = params.get('tab');
            if (['students', 'grades', 'attendance', 'discipline', 'parents', 'presences'].includes(tab)) {
                return tab;
            }
        }
        return 'students';
    }); // 'students' | 'grades' | 'attendance' | 'discipline' | 'parents' | 'presences'
    const [appreciationModal, setAppreciationModal] = useState(null); // student object
    const [parentModal, setParentModal] = useState(null); // student object
    const [attendanceHistoryModal, setAttendanceHistoryModal] = useState(null); // student object
    const [disciplineModal, setDisciplineModal] = useState(null); // student object
    const [expandedStudents, setExpandedStudents] = useState({}); // { studentId: boolean }

    // Sync active tab to URL
    useEffect(() => {
        if (typeof window !== 'undefined') {
            const params = new URLSearchParams(window.location.search);
            if (params.get('tab') !== activeTab) {
                params.set('tab', activeTab);
                window.history.replaceState(null, '', `${window.location.pathname}?${params.toString()}`);
            }
        }
    }, [activeTab]);

    // Navigation and filters state
    const [selectedTrimesterId, setSelectedTrimesterId] = useState(() => {
        if (filters.period_id) {
            const tr = trimesters?.find(t => t.period_ids.includes(parseInt(filters.period_id)));
            return tr ? tr.id : '';
        }
        return '';
    });
    const [selectedPeriodId, setSelectedPeriodId] = useState(filters.period_id || '');
    const [selectedSubjectId, setSelectedSubjectId] = useState(filters.subject_id || '');
    const [attendanceDate, setAttendanceDate] = useState(filters.attendance_date || new Date().toISOString().split('T')[0]);

    const [notifyProcessing, setNotifyProcessing] = useState(false);
    const [individualNotifyProcessing, setIndividualNotifyProcessing] = useState({});

    // 1. Form for Appreciations (Trimestre)
    const appreciationForm = useForm({
        student_id: '',
        grading_period_id: selectedPeriodId,
        teacher_appreciation: '',
    });

    // 2. Form for Batch Grades
    const gradesForm = useForm({
        class_id: filters.class_id || '',
        subject_id: selectedSubjectId || '',
        period_id: selectedPeriodId || '',
        grades: {}
    });

    // 3. Form for Batch Attendance
    const attendanceForm = useForm({
        class_id: filters.class_id || '',
        date: attendanceDate || '',
        attendances: {}
    });

    // 4. Form for Discipline Reports
    const disciplineForm = useForm({
        student_id: '',
        report_date: new Date().toISOString().split('T')[0],
        behavior_type: 'Bavardage',
        severity: 'minor', // minor, moderate, severe
        description: '',
        action_taken: '',
        request_correspondence: false,
    });

    // 5. Presence week navigation
    const [currentPresenceWeek, setCurrentPresenceWeek] = useState(presenceWeek || '');

    const navigatePresenceWeek = (direction) => {
        const current = new Date(currentPresenceWeek || new Date());
        current.setDate(current.getDate() + direction * 7);
        const newWeek = current.toISOString().split('T')[0];
        setCurrentPresenceWeek(newWeek);
        router.get(route('pedagogy.teacher.classes'), {
            ...filters,
            presence_week: newWeek,
            tab: 'presences'
        }, { preserveState: true, replace: true });
    };

    const markPresence = (timetableId, date, currentStatus) => {
        const newStatus = currentStatus === 'present' ? 'absent' : 'present';
        router.post(route('pedagogy.mark-presence'), {
            timetable_id: timetableId,
            date: date,
            status: newStatus,
        }, { preserveScroll: true });
    };

    const getPresenceStatus = (timetableId, date) => {
        const key = `${timetableId}_${date}`;
        return myAttendances[key]?.status || null;
    };

    // Sync appreciation form selected period
    useEffect(() => {
        appreciationForm.setData('grading_period_id', selectedPeriodId);
    }, [selectedPeriodId]);

    // Sync Grades Form
    useEffect(() => {
        if (students.length > 0 && selectedSubjectId && selectedPeriodId) {
            const initialGrades = {};
            students.forEach(student => {
                const existing = existingGrades[student.id];
                initialGrades[student.id] = {
                    score_value:  existing?.score_value  || '',
                    alpha_grade:  existing?.alpha_grade  || '',
                    french_grade: existing?.french_grade || '',
                    appreciation: existing?.appreciation || '',
                };
            });
            gradesForm.setData({
                class_id: filters.class_id || '',
                subject_id: selectedSubjectId,
                period_id: selectedPeriodId,
                grades: initialGrades
            });
        }
    }, [students, existingGrades, selectedSubjectId, selectedPeriodId, filters.class_id]);

    // Sync Attendance Form
    useEffect(() => {
        if (students.length > 0 && attendanceDate) {
            const initialAttendances = {};
            students.forEach(student => {
                const existing = existingAttendances[student.id];
                initialAttendances[student.id] = {
                    status: existing?.status || 'present',
                    justification: existing?.justification || '',
                };
            });
            attendanceForm.setData({
                class_id: filters.class_id || '',
                date: attendanceDate,
                attendances: initialAttendances
            });
        }
    }, [students, existingAttendances, attendanceDate, filters.class_id]);

    const isGradeLocked = (studentId) => {
        if (auth.user.role === 'directeur') return false; // Directeur can override lock
        const existing = existingGrades[studentId];
        if (!existing || !existing.updated_at) return false;
        const updatedAt = new Date(existing.updated_at);
        const now = new Date();
        const diffDays = (now - updatedAt) / (1000 * 60 * 60 * 24);
        return diffDays > LOCK_DAYS;
    };

    const handleClassChange = (classId) => {
        router.get(route('pedagogy.teacher.classes'), { 
            class_id: classId,
            subject_id: '',
            period_id: selectedPeriodId,
            attendance_date: attendanceDate,
            tab: activeTab
        }, { preserveState: false });
    };

    const handleFilterChange = (key, value) => {
        const queryParams = {
            class_id: filters.class_id,
            subject_id: key === 'subject_id' ? value : selectedSubjectId,
            period_id: key === 'period_id' ? value : selectedPeriodId,
            attendance_date: key === 'attendance_date' ? value : attendanceDate,
            tab: activeTab
        };
        
        if (key === 'subject_id') setSelectedSubjectId(value);
        if (key === 'period_id') setSelectedPeriodId(value);
        if (key === 'attendance_date') setAttendanceDate(value);

        router.get(route('pedagogy.teacher.classes'), queryParams, { preserveState: true });
    };

    const handleTrimesterChange = (trimesterId) => {
        setSelectedTrimesterId(trimesterId);
        setSelectedPeriodId('');
    };

    // Appreciations logic
    const openAppreciation = (student) => {
        const existing = student.appreciations?.find(a => a.grading_period_id == selectedPeriodId);
        appreciationForm.setData({
            student_id: student.id,
            grading_period_id: selectedPeriodId,
            teacher_appreciation: existing?.teacher_appreciation || '',
        });
        setAppreciationModal(student);
    };

    const submitAppreciation = (e) => {
        e.preventDefault();
        appreciationForm.post(route('pedagogy.appreciations.store'), {
            preserveScroll: true,
            onSuccess: () => { setAppreciationModal(null); appreciationForm.reset(); },
        });
    };

    // Grade entry logic
    const handleGradeChange = (studentId, field, value) => {
        if (isGradeLocked(studentId)) return;
        gradesForm.setData('grades', {
            ...gradesForm.data.grades,
            [studentId]: { ...gradesForm.data.grades[studentId], [field]: value }
        });
    };

    const submitGrades = (e) => {
        e.preventDefault();
        gradesForm.post(route('pedagogy.grades.batch'), { preserveScroll: true });
    };

    const handleNotifyParents = (studentId = null) => {
        if (!filters.class_id || !selectedSubjectId || !selectedPeriodId) return;
        if (studentId) {
            setIndividualNotifyProcessing(prev => ({ ...prev, [studentId]: true }));
        } else {
            setNotifyProcessing(true);
        }

        router.post(route('pedagogy.grades.notify'), {
            class_id: filters.class_id,
            subject_id: selectedSubjectId,
            period_id: selectedPeriodId,
            student_id: studentId
        }, {
            preserveScroll: true,
            onFinish: () => {
                if (studentId) {
                    setIndividualNotifyProcessing(prev => ({ ...prev, [studentId]: false }));
                } else {
                    setNotifyProcessing(false);
                }
            }
        });
    };

    // Attendance entry logic
    const handleAttendanceChange = (studentId, statusVal) => {
        attendanceForm.setData('attendances', {
            ...attendanceForm.data.attendances,
            [studentId]: { ...attendanceForm.data.attendances[studentId], status: statusVal }
        });
    };

    const handleJustificationChange = (studentId, justificationVal) => {
        attendanceForm.setData('attendances', {
            ...attendanceForm.data.attendances,
            [studentId]: { ...attendanceForm.data.attendances[studentId], justification: justificationVal }
        });
    };

    const submitAttendance = (e) => {
        e.preventDefault();
        attendanceForm.post(route('pedagogy.attendances.batch'), { preserveScroll: true });
    };

    // Discipline reports logic
    const openDisciplineReport = (student) => {
        disciplineForm.setData({
            student_id: student.id,
            report_date: new Date().toISOString().split('T')[0],
            behavior_type: 'Bavardage',
            severity: 'minor',
            description: '',
            action_taken: '',
            request_correspondence: false,
        });
        setDisciplineModal(student);
    };

    const submitDisciplineReport = (e) => {
        e.preventDefault();
        disciplineForm.post(route('pedagogy.disciplines.store'), {
            preserveScroll: true,
            onSuccess: () => { setDisciplineModal(null); disciplineForm.reset(); }
        });
    };

    const deleteDisciplineReport = (reportId) => {
        if (confirm("Voulez-vous vraiment retirer ce signalement ?")) {
            router.delete(route('pedagogy.disciplines.destroy', reportId), { preserveScroll: true });
        }
    };

    const toggleStudentExpand = (studentId) => {
        setExpandedStudents(prev => ({ ...prev, [studentId]: !prev[studentId] }));
    };

    // Helper functions
    const isPositiveBehavior = (type) => {
        return BEHAVIOR_TYPES.find(b => b.value === type)?.positive ?? false;
    };

    const getSeverityBadge = (severity) => {
        const map = {
            severe: { label: 'Grave', cls: 'bg-red-100 text-red-800 border border-red-200' },
            moderate: { label: 'Moyenne', cls: 'bg-yellow-100 text-yellow-800 border border-yellow-200' },
            minor: { label: 'Faible', cls: 'bg-blue-100 text-blue-800 border border-blue-200' },
        };
        const { label, cls } = map[severity] ?? map.minor;
        return <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${cls}`}>{label}</span>;
    };

    const getAvatarColor = (name = '') => {
        const colors = [
            'from-amber-500 to-orange-600',
            'from-rose-500 to-red-600',
            'from-violet-500 to-purple-600',
            'from-cyan-500 to-blue-600',
            'from-emerald-500 to-green-600'
        ];
        return colors[name.charCodeAt(0) % colors.length];
    };

    const currentClass = classes.find(c => c.id == filters.class_id);
    const lockedCount = students.filter(s => isGradeLocked(s.id)).length;
    const hasGrades = Object.keys(existingGrades || {}).length > 0;

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-semibold text-xl leading-tight text-gray-800">🏫 Espace Pédagogique Enseignant</h2>}
        >
            <Head title="Espace Enseignant" />

            <div className="py-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                
                {status && (
                    <div className="mb-6 bg-green-50 border-l-4 border-green-400 text-green-800 p-4 rounded-xl text-sm shadow-sm">
                        ✅ {status}
                    </div>
                )}

                <div className="flex flex-col lg:flex-row gap-6">

                    {/* ── Colonne Gauche : Liste des Classes ─────────────── */}
                    <div className="w-full lg:w-64 shrink-0 space-y-4">
                        <div className="bg-white rounded-2xl shadow-sm border border-orange-100 p-4">
                            <h3 className="text-xs font-bold uppercase text-gray-400 mb-3 tracking-wider">Mes Classes</h3>
                            {classes.length === 0 ? (
                                <p className="text-sm text-gray-400 italic">Aucune classe assignée.</p>
                            ) : (
                                <nav className="space-y-1.5">
                                    {classes.map(cls => (
                                        <button
                                            key={cls.id}
                                            onClick={() => handleClassChange(cls.id)}
                                            className={`w-full text-left px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 ${
                                                cls.id == filters.class_id
                                                    ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-md border-transparent'
                                                    : 'text-gray-600 hover:bg-orange-50/70 hover:text-orange-900 border border-transparent'
                                            }`}
                                        >
                                            <div className="flex justify-between items-center">
                                                <span>📚 {cls.libelle}</span>
                                                <span className={`text-xs px-2 py-0.5 rounded-full ${cls.id == filters.class_id ? 'bg-orange-600/40 text-white' : 'bg-orange-100 text-orange-800'}`}>
                                                    {cls.students_count ?? '…'}
                                                </span>
                                            </div>
                                        </button>
                                    ))}
                                </nav>
                            )}
                        </div>

                        {/* Raccourcis guides */}
                        <div className="bg-gradient-to-br from-orange-50 to-amber-50 rounded-2xl p-4 border border-orange-100 text-xs text-orange-950 space-y-2">
                            <h4 className="font-bold uppercase tracking-wider text-orange-800">💡 Guide de navigation</h4>
                            <p>Sélectionnez une classe puis naviguez dans les différents onglets pour gérer votre classe en direct.</p>
                            <p>Toutes les modifications de notes sont <strong>possibles à tout moment</strong>.</p>
                        </div>
                    </div>

                    {/* ── Colonne Droite : Espace de Travail Unifié ────────── */}
                    <div className="flex-1 min-w-0">
                        {!filters.class_id ? (
                            <div className="bg-white rounded-2xl shadow-sm border border-orange-100 p-16 text-center">
                                <span className="text-7xl block mb-4 animate-bounce">🏫</span>
                                <h3 className="text-xl font-bold text-gray-800 mb-2">Bienvenue dans votre Espace Enseignant</h3>
                                <p className="text-gray-400 max-w-md mx-auto text-sm">Sélectionnez une classe dans le panneau latéral gauche pour commencer à saisir les notes, faire l'appel, signaler des comportements ou consulter les profils parents.</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                
                                {/* En-tête de la classe active */}
                                <div className="bg-white rounded-2xl shadow-sm border border-orange-100 p-5">
                                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                                        <div>
                                            <h2 className="text-2xl font-black text-gray-900 flex items-center gap-2">
                                                <span>🏫</span> {currentClass?.libelle}
                                            </h2>
                                            <p className="text-sm text-gray-500 mt-1">
                                                Année Académique active · <span className="font-bold text-orange-600">{students.length} élève(s) inscrit(s)</span>
                                            </p>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-2">
                                            {/* Selecteur de période global (appliqué aux onglets notes et bulletin) */}
                                            <div className="flex items-center gap-1 text-sm bg-orange-50 px-3 py-2 rounded-xl border border-orange-100 text-orange-800">
                                                <span className="font-medium">Trimestre :</span>
                                                <select
                                                    className="bg-transparent border-none p-0 text-sm font-bold focus:ring-0 cursor-pointer w-32"
                                                    value={selectedTrimesterId}
                                                    onChange={(e) => handleTrimesterChange(e.target.value)}
                                                >
                                                    <option value="">Sélectionner...</option>
                                                    {trimesters.map(t => <option key={t.id} value={t.id}>{t.libelle}</option>)}
                                                </select>
                                                <span className="font-medium ml-2">Séquence :</span>
                                                <select
                                                    className="bg-transparent border-none p-0 text-sm font-bold focus:ring-0 cursor-pointer w-32"
                                                    value={selectedPeriodId}
                                                    onChange={(e) => handleFilterChange('period_id', e.target.value)}
                                                    disabled={!selectedTrimesterId}
                                                >
                                                    <option value="">Sélectionner...</option>
                                                    {selectedTrimesterId && periods
                                                        .filter(p => trimesters.find(t => String(t.id) === String(selectedTrimesterId))?.period_ids.includes(p.id))
                                                        .map(p => <option key={p.id} value={p.id}>{p.libelle}</option>)
                                                    }
                                                </select>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Barre de navigation des onglets */}
                                    <div className="flex flex-wrap gap-1 mt-6 border-b border-gray-100 pb-1">
                                        {[
                                            { key: 'students', label: '👥 Élèves & Bulletins' },
                                            { key: 'grades', label: '📓 Saisie des Notes' },
                                            { key: 'attendance', label: "🖐️ Registre d'Appel" },
                                            { key: 'discipline', label: '⚠️ Discipline & Vie' },
                                            { key: 'parents', label: '📞 Profils Parents' },
                                            ...(auth.user.role === 'enseignant' ? [{ key: 'presences', label: '✅ Mes Présences' }] : []),
                                        ].map(tab => (
                                            <button
                                                key={tab.key}
                                                onClick={() => setActiveTab(tab.key)}
                                                className={`px-4 py-2.5 text-sm font-bold rounded-xl transition-all duration-200 ${
                                                    activeTab === tab.key
                                                        ? 'bg-orange-600 text-white shadow-sm'
                                                        : 'text-gray-500 hover:text-gray-900 hover:bg-orange-50/40'
                                                }`}
                                            >
                                                {tab.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* ──────── TAB 1 : ELEVES & BULLETINS ──────── */}
                                {activeTab === 'students' && (
                                    <ExpandableList
                                        data={students}
                                        limit={10}
                                        renderList={(visibleStudents) => (
                                            <div className="space-y-3">
                                                {visibleStudents.length === 0 && (
                                                    <div className="bg-white rounded-2xl p-12 text-center text-gray-400 border border-orange-100">Aucun élève enregistré dans cette classe.</div>
                                                )}
                                                {visibleStudents.map((student, index) => {
                                                    const studentAbsences = student.attendances?.filter(a => a.status === 'absent').length ?? 0;
                                                    const studentIncidents = student.discipline_reports?.filter(r => !isPositiveBehavior(r.behavior_type)).length ?? 0;
                                                    const studentPraises = student.discipline_reports?.filter(r => isPositiveBehavior(r.behavior_type)).length ?? 0;
                                                    const initials = `${student.person?.firstname?.charAt(0) ?? ''}${student.person?.lastname?.charAt(0) ?? ''}`;
                                                    const appreciation = student.appreciations?.find(a => a.grading_period_id == selectedPeriodId);

                                                    return (
                                                        <div key={student.id} className="bg-white rounded-2xl shadow-sm border border-orange-100 p-5 hover:shadow-md transition duration-200">
                                                            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                                                                <div className="flex items-center gap-4 flex-1 min-w-0">
                                                                    <div className={`w-12 h-12 rounded-full bg-gradient-to-br ${getAvatarColor(student.person?.lastname ?? '')} flex items-center justify-center text-white font-black text-sm shadow shrink-0`}>
                                                                        {initials}
                                                                    </div>
                                                                    <div className="min-w-0">
                                                                        <h4 className="font-bold text-gray-900 uppercase text-sm truncate">
                                                                            {student.person?.firstname} {student.person?.lastname}
                                                                        </h4>
                                                                        <p className="text-xs text-gray-400 font-mono mt-0.5">ID: {student.matricule}</p>
                                                                        <div className="flex flex-wrap gap-2 mt-1.5">
                                                                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${studentAbsences > 3 ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>
                                                                                🚨 {studentAbsences} absence(s)
                                                                            </span>
                                                                            {studentIncidents > 0 && (
                                                                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                                                                                    ⚠️ {studentIncidents} incident(s)
                                                                                </span>
                                                                            )}
                                                                            {studentPraises > 0 && (
                                                                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
                                                                                    🌟 {studentPraises} félicitation(s)
                                                                                </span>
                                                                            )}
                                                                        </div>
                                                                    </div>
                                                                </div>

                                                                {/* Appréciation globale sur le trimestre */}
                                                                <div className="flex-1 min-w-0 hidden md:block">
                                                                    {appreciation?.teacher_appreciation ? (
                                                                        <div className="text-xs text-gray-600 bg-amber-50/50 border border-amber-100 rounded-xl px-3 py-2 italic max-w-sm">
                                                                            <span className="font-bold text-amber-800 not-italic block text-[10px] uppercase mb-0.5">Appréciation bulletin :</span>
                                                                            "{appreciation.teacher_appreciation}"
                                                                        </div>
                                                                    ) : (
                                                                        <span className="text-xs text-gray-300 italic">Aucune appréciation globale pour ce trimestre.</span>
                                                                    )}
                                                                </div>

                                                                {/* Boutons d'actions */}
                                                                <div className="flex flex-wrap gap-2 shrink-0">
                                                                    <button
                                                                        onClick={() => setParentModal(student)}
                                                                        className="px-3.5 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-xl text-xs font-bold transition flex items-center gap-1"
                                                                    >
                                                                        📞 Parents
                                                                    </button>

                                                                    <button
                                                                        onClick={() => openAppreciation(student)}
                                                                        className="px-3.5 py-2 bg-orange-50 hover:bg-orange-100 text-orange-700 rounded-xl text-xs font-bold transition flex items-center gap-1"
                                                                    >
                                                                        ✏️ Appreciation
                                                                    </button>

                                                                    <a
                                                                        href={route('pedagogy.report-cards.download', { student: student.id, period_id: selectedPeriodId })}
                                                                        target="_blank"
                                                                        rel="noopener noreferrer"
                                                                        className="px-3.5 py-2 bg-gray-50 hover:bg-gray-150 text-gray-700 rounded-xl text-xs font-bold transition border border-gray-200 flex items-center gap-1"
                                                                    >
                                                                        📄 Bulletin PDF
                                                                    </a>
                                                                </div>
                                                            </div>

                                                            {/* Version mobile appréciations */}
                                                            {appreciation?.teacher_appreciation && (
                                                                <div className="mt-3 md:hidden text-xs text-gray-600 bg-amber-50/50 border border-amber-100 rounded-xl px-3 py-2 italic">
                                                                    <span className="font-bold text-amber-800 not-italic block text-[10px] uppercase mb-0.5">Appréciation bulletin :</span>
                                                                    "{appreciation.teacher_appreciation}"
                                                                </div>
                                                            )}
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        )}
                                    />
                                )}

                                {/* ──────── TAB 2 : SAISIE DES NOTES ──────── */}
                                {activeTab === 'grades' && (
                                    <div className="space-y-4">
                                        <div className="bg-white rounded-2xl shadow-sm border border-orange-100 p-5">
                                            <h3 className="text-sm font-bold text-gray-800 mb-3 uppercase tracking-wider">Choix de la Matière</h3>
                                            <div className="w-full md:w-1/2">
                                                <select
                                                    className="w-full text-sm rounded-xl border-orange-200 focus:border-orange-500 focus:ring focus:ring-orange-200 focus:ring-opacity-50"
                                                    value={selectedSubjectId}
                                                    onChange={(e) => handleFilterChange('subject_id', e.target.value)}
                                                >
                                                    <option value="">-- Sélectionner la matière --</option>
                                                    {subjects.map(s => (
                                                        <option key={s.id} value={s.id}>{s.libelle} (Coeff {s.coefficient})</option>
                                                    ))}
                                                </select>
                                            </div>
                                        </div>

                                        {!selectedSubjectId || !selectedPeriodId ? (
                                            <div className="bg-white rounded-2xl shadow-sm border border-orange-100 p-12 text-center">
                                                <span className="text-5xl block mb-4">👆</span>
                                                <h3 className="text-lg font-bold text-gray-800 mb-1">Veuillez sélectionner un trimestre, une séquence et une matière</h3>
                                                <p className="text-gray-400 text-sm">Pour commencer la saisie des notes, vous devez d'abord choisir le trimestre, la séquence (en haut à droite) et la matière.</p>
                                            </div>
                                        ) : (
                                            <form onSubmit={submitGrades} className="bg-white rounded-2xl shadow-sm border border-orange-100 p-6 space-y-6">
                                                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-orange-100 pb-4">
                                                    <div>
                                                        <h3 className="text-lg font-black uppercase text-gray-900">{selectedSubject?.libelle}</h3>
                                                        <p className="text-xs text-gray-500 mt-0.5">
                                                            Système : <strong className="text-orange-700">{selectedSubject?.grading_type === 'numeric' ? 'Numérique (/20)' : selectedSubject?.grading_type === 'alpha' ? 'Lettres (A+, B...)' : 'Mentions (Très Bien...)'}</strong>
                                                            {' · '} Coefficient : <strong className="text-orange-700">{selectedSubject?.coefficient}</strong>
                                                            {' · '} Période : <strong className="text-orange-700">{periods.find(p => p.id == selectedPeriodId)?.libelle}</strong>
                                                        </p>
                                                    </div>

                                                    <div className="flex gap-2">
                                                        {hasGrades && (
                                                            <button
                                                                type="button"
                                                                onClick={() => handleNotifyParents()}
                                                                disabled={notifyProcessing}
                                                                className="px-4 py-2 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow transition"
                                                            >
                                                                {notifyProcessing ? '⏳ Envoi...' : '📤 Envoyer aux Parents'}
                                                            </button>
                                                        )}

                                                        <PrimaryButton
                                                            type="submit"
                                                            disabled={gradesForm.processing}
                                                            className={`rounded-xl px-4 py-2.5 bg-orange-600 hover:bg-orange-700 text-xs font-bold text-white shadow ${gradesForm.isDirty ? 'animate-pulse ring-2 ring-orange-300' : ''}`}
                                                        >
                                                            💾 Sauvegarder
                                                        </PrimaryButton>
                                                    </div>
                                                </div>



                                                <div className="overflow-x-auto">
                                                    <table className="min-w-full text-sm">
                                                        <thead>
                                                            <tr className="bg-orange-50/50 border-y border-orange-100">
                                                                <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase w-12">#</th>
                                                                <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Élève</th>
                                                                <th className="px-4 py-3 text-center text-xs font-bold text-orange-700 uppercase w-44">Note</th>
                                                                <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Appréciation / Observation</th>
                                                                <th className="px-4 py-3 text-center text-xs font-bold text-gray-500 uppercase w-20">Actions</th>
                                                            </tr>
                                                        </thead>
                                                        <tbody>
                                                            {students.map((student, idx) => {
                                                                const locked = isGradeLocked(student.id);
                                                                const sGrade = gradesForm.data.grades[student.id];

                                                                return (
                                                                    <tr key={student.id} className={`border-b border-orange-50/50 hover:bg-orange-50/20 transition ${locked ? 'bg-gray-50/60 opacity-70' : ''}`}>
                                                                        <td className="px-4 py-3 text-gray-400 font-mono text-xs">{idx + 1}</td>
                                                                        <td className="px-4 py-3 font-semibold uppercase text-xs text-gray-800">
                                                                            {student.person?.firstname} {student.person?.lastname}
                                                                        </td>
                                                                        
                                                                        {/* Note Input */}
                                                                        <td className="px-4 py-3 text-center">
                                                                            <input
                                                                                type="number" step="0.25" min="0" max="20"
                                                                                className="w-24 text-center rounded-lg text-sm font-bold border-orange-200 focus:border-orange-500 focus:ring-0 disabled:bg-gray-150 disabled:cursor-not-allowed"
                                                                                value={sGrade?.score_value || ''}
                                                                                onChange={(e) => handleGradeChange(student.id, 'score_value', e.target.value)}
                                                                                placeholder="/20"
                                                                                disabled={locked}
                                                                            />
                                                                        </td>

                                                                        {/* Appreciation Input */}
                                                                        <td className="px-4 py-3">
                                                                            <input
                                                                                type="text"
                                                                                className="w-full border-b border-orange-200 bg-transparent text-sm focus:border-orange-500 focus:ring-0 disabled:opacity-50"
                                                                                value={sGrade?.appreciation || ''}
                                                                                onChange={(e) => handleGradeChange(student.id, 'appreciation', e.target.value)}
                                                                                placeholder="Ex: Excellent travail..."
                                                                                disabled={locked}
                                                                            />
                                                                        </td>

                                                                        {/* Actions Individuelles */}
                                                                        <td className="px-4 py-3 text-center flex justify-center items-center gap-1.5">
                                                                            {locked ? (
                                                                                <span title={`Verrouillé après ${LOCK_DAYS} jours`} className="text-base cursor-help">🔒</span>
                                                                            ) : (
                                                                                existingGrades[student.id] && (
                                                                                    <button
                                                                                        type="button"
                                                                                        onClick={() => handleNotifyParents(student.id)}
                                                                                        disabled={individualNotifyProcessing[student.id]}
                                                                                        title="Informer les parents individuellement"
                                                                                        className="p-1.5 text-orange-600 hover:bg-orange-50 rounded-lg border border-orange-100 transition disabled:opacity-40"
                                                                                    >
                                                                                        🔔
                                                                                    </button>
                                                                                )
                                                                            )}
                                                                        </td>
                                                                    </tr>
                                                                );
                                                            })}
                                                        </tbody>
                                                    </table>
                                                </div>
                                            </form>
                                        )}
                                    </div>
                                )}

                                {/* ──────── TAB 3 : REGISTRE D'APPEL ──────── */}
                                {activeTab === 'attendance' && (
                                    <form onSubmit={submitAttendance} className="bg-white rounded-2xl shadow-sm border border-orange-100 p-6 space-y-6">
                                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-orange-100 pb-4">
                                            <div className="flex items-center gap-3">
                                                <div className="bg-orange-50 px-3 py-2 rounded-xl border border-orange-100 text-sm font-semibold text-orange-850 flex items-center gap-1">
                                                    <span>📅 Date d'appel :</span>
                                                    <input
                                                        type="date"
                                                        className="bg-transparent border-none p-0 text-sm font-bold focus:ring-0 cursor-pointer text-orange-900"
                                                        value={attendanceDate}
                                                        onChange={(e) => handleFilterChange('attendance_date', e.target.value)}
                                                    />
                                                </div>
                                            </div>

                                            <PrimaryButton
                                                type="submit"
                                                disabled={attendanceForm.processing}
                                                className={`rounded-xl px-4 py-2.5 bg-orange-600 hover:bg-orange-700 text-xs font-bold text-white shadow ${attendanceForm.isDirty ? 'animate-pulse ring-2 ring-orange-300' : ''}`}
                                            >
                                                💾 Sauvegarder le Registre
                                            </PrimaryButton>
                                        </div>

                                        <div className="overflow-x-auto">
                                            <table className="min-w-full text-sm">
                                                <thead>
                                                    <tr className="bg-orange-50/50 border-y border-orange-100">
                                                        <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase w-12">#</th>
                                                        <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Élève</th>
                                                        <th className="px-4 py-3 text-center text-xs font-bold text-orange-700 uppercase w-64">Statut de Présence</th>
                                                        <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Justification (Absence/Retard)</th>
                                                        <th className="px-4 py-3 text-center text-xs font-bold text-gray-500 uppercase w-20">Histo.</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {students.map((student, idx) => {
                                                        const sAtt = attendanceForm.data.attendances[student.id];

                                                        return (
                                                            <tr key={student.id} className="border-b border-orange-50/50 hover:bg-orange-50/20 transition">
                                                                <td className="px-4 py-3 text-gray-400 font-mono text-xs">{idx + 1}</td>
                                                                <td className="px-4 py-3 font-semibold uppercase text-xs text-gray-800">
                                                                    {student.person?.firstname} {student.person?.lastname}
                                                                </td>

                                                                {/* Status Selectors */}
                                                                <td className="px-4 py-3">
                                                                    <div className="flex justify-center gap-1 bg-gray-50 p-1 rounded-xl border border-gray-150">
                                                                        {[
                                                                            { key: 'present', label: 'Présent', color: 'peer-checked:bg-green-600 peer-checked:text-white text-green-700 bg-white' },
                                                                            { key: 'absent', label: 'Absent', color: 'peer-checked:bg-red-600 peer-checked:text-white text-red-700 bg-white' },
                                                                            { key: 'late', label: 'Retard', color: 'peer-checked:bg-yellow-500 peer-checked:text-white text-yellow-750 bg-white' },
                                                                            { key: 'excused', label: 'Excusé', color: 'peer-checked:bg-blue-600 peer-checked:text-white text-blue-700 bg-white' }
                                                                        ].map(opt => (
                                                                            <label key={opt.key} className="flex-1 cursor-pointer select-none">
                                                                                <input
                                                                                    type="radio"
                                                                                    name={`attendance-${student.id}`}
                                                                                    className="sr-only peer"
                                                                                    checked={sAtt?.status === opt.key}
                                                                                    onChange={() => handleAttendanceChange(student.id, opt.key)}
                                                                                />
                                                                                <span className={`block text-center text-[10px] font-bold py-1.5 px-2.5 rounded-lg border border-transparent transition-all peer-checked:shadow-sm ${opt.color}`}>
                                                                                    {opt.label}
                                                                                </span>
                                                                            </label>
                                                                        ))}
                                                                    </div>
                                                                </td>

                                                                {/* Justification Field */}
                                                                <td className="px-4 py-3">
                                                                    {sAtt?.status !== 'present' ? (
                                                                        <input
                                                                            type="text"
                                                                            className="w-full text-xs rounded-lg border-orange-200 focus:border-orange-500 focus:ring-0"
                                                                            value={sAtt?.justification || ''}
                                                                            onChange={(e) => handleJustificationChange(student.id, e.target.value)}
                                                                            placeholder="Justification ou motif..."
                                                                            required={sAtt?.status === 'excused'} // Obligatoire si excusé
                                                                        />
                                                                    ) : (
                                                                        <span className="text-xs text-gray-300 italic">Aucune justification nécessaire.</span>
                                                                    )}
                                                                </td>

                                                                {/* Attendance history log */}
                                                                <td className="px-4 py-3 text-center">
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => setAttendanceHistoryModal(student)}
                                                                        className="p-1 bg-orange-50 text-orange-700 border border-orange-200 hover:bg-orange-100 rounded-lg text-xs font-bold transition"
                                                                        title="Historique des absences"
                                                                    >
                                                                        📜
                                                                    </button>
                                                                </td>
                                                            </tr>
                                                        );
                                                    })}
                                                </tbody>
                                            </table>
                                        </div>
                                    </form>
                                )}

                                {/* ──────── TAB : HISTORIQUE PRÉSENCES ÉLÈVES ──────── */}
                                {activeTab === 'attendance_history' && (
                                    <div className="bg-white rounded-2xl shadow-sm border border-orange-100 p-6">
                                        <h3 className="text-lg font-black text-gray-800 mb-1">📜 Historique des Présences Élèves</h3>
                                        <p className="text-xs text-gray-400 mb-5">Tous les enregistrements de présence pour cette classe, triés par date (les plus récents en premier).</p>
                                        <div className="overflow-x-auto">
                                            <table className="min-w-full text-sm">
                                                <thead>
                                                    <tr className="bg-orange-50/50 border-y border-orange-100">
                                                        <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Élève</th>
                                                        <th className="px-4 py-3 text-center text-xs font-bold text-gray-500 uppercase">Date</th>
                                                        <th className="px-4 py-3 text-center text-xs font-bold text-orange-700 uppercase">Statut</th>
                                                        <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Motif</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {(() => {
                                                        const allAttendances = students.flatMap(student =>
                                                            (student.attendances ?? []).map(att => ({ ...att, student }))
                                                        ).sort((a, b) => new Date(b.attendance_date) - new Date(a.attendance_date));
                                                        if (!allAttendances.length) return (
                                                            <tr><td colSpan={4} className="px-4 py-10 text-center text-gray-400 italic">Aucun historique de présence enregistré.</td></tr>
                                                        );
                                                        return allAttendances.map((att, i) => (
                                                            <tr key={`att-${att.student.id}-${i}`} className="border-b border-orange-50/40 hover:bg-orange-50/20 transition">
                                                                <td className="px-4 py-3 font-semibold uppercase text-xs text-gray-800">
                                                                    {att.student.person?.firstname} {att.student.person?.lastname}
                                                                </td>
                                                                <td className="px-4 py-3 text-center text-xs text-gray-500">
                                                                    {att.attendance_date ? new Date(att.attendance_date).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'long' }) : '—'}
                                                                </td>
                                                                <td className="px-4 py-3 text-center">
                                                                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                                                        att.status === 'present' ? 'bg-green-100 text-green-700' :
                                                                        att.status === 'absent'  ? 'bg-red-100 text-red-700' :
                                                                        att.status === 'late'    ? 'bg-yellow-100 text-yellow-700' :
                                                                        att.status === 'excused' ? 'bg-blue-100 text-blue-700' :
                                                                        'bg-gray-100 text-gray-500'
                                                                    }`}>
                                                                        {att.status === 'present' ? '✓ Présent' : att.status === 'absent' ? '✗ Absent' : att.status === 'late' ? '⏰ Retard' : att.status === 'excused' ? '📋 Excusé' : att.status}
                                                                    </span>
                                                                </td>
                                                                <td className="px-4 py-3 text-xs text-gray-500 italic">{att.reason ?? att.justification ?? '—'}</td>
                                                            </tr>
                                                        ));
                                                    })()}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                )}

                                {/* ──────── TAB : NOTES PAR SÉQUENCE ──────── */}
                                {activeTab === 'grades_history' && (
                                    <div className="bg-white rounded-2xl shadow-sm border border-orange-100 p-6">
                                        <h3 className="text-lg font-black text-gray-800 mb-1">📊 Notes par Séquence</h3>
                                        <p className="text-xs text-gray-400 mb-5">Toutes les notes saisies pour les élèves de cette classe, par matière et par séquence.</p>
                                        <div className="overflow-x-auto">
                                            <table className="min-w-full text-sm">
                                                <thead>
                                                    <tr className="bg-orange-50/50 border-y border-orange-100">
                                                        <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Élève</th>
                                                        <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Matière</th>
                                                        <th className="px-4 py-3 text-center text-xs font-bold text-orange-700 uppercase">Séquence</th>
                                                        <th className="px-4 py-3 text-center text-xs font-bold text-gray-500 uppercase">Note /20</th>
                                                        <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Appréciation</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {(() => {
                                                        const allGrades = students.flatMap(student =>
                                                            (student.grades ?? []).map(g => ({ ...g, student }))
                                                        ).sort((a, b) => (a.student.person?.lastname ?? '').localeCompare(b.student.person?.lastname ?? ''));
                                                        if (!allGrades.length) return (
                                                            <tr><td colSpan={5} className="px-4 py-10 text-center text-gray-400 italic">Aucune note enregistrée pour cette classe.</td></tr>
                                                        );
                                                        return allGrades.map((g, i) => (
                                                            <tr key={g.id ?? i} className="border-b border-orange-50/40 hover:bg-orange-50/20 transition">
                                                                <td className="px-4 py-3 font-semibold uppercase text-xs text-gray-800">
                                                                    {g.student.person?.firstname} {g.student.person?.lastname}
                                                                </td>
                                                                <td className="px-4 py-3 text-xs text-gray-600 font-medium">{g.subject?.libelle ?? '—'}</td>
                                                                <td className="px-4 py-3 text-center">
                                                                    <span className="text-[10px] font-bold bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full">
                                                                        {g.grading_period?.libelle ?? '—'}
                                                                    </span>
                                                                </td>
                                                                <td className="px-4 py-3 text-center">
                                                                    <span className={`text-base font-black ${
                                                                        parseFloat(g.score_value) >= 14 ? 'text-emerald-600' :
                                                                        parseFloat(g.score_value) >= 10 ? 'text-amber-600' :
                                                                        'text-red-600'
                                                                    }`}>{g.score_value ?? g.alpha_grade ?? '—'}</span>
                                                                    {g.score_value != null && <span className="text-gray-300 text-xs">/20</span>}
                                                                </td>
                                                                <td className="px-4 py-3 text-xs text-gray-500 italic">{g.appreciation ?? '—'}</td>
                                                            </tr>
                                                        ));
                                                    })()}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                )}

                                {/* ──────── TAB 4 : DISCIPLINE & COMPORTEMENT ──────── */}
                                {activeTab === 'discipline' && (
                                    <div className="space-y-4">
                                        <div className="bg-white rounded-2xl shadow-sm border border-orange-100 p-6 space-y-6">
                                            <div className="border-b border-orange-100 pb-4">
                                                <h3 className="text-lg font-black text-gray-800 uppercase">Suivi de la Discipline</h3>
                                                <p className="text-xs text-gray-500 mt-0.5">Enregistrez les comportements méritants ainsi que les manquements. Vous pouvez demander l'envoi d'une correspondance formelle aux parents.</p>
                                            </div>

                                            <div className="divide-y divide-orange-50">
                                                {students.length === 0 ? (
                                                    <div className="p-10 text-center text-gray-400">Aucun élève trouvé.</div>
                                                ) : (
                                                    students.map(student => {
                                                        const positiveReports = student.discipline_reports?.filter(r => isPositiveBehavior(r.behavior_type)) ?? [];
                                                        const negativeReports = student.discipline_reports?.filter(r => !isPositiveBehavior(r.behavior_type)) ?? [];
                                                        const isExpanded = expandedStudents[student.id] || false;

                                                        return (
                                                            <div key={student.id} className="py-4 first:pt-0 last:pb-0 space-y-3">
                                                                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                                                                    <div className="flex items-center gap-3">
                                                                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-400 to-amber-500 flex items-center justify-center text-white font-black text-xs shadow-sm">
                                                                            {student.person?.firstname?.charAt(0)}{student.person?.lastname?.charAt(0)}
                                                                        </div>
                                                                        <div>
                                                                            <h4 className="font-bold text-sm uppercase text-gray-900">{student.person?.firstname} {student.person?.lastname}</h4>
                                                                            <div className="flex gap-2 mt-1">
                                                                                <span className="text-[10px] font-semibold text-green-700 bg-green-50 border border-green-200 px-2 py-0.5 rounded-full">
                                                                                    ⭐ {positiveReports.length} mérite(s)
                                                                                </span>
                                                                                <span className="text-[10px] font-semibold text-red-700 bg-red-50 border border-red-200 px-2 py-0.5 rounded-full">
                                                                                    ⚠️ {negativeReports.length} incident(s)
                                                                                </span>
                                                                            </div>
                                                                        </div>
                                                                    </div>

                                                                    <div className="flex items-center gap-2">
                                                                        <button
                                                                            onClick={() => openDisciplineReport(student)}
                                                                            className="px-3 py-1.5 bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs rounded-xl shadow transition"
                                                                        >
                                                                            + Signaler
                                                                        </button>
                                                                        
                                                                        <button
                                                                            onClick={() => toggleStudentExpand(student.id)}
                                                                            className="px-3 py-1.5 bg-gray-50 border border-gray-200 hover:bg-gray-100 text-gray-600 font-bold text-xs rounded-xl transition flex items-center gap-1"
                                                                        >
                                                                            {isExpanded ? '▲ Cacher' : `▼ Consulter (${student.discipline_reports?.length || 0})`}
                                                                        </button>
                                                                    </div>
                                                                </div>

                                                                {/* Dossier dépliable */}
                                                                {isExpanded && (
                                                                    <div className="pl-4 border-l-2 border-orange-200 mt-2 space-y-2">
                                                                        {student.discipline_reports && student.discipline_reports.length > 0 ? (
                                                                            student.discipline_reports.map(report => {
                                                                                const isPos = isPositiveBehavior(report.behavior_type);
                                                                                return (
                                                                                    <div
                                                                                        key={report.id}
                                                                                        className={`relative group p-4 rounded-xl text-xs ${
                                                                                            isPos 
                                                                                                ? 'bg-green-50 border border-green-100 text-green-900' 
                                                                                                : 'bg-red-50 border border-red-100 text-red-900'
                                                                                        }`}
                                                                                    >
                                                                                        <div className="flex flex-wrap items-center gap-2 mb-1">
                                                                                            <span className="font-mono text-[10px] text-gray-500 bg-gray-100 px-2 py-0.5 rounded">
                                                                                                {new Date(report.report_date).toLocaleDateString('fr-FR')}
                                                                                            </span>
                                                                                            <strong className="text-sm">{report.behavior_type}</strong>
                                                                                            {!isPos && getSeverityBadge(report.severity)}
                                                                                            {isPos && <span className="text-[10px] bg-green-150 text-green-800 border border-green-200 px-2 py-0.5 rounded-full font-bold">Mérite ✨</span>}
                                                                                        </div>
                                                                                        <p className="text-gray-700 italic mt-1 font-medium">"{report.description}"</p>
                                                                                        {report.action_taken && (
                                                                                            <p className="text-[10px] text-gray-500 mt-1.5"><strong>Action prise :</strong> {report.action_taken}</p>
                                                                                        )}
                                                                                        <p className="text-[9px] text-gray-400 mt-2 text-right">
                                                                                            — Signalé par {report.teacher?.person?.firstname || 'Enseignant'} {report.teacher?.person?.lastname || ''}
                                                                                        </p>
                                                                                        <button
                                                                                            onClick={() => deleteDisciplineReport(report.id)}
                                                                                            className="absolute top-2.5 right-3 text-gray-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-all font-bold text-xs"
                                                                                            title="Supprimer le signalement"
                                                                                        >
                                                                                            ✕
                                                                                        </button>
                                                                                    </div>
                                                                                );
                                                                            })
                                                                        ) : (
                                                                            <p className="text-xs text-green-600 italic">Dossier disciplinaire vierge — aucun incident.</p>
                                                                        )}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        );
                                                    })
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* ──────── TAB 5 : CONTACTS PARENTS ──────── */}
                                {activeTab === 'parents' && (
                                    <div className="bg-white rounded-2xl shadow-sm border border-orange-100 overflow-hidden">
                                        {students.length === 0 ? (
                                            <div className="p-12 text-center text-gray-400">Aucun élève enregistré.</div>
                                        ) : (
                                            <table className="min-w-full text-sm">
                                                <thead>
                                                    <tr className="bg-orange-50 border-b border-orange-100">
                                                        <th className="px-5 py-3 text-left text-xs font-bold uppercase text-gray-500">Élève</th>
                                                        <th className="px-5 py-3 text-left text-xs font-bold uppercase text-gray-500">Parent / Tuteur</th>
                                                        <th className="px-5 py-3 text-left text-xs font-bold uppercase text-gray-500">Téléphone</th>
                                                        <th className="px-5 py-3 text-left text-xs font-bold uppercase text-gray-500">Email</th>
                                                        <th className="px-5 py-3 text-center text-xs font-bold uppercase text-gray-500">Contact d'urgence</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {students.map(student =>
                                                        student.parents?.length > 0 ? (
                                                            student.parents.map((parent, pi) => (
                                                                <tr key={`${student.id}-${pi}`} className="border-b border-orange-50 hover:bg-orange-50/20 transition">
                                                                    {pi === 0 && (
                                                                        <td className="px-5 py-3 font-bold uppercase align-top text-xs text-gray-800" rowSpan={student.parents.length}>
                                                                            {student.person?.firstname} {student.person?.lastname}
                                                                        </td>
                                                                    )}
                                                                    <td className="px-5 py-3 text-xs">
                                                                        <div className="font-bold text-gray-900">{parent.person?.firstname} {parent.person?.lastname}</div>
                                                                        <div className="text-gray-400 font-medium">{parent.is_tutor ? 'Tuteur légal' : 'Parent'}</div>
                                                                    </td>
                                                                    <td className="px-5 py-3 text-xs">
                                                                        <a href={`tel:${parent.person?.phone}`} className="text-orange-600 hover:underline font-bold">{parent.person?.phone ?? '—'}</a>
                                                                    </td>
                                                                    <td className="px-5 py-3 text-xs text-gray-600 truncate max-w-[180px]">
                                                                        {parent.person?.user?.email ?? parent.person?.email ?? '—'}
                                                                    </td>
                                                                    <td className="px-5 py-3 text-center text-xs">
                                                                        {parent.pivot?.is_primary_contact ? (
                                                                            <span className="inline-block px-2.5 py-0.5 rounded-full bg-green-100 text-green-800 font-bold border border-green-200">Principal ✓</span>
                                                                        ) : (
                                                                            <span className="text-gray-300 font-mono">—</span>
                                                                        )}
                                                                    </td>
                                                                </tr>
                                                            ))
                                                        ) : (
                                                            <tr key={student.id} className="border-b border-orange-50">
                                                                <td className="px-5 py-3 font-bold uppercase text-xs">{student.person?.firstname} {student.person?.lastname}</td>
                                                                <td colSpan={4} className="px-5 py-3 text-gray-400 italic text-xs">Aucun contact parent enregistré</td>
                                                            </tr>
                                                        )
                                                    )}
                                                </tbody>
                                            </table>
                                        )}
                                    </div>
                                )}

                                {/* ──────── TAB 6 : MES PRÉSENCES (ENSEIGNANTS SEULEMENT) ──────── */}
                                {activeTab === 'presences' && (
                                    <div className="space-y-4">
                                        {/* Header */}
                                        <div className="bg-gradient-to-br from-emerald-600 to-teal-700 rounded-2xl p-6 text-white shadow-xl">
                                            <div className="flex items-start justify-between flex-wrap gap-4">
                                                <div>
                                                    <h2 className="text-xl font-black flex items-center gap-2">✅ Mes Présences</h2>
                                                    <p className="text-emerald-100 text-sm mt-1">Marquez votre présence pour chaque cours planifié. Un cours non marqué après sa date compte comme une absence.</p>
                                                </div>
                                                <div className="flex items-center gap-3 bg-white/20 rounded-xl px-4 py-2">
                                                    <button onClick={() => navigatePresenceWeek(-1)} className="text-white hover:text-emerald-200 font-black text-lg transition" title="Semaine précédente">‹</button>
                                                    <span className="font-bold text-sm min-w-[160px] text-center">
                                                        {presenceWeekDays[0]?.date} → {presenceWeekDays[presenceWeekDays.length - 1]?.date}
                                                    </span>
                                                    <button onClick={() => navigatePresenceWeek(1)} className="text-white hover:text-emerald-200 font-black text-lg transition" title="Semaine suivante">›</button>
                                                </div>
                                            </div>
                                        </div>

                                        {myTimetables.length === 0 ? (
                                            <div className="bg-white rounded-2xl border border-dashed border-gray-200 p-16 text-center">
                                                <div className="text-5xl mb-3 opacity-30">📅</div>
                                                <p className="text-gray-500 font-semibold">Aucun cours planifié dans votre emploi du temps.</p>
                                                <p className="text-gray-400 text-sm mt-1">Contactez l'administration pour configurer votre planning.</p>
                                            </div>
                                        ) : (
                                            <div className="bg-white rounded-2xl border border-emerald-100 shadow-sm overflow-hidden">
                                                <div className="p-5 border-b border-emerald-100">
                                                    <h3 className="font-bold text-gray-800">Grille de présence — semaine du {presenceWeekDays[0]?.date}</h3>
                                                    <p className="text-xs text-gray-400 mt-0.5">Cliquez pour basculer entre Présent et Absent pour chaque cours.</p>
                                                </div>
                                                <div className="overflow-x-auto">
                                                    <table className="w-full text-xs">
                                                        <thead>
                                                            <tr className="border-b border-gray-100 bg-gray-50">
                                                                <th className="px-4 py-3 text-left text-gray-500 font-semibold w-44">Cours / Classe</th>
                                                                {presenceWeekDays.map(d => (
                                                                    <th key={d.key} className="px-3 py-3 text-center text-gray-500 font-semibold min-w-[110px]">
                                                                        <div className="font-bold">{d.label}</div>
                                                                        <div className="font-normal text-gray-400">{d.date}</div>
                                                                    </th>
                                                                ))}
                                                            </tr>
                                                        </thead>
                                                        <tbody>
                                                            {myTimetables.map(slot => (
                                                                <tr key={slot.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                                                                    <td className="px-4 py-3">
                                                                        <p className="font-semibold text-gray-800">{slot.subject?.libelle}</p>
                                                                        <p className="text-gray-400 text-[10px]">{slot.school_class?.libelle}</p>
                                                                        <p className="text-gray-400 text-[10px] font-mono">{slot.start_time?.slice(0,5)} – {slot.end_time?.slice(0,5)}</p>
                                                                    </td>
                                                                    {presenceWeekDays.map(d => {
                                                                        const isThisDay = slot.day_of_week?.toLowerCase() === d.label?.toLowerCase();
                                                                        const presStatus = getPresenceStatus(slot.id, d.date);
                                                                        const isPast = new Date(d.date + 'T23:59:59') < new Date();
                                                                        return (
                                                                            <td key={d.key} className="px-3 py-3 text-center">
                                                                                {isThisDay ? (
                                                                                    <button
                                                                                        onClick={() => markPresence(slot.id, d.date, presStatus)}
                                                                                        className={`w-full py-2 px-2 rounded-lg font-bold text-[11px] transition-all ${
                                                                                            presStatus === 'present'
                                                                                                ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200 border border-emerald-200'
                                                                                                : presStatus === 'absent'
                                                                                                ? 'bg-red-100 text-red-700 hover:bg-red-200 border border-red-200'
                                                                                                : isPast
                                                                                                ? 'bg-red-50 text-red-500 border border-dashed border-red-200 hover:bg-red-100'
                                                                                                : 'bg-gray-100 text-gray-400 hover:bg-emerald-50 hover:text-emerald-700 border border-gray-200 hover:border-emerald-200'
                                                                                        }`}
                                                                                    >
                                                                                        {presStatus === 'present'
                                                                                            ? '✓ Présent'
                                                                                            : presStatus === 'absent'
                                                                                            ? '✗ Absent'
                                                                                            : isPast
                                                                                            ? '✗ Absent (auto)'
                                                                                            : '+ Marquer'}
                                                                                    </button>
                                                                                ) : (
                                                                                    <span className="text-gray-200">—</span>
                                                                                )}
                                                                            </td>
                                                                        );
                                                                    })}
                                                                </tr>
                                                            ))}
                                                        </tbody>
                                                    </table>
                                                </div>
                                                {/* Legend */}
                                                <div className="p-4 bg-gray-50 border-t border-gray-100 flex flex-wrap gap-5 text-xs text-gray-500">
                                                    <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-emerald-400 inline-block"></span>Présent marqué</span>
                                                    <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-red-400 inline-block"></span>Absent marqué</span>
                                                    <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-red-200 inline-block border border-dashed border-red-300"></span>Absent (par défaut si non marqué)</span>
                                                    <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-gray-200 inline-block"></span>À venir</span>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}

                            </div>

                        )}
                    </div>
                </div>
            </div>

            {/* ── MODAL 1 : APPRECIATION BULLETIN (TAB 1) ── */}
            <Modal show={!!appreciationModal} onClose={() => setAppreciationModal(null)} maxWidth="lg">
                <form onSubmit={submitAppreciation} className="p-6">
                    <h2 className="text-lg font-bold mb-1 border-b border-orange-100 pb-3">✏️ Appréciation de Bulletin</h2>
                    <p className="text-sm text-gray-600 mb-5">
                        Élève : <strong className="uppercase text-gray-900">{appreciationModal?.person?.firstname} {appreciationModal?.person?.lastname}</strong>
                        {' · '} Période : <strong className="text-orange-700">{periods.find(p => p.id == selectedPeriodId)?.libelle}</strong>
                    </p>

                    <div className="mb-5">
                        <InputLabel htmlFor="appreciation_text" value="Commentaire de l'enseignant pour le bulletin" />
                        <textarea
                            id="appreciation_text"
                            rows="5"
                            className="mt-2 block w-full rounded-xl border-orange-200 text-sm focus:border-orange-500 focus:ring focus:ring-orange-200 focus:ring-opacity-50"
                            value={appreciationForm.data.teacher_appreciation}
                            onChange={(e) => appreciationForm.setData('teacher_appreciation', e.target.value)}
                            placeholder="Ex : Élève attentif et sérieux. Trimestre très encourageant. Continuez ainsi !"
                            required
                        />
                        <InputError message={appreciationForm.errors.teacher_appreciation} className="mt-1" />
                        <p className="text-xs text-gray-400 mt-1.5">{appreciationForm.data.teacher_appreciation.length}/1000 caractères</p>
                    </div>

                    <div className="mb-5">
                        <p className="text-xs font-bold text-gray-400 mb-2 uppercase tracking-wider">Suggestions rapides :</p>
                        <div className="flex flex-wrap gap-1.5">
                            {[
                                'Élève sérieux et appliqué.',
                                'Bon trimestre dans l\'ensemble.',
                                'Doit redoubler d\'efforts.',
                                'Résultats encourageants.',
                                'Élève en progrès constant.',
                                'Manque de concentration en classe.'
                            ].map(phrase => (
                                <button key={phrase} type="button"
                                    onClick={() => appreciationForm.setData('teacher_appreciation', (appreciationForm.data.teacher_appreciation ? appreciationForm.data.teacher_appreciation + ' ' : '') + phrase)}
                                    className="text-xs px-2.5 py-1.5 bg-orange-50 hover:bg-orange-100 text-orange-700 rounded-xl border border-orange-150 transition"
                                >
                                    {phrase}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-4 border-t border-orange-100">
                        <SecondaryButton type="button" onClick={() => setAppreciationModal(null)}>Annuler</SecondaryButton>
                        <button
                            type="submit"
                            disabled={appreciationForm.processing}
                            className="px-5 py-2 bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white font-bold rounded-xl text-sm transition shadow"
                        >
                            💾 Enregistrer
                        </button>
                    </div>
                </form>
            </Modal>

            {/* ── MODAL 2 : DETAILS CONTACTS PARENTS (TAB 1) ── */}
            <Modal show={!!parentModal} onClose={() => setParentModal(null)} maxWidth="md">
                <div className="p-6">
                    <h2 className="text-lg font-bold mb-1 border-b border-orange-100 pb-3">📞 Fiche Contacts Parents</h2>
                    <p className="text-sm text-gray-500 mb-5 uppercase font-semibold">
                        Élève : {parentModal?.person?.firstname} {parentModal?.person?.lastname}
                    </p>

                    {parentModal?.parents?.length === 0 ? (
                        <div className="text-center py-8 text-gray-400 italic">Aucun parent ou tuteur enregistré.</div>
                    ) : (
                        <div className="space-y-4">
                            {parentModal?.parents?.map((parent, i) => (
                                <div key={i} className={`p-4 rounded-xl border ${parent.pivot?.is_primary_contact ? 'bg-green-50/70 border-green-200 text-green-900' : 'bg-gray-50 border-gray-150 text-gray-800'}`}>
                                    <div className="flex justify-between items-start mb-2">
                                        <div>
                                            <div className="font-bold text-sm">{parent.person?.firstname} {parent.person?.lastname}</div>
                                            <div className="text-xs text-gray-450 font-medium">{parent.is_tutor ? 'Tuteur légal' : 'Parent'}</div>
                                        </div>
                                        {parent.pivot?.is_primary_contact && (
                                            <span className="text-[10px] bg-green-200 text-green-800 border border-green-300 px-2 py-0.5 rounded-full font-bold">Contact principal</span>
                                        )}
                                    </div>
                                    <div className="space-y-1.5 text-xs">
                                        <div className="flex items-center gap-2">
                                            <span className="text-sm">📱</span>
                                            {parent.person?.phone
                                                ? <a href={`tel:${parent.person.phone}`} className="text-orange-600 font-bold hover:underline">{parent.person.phone}</a>
                                                : <span className="text-gray-400 italic">Non renseigné</span>
                                            }
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-sm">✉️</span>
                                            {parent.person?.user?.email ?? parent.person?.email
                                                ? <a href={`mailto:${parent.person.user?.email ?? parent.person.email}`} className="text-orange-600 hover:underline">{parent.person.user?.email ?? parent.person.email}</a>
                                                : <span className="text-gray-400 italic">Non renseigné</span>
                                            }
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    <div className="mt-5 pt-4 border-t border-orange-100 flex justify-end">
                        <SecondaryButton onClick={() => setParentModal(null)}>Fermer</SecondaryButton>
                    </div>
                </div>
            </Modal>

            {/* ── MODAL 3 : HISTORIQUE D'ABSENCES DE L'ELEVE (TAB 3) ── */}
            <Modal show={!!attendanceHistoryModal} onClose={() => setAttendanceHistoryModal(null)} maxWidth="lg">
                <div className="p-6">
                    <h2 className="text-lg font-bold mb-1 border-b border-orange-100 pb-3">📜 Historique d'Appel Individuel</h2>
                    <p className="text-sm text-gray-600 mb-5">
                        Élève : <strong className="uppercase text-gray-900">{attendanceHistoryModal?.person?.firstname} {attendanceHistoryModal?.person?.lastname}</strong>
                    </p>

                    <div className="max-h-96 overflow-y-auto pr-1">
                        {!attendanceHistoryModal?.attendances || attendanceHistoryModal.attendances.length === 0 ? (
                            <p className="text-center py-6 text-gray-400 italic">Aucune présence/absence enregistrée pour le moment.</p>
                        ) : (
                            <table className="min-w-full text-xs text-left">
                                <thead>
                                    <tr className="bg-gray-50 border-b border-gray-200">
                                        <th className="px-4 py-2 font-bold text-gray-500 uppercase">Date</th>
                                        <th className="px-4 py-2 font-bold text-gray-500 uppercase text-center w-24">Statut</th>
                                        <th className="px-4 py-2 font-bold text-gray-500 uppercase">Justification / Motif</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {attendanceHistoryModal.attendances
                                        .slice()
                                        .sort((a, b) => new Date(b.attendance_date) - new Date(a.attendance_date))
                                        .map((att, i) => {
                                            const badgeStyle = {
                                                present: 'bg-green-100 text-green-800 border-green-200',
                                                absent: 'bg-red-100 text-red-800 border-red-200',
                                                late: 'bg-yellow-100 text-yellow-800 border-yellow-250',
                                                excused: 'bg-blue-100 text-blue-800 border-blue-200'
                                            }[att.status] || '';

                                            const statusLabel = {
                                                present: 'Présent',
                                                absent: 'Absent',
                                                late: 'Retard',
                                                excused: 'Excusé'
                                            }[att.status] || att.status;

                                            return (
                                                <tr key={i} className="hover:bg-gray-50/50">
                                                    <td className="px-4 py-2.5 font-mono text-gray-600">
                                                        {new Date(att.attendance_date).toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                                                    </td>
                                                    <td className="px-4 py-2.5 text-center">
                                                        <span className={`inline-block px-2 py-0.5 rounded-full font-bold border text-[10px] ${badgeStyle}`}>
                                                            {statusLabel}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-2.5 italic text-gray-600">
                                                        {att.justification || <span className="text-gray-300">—</span>}
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                </tbody>
                            </table>
                        )}
                    </div>

                    <div className="mt-5 pt-4 border-t border-orange-100 flex justify-end">
                        <SecondaryButton onClick={() => setAttendanceHistoryModal(null)}>Fermer</SecondaryButton>
                    </div>
                </div>
            </Modal>

            {/* ── MODAL 4 : SIGNALER UN COMPORTEMENT / DISCIPLINE (TAB 4) ── */}
            <Modal show={!!disciplineModal} onClose={() => setDisciplineModal(null)} maxWidth="lg">
                <form onSubmit={submitDisciplineReport} className="p-6">
                    <h2 className="text-lg font-bold mb-1 border-b border-orange-100 pb-3">
                        {isPositiveBehavior(disciplineForm.data.behavior_type) ? '⭐ Valoriser un comportement' : '⚠️ Signaler un incident'}
                    </h2>
                    <p className="text-sm text-gray-600 mb-4">
                        Élève : <strong className="uppercase text-gray-900">{disciplineModal?.person?.firstname} {disciplineModal?.person?.lastname}</strong>
                    </p>

                    {/* Sélection du comportement */}
                    <div className="mb-4">
                        <InputLabel value="Type de comportement" />
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-1.5 mt-2 max-h-40 overflow-y-auto border border-orange-100 rounded-xl p-2 bg-gray-50/50">
                            {BEHAVIOR_TYPES.map(b => {
                                const selected = disciplineForm.data.behavior_type === b.value;
                                return (
                                    <button
                                        key={b.value}
                                        type="button"
                                        onClick={() => disciplineForm.setData('behavior_type', b.value)}
                                        className={`text-left px-3 py-2 rounded-lg text-xs transition border font-semibold ${
                                            selected
                                                ? b.positive
                                                    ? 'bg-green-100 border-green-400 text-green-900 font-bold'
                                                    : 'bg-red-100 border-red-400 text-red-900 font-bold'
                                                : 'bg-white border-gray-200 hover:bg-orange-50/30'
                                        }`}
                                    >
                                        {b.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                            <InputLabel htmlFor="report_date" value="Date de l'incident" />
                            <TextInput
                                id="report_date" type="date" className="mt-1 block w-full text-sm"
                                value={disciplineForm.data.report_date} 
                                onChange={(e) => disciplineForm.setData('report_date', e.target.value)} required
                            />
                            <InputError message={disciplineForm.errors.report_date} className="mt-1" />
                        </div>

                        {!isPositiveBehavior(disciplineForm.data.behavior_type) && (
                            <div>
                                <InputLabel htmlFor="severity" value="Gravité" />
                                <select
                                    id="severity"
                                    className="mt-1 block w-full rounded-lg text-sm border-orange-200 focus:border-orange-500 focus:ring-0"
                                    value={disciplineForm.data.severity}
                                    onChange={(e) => disciplineForm.setData('severity', e.target.value)}
                                >
                                    <option value="minor">Faible (Rappel à l'ordre)</option>
                                    <option value="moderate">Moyenne (Avertissement)</option>
                                    <option value="severe">Élevée (Blâme / Grave)</option>
                                </select>
                                <InputError message={disciplineForm.errors.severity} className="mt-1" />
                            </div>
                        )}
                    </div>

                    <div className="mb-4">
                        <InputLabel htmlFor="description" value="Description précise des faits" />
                        <textarea
                            id="description" rows="3"
                            className="mt-1 block w-full rounded-xl border-orange-200 text-sm focus:border-orange-500 focus:ring focus:ring-orange-200 focus:ring-opacity-50"
                            value={disciplineForm.data.description}
                            onChange={(e) => disciplineForm.setData('description', e.target.value)}
                            required
                            placeholder={
                                isPositiveBehavior(disciplineForm.data.behavior_type)
                                    ? "Décrivez le comportement exemplaire ou les résultats remarquables..."
                                    : "Que s'est-il passé exactement ? Précisez le contexte..."
                            }
                        />
                        <InputError message={disciplineForm.errors.description} className="mt-1" />
                    </div>

                    <div className="mb-4">
                        <InputLabel htmlFor="action_taken" value="Mesure immédiate prise (optionnel)" />
                        <TextInput
                            id="action_taken" type="text" className="mt-1 block w-full text-sm"
                            value={disciplineForm.data.action_taken}
                            onChange={(e) => disciplineForm.setData('action_taken', e.target.value)}
                            placeholder={
                                isPositiveBehavior(disciplineForm.data.behavior_type)
                                    ? "Ex: Félicitations devant la classe"
                                    : "Ex: Déplacement de place, retenue"
                            }
                        />
                        <InputError message={disciplineForm.errors.action_taken} className="mt-1" />
                    </div>

                    {/* Option correspondance parent (incident négatif uniquement) */}
                    {!isPositiveBehavior(disciplineForm.data.behavior_type) && (
                        <div className="mb-5 p-4 bg-amber-50 border border-amber-200 rounded-xl">
                            <label className="flex items-start gap-3 cursor-pointer group select-none">
                                <input
                                    type="checkbox"
                                    className="mt-0.5 w-4 h-4 rounded text-orange-600 border-orange-200 focus:ring-orange-500 cursor-pointer"
                                    checked={disciplineForm.data.request_correspondence}
                                    onChange={(e) => disciplineForm.setData('request_correspondence', e.target.checked)}
                                />
                                <div>
                                    <span className="font-bold text-amber-900 text-xs group-hover:text-orange-850 transition">
                                        📮 Demander l'envoi d'une correspondance formelle aux parents
                                    </span>
                                    <p className="text-[10px] text-amber-700 mt-0.5 leading-normal">
                                        Un brouillon de lettre officielle sera généré automatiquement et transmis à la direction pour relecture, signature et expédition physique ou par email.
                                    </p>
                                </div>
                            </label>
                        </div>
                    )}

                    <div className="flex justify-end gap-3 pt-4 border-t border-orange-100">
                        <SecondaryButton type="button" onClick={() => setDisciplineModal(null)}>Annuler</SecondaryButton>
                        <button
                            type="submit"
                            disabled={disciplineForm.processing}
                            className={`px-5 py-2 disabled:opacity-50 text-white font-bold rounded-xl text-sm transition shadow ${
                                isPositiveBehavior(disciplineForm.data.behavior_type) ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'
                            }`}
                        >
                            {isPositiveBehavior(disciplineForm.data.behavior_type) ? '⭐ Valoriser' : '📋 Enregistrer'}
                        </button>
                    </div>
                </form>
            </Modal>
        </AuthenticatedLayout>
    );
}
