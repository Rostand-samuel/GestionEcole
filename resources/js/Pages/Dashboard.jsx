import ExpandableList from '@/Components/ExpandableList';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, usePage } from '@inertiajs/react';
import React, { useState, useMemo } from 'react';
import { router } from '@inertiajs/react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer,
    PieChart, Pie, Cell
} from 'recharts';

/**
 * Cockpit Administratif Unifié du Directeur.
 */
export default function Dashboard({
    auth,
    stats,
    chartData,
    recentDiscipline,
    currentYear,
    years = [],
    sections = [],
    levels = [],
    classesList = [],
    teachers = [],
    staff = [],
    parents = [],
    subjects = [],
    tuitionFees = [],
    pendingRegistrations = [],
    classChangeRequests = [],
    pendingPayments = [],
    studentAbsences = [],
    debtors = [],
    allDiscipline = [],
    usersList = [],
    auditLogs = [],
    timetables = [],
    correspondences = [],
    gradingPeriods = [],
    trimesters = [],
    studentsList = [],
    canteenActivities = [],
    pharmacyActivities = []
}) {
    // Onglet actif
    const [activeTab, setActiveTab] = useState('accueil');

    // États de feedback
    const [toast, setToast] = useState(null);
    const triggerToast = (msg, type = 'success') => {
        setToast({ msg, type });
        setTimeout(() => setToast(null), 4000);
    };

    // États des formulaires / modaux
    const [yearForm, setYearForm] = useState({ libelle: '', start_date: '', end_date: '' });
    const [sectionForm, setSectionForm] = useState({ libelle: '', description: '' });
    const [levelForm, setLevelForm] = useState({ libelle: '', option_type: 'primaire' });
    const [classForm, setClassForm] = useState({ libelle: '', code: '', level_id: '', section_id: '', teacher_id: '', subject_ids: [] });
    const [parentForm, setParentForm] = useState({ firstname: '', lastname: '', email: '', phone: '', profession: '', student_ids: [] });
    const [teacherForm, setTeacherForm] = useState({ firstname: '', lastname: '', email: '', phone: '', section_id: '', role: 'enseignant' });
    const [staffForm, setStaffForm] = useState({ firstname: '', lastname: '', email: '', phone: '', role_name: 'Surveillant' });
    const [subjectForm, setSubjectForm] = useState({ libelle: '', code: '', coefficient: 1, grading_type: 'numeric' });
    const [feeForm, setFeeForm] = useState({ class_level_id: '', level_type: 'level', amount: '', registration_amount: '', description: '' });
    const [paymentForm, setPaymentForm] = useState({ student_id: '', amount_paid: '', payment_method: 'cash' });
    const [commForm, setCommForm] = useState({ recipient_type: 'all_parents', class_id: '', subject: '', message: '', communication_type: 'announcement' });
    const [userForm, setUserForm] = useState({ username: '', email: '', role: 'parent', password: 'password' });

    // Formulaires des nouveaux onglets
    const [timetableForm, setTimetableForm] = useState({ class_id: '', subject_id: '', teacher_id: '', day_of_week: 'Lundi', start_time: '08:00', end_time: '09:00', room: '' });
    const [installmentForm, setInstallmentForm] = useState({ tuition_fee_id: '', libelle: '', percentage: '', due_date: '' });
    const [timetableFilter, setTimetableFilter] = useState('');
    const [timetableRoomFilter, setTimetableRoomFilter] = useState('');
    const [bulletinFilter, setBulletinFilter] = useState({ class_id: '', trimester_id: '', period_id: '' });
    const [performanceFilter, setPerformanceFilter] = useState(() => ({ class_id: '', trimester_id: trimesters[0]?.id || '', period_id: '', subject_id: '' }));
    const [teacherSectionFilter, setTeacherSectionFilter] = useState('');
    const [expandedStudentId, setExpandedStudentId] = useState(null);

    // États modaux d'édition/suppression
    const [editTeacher, setEditTeacher] = useState(null);
    const [editParent, setEditParent] = useState(null);
    const [editClass, setEditClass] = useState(null);
    const [selectedStudent, setSelectedStudent] = useState(null);

    // Canteen simulation (local state)
    const [canteenMenu, setCanteenMenu] = useState({
        lundi: 'Riz au gras + Fruit',
        mardi: 'Sauce gombo + Couscous',
        mercredi: 'Haricots + Beignets',
        jeudi: 'Bouillon de poisson',
        vendredi: 'Frites de banane + Poulet'
    });
    const [canteenSubscribers, setCanteenSubscribers] = useState([
        { id: 1, name: 'Rostand Élève', class: 'CP A', status: 'Actif' },
        { id: 2, name: 'Alice Dubois', class: 'CE1 A', status: 'Actif' },
        { id: 3, name: 'Kevin Carter', class: 'Class One', status: 'Suspendu' }
    ]);

    // Dispatcher d'actions Inertia
    const dispatchAction = (payload) => {
        router.post(route('admin.dashboard.action'), payload, {
            preserveScroll: true,
            onSuccess: (page) => {
                triggerToast(page.props.flash?.success || "Action enregistrée avec succès.");
                // Reset Forms
                setYearForm({ libelle: '', start_date: '', end_date: '' });
                setSectionForm({ libelle: '', description: '' });
                setClassForm({ libelle: '', code: '', level_id: '', section_id: '', teacher_id: '', subject_ids: [] });
                setParentForm({ firstname: '', lastname: '', email: '', phone: '', profession: '', student_ids: [] });
                setTeacherForm({ firstname: '', lastname: '', email: '', phone: '', section_id: '', role: 'enseignant' });
                setStaffForm({ firstname: '', lastname: '', email: '', phone: '', role_name: 'Surveillant' });
                setSubjectForm({ libelle: '', code: '', coefficient: 1, grading_type: 'numeric' });
                setFeeForm({ class_level_id: '', level_type: 'level', amount: '', registration_amount: '', description: '' });
                setPaymentForm({ student_id: '', amount_paid: '', payment_method: 'cash' });
                setCommForm({ recipient_type: 'all_parents', class_id: '', subject: '', message: '', communication_type: 'announcement' });
                setTimetableForm({ class_id: '', subject_id: '', teacher_id: '', day_of_week: 'Lundi', start_time: '08:00', end_time: '09:00', room: '' });
                setInstallmentForm({ tuition_fee_id: '', libelle: '', percentage: '', due_date: '' });
                setEditTeacher(null);
                setEditParent(null);
                setEditClass(null);
            },
            onError: (errors) => {
                const firstError = Object.values(errors)[0];
                triggerToast(firstError || "Une erreur est survenue.", "error");
            }
        });
    };

    // Formatteur Monétaire
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'XAF', maximumFractionDigits: 0 }).format(amount);
    };

    // Helper pour calculer la moyenne d'un élève
    const calculateStudentAverage = (student, trimesterId, periodId, subjectId = null) => {
        if (!student.grades || student.grades.length === 0) return 'N/A';
        let validGrades = student.grades;
        
        if (periodId) {
            validGrades = validGrades.filter(g => String(g.grading_period_id) === String(periodId));
        } else if (trimesterId) {
            const trimester = trimesters?.find(t => String(t.id) === String(trimesterId));
            if (trimester) {
                validGrades = validGrades.filter(g => trimester.period_ids.includes(g.grading_period_id));
            }
        }

        if (subjectId) {
            validGrades = validGrades.filter(g => String(g.subject_id) === String(subjectId));
        }
        
        let totalScore = 0;
        let totalCoeff = 0;
        validGrades.forEach(g => {
            if (g.score_value !== null && g.subject?.grading_type === 'numeric') {
                const coeff = g.subject.coefficient || 1;
                totalScore += (g.score_value * coeff);
                totalCoeff += coeff;
            }
        });
        
        return totalCoeff > 0 ? (totalScore / totalCoeff).toFixed(2) : 'N/A';
    };

    const getStudentRankAndAverage = (student, trimesterId, periodId, subjectId = null) => {
        const classStudents = studentsList.filter(s => s.class_id === student.class_id);
        const averages = classStudents.map(s => ({
            id: s.id,
            avg: parseFloat(calculateStudentAverage(s, trimesterId, periodId, subjectId))
        })).filter(item => !isNaN(item.avg)).sort((a, b) => b.avg - a.avg);
        
        const studentAvgStr = calculateStudentAverage(student, trimesterId, periodId, subjectId);
        if (studentAvgStr === 'N/A') return { avg: 'N/A', rank: '-' };
        
        const rankIndex = averages.findIndex(item => item.id === student.id);
        return {
            avg: studentAvgStr,
            rank: rankIndex !== -1 ? `${rankIndex + 1}` : '-'
        };
    };

    const COLORS = ['#9f2445', '#d55075', '#f0a8b9', '#bf345b', '#e57a95', '#84223e'];
    const PHARMA_COLORS = { maladie: '#ef4444', blessure: '#f97316', allergie: '#eab308', 'allergie cutanée': '#eab308', autre: '#64748b' };

    // Calcul de l'absentéisme par classe pour rapport
    const absencesPerClass = useMemo(() => {
        const counts = {};
        studentAbsences.forEach(abs => {
            const className = abs.class?.libelle || 'Inconnue';
            counts[className] = (counts[className] || 0) + 1;
        });
        return Object.entries(counts).map(([name, value]) => ({ name, value }));
    }, [studentAbsences]);

    // Stats Pharmacie : fréquence des maladies par type (pour graphique directeur)
    const pharmacyIncidentsByType = useMemo(() => {
        const counts = {};
        pharmacyActivities.forEach(act => {
            const type = (act.incident_type || 'autre').toLowerCase();
            counts[type] = (counts[type] || 0) + 1;
        });
        return Object.entries(counts)
            .map(([name, value]) => ({ name: name.charAt(0).toUpperCase() + name.slice(1), value, fill: PHARMA_COLORS[name] || '#64748b' }))
            .sort((a, b) => b.value - a.value);
    }, [pharmacyActivities]);

    // Stats Pharmacie : incidents par mois (6 derniers mois)
    const pharmacyByMonth = useMemo(() => {
        const counts = {};
        pharmacyActivities.forEach(act => {
            const d = new Date(act.incident_date);
            const key = d.toLocaleDateString('fr-FR', { month: 'short', year: '2-digit' });
            counts[key] = (counts[key] || 0) + 1;
        });
        return Object.entries(counts).map(([name, count]) => ({ name, count })).slice(-6);
    }, [pharmacyActivities]);

    // Stats Cantine : menus les + fréquents (analyse textuelle des menus saisis)
    const canteenMenuFrequency = useMemo(() => {
        const counts = {};
        canteenActivities.forEach(act => {
            if (!act.menu) return;
            // On prend les 4 premiers mots du menu comme "clé"
            const menuKey = act.menu.trim().split(/[\s,]+/).slice(0, 4).join(' ');
            counts[menuKey] = (counts[menuKey] || 0) + 1;
        });
        return Object.entries(counts)
            .map(([name, value]) => ({ name: name.length > 22 ? name.slice(0, 22) + '…' : name, value }))
            .sort((a, b) => b.value - a.value)
            .slice(0, 8);
    }, [canteenActivities]);

    // Stats Cantine : repas servis par mois
    const canteenByMonth = useMemo(() => {
        const counts = {};
        canteenActivities.forEach(act => {
            const d = new Date(act.activity_date);
            const key = d.toLocaleDateString('fr-FR', { month: 'short', year: '2-digit' });
            counts[key] = (counts[key] || 0) + (act.total_students_served || 0);
        });
        return Object.entries(counts).map(([name, total]) => ({ name, total })).slice(-6);
    }, [canteenActivities]);

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 w-full">
                    <div>
                        <h2 className="font-black text-3xl text-bordeaux-950 dark:text-bordeaux-200 leading-tight">
                            Cockpit de Direction Générale
                        </h2>
                        <p className="text-xs text-bordeaux-700/80 font-medium">Supervision, configurations globales, finances & validation des comptes</p>
                    </div>
                    <div className="flex items-center gap-2 bg-bordeaux-900/10 px-4 py-2 rounded-xl border border-bordeaux-900/20">
                        <span className="text-sm font-bold text-bordeaux-950">Année Active :</span>
                        <span className="text-xs font-black bg-bordeaux-950 text-white px-2 py-1 rounded-md">{currentYear?.libelle}</span>
                    </div>
                </div>
            }
        >
            <Head title="Directeur Dashboard" />

            <div className="py-8 bg-transparent min-h-screen relative">
                {/* Notification Toast */}
                {toast && (
                    <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 p-4 rounded-xl shadow-2xl border transition-all duration-300 animate-slide-in ${
                        toast.type === 'error' ? 'bg-red-50 border-red-200 text-red-950' : 'bg-green-50 border-green-200 text-green-950'
                    }`}>
                        <span className="text-xl">{toast.type === 'error' ? '🚨' : '✨'}</span>
                        <p className="text-sm font-bold">{toast.msg}</p>
                    </div>
                )}

                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8 space-y-6">
                    {/* Navigation en Onglets Premium */}
                    <div className="bg-white  p-2 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex flex-wrap gap-1">
                        {[
                            { id: 'accueil', label: '📊 Tableau de Bord', icon: '📈' },
                            { id: 'structure', label: '🏫 Structure Scolaire', icon: '🏛️' },
                            { id: 'inscriptions', label: '✍️ Inscriptions', icon: '📝', badge: pendingRegistrations.length + pendingPayments.length },
                            { id: 'rh', label: '👥 Personnel & RH', icon: '👩‍🏫' },
                            { id: 'finances', label: '💳 Scolarité & Caisse', icon: '💰' },
                            { id: 'emploi_du_temps', label: '🗓️ Emplois du Temps', icon: '📅' },
                            { id: 'param_financiers', label: '⚙️ Param. Financiers', icon: '🧾' },
                            { id: 'bulletins', label: '📋 Bulletins & Notes', icon: '📝' },
                            { id: 'performance', label: '🏆 Performance', icon: '🌟' },
                            { id: 'discipline', label: '🍴 Discipline & Cantine', icon: '🍲' },
                            { id: 'securite', label: '🔒 Paramètres & Sécurité', icon: '⚙️' }
                        ].map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all duration-200 ${
                                    activeTab === tab.id
                                        ? 'bg-bordeaux-950 text-white shadow-md shadow-bordeaux-950/20'
                                        : 'text-gray-600 hover:text-bordeaux-950 hover:bg-white dark:text-gray-300 dark:hover:bg-gray-700'
                                }`}
                            >
                                <span>{tab.icon}</span>
                                <span>{tab.label}</span>
                                {tab.badge > 0 && (
                                    <span className="bg-red-500 text-white text-[10px] font-black px-1.5 py-0.5 rounded-full animate-pulse">{tab.badge}</span>
                                )}
                            </button>
                        ))}
                    </div>

                    {/* ───────────────── ONGLET 1 : ACCUEIL & STATS ───────────────── */}
                    {activeTab === 'accueil' && (
                        <div className="space-y-6">
                            {/* KPI Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                <div className="bg-white  p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 relative overflow-hidden group">
                                    <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-blue-100 rounded-full opacity-20 group-hover:scale-125 transition-transform duration-300"></div>
                                    <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">Effectifs Scolaires</p>
                                    <p className="text-4xl font-black text-bordeaux-950 dark:text-white">{stats.totalStudents}</p>
                                    <p className="text-xs text-gray-500 font-medium mt-2">{stats.totalClasses} classes actives</p>
                                </div>
                                <div className="bg-white  p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 relative overflow-hidden group">
                                    <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-green-100 rounded-full opacity-20 group-hover:scale-125 transition-transform duration-300"></div>
                                    <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">Fonds Recouvrés</p>
                                    <p className="text-2xl font-black text-green-600 dark:text-green-400">{formatCurrency(stats.totalCollected)}</p>
                                    <div className="mt-2 w-full bg-gray-100 dark:bg-gray-700 rounded-full h-1.5">
                                        <div className="bg-green-500 h-1.5 rounded-full" style={{ width: `${stats.recoveryRate}%` }}></div>
                                    </div>
                                    <p className="text-[10px] text-gray-500 font-bold mt-1 text-right">{stats.recoveryRate}% du potentiel total</p>
                                </div>
                                <div className="bg-white  p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 relative overflow-hidden group">
                                    <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-red-100 rounded-full opacity-20 group-hover:scale-125 transition-transform duration-300"></div>
                                    <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">Présence Enseignants/Élèves</p>
                                    <p className="text-4xl font-black text-bordeaux-800 dark:text-bordeaux-300">{stats.attendanceRate}%</p>
                                    <p className="text-xs text-gray-500 font-medium mt-2">Moyenne d'absentéisme : {100 - stats.attendanceRate}%</p>
                                </div>
                                <div className="bg-white  p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 relative overflow-hidden group">
                                    <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-purple-100 rounded-full opacity-20 group-hover:scale-125 transition-transform duration-300"></div>
                                    <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">Corps Professoral</p>
                                    <p className="text-4xl font-black text-purple-950 dark:text-purple-300">{stats.totalTeachers}</p>
                                    <p className="text-xs text-gray-500 font-medium mt-2">Professeurs titulaires</p>
                                </div>
                            </div>

                            {/* Charts Row */}
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                <div className="bg-white  p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                                    <h3 className="font-bold text-gray-800 dark:text-gray-200 mb-6 uppercase text-xs tracking-wider flex items-center gap-2">
                                        <span className="w-2.5 h-2.5 rounded-full bg-green-500"></span>
                                        Évolution Mensuelle des Revenus (Paiements Recouvées)
                                    </h3>
                                    <div className="h-72 w-full">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <BarChart data={chartData?.paymentsPerMonth || []}>
                                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 11}} />
                                                <YAxis axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 11}} tickFormatter={(val) => val / 1000 + 'k'} />
                                                <RechartsTooltip formatter={(val) => formatCurrency(val)} />
                                                <Bar dataKey="total" fill="#10b981" radius={[4, 4, 0, 0]} maxBarSize={35} />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>

                                <div className="bg-white  p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                                    <h3 className="font-bold text-gray-800 dark:text-gray-200 mb-6 uppercase text-xs tracking-wider flex items-center gap-2">
                                        <span className="w-2.5 h-2.5 rounded-full bg-bordeaux-500"></span>
                                        Répartition Effectifs par Classe
                                    </h3>
                                    <div className="h-72 w-full">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <PieChart>
                                                <Pie
                                                    data={chartData?.studentsPerClass || []}
                                                    cx="50%"
                                                    cy="50%"
                                                    innerRadius={60}
                                                    outerRadius={100}
                                                    paddingAngle={5}
                                                    dataKey="count"
                                                >
                                                    {(chartData?.studentsPerClass || []).map((entry, index) => (
                                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                                    ))}
                                                </Pie>
                                                <RechartsTooltip />
                                                <Legend iconType="circle" wrapperStyle={{fontSize: '11px'}} />
                                            </PieChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>
                            </div>

                            {/* Recent discipline incidents & Quick action announcements */}
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                <div className="lg:col-span-2 bg-white  rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                                    <div className="p-5 border-b border-gray-100 dark:border-gray-700 bg-white shadow-sm border-gray-100 /50 flex justify-between items-center">
                                        <h3 className="font-bold text-gray-900 dark:text-white uppercase tracking-wider text-xs flex items-center gap-2">
                                            <span>🚩</span> Discipline Récente
                                        </h3>
                                        <span className="text-[10px] text-gray-400 font-bold">5 derniers rapports</span>
                                    </div>
                                    <div className="p-5">
                                        {recentDiscipline.length === 0 ? (
                                            <div className="text-center py-8">
                                                <span className="text-4xl block mb-2">✨</span>
                                                <p className="text-sm text-gray-400">Aucun rapport disciplinaire récent.</p>
                                            </div>
                                        ) : (
                                            <div className="space-y-4">
                                                {recentDiscipline.map(report => (
                                                    <div key={report.id} className="flex gap-4 p-3.5 rounded-xl border border-gray-100 dark:border-gray-700 hover:bg-white transition-colors">
                                                        <div className="w-10 h-10 rounded-full bg-red-50 text-red-600 font-black flex items-center justify-center text-sm flex-shrink-0">!</div>
                                                        <div className="flex-1">
                                                            <div className="flex justify-between items-start">
                                                                <p className="text-sm font-bold text-gray-900 dark:text-white">{report.student?.person?.firstname} {report.student?.person?.lastname}</p>
                                                                <span className="text-[10px] font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded-md uppercase">{report.severity}</span>
                                                            </div>
                                                            <p className="text-xs text-gray-500 font-bold mt-0.5">{report.behavior_type}</p>
                                                            <p className="text-xs text-gray-600 dark:text-gray-400 mt-1 italic">"{report.description}"</p>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="bg-white  p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                                    <h3 className="font-bold text-gray-900 dark:text-white text-xs uppercase tracking-wider mb-4">📢 Diffuser une Communication</h3>
                                    <form onSubmit={(e) => {
                                        e.preventDefault();
                                        dispatchAction({ action: 'send_communication', ...commForm });
                                    }} className="space-y-3">
                                        <div>
                                            <label className="text-[10px] font-black uppercase text-gray-400 block mb-1">Destinataires</label>
                                            <select
                                                value={commForm.recipient_type}
                                                onChange={(e) => setCommForm({ ...commForm, recipient_type: e.target.value })}
                                                className="w-full text-xs rounded-lg border-gray-300"
                                            >
                                                <option value="all_parents">Tous les Parents d'élèves</option>
                                                <option value="class">Parents d'une classe spécifique</option>
                                            </select>
                                        </div>
                                        {commForm.recipient_type === 'class' && (
                                            <div>
                                                <label className="text-[10px] font-black uppercase text-gray-400 block mb-1">Classe</label>
                                                <select
                                                    value={commForm.class_id}
                                                    onChange={(e) => setCommForm({ ...commForm, class_id: e.target.value })}
                                                    className="w-full text-xs rounded-lg border-gray-300"
                                                >
                                                    <option value="">Sélectionnez la classe</option>
                                                    {classesList.map(c => (
                                                        <option key={c.id} value={c.id}>{c.libelle}</option>
                                                    ))}
                                                </select>
                                            </div>
                                        )}
                                        <div>
                                            <label className="text-[10px] font-black uppercase text-gray-400 block mb-1">Type de communication</label>
                                            <select
                                                value={commForm.communication_type}
                                                onChange={(e) => setCommForm({ ...commForm, communication_type: e.target.value })}
                                                className="w-full text-xs rounded-lg border-gray-300"
                                            >
                                                <option value="announcement">Convocation collective / Annonce</option>
                                                <option value="late_payment">Notification retard de paiement</option>
                                                <option value="class_praise">Appréciation générale de classe</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="text-[10px] font-black uppercase text-gray-400 block mb-1">Sujet</label>
                                            <input
                                                type="text"
                                                required
                                                value={commForm.subject}
                                                onChange={(e) => setCommForm({ ...commForm, subject: e.target.value })}
                                                className="w-full text-xs rounded-lg border-gray-300"
                                                placeholder="ex: Réunion de rentrée"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-[10px] font-black uppercase text-gray-400 block mb-1">Message</label>
                                            <textarea
                                                required
                                                rows="3"
                                                value={commForm.message}
                                                onChange={(e) => setCommForm({ ...commForm, message: e.target.value })}
                                                className="w-full text-xs rounded-lg border-gray-300"
                                                placeholder="Saisissez votre communiqué..."
                                            />
                                        </div>
                                        <button type="submit" className="w-full text-xs font-bold text-white bg-bordeaux-950 py-2 rounded-lg hover:bg-bordeaux-900 transition-colors">
                                            Envoyer le Communiqué
                                        </button>
                                    </form>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ───────────────── ONGLET 2 : STRUCTURE SCOLAIRE ───────────────── */}
                    {activeTab === 'structure' && (
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            {/* Années Académiques & Sections */}
                            <div className="space-y-6">
                                {/* Academic Years */}
                                <div className="bg-white  p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                                    <h3 className="font-black text-gray-900 dark:text-white text-xs uppercase tracking-wider mb-4 flex items-center justify-between">
                                        <span>📅 Années Académiques</span>
                                        <span className="text-[10px] font-bold text-bordeaux-800">{years.length} au total</span>
                                    </h3>
                                    {/* Years list */}
                                    <div className="space-y-2 mb-4">
                                        {years.map(y => (
                                            <div key={y.id} className="flex justify-between items-center p-3 border border-gray-100 rounded-xl bg-white shadow-sm border-gray-100">
                                                <div>
                                                    <p className="text-xs font-black text-gray-800">{y.libelle}</p>
                                                    <p className="text-[9px] text-gray-400">Du {new Date(y.start_date).toLocaleDateString()} au {new Date(y.end_date).toLocaleDateString()}</p>
                                                </div>
                                                <div className="flex gap-1.5">
                                                    {y.is_current ? (
                                                        <span className="bg-green-100 text-green-800 text-[9px] font-black px-2 py-0.5 rounded-full uppercase">Actuelle</span>
                                                    ) : (
                                                        <button
                                                            onClick={() => dispatchAction({ action: 'toggle_year', year_id: y.id, toggle_type: 'current' })}
                                                            className="bg-gray-200 text-gray-700 text-[9px] font-black px-2 py-0.5 rounded-full hover:bg-gray-300"
                                                        >
                                                            Activer
                                                        </button>
                                                    )}
                                                    <button
                                                        onClick={() => dispatchAction({ action: 'toggle_year', year_id: y.id, toggle_type: 'closed' })}
                                                        className={`text-[9px] font-black px-2 py-0.5 rounded-full ${
                                                            y.is_closed ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'
                                                        }`}
                                                    >
                                                        {y.is_closed ? 'Clôturée' : 'Clôturer'}
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    {/* Create Year Form */}
                                    <form onSubmit={(e) => {
                                        e.preventDefault();
                                        dispatchAction({ action: 'create_year', ...yearForm });
                                    }} className="border-t border-gray-100 pt-4 space-y-2">
                                        <p className="text-[10px] font-black uppercase text-gray-400 font-bold">Nouvelle Année</p>
                                        <input
                                            type="text"
                                            required
                                            placeholder="Libellé (ex: 2026-2027)"
                                            value={yearForm.libelle}
                                            onChange={(e) => setYearForm({ ...yearForm, libelle: e.target.value })}
                                            className="w-full text-xs rounded-lg border-gray-300"
                                        />
                                        <div className="grid grid-cols-2 gap-2">
                                            <input
                                                type="date"
                                                required
                                                value={yearForm.start_date}
                                                onChange={(e) => setYearForm({ ...yearForm, start_date: e.target.value })}
                                                className="w-full text-xs rounded-lg border-gray-300"
                                            />
                                            <input
                                                type="date"
                                                required
                                                value={yearForm.end_date}
                                                onChange={(e) => setYearForm({ ...yearForm, end_date: e.target.value })}
                                                className="w-full text-xs rounded-lg border-gray-300"
                                            />
                                        </div>
                                        <button type="submit" className="w-full text-xs font-bold text-white bg-bordeaux-950 py-1.5 rounded-lg hover:bg-bordeaux-900">
                                            Créer l'Année
                                        </button>
                                    </form>
                                </div>
                            </div>

                            {/* Niveaux & Sections */}
                            <div className="space-y-6">
                                {/* Sections management */}
                                <div className="bg-white  p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                                    <h3 className="font-black text-gray-900 dark:text-white text-xs uppercase tracking-wider mb-4 flex items-center justify-between">
                                        <span>🌐 Sections</span>
                                        <span className="text-[10px] font-bold text-bordeaux-800">{sections.length} actives</span>
                                    </h3>
                                    <div className="space-y-2 mb-4">
                                        {sections.map(s => (
                                            <div key={s.id} className="flex justify-between items-center p-3 border border-gray-100 rounded-xl bg-white shadow-sm border-gray-100">
                                                <div>
                                                    <p className="text-xs font-black text-gray-800">{s.libelle}</p>
                                                    <p className="text-[9px] text-gray-400">{s.description || 'Pas de description'}</p>
                                                </div>
                                                <button
                                                    onClick={() => dispatchAction({ action: 'toggle_section', section_id: s.id })}
                                                    className={`text-[9px] font-black px-2 py-0.5 rounded-full ${
                                                        s.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-700'
                                                    }`}
                                                >
                                                    {s.is_active ? 'Active' : 'Désactivée'}
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                    <form onSubmit={(e) => {
                                        e.preventDefault();
                                        dispatchAction({ action: 'create_section', ...sectionForm });
                                    }} className="border-t border-gray-100 pt-4 space-y-2">
                                        <p className="text-[10px] font-black uppercase text-gray-400 font-bold">Nouvelle Section</p>
                                        <input
                                            type="text"
                                            required
                                            placeholder="Nom (ex: Section Bilingue)"
                                            value={sectionForm.libelle}
                                            onChange={(e) => setSectionForm({ ...sectionForm, libelle: e.target.value })}
                                            className="w-full text-xs rounded-lg border-gray-300"
                                        />
                                        <input
                                            type="text"
                                            placeholder="Description"
                                            value={sectionForm.description}
                                            onChange={(e) => setSectionForm({ ...sectionForm, description: e.target.value })}
                                            className="w-full text-xs rounded-lg border-gray-300"
                                        />
                                        <button type="submit" className="w-full text-xs font-bold text-white bg-bordeaux-950 py-1.5 rounded-lg hover:bg-bordeaux-900">
                                            Ajouter Section
                                        </button>
                                    </form>
                                </div>

                                {/* Levels Order management */}
                                <div className="bg-white  p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                                    <h3 className="font-black text-gray-900 dark:text-white text-xs uppercase tracking-wider mb-4">
                                        ⭐ Niveaux & Hiérarchie
                                    </h3>
                                    <div className="max-h-48 overflow-y-auto space-y-2 mb-4 pr-1">
                                        {levels.map((l, index) => (
                                            <div key={l.id} className="flex justify-between items-center p-2 border border-gray-100 rounded-lg text-xs bg-white shadow-sm border-gray-100">
                                                <span className="font-bold">{index + 1}. {l.libelle}</span>
                                                <span className="text-[9px] bg-gray-200 text-gray-600 px-2 py-0.5 rounded font-black uppercase">{l.option_type}</span>
                                            </div>
                                        ))}
                                    </div>
                                    <form onSubmit={(e) => {
                                        e.preventDefault();
                                        dispatchAction({ action: 'create_level', ...levelForm });
                                    }} className="border-t border-gray-100 pt-4 space-y-2">
                                        <p className="text-[10px] font-black uppercase text-gray-400 font-bold">Nouveau Niveau</p>
                                        <div className="grid grid-cols-2 gap-2">
                                            <input
                                                type="text"
                                                required
                                                placeholder="ex: CM2"
                                                value={levelForm.libelle}
                                                onChange={(e) => setLevelForm({ ...levelForm, libelle: e.target.value })}
                                                className="w-full text-xs rounded-lg border-gray-300"
                                            />
                                            <select
                                                value={levelForm.option_type}
                                                onChange={(e) => setLevelForm({ ...levelForm, option_type: e.target.value })}
                                                className="w-full text-xs rounded-lg border-gray-300"
                                            >
                                                <option value="creche">Crèche</option>
                                                <option value="maternelle">Maternelle</option>
                                                <option value="primaire">Primaire</option>
                                            </select>
                                        </div>
                                        <button type="submit" className="w-full text-xs font-bold text-white bg-bordeaux-950 py-1.5 rounded-lg hover:bg-bordeaux-900">
                                            Créer Niveau
                                        </button>
                                    </form>
                                </div>
                            </div>

                            {/* Classes & assignations */}
                            <div className="space-y-6 bg-white  p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                                <h3 className="font-black text-gray-900 dark:text-white text-xs uppercase tracking-wider mb-4">
                                    🏫 Classes & Assignation Enseignant
                                </h3>
                                <div className="space-y-3 mb-4 max-h-[30rem] overflow-y-auto pr-1">
                                    {classesList.map(c => (
                                        <div key={c.id} className="p-3.5 border border-gray-100 rounded-xl bg-white shadow-sm space-y-2">
                                            <div className="flex justify-between items-start">
                                                <div>
                                                    <p className="text-sm font-black text-gray-900">{c.libelle} <span className="text-[10px] text-gray-400 font-bold">({c.code})</span></p>
                                                    <p className="text-[10px] text-gray-500 font-bold">{c.level?.libelle} · {c.section?.libelle}</p>
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    <span className="text-[9px] bg-bordeaux-50 text-bordeaux-950 px-2 py-0.5 rounded font-bold">{c.subjects?.length} matières</span>
                                                    <button onClick={()=>setEditClass({class_id:c.id,libelle:c.libelle||'',code:c.code||'',level_id:c.level_id||'',section_id:c.section_id||'',teacher_id:c.teacher_id||''})} className="text-blue-600 hover:text-blue-800 text-[9px] font-bold px-1.5 py-0.5 rounded bg-blue-50 hover:bg-blue-100">✏️</button>
                                                    <button onClick={()=>{ if(confirm('Supprimer cette classe ?')) dispatchAction({action:'delete_class',class_id:c.id})}} className="text-red-500 hover:text-red-700 text-[9px] font-bold px-1.5 py-0.5 rounded bg-red-50 hover:bg-red-100">🗑</button>
                                                </div>
                                            </div>
                                            <div className="border-t border-gray-100 pt-2 flex justify-between items-center text-xs">
                                                <span className="text-gray-500">Principal :</span>
                                                <span className="font-bold text-gray-800">
                                                    {c.teacher?.person ? `${c.teacher.person.firstname} ${c.teacher.person.lastname}` : 'Non assigné'}
                                                </span>
                                            </div>
                                            {/* Assign Teacher Dropdown */}
                                            <div className="flex gap-2">
                                                <select
                                                    onChange={(e) => dispatchAction({ action: 'assign_class_teacher', class_id: c.id, teacher_id: e.target.value })}
                                                    className="w-full text-[10px] rounded-lg border-gray-300 py-1"
                                                    defaultValue={c.teacher_id || ""}
                                                >
                                                    <option value="">Changer l'Enseignant principal...</option>
                                                    {teachers.map(t => (
                                                        <option key={t.id} value={t.id}>{t.person?.firstname} {t.person?.lastname}</option>
                                                    ))}
                                                </select>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                <form onSubmit={(e) => {
                                    e.preventDefault();
                                    dispatchAction({ action: 'create_class', ...classForm });
                                }} className="border-t border-gray-100 pt-4 space-y-2">
                                    <p className="text-[10px] font-black uppercase text-gray-400 font-bold">Nouvelle Classe</p>
                                    <input
                                        type="text"
                                        required
                                        placeholder="Nom de classe (ex: CM1 A)"
                                        value={classForm.libelle}
                                        onChange={(e) => setClassForm({ ...classForm, libelle: e.target.value })}
                                        className="w-full text-xs rounded-lg border-gray-300"
                                    />
                                    <div className="grid grid-cols-2 gap-2">
                                        <select
                                            required
                                            value={classForm.level_id}
                                            onChange={(e) => setClassForm({ ...classForm, level_id: e.target.value })}
                                            className="w-full text-xs rounded-lg border-gray-300"
                                        >
                                            <option value="">Niveau...</option>
                                            {levels.map(l => (
                                                <option key={l.id} value={l.id}>{l.libelle}</option>
                                            ))}
                                        </select>
                                        <select
                                            required
                                            value={classForm.section_id}
                                            onChange={(e) => setClassForm({ ...classForm, section_id: e.target.value })}
                                            className="w-full text-xs rounded-lg border-gray-300"
                                        >
                                            <option value="">Section...</option>
                                            {sections.map(s => (
                                                <option key={s.id} value={s.id}>{s.libelle}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <select
                                        value={classForm.teacher_id}
                                        onChange={(e) => setClassForm({ ...classForm, teacher_id: e.target.value })}
                                        className="w-full text-xs rounded-lg border-gray-300"
                                    >
                                        <option value="">Enseignant principal...</option>
                                        {teachers.map(t => (
                                            <option key={t.id} value={t.id}>{t.person?.firstname} {t.person?.lastname}</option>
                                        ))}
                                    </select>
                                    <button type="submit" className="w-full text-xs font-bold text-white bg-bordeaux-950 py-1.5 rounded-lg hover:bg-bordeaux-900">
                                        Créer la Classe
                                    </button>
                                </form>
                            </div>
                        </div>
                    )}

                    {/* ───────────────── ONGLET 3 : INSCRIPTIONS & ÉLÈVES ───────────────── */}
                    {activeTab === 'inscriptions' && (
                        <div className="space-y-6">
                            {/* Pending Registrations queue */}
                            <div className="bg-white  p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                                <h3 className="font-black text-gray-900 dark:text-white text-xs uppercase tracking-wider mb-4 flex items-center gap-2">
                                    <span>📩 File des Inscriptions en Attente</span>
                                    <span className="bg-red-100 text-red-800 text-[10px] px-2 py-0.5 rounded-full font-black">{pendingRegistrations.length}</span>
                                </h3>
                                {pendingRegistrations.length === 0 ? (
                                    <div className="text-center py-10">
                                        <span className="text-5xl block mb-2">🎉</span>
                                        <p className="text-sm font-bold text-gray-800">Toutes les inscriptions ont été traitées !</p>
                                        <p className="text-xs text-gray-400 mt-1">Les nouveaux élèves s'inscriront depuis le portail d'accueil.</p>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                        {pendingRegistrations.map(student => (
                                            <div key={student.id} className="p-4 border border-gray-100 rounded-2xl bg-white shadow-sm border-gray-100 space-y-3">
                                                <div>
                                                    <p className="text-sm font-black text-gray-900">{student.person?.firstname} {student.person?.lastname}</p>
                                                    <p className="text-[10px] text-gray-400 font-bold">Matricule: {student.matricule || 'Génération automatique'}</p>
                                                </div>
                                                <div className="text-xs space-y-1">
                                                    <p><strong className="text-gray-500">Date demande:</strong> {new Date(student.enrollment_date || student.created_at).toLocaleDateString()}</p>
                                                </div>
                                                <div className="flex gap-2">
                                                    <select
                                                        id={`assign-class-${student.id}`}
                                                        className="text-[10px] rounded-lg border-gray-300 py-1 flex-1"
                                                    >
                                                        <option value="">Sélectionner une classe...</option>
                                                        {classesList.map(c => (
                                                            <option key={c.id} value={c.id}>{c.libelle}</option>
                                                        ))}
                                                    </select>
                                                    <button
                                                        onClick={() => {
                                                            const select = document.getElementById(`assign-class-${student.id}`);
                                                            if (!select.value) {
                                                                triggerToast("Veuillez choisir une classe pour l'inscription.", "error");
                                                                return;
                                                            }
                                                            dispatchAction({ action: 'handle_registration', student_id: student.id, decision: 'approve', class_id: select.value });
                                                        }}
                                                        className="bg-green-600 hover:bg-green-700 text-white text-[10px] font-black px-3 py-1 rounded-lg"
                                                    >
                                                        Valider
                                                    </button>
                                                    <button
                                                        onClick={() => dispatchAction({ action: 'handle_registration', student_id: student.id, decision: 'refuse' })}
                                                        className="bg-red-100 hover:bg-red-200 text-red-800 text-[10px] font-black px-2 py-1 rounded-lg"
                                                    >
                                                        Refuser
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* ── Paiements en attente de validation ── */}
                            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                                <h3 className="font-black text-gray-900 dark:text-white text-xs uppercase tracking-wider mb-4 flex items-center gap-2">
                                    <span>💳 Paiements en Attente de Validation</span>
                                    <span className="bg-orange-100 text-orange-800 text-[10px] px-2 py-0.5 rounded-full font-black">{pendingPayments.length}</span>
                                </h3>
                                {pendingPayments.length === 0 ? (
                                    <p className="text-xs text-gray-400 italic">Aucun paiement parent en attente.</p>
                                ) : (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {pendingPayments.map(payment => (
                                            <div key={payment.id} className="p-4 border border-orange-100 rounded-2xl bg-orange-50 space-y-3">
                                                <div>
                                                    <p className="text-sm font-black text-gray-900">
                                                        {payment.student?.person?.firstname} {payment.student?.person?.lastname}
                                                    </p>
                                                    <p className="text-[10px] text-gray-500 font-bold">
                                                        Matricule: {payment.student?.matricule} · Classe: {payment.student?.current_class?.libelle || 'N/A'}
                                                    </p>
                                                </div>
                                                <div className="grid grid-cols-3 gap-2 text-xs">
                                                    <div className="bg-white rounded-lg p-2 text-center">
                                                        <p className="text-[9px] text-gray-400 font-bold uppercase">Montant</p>
                                                        <p className="font-black text-green-700">{new Intl.NumberFormat('fr-FR').format(payment.amount_paid)} FCFA</p>
                                                    </div>
                                                    <div className="bg-white rounded-lg p-2 text-center">
                                                        <p className="text-[9px] text-gray-400 font-bold uppercase">Type</p>
                                                        <p className="font-black text-bordeaux-800">{payment.payment_type === 'inscription' ? '📝 Inscription' : '🎓 Scolarité'}</p>
                                                    </div>
                                                    <div className="bg-white rounded-lg p-2 text-center">
                                                        <p className="text-[9px] text-gray-400 font-bold uppercase">Mode</p>
                                                        <p className="font-black text-indigo-700">{payment.payment_mode === 'tranche' ? '📅 Tranche' : '💯 Total'}</p>
                                                    </div>
                                                </div>
                                                <p className="text-[10px] text-gray-400">Réf: <strong>{payment.reference}</strong> · {new Date(payment.payment_date || payment.created_at).toLocaleDateString('fr-FR')}</p>
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => dispatchAction({ action: 'validate_payment', payment_id: payment.id })}
                                                        className="flex-1 bg-green-600 hover:bg-green-700 text-white text-[11px] font-black py-2 rounded-lg transition-colors"
                                                    >
                                                        ✅ Valider
                                                    </button>
                                                    <button
                                                        onClick={() => { if (confirm('Refuser ce paiement et notifier le parent ?')) dispatchAction({ action: 'reject_payment', payment_id: payment.id }); }}
                                                        className="flex-1 bg-red-100 hover:bg-red-200 text-red-800 text-[11px] font-black py-2 rounded-lg transition-colors"
                                                    >
                                                        ❌ Refuser
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Class Change Requests */}
                            <div className="bg-white  p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                                <h3 className="font-black text-gray-900 dark:text-white text-xs uppercase tracking-wider mb-4 flex items-center gap-2">
                                    <span>🔀 Demandes de Transfert de Classe</span>
                                    <span className="bg-blue-100 text-blue-800 text-[10px] px-2 py-0.5 rounded-full font-black">{classChangeRequests.length}</span>
                                </h3>
                                {classChangeRequests.length === 0 ? (
                                    <p className="text-xs text-gray-400 italic">Aucune demande de transfert en attente.</p>
                                ) : (
                                    <div className="space-y-3">
                                        {classChangeRequests.map(req => (
                                            <div key={req.id} className="flex flex-col md:flex-row justify-between items-start md:items-center p-4 border border-gray-100 rounded-xl bg-white shadow-sm border-gray-100 gap-4">
                                                <div>
                                                    <p className="text-xs font-black text-gray-800">{req.student?.person?.firstname} {req.student?.person?.lastname}</p>
                                                    <p className="text-[10px] text-gray-500 font-bold">
                                                        De <span className="text-red-600 font-black">{req.current_class?.libelle}</span> vers <span className="text-green-600 font-black">{req.requested_class?.libelle}</span>
                                                    </p>
                                                    <p className="text-[10px] text-gray-400 mt-1 italic">Raison: "{req.reason}"</p>
                                                </div>
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => dispatchAction({ action: 'change_student_class', student_id: req.student_id, class_id: req.requested_class_id })}
                                                        className="bg-bordeaux-950 text-white text-[10px] font-black px-3 py-1.5 rounded-lg"
                                                    >
                                                        Approuver Transfert
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Active Students List (unenroll, modify class) */}
                            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                                <h3 className="font-black text-gray-900 dark:text-white text-xs uppercase tracking-wider mb-4">
                                    🎓 Registre Général des Élèves & Actions
                                </h3>
                                <ExpandableList
                                    data={studentsList}
                                    limit={10}
                                    renderList={(visibleStudents) => (
                                        <table className="w-full text-xs text-left">
                                            <thead>
                                                <tr className="border-b border-gray-100 text-gray-400 uppercase font-black text-[9px]">
                                                    <th className="py-2.5">Matricule</th>
                                                    <th>Élève</th>
                                                    <th>Classe Actuelle</th>
                                                    <th>Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-50">
                                                {visibleStudents.map(student => (
                                                    <tr 
                                                        key={student.id} 
                                                        onClick={() => setSelectedStudent(student)} 
                                                        className="cursor-pointer hover:bg-bordeaux-50/50 transition-colors"
                                                        title="Cliquez pour voir les détails"
                                                    >
                                                        <td className="py-3 font-bold text-gray-500 font-mono">{student.matricule}</td>
                                                        <td className="font-bold text-gray-950 hover:text-bordeaux-850 underline decoration-dotted">
                                                            {student.person?.firstname} {student.person?.lastname}
                                                        </td>
                                                        <td className="font-bold text-bordeaux-800">{student.current_class?.libelle || 'Non classé'}</td>
                                                        <td onClick={(e) => e.stopPropagation()}>
                                                            <div className="flex gap-2">
                                                                <select
                                                                    onChange={(e) => {
                                                                        if (e.target.value) {
                                                                            dispatchAction({ action: 'change_student_class', student_id: student.id, class_id: e.target.value });
                                                                        }
                                                                    }}
                                                                    className="text-[10px] rounded border-gray-300 py-0.5"
                                                                >
                                                                    <option value="">Transférer...</option>
                                                                    {classesList.map(c => (
                                                                        <option key={c.id} value={c.id}>{c.libelle}</option>
                                                                    ))}
                                                                </select>
                                                                <button
                                                                    onClick={() => {
                                                                        if (confirm(`Voulez-vous désinscrire ${student.person?.firstname} ${student.person?.lastname} ?`)) {
                                                                            dispatchAction({ action: 'handle_registration', student_id: student.id, decision: 'unenroll' });
                                                                        }
                                                                    }}
                                                                    className="bg-red-50 text-red-700 text-[10px] font-black px-2 py-1 rounded"
                                                                >
                                                                    Désinscrire
                                                                </button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))}
                                                {visibleStudents.length === 0 && (
                                                    <tr>
                                                        <td colSpan={4} className="py-8 text-center text-gray-400 italic">
                                                            Aucun élève inscrit dans le registre.
                                                        </td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </table>
                                    )}
                                />
                            </div>
                        </div>
                    )}

                    {/* ───────────────── ONGLET 4 : RESSOURCES HUMAINES ───────────────── */}
                    {activeTab === 'rh' && (
                        <div className="space-y-6">
                            {/* ── Tableau Enseignants (full width) ── */}
                            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-4">
                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                                    <h3 className="font-black text-gray-900 text-xs uppercase tracking-wider">
                                        👩‍🏫 Registre des Enseignants
                                    </h3>
                                    {/* Filtre par section */}
                                    <div className="flex gap-2 flex-wrap">
                                        <button
                                            onClick={() => setTeacherSectionFilter('')}
                                            className={`text-[10px] font-black px-3 py-1.5 rounded-full transition-colors ${teacherSectionFilter === '' ? 'bg-bordeaux-950 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                                        >
                                            Toutes les sections
                                        </button>
                                        {sections.map(s => (
                                            <button
                                                key={s.id}
                                                onClick={() => setTeacherSectionFilter(String(s.id))}
                                                className={`text-[10px] font-black px-3 py-1.5 rounded-full transition-colors ${teacherSectionFilter === String(s.id) ? 'bg-bordeaux-950 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                                            >
                                                {s.libelle}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <ExpandableList
                                    data={teachers.filter(t => teacherSectionFilter === '' || String(t.section_id) === teacherSectionFilter)}
                                    limit={10}
                                    renderList={(visibleTeachers) => (
                                        <table className="w-full text-xs text-left">
                                            <thead>
                                                <tr className="border-b border-gray-100 text-gray-400 uppercase font-black text-[9px]">
                                                    <th className="py-3 pr-4">Matricule</th>
                                                    <th className="pr-4">Nom Complet</th>
                                                    <th className="pr-4">Section</th>
                                                    <th className="pr-4">Classe(s)</th>
                                                    <th className="pr-4">Statut</th>
                                                    <th>Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-50">
                                                {visibleTeachers.map(t => {
                                                    const classes = t.classSubjects
                                                        ? [...new Set(t.classSubjects.map(cs => cs.schoolClass?.libelle).filter(Boolean))]
                                                        : [];
                                                    return (
                                                        <tr key={t.id} className="hover:bg-gray-50/50 transition-colors">
                                                            <td className="py-3 pr-4 font-mono font-bold text-bordeaux-800">{t.matricule || '—'}</td>
                                                            <td className="pr-4">
                                                                <p className="font-black text-gray-900">{t.person?.firstname} {t.person?.lastname}</p>
                                                                <p className="text-[9px] text-gray-400">{t.person?.user?.email || '—'}</p>
                                                            </td>
                                                            <td className="pr-4">
                                                                {t.section ? (
                                                                    <span className={`text-[9px] font-black px-2 py-0.5 rounded-full ${t.section.libelle?.toLowerCase().includes('anglo') ? 'bg-blue-50 text-blue-700' : 'bg-orange-50 text-orange-700'}`}>
                                                                        {t.section.libelle}
                                                                    </span>
                                                                ) : (
                                                                    <span className="text-[9px] text-gray-400 italic">Non assigné</span>
                                                                )}
                                                            </td>
                                                            <td className="pr-4">
                                                                {classes.length > 0 ? (
                                                                    <div className="flex flex-wrap gap-1">
                                                                        {classes.map((c, i) => (
                                                                            <span key={i} className="bg-gray-100 text-gray-700 text-[9px] font-bold px-1.5 py-0.5 rounded">
                                                                                {c}
                                                                            </span>
                                                                        ))}
                                                                    </div>
                                                                ) : (
                                                                    <span className="text-[9px] text-gray-400 italic">Aucune</span>
                                                                )}
                                                            </td>
                                                            <td className="pr-4">
                                                                {t.is_active ? (
                                                                    <span className="text-green-600 font-bold text-[10px]">🟢 Actif</span>
                                                                ) : (
                                                                    <span className="text-red-500 font-bold text-[10px]">🔴 Inactif</span>
                                                                )}
                                                            </td>
                                                            <td>
                                                                <button onClick={() => setEditTeacher({teacher_id: t.id, firstname: t.person?.firstname||'', lastname: t.person?.lastname||'', email: t.person?.user?.email||'', phone: t.person?.phone||'', matricule: t.matricule||'', section_id: t.section_id||''})} className="text-blue-600 hover:text-blue-900 font-bold text-[10px] uppercase">Modifier</button>
                                                                <button onClick={() => { if(confirm('Supprimer cet enseignant ?')) dispatchAction({action:'delete_teacher', teacher_id: t.id})}} className="text-red-500 hover:text-red-700 text-[10px] font-bold uppercase ml-2">🗑</button>
                                                            </td>
                                                        </tr>
                                                    );
                                                })}
                                                {visibleTeachers.length === 0 && (
                                                    <tr>
                                                        <td colSpan={6} className="py-6 text-center text-gray-400 italic text-xs">
                                                            Aucun enseignant trouvé pour cette section.
                                                        </td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </table>
                                    )}
                                />

                                {/* Formulaire ajout enseignant */}
                                <details className="border-t border-gray-100 pt-4">
                                    <summary className="text-[10px] font-black uppercase text-gray-500 cursor-pointer hover:text-bordeaux-950 select-none">
                                        ➕ Ajouter un Enseignant
                                    </summary>
                                    <form onSubmit={(e) => { e.preventDefault(); dispatchAction({ action: 'create_teacher', ...teacherForm }); }} className="mt-3 space-y-2">
                                        <div className="grid grid-cols-2 gap-2">
                                            <input type="text" required placeholder="Prénom" value={teacherForm.firstname} onChange={(e) => setTeacherForm({ ...teacherForm, firstname: e.target.value })} className="w-full text-xs rounded-lg border-gray-300" />
                                            <input type="text" required placeholder="Nom" value={teacherForm.lastname} onChange={(e) => setTeacherForm({ ...teacherForm, lastname: e.target.value })} className="w-full text-xs rounded-lg border-gray-300" />
                                        </div>
                                        <input type="email" required placeholder="Email professionnel" value={teacherForm.email} onChange={(e) => setTeacherForm({ ...teacherForm, email: e.target.value })} className="w-full text-xs rounded-lg border-gray-300" />
                                        <input type="text" placeholder="Téléphone" value={teacherForm.phone} onChange={(e) => setTeacherForm({ ...teacherForm, phone: e.target.value })} className="w-full text-xs rounded-lg border-gray-300" />
                                        <select value={teacherForm.section_id} onChange={(e) => setTeacherForm({ ...teacherForm, section_id: e.target.value })} className="w-full text-xs rounded-lg border-gray-300">
                                            <option value="">Section...</option>
                                            {sections.map(s => <option key={s.id} value={s.id}>{s.libelle}</option>)}
                                        </select>
                                        <button type="submit" className="w-full text-xs font-bold text-white bg-bordeaux-950 py-1.5 rounded-lg hover:bg-bordeaux-900">Enregistrer Enseignant</button>
                                    </form>
                                </details>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                            {/* Non-Teaching Staff Column */}
                            <div className="bg-white  p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 space-y-4">
                                <h3 className="font-black text-gray-900 dark:text-white text-xs uppercase tracking-wider">
                                    👮 Personnel Non-Enseignant
                                </h3>
                                <div className="space-y-2.5 max-h-[30rem] overflow-y-auto pr-1">
                                    {staff.map(s => (
                                        <div key={s.id} className="p-3 border border-gray-100 rounded-xl bg-white shadow-sm border-gray-100 flex justify-between items-center text-xs">
                                            <div>
                                                <p className="font-black text-gray-800">{s.person?.firstname} {s.person?.lastname}</p>
                                                <p className="text-[9px] text-gray-400">Rôle: {s.role_name}</p>
                                            </div>
                                            <span className="bg-purple-100 text-purple-800 text-[9px] font-black px-2 py-0.5 rounded uppercase">{s.role_name}</span>
                                        </div>
                                    ))}
                                </div>
                                <form onSubmit={(e) => {
                                    e.preventDefault();
                                    dispatchAction({ action: 'create_staff', ...staffForm });
                                }} className="border-t border-gray-100 pt-4 space-y-2">
                                    <p className="text-[10px] font-black uppercase text-gray-400 font-bold">Ajouter Personnel</p>
                                    <div className="grid grid-cols-2 gap-2">
                                        <input
                                            type="text"
                                            required
                                            placeholder="Prénom"
                                            value={staffForm.firstname}
                                            onChange={(e) => setStaffForm({ ...staffForm, firstname: e.target.value })}
                                            className="w-full text-xs rounded-lg border-gray-300"
                                        />
                                        <input
                                            type="text"
                                            required
                                            placeholder="Nom"
                                            value={staffForm.lastname}
                                            onChange={(e) => setStaffForm({ ...staffForm, lastname: e.target.value })}
                                            className="w-full text-xs rounded-lg border-gray-300"
                                        />
                                    </div>
                                    <input
                                        type="email"
                                        required
                                        placeholder="Email"
                                        value={staffForm.email}
                                        onChange={(e) => setStaffForm({ ...staffForm, email: e.target.value })}
                                        className="w-full text-xs rounded-lg border-gray-300"
                                    />
                                    <select
                                        value={staffForm.role_name}
                                        onChange={(e) => setStaffForm({ ...staffForm, role_name: e.target.value })}
                                        className="w-full text-xs rounded-lg border-gray-300"
                                    >
                                        <option value="Surveillant">Surveillant Général</option>
                                        <option value="Comptable">Comptable / Caissier</option>
                                        <option value="Cuisinier">Responsable Cantine</option>
                                        <option value="Sécurité">Gardien / Sécurité</option>
                                    </select>
                                    <button type="submit" className="w-full text-xs font-bold text-white bg-bordeaux-950 py-1.5 rounded-lg hover:bg-bordeaux-900">
                                        Enregistrer Personnel
                                    </button>
                                </form>
                            </div>

                            {/* Parents Column */}
                            <div className="bg-white  p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 space-y-4">
                                <h3 className="font-black text-gray-900 dark:text-white text-xs uppercase tracking-wider">
                                    👨‍👩‍👧 Parents & Liens Élèves
                                </h3>
                                <div className="space-y-2.5 max-h-[30rem] overflow-y-auto pr-1">
                                    {parents.map(p => (
                                        <div key={p.id} className="p-3 border border-gray-100 rounded-xl bg-white shadow-sm space-y-1.5 text-xs">
                                            <div className="flex justify-between items-start">
                                                <p className="font-black text-gray-800">{p.person?.firstname} {p.person?.lastname}</p>
                                                <div className="flex gap-1">
                                                    <button onClick={()=>setEditParent({parent_id:p.id,firstname:p.person?.firstname||'',lastname:p.person?.lastname||'',email:p.person?.user?.email||'',phone:p.person?.phone||'',profession:p.profession||''})} className="text-blue-600 hover:text-blue-800 text-[9px] font-bold px-1.5 py-0.5 rounded bg-blue-50 hover:bg-blue-100">✏️</button>
                                                    <button onClick={()=>{ if(confirm('Supprimer ce parent ?')) dispatchAction({action:'delete_parent',parent_id:p.id})}} className="text-red-500 hover:text-red-700 text-[9px] font-bold px-1.5 py-0.5 rounded bg-red-50 hover:bg-red-100">🗑</button>
                                                </div>
                                            </div>
                                            <p className="text-[9px] text-gray-400 font-bold">{p.profession}</p>
                                            <div className="text-[10px] text-gray-500 font-bold flex gap-1 items-center flex-wrap">
                                                <span>Enfant(s):</span>
                                                {p.students?.map(s => (
                                                    <span key={s.id} className="bg-bordeaux-50 text-bordeaux-950 px-1 py-0.5 rounded font-black">{s.person?.firstname}</span>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                <form onSubmit={(e) => {
                                    e.preventDefault();
                                    dispatchAction({ action: 'create_parent', ...parentForm });
                                }} className="border-t border-gray-100 pt-4 space-y-2">
                                    <p className="text-[10px] font-black uppercase text-gray-400 font-bold">Ajouter Parent</p>
                                    <div className="grid grid-cols-2 gap-2">
                                        <input
                                            type="text"
                                            required
                                            placeholder="Prénom"
                                            value={parentForm.firstname}
                                            onChange={(e) => setParentForm({ ...parentForm, firstname: e.target.value })}
                                            className="w-full text-xs rounded-lg border-gray-300"
                                        />
                                        <input
                                            type="text"
                                            required
                                            placeholder="Nom"
                                            value={parentForm.lastname}
                                            onChange={(e) => setParentForm({ ...parentForm, lastname: e.target.value })}
                                            className="w-full text-xs rounded-lg border-gray-300"
                                        />
                                    </div>
                                    <input
                                        type="email"
                                        required
                                        placeholder="Email"
                                        value={parentForm.email}
                                        onChange={(e) => setParentForm({ ...parentForm, email: e.target.value })}
                                        className="w-full text-xs rounded-lg border-gray-300"
                                    />
                                    <input
                                        type="text"
                                        placeholder="Téléphone"
                                        value={parentForm.phone}
                                        onChange={(e) => setParentForm({ ...parentForm, phone: e.target.value })}
                                        className="w-full text-xs rounded-lg border-gray-300"
                                    />
                                    <input
                                        type="text"
                                        placeholder="Profession"
                                        value={parentForm.profession}
                                        onChange={(e) => setParentForm({ ...parentForm, profession: e.target.value })}
                                        className="w-full text-xs rounded-lg border-gray-300"
                                    />
                                    <button type="submit" className="w-full text-xs font-bold text-white bg-bordeaux-950 py-1.5 rounded-lg hover:bg-bordeaux-900">
                                        Enregistrer Parent
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>
                )}

                    {/* ───────────────── ONGLET 5 : SCORALITE & CASSE ───────────────── */}
                    {activeTab === 'finances' && (
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            {/* Tuition Tarifs & installments */}
                            <div className="bg-white  p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 space-y-4">
                                <h3 className="font-black text-gray-900 dark:text-white text-xs uppercase tracking-wider">
                                    💰 Tarifs de Scolarité & Tranches
                                </h3>
                                <div className="space-y-2 max-h-[22rem] overflow-y-auto pr-1">
                                    {tuitionFees.map(fee => (
                                        <div key={fee.id} className="p-3 border border-gray-100 rounded-xl bg-white shadow-sm border-gray-100 flex justify-between items-center text-xs">
                                            <div>
                                                <p className="font-black text-gray-800">{fee.level_name}</p>
                                                <p className="text-[9px] text-gray-400">{fee.description || 'Frais généraux scolarité'}</p>
                                                <p className="text-[9px] text-indigo-600 font-medium">Frais Inscription: {formatCurrency(fee.registration_amount || 0)}</p>
                                            </div>
                                            <div className="text-right">
                                                <span className="font-black text-green-700 block">{formatCurrency(fee.amount)}</span>
                                                <span className="text-[9px] text-gray-400 font-bold block">Scolarité</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                <form onSubmit={(e) => {
                                    e.preventDefault();
                                    dispatchAction({ action: 'create_fee', ...feeForm });
                                }} className="border-t border-gray-100 pt-4 space-y-2">
                                    <p className="text-[10px] font-black uppercase text-gray-400 font-bold">Définir un Tarif de Scolarité & Inscription</p>
                                    <select
                                        required
                                        value={feeForm.class_level_id}
                                        onChange={(e) => setFeeForm({ ...feeForm, class_level_id: e.target.value })}
                                        className="w-full text-xs rounded-lg border-gray-300"
                                    >
                                        <option value="">Sélectionnez le Niveau...</option>
                                        {levels.map(l => (
                                            <option key={l.id} value={l.id}>{l.libelle}</option>
                                        ))}
                                    </select>
                                    <div className="grid grid-cols-2 gap-2">
                                        <div>
                                            <label className="text-[9px] font-bold text-gray-500 block mb-0.5">Scolarité (XAF)</label>
                                            <input
                                                type="number"
                                                required
                                                placeholder="Scolarité"
                                                value={feeForm.amount}
                                                onChange={(e) => setFeeForm({ ...feeForm, amount: e.target.value })}
                                                className="w-full text-xs rounded-lg border-gray-300"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-[9px] font-bold text-gray-500 block mb-0.5">Inscription (XAF)</label>
                                            <input
                                                type="number"
                                                placeholder="Inscription"
                                                value={feeForm.registration_amount}
                                                onChange={(e) => setFeeForm({ ...feeForm, registration_amount: e.target.value })}
                                                className="w-full text-xs rounded-lg border-gray-300"
                                            />
                                        </div>
                                    </div>
                                    <input
                                        type="text"
                                        placeholder="Description (ex: Frais Inscription CP)"
                                        value={feeForm.description}
                                        onChange={(e) => setFeeForm({ ...feeForm, description: e.target.value })}
                                        className="w-full text-xs rounded-lg border-gray-300"
                                    />
                                    <button type="submit" className="w-full text-xs font-bold text-white bg-bordeaux-950 py-1.5 rounded-lg hover:bg-bordeaux-900">
                                        Configurer Tarifs
                                    </button>
                                </form>
                            </div>

                            {/* Caisse payments entry */}
                            <div className="bg-white  p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 space-y-4">
                                <h3 className="font-black text-gray-900 dark:text-white text-xs uppercase tracking-wider">
                                    📥 Encaisser un Paiement (Manuel/Caisse)
                                </h3>
                                <form onSubmit={(e) => {
                                    e.preventDefault();
                                    dispatchAction({ action: 'create_payment', ...paymentForm });
                                }} className="space-y-3">
                                    <div>
                                        <label className="text-[10px] font-black uppercase text-gray-400 block mb-1">Élève Payeur</label>
                                        <select
                                            required
                                            value={paymentForm.student_id}
                                            onChange={(e) => setPaymentForm({ ...paymentForm, student_id: e.target.value })}
                                            className="w-full text-xs rounded-lg border-gray-300"
                                        >
                                            <option value="">Sélectionnez l'élève...</option>
                                            {debtors.map(d => (
                                                <option key={d.id} value={d.id}>{d.person?.firstname} {d.person?.lastname} ({d.current_class?.libelle})</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="text-[10px] font-black uppercase text-gray-400 block mb-1">Montant Versé (XAF)</label>
                                        <input
                                            type="number"
                                            required
                                            placeholder="Montant du versement"
                                            value={paymentForm.amount_paid}
                                            onChange={(e) => setPaymentForm({ ...paymentForm, amount_paid: e.target.value })}
                                            className="w-full text-xs rounded-lg border-gray-300"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-[10px] font-black uppercase text-gray-400 block mb-1">Mode de Règlement</label>
                                        <select
                                            value={paymentForm.payment_method}
                                            onChange={(e) => setPaymentForm({ ...paymentForm, payment_method: e.target.value })}
                                            className="w-full text-xs rounded-lg border-gray-300"
                                        >
                                            <option value="cash">💵 Espèces / Caisse physique</option>
                                            <option value="mobile_money">📱 Mobile Money</option>
                                            <option value="bank_transfer">🏦 Virement Bancaire</option>
                                        </select>
                                    </div>
                                    <button type="submit" className="w-full text-xs font-bold text-white bg-green-700 py-2 rounded-lg hover:bg-green-600 transition-colors">
                                        Valider & Imprimer Reçu
                                    </button>
                                </form>
                            </div>

                            {/* Debtors & Late Payments */}
                            <div className="bg-white  p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 space-y-4">
                                <h3 className="font-black text-gray-900 dark:text-white text-xs uppercase tracking-wider flex items-center justify-between">
                                    <span>⚠️ Impayés & Relances Parents</span>
                                    <span className="bg-yellow-100 text-yellow-800 text-[10px] px-2 py-0.5 rounded font-black">{debtors.length}</span>
                                </h3>
                                <div className="space-y-3 max-h-[30rem] overflow-y-auto pr-1">
                                    {debtors.length === 0 ? (
                                        <p className="text-xs text-gray-400 italic">Aucun retard de paiement détecté !</p>
                                    ) : (
                                        debtors.map(student => (
                                            <div key={student.id} className="p-3 border border-yellow-100 rounded-xl bg-yellow-50/50 space-y-2 text-xs">
                                                <div className="flex justify-between items-start">
                                                    <p className="font-black text-gray-950">{student.person?.firstname} {student.person?.lastname}</p>
                                                    <span className="font-black text-red-600">Reste: {formatCurrency(student.debt)}</span>
                                                </div>
                                                <div className="flex justify-between items-center text-[10px] text-gray-500">
                                                    <span>Classe: {student.current_class?.libelle}</span>
                                                    <span>Total scolarité: {formatCurrency(student.expected_fee)}</span>
                                                </div>
                                                <button
                                                    onClick={() => dispatchAction({
                                                        action: 'send_communication',
                                                        recipient_type: 'class',
                                                        class_id: student.class_id,
                                                        subject: `Rappel solde scolarité - ${student.person?.firstname}`,
                                                        message: `Bonjour, ceci est un rappel concernant les frais de scolarité impayés de l'élève ${student.person?.firstname}. Reste à recouvrer: ${formatCurrency(student.debt)}. Merci de régulariser.`,
                                                        communication_type: 'late_payment'
                                                    })}
                                                    className="w-full text-[9px] font-black text-bordeaux-950 border border-bordeaux-950/20 py-1 rounded bg-white hover:bg-bordeaux-50"
                                                >
                                                    ✉️ Envoyer Notification de Retard
                                                </button>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ───────────────── ONGLET 6 : DISCIPLINE & CANTINE ───────────────── */}
                    {activeTab === 'discipline' && (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {/* Discipline management registry */}
                            <div className="bg-white  p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 space-y-4">
                                <h3 className="font-black text-gray-900 dark:text-white text-xs uppercase tracking-wider">
                                    🚩 Registre des Sanctions & Correspondance Parent
                                </h3>
                                <div className="space-y-3 max-h-[30rem] overflow-y-auto pr-1">
                                    {allDiscipline.length === 0 ? (
                                        <p className="text-xs text-gray-400 italic">Aucun incident enregistré.</p>
                                    ) : (
                                        allDiscipline.map(report => (
                                            <div key={report.id} className="p-4 border border-gray-100 rounded-xl bg-white shadow-sm border-gray-100 space-y-2 text-xs">
                                                <div className="flex justify-between items-start">
                                                    <div>
                                                        <p className="font-black text-gray-800">{report.student?.person?.firstname} {report.student?.person?.lastname}</p>
                                                        <p className="text-[10px] text-gray-400 font-bold">{report.behavior_type} · Signalé par Prof. {report.teacher?.person?.lastname || 'Professeur'}</p>
                                                    </div>
                                                    <span className={`text-[9px] font-black px-2 py-0.5 rounded uppercase ${
                                                        report.severity === 'severe' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'
                                                    }`}>{report.severity}</span>
                                                </div>
                                                <p className="italic text-gray-600 bg-white p-2 rounded border border-gray-100">"{report.description}"</p>
                                                <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
                                                    <button
                                                        onClick={() => dispatchAction({
                                                            action: 'send_communication',
                                                            recipient_type: 'class',
                                                            class_id: report.student?.class_id,
                                                            subject: `Convocation discipline - ${report.student?.person?.firstname}`,
                                                            message: `Bonjour, vous êtes convoqué à la direction concernant le comportement de votre enfant ${report.student?.person?.firstname} (incident: ${report.behavior_type}).`,
                                                            communication_type: 'announcement'
                                                        })}
                                                        className="text-[9px] font-bold bg-bordeaux-950 text-white px-2 py-1 rounded"
                                                    >
                                                        Generer convocation parent
                                                    </button>
                                                    <button
                                                        onClick={() => dispatchAction({ action: 'cancel_sanction', report_id: report.id })}
                                                        className="text-[9px] font-bold bg-gray-200 text-gray-700 px-2 py-1 rounded"
                                                    >
                                                        Annuler sanction
                                                    </button>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>

                            {/* Canteen & Pharmacy activities tracking */}
                            <div className="space-y-6">
                                {/* ── Canteen Panel ── */}
                                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-5">
                                    <h3 className="font-black text-gray-900 text-xs uppercase tracking-wider flex items-center justify-between">
                                        <span>🍴 Suivi Cantine &amp; Activités</span>
                                        <span className="text-[10px] font-black text-green-700 bg-green-50 px-2 py-0.5 rounded-full uppercase">Service Actif</span>
                                    </h3>

                                    {/* Menu de la semaine */}
                                    <div className="space-y-2">
                                        <p className="text-xs font-bold text-gray-700 border-b border-gray-100 pb-2">📅 Menu de la semaine (Configuré)</p>
                                        <div className="grid grid-cols-2 md:grid-cols-5 gap-2 text-[10px]">
                                            {Object.entries(canteenMenu).map(([jour, plat]) => (
                                                <div key={jour} className="p-2 border border-gray-100 rounded-lg bg-gray-50">
                                                    <span className="font-black capitalize text-bordeaux-800">{jour}</span>
                                                    <p className="text-gray-600 truncate mt-0.5" title={plat}>{plat}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Graphique : Menus les + et – fréquents */}
                                    {canteenMenuFrequency.length > 0 ? (
                                        <div className="space-y-2 border-t border-gray-100 pt-4">
                                            <p className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
                                                <span className="w-2 h-2 rounded-full bg-orange-400 inline-block"></span>
                                                Menus les + / – fréquemment servis
                                            </p>
                                            <div className="h-52 w-full">
                                                <ResponsiveContainer width="100%" height="100%">
                                                    <BarChart data={canteenMenuFrequency} layout="vertical" margin={{ left: 8, right: 24, top: 4, bottom: 4 }}>
                                                        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f3f4f6" />
                                                        <XAxis type="number" tick={{ fontSize: 10, fill: '#6b7280' }} tickLine={false} axisLine={false} />
                                                        <YAxis type="category" dataKey="name" width={115} tick={{ fontSize: 9, fill: '#374151' }} tickLine={false} />
                                                        <RechartsTooltip formatter={(val) => [`${val} fois servi`, 'Fréquence']} />
                                                        <Bar dataKey="value" radius={[0, 4, 4, 0]} maxBarSize={18}>
                                                            {canteenMenuFrequency.map((entry, idx) => (
                                                                <Cell key={idx} fill={
                                                                    idx === 0 ? '#16a34a'
                                                                    : idx === canteenMenuFrequency.length - 1 ? '#dc2626'
                                                                    : `hsl(${130 - idx * 14}, 62%, 46%)`
                                                                } />
                                                            ))}
                                                        </Bar>
                                                    </BarChart>
                                                </ResponsiveContainer>
                                            </div>
                                            <p className="text-[9px] text-gray-400 italic text-center">🟢 Le plus fréquent — 🔴 Le moins fréquent</p>
                                        </div>
                                    ) : (
                                        <p className="text-xs text-gray-400 italic text-center py-3 border-t border-gray-100">Aucune donnée de menu disponible pour les statistiques.</p>
                                    )}

                                    {/* Graphique : Élèves servis par mois */}
                                    {canteenByMonth.length > 0 && (
                                        <div className="space-y-2 border-t border-gray-100 pt-4">
                                            <p className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
                                                <span className="w-2 h-2 rounded-full bg-indigo-400 inline-block"></span>
                                                Élèves servis par mois
                                            </p>
                                            <div className="h-44 w-full">
                                                <ResponsiveContainer width="100%" height="100%">
                                                    <BarChart data={canteenByMonth}>
                                                        <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
                                                        <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#6b7280' }} tickLine={false} />
                                                        <YAxis tick={{ fontSize: 10, fill: '#6b7280' }} tickLine={false} axisLine={false} />
                                                        <RechartsTooltip formatter={(val) => [`${val} élèves`, 'Servis']} />
                                                        <Bar dataKey="total" fill="#6366f1" radius={[4, 4, 0, 0]} maxBarSize={30} />
                                                    </BarChart>
                                                </ResponsiveContainer>
                                            </div>
                                        </div>
                                    )}

                                    {/* Rapport des ventes */}
                                    <div className="border-t border-gray-100 pt-3 space-y-2">
                                        <p className="text-xs font-bold text-gray-700">📋 Rapport des ventes &amp; repas servis</p>
                                        <div className="max-h-44 overflow-y-auto space-y-2 pr-1">
                                            {canteenActivities.length === 0 ? (
                                                <p className="text-xs text-gray-400 italic text-center py-4">Aucune activité de cantine enregistrée.</p>
                                            ) : (
                                                canteenActivities.map(act => (
                                                    <div key={act.id} className="flex justify-between items-center text-xs p-3 border border-gray-100 rounded-xl bg-white shadow-sm">
                                                        <div>
                                                            <p className="font-bold text-gray-800">{new Date(act.activity_date).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
                                                            {act.menu && <p className="text-[10px] text-gray-500 italic mt-0.5">Menu : {act.menu}</p>}
                                                            <p className="text-[9px] text-gray-400 mt-1">Saisi par : {act.manager?.person ? `${act.manager.person.firstname} ${act.manager.person.lastname}` : 'Gestionnaire'}</p>
                                                        </div>
                                                        <div className="text-right">
                                                            <span className="bg-indigo-50 text-indigo-700 text-[10px] font-black px-2 py-0.5 rounded-full block w-fit ml-auto">👥 {act.total_students_served} servis</span>
                                                            <span className="text-green-600 font-bold block mt-1">💰 {formatCurrency(act.total_revenue)}</span>
                                                        </div>
                                                    </div>
                                                ))
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* ── Pharmacy Panel ── */}
                                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-5">
                                    <h3 className="font-black text-gray-900 text-xs uppercase tracking-wider flex items-center justify-between">
                                        <span>🏥 Suivi Pharmacie &amp; Santé</span>
                                        <span className="text-[10px] font-black text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full uppercase">Actif</span>
                                    </h3>

                                    {/* Graphique : Maladies les + fréquentes (donut + classement) */}
                                    {pharmacyIncidentsByType.length > 0 ? (
                                        <div className="space-y-2">
                                            <p className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
                                                <span className="w-2 h-2 rounded-full bg-red-400 inline-block"></span>
                                                Fréquence des incidents / pathologies
                                            </p>
                                            <div className="grid grid-cols-2 gap-4 items-center">
                                                {/* Donut pie */}
                                                <div className="h-44">
                                                    <ResponsiveContainer width="100%" height="100%">
                                                        <PieChart>
                                                            <Pie
                                                                data={pharmacyIncidentsByType}
                                                                cx="50%"
                                                                cy="50%"
                                                                innerRadius={42}
                                                                outerRadius={68}
                                                                paddingAngle={3}
                                                                dataKey="value"
                                                            >
                                                                {pharmacyIncidentsByType.map((entry, idx) => (
                                                                    <Cell key={idx} fill={entry.fill} />
                                                                ))}
                                                            </Pie>
                                                            <RechartsTooltip formatter={(val, name, props) => [`${val} cas`, props.payload.name]} />
                                                        </PieChart>
                                                    </ResponsiveContainer>
                                                </div>
                                                {/* Légende classée du + au – fréquent */}
                                                <div className="flex flex-col justify-center gap-2">
                                                    {pharmacyIncidentsByType.map((item, idx) => (
                                                        <div key={idx} className="flex items-center justify-between text-[10px]">
                                                            <div className="flex items-center gap-1.5">
                                                                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.fill }}></span>
                                                                <span className="font-bold text-gray-700">{item.name}</span>
                                                            </div>
                                                            <span className={`font-black px-1.5 py-0.5 rounded text-[9px] ${
                                                                idx === 0 ? 'bg-red-50 text-red-700'
                                                                : idx === pharmacyIncidentsByType.length - 1 ? 'bg-green-50 text-green-700'
                                                                : 'bg-gray-50 text-gray-600'
                                                            }`}>
                                                                {item.value} cas
                                                            </span>
                                                        </div>
                                                    ))}
                                                    <p className="text-[9px] text-gray-400 italic mt-1">🔴 + fréquent → 🟢 – fréquent</p>
                                                </div>
                                            </div>
                                        </div>
                                    ) : (
                                        <p className="text-xs text-gray-400 italic text-center py-3">Aucun incident enregistré pour les statistiques.</p>
                                    )}

                                    {/* Graphique : Incidents par mois */}
                                    {pharmacyByMonth.length > 0 && (
                                        <div className="space-y-2 border-t border-gray-100 pt-4">
                                            <p className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
                                                <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block"></span>
                                                Évolution mensuelle des signalements
                                            </p>
                                            <div className="h-44 w-full">
                                                <ResponsiveContainer width="100%" height="100%">
                                                    <BarChart data={pharmacyByMonth}>
                                                        <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
                                                        <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#6b7280' }} tickLine={false} />
                                                        <YAxis tick={{ fontSize: 10, fill: '#6b7280' }} tickLine={false} axisLine={false} />
                                                        <RechartsTooltip formatter={(val) => [`${val} incident(s)`, 'Nombre']} />
                                                        <Bar dataKey="count" fill="#059669" radius={[4, 4, 0, 0]} maxBarSize={30} />
                                                    </BarChart>
                                                </ResponsiveContainer>
                                            </div>
                                        </div>
                                    )}

                                    {/* Journal des incidents */}
                                    <div className="border-t border-gray-100 pt-3 space-y-2">
                                        <p className="text-xs font-bold text-gray-700">📋 Journal des incidents de santé</p>
                                        <div className="max-h-56 overflow-y-auto space-y-2 pr-1">
                                            {pharmacyActivities.length === 0 ? (
                                                <p className="text-xs text-gray-400 italic text-center py-4">Aucun incident de santé enregistré.</p>
                                            ) : (
                                                pharmacyActivities.map(act => (
                                                    <div key={act.id} className="p-3 border border-gray-100 rounded-xl bg-white shadow-sm space-y-2 text-xs">
                                                        <div className="flex justify-between items-start">
                                                            <div>
                                                                <span className="font-black text-gray-800">
                                                                    {act.student?.person ? `${act.student.person.firstname} ${act.student.person.lastname}` : 'Élève inconnu'}
                                                                </span>
                                                                <span className="text-[10px] text-gray-400 block">
                                                                    Le {new Date(act.incident_date).toLocaleDateString('fr-FR')} · par {act.manager?.person ? `${act.manager.person.firstname} ${act.manager.person.lastname}` : 'Infirmier'}
                                                                </span>
                                                            </div>
                                                            <span className="bg-red-50 text-red-700 text-[9px] font-black px-2 py-0.5 rounded uppercase">{act.incident_type}</span>
                                                        </div>
                                                        <p className="text-gray-600 bg-gray-50 p-2 rounded border border-gray-100">{act.description}</p>
                                                        {act.medication_given && (
                                                            <p className="text-[10px] text-gray-500">💊 <strong>Médicaments :</strong> {act.medication_given}</p>
                                                        )}
                                                        <div className="flex gap-2">
                                                            {act.parent_notified ? (
                                                                <span className="text-[9px] font-black bg-green-50 text-green-700 px-2 py-0.5 rounded-full">📬 Parents notifiés</span>
                                                            ) : (
                                                                <span className="text-[9px] font-black bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">📭 Non notifiés</span>
                                                            )}
                                                        </div>
                                                    </div>
                                                ))
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                    {/* ───────────────── ONGLET 7 : PARAMETRES & SECURITE ───────────────── */}
                    {activeTab === 'securite' && (
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            {/* User accounts registry */}
                            <div className="lg:col-span-2 bg-white  p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 space-y-4">
                                <h3 className="font-black text-gray-900 dark:text-white text-xs uppercase tracking-wider">
                                    🔒 Comptes Utilisateurs & Statuts
                                </h3>
                                <ExpandableList
                                    data={usersList}
                                    limit={10}
                                    renderList={(visibleUsers) => (
                                        <table className="w-full text-xs text-left">
                                            <thead>
                                                <tr className="border-b border-gray-100 text-gray-400 uppercase font-black text-[9px]">
                                                    <th className="py-2.5">Nom d'utilisateur</th>
                                                    <th>Email</th>
                                                    <th>Rôle</th>
                                                    <th>Statut</th>
                                                    <th>Action</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-50">
                                                {visibleUsers.map(u => (
                                                    <tr key={u.id}>
                                                        <td className="py-3 font-bold text-gray-800">{u.username}</td>
                                                        <td className="text-gray-500 font-medium">{u.email}</td>
                                                        <td>
                                                            <span className={`text-[9px] font-black px-2 py-0.5 rounded uppercase ${
                                                                u.role === 'directeur' ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-700'
                                                            }`}>{u.role}</span>
                                                        </td>
                                                        <td>
                                                            <button
                                                                onClick={() => dispatchAction({ action: 'toggle_user_status', user_id: u.id })}
                                                                className={`text-[9px] font-black px-2 py-0.5 rounded-full ${
                                                                    u.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                                                }`}
                                                            >
                                                                {u.is_active ? 'Actif' : 'Bloqué'}
                                                            </button>
                                                        </td>
                                                        <td>
                                                            <button
                                                                onClick={() => {
                                                                    if (confirm('Voulez-vous réinitialiser le mot de passe de cet utilisateur à "password" ?')) {
                                                                        dispatchAction({ action: 'reset_user_password', user_id: u.id });
                                                                    }
                                                                }}
                                                                className="text-orange-600 hover:text-orange-800 font-bold text-[9px] underline"
                                                            >
                                                                Reset pass
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    )}
                                />
                            </div>

                            {/* Audit activity logs */}
                            <div className="bg-white  p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 space-y-4">
                                <h3 className="font-black text-gray-900 dark:text-white text-xs uppercase tracking-wider">
                                    🗒️ Journaux d'Audit & Activités
                                </h3>
                                <div className="space-y-2.5 max-h-[30rem] overflow-y-auto pr-1">
                                    {auditLogs.length === 0 ? (
                                        <p className="text-xs text-gray-400 italic">Aucune activité enregistrée pour le moment.</p>
                                    ) : (
                                        auditLogs.map(log => (
                                            <div key={log.id} className="p-3 border border-gray-100 rounded-xl bg-white shadow-sm border-gray-100 space-y-1 text-[10px] text-gray-600">
                                                <div className="flex justify-between font-bold">
                                                    <span className="text-gray-900">U: {log.user?.person?.lastname || 'Système'}</span>
                                                    <span className="text-gray-400">{new Date(log.created_at).toLocaleTimeString()}</span>
                                                </div>
                                                <p className="font-medium text-gray-800">{log.action}</p>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ─────────────── ONGLET : EMPLOIS DU TEMPS ─────────────── */}
                    {activeTab === 'emploi_du_temps' && (
                        <div className="space-y-6">
                            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                                <h3 className="font-black text-bordeaux-950 text-sm uppercase tracking-wider mb-4">📅 Ajouter un Créneau</h3>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                    <select value={timetableForm.class_id} onChange={e => setTimetableForm(f=>({...f, class_id: e.target.value}))} className="border border-gray-200 rounded-xl px-3 py-2 text-sm">
                                        <option value="">-- Classe --</option>
                                        {classesList.map(c => <option key={c.id} value={c.id}>{c.libelle}</option>)}
                                    </select>
                                    <select value={timetableForm.subject_id} onChange={e => setTimetableForm(f=>({...f, subject_id: e.target.value}))} className="border border-gray-200 rounded-xl px-3 py-2 text-sm">
                                        <option value="">-- Matière --</option>
                                        {subjects.map(s => <option key={s.id} value={s.id}>{s.libelle}</option>)}
                                    </select>
                                    <select value={timetableForm.teacher_id} onChange={e => setTimetableForm(f=>({...f, teacher_id: e.target.value}))} className="border border-gray-200 rounded-xl px-3 py-2 text-sm">
                                        <option value="">-- Enseignant --</option>
                                        {teachers.map(t => <option key={t.id} value={t.id}>{t.person?.firstname} {t.person?.lastname}</option>)}
                                    </select>
                                    <select value={timetableForm.day_of_week} onChange={e => setTimetableForm(f=>({...f, day_of_week: e.target.value}))} className="border border-gray-200 rounded-xl px-3 py-2 text-sm">
                                        {['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'].map(d=><option key={d}>{d}</option>)}
                                    </select>
                                    <input type="time" value={timetableForm.start_time} onChange={e=>setTimetableForm(f=>({...f,start_time:e.target.value}))} className="border border-gray-200 rounded-xl px-3 py-2 text-sm" />
                                    <input type="time" value={timetableForm.end_time} onChange={e=>setTimetableForm(f=>({...f,end_time:e.target.value}))} className="border border-gray-200 rounded-xl px-3 py-2 text-sm" />
                                    <input type="text" placeholder="Salle (optionnel)" value={timetableForm.room} onChange={e=>setTimetableForm(f=>({...f,room:e.target.value}))} className="border border-gray-200 rounded-xl px-3 py-2 text-sm" />
                                    <button onClick={()=>dispatchAction({action:'create_timetable',...timetableForm})} className="bg-bordeaux-950 text-white rounded-xl px-4 py-2 text-sm font-bold hover:bg-bordeaux-800 transition-colors">+ Ajouter</button>
                                </div>
                            </div>

                            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                                    <h3 className="font-black text-bordeaux-950 text-sm uppercase tracking-wider">Créneaux Enregistrés</h3>
                                    <div className="flex flex-wrap gap-3">
                                        <div>
                                            <label className="text-[10px] font-black text-gray-400 block mb-1 uppercase">Voir par Classe</label>
                                            <select 
                                                value={timetableFilter} 
                                                onChange={e=>{
                                                    setTimetableFilter(e.target.value);
                                                    setTimetableRoomFilter('');
                                                }} 
                                                className="border border-gray-200 rounded-xl px-3 py-2 text-sm bg-white"
                                            >
                                                <option value="">Toutes les classes</option>
                                                {classesList.map(c=><option key={c.id} value={String(c.id)}>{c.libelle}</option>)}
                                            </select>
                                        </div>
                                        <div>
                                            <label className="text-[10px] font-black text-gray-400 block mb-1 uppercase">Voir par Salle</label>
                                            <select 
                                                value={timetableRoomFilter} 
                                                onChange={e=>{
                                                    setTimetableRoomFilter(e.target.value);
                                                    setTimetableFilter('');
                                                }} 
                                                className="border border-gray-200 rounded-xl px-3 py-2 text-sm bg-white"
                                            >
                                                <option value="">Sélectionner une salle...</option>
                                                {Array.from(new Set(timetables.map(t => t.room).filter(Boolean))).sort().map(r=>(
                                                    <option key={r} value={r}>{r}</option>
                                                 ))}
                                            </select>
                                        </div>
                                    </div>
                                </div>

                                {timetableRoomFilter ? (
                                    <div className="space-y-4">
                                        <div className="p-4 bg-bordeaux-50 border border-bordeaux-100 rounded-xl text-bordeaux-950 flex items-center justify-between">
                                            <span className="font-bold text-sm">📅 Emploi du temps de la salle : <span className="underline font-black">{timetableRoomFilter}</span></span>
                                            <button onClick={() => setTimetableRoomFilter('')} className="text-xs font-bold text-bordeaux-850 hover:underline">Réinitialiser le filtre</button>
                                        </div>
                                        <div className="overflow-x-auto">
                                            <table className="w-full border-collapse border border-gray-200 text-xs">
                                                <thead>
                                                    <tr className="bg-gray-50 text-gray-700">
                                                        <th className="border border-gray-200 p-3 text-left w-32 font-black uppercase">Horaire</th>
                                                        {['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'].map(day => (
                                                            <th key={day} className="border border-gray-200 p-3 text-center font-black uppercase w-48">{day}</th>
                                                        ))}
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {(() => {
                                                        const roomSlots = timetables.filter(t => t.room === timetableRoomFilter);
                                                        const timeSegments = Array.from(new Set(
                                                            roomSlots.map(t => `${t.start_time.substring(0, 5)} - ${t.end_time.substring(0, 5)}`)
                                                        )).sort();

                                                        if (timeSegments.length === 0) {
                                                            return (
                                                                <tr>
                                                                    <td colSpan={7} className="text-center py-8 text-gray-400 italic bg-gray-50/50">
                                                                        Aucun cours programmé dans cette salle.
                                                                    </td>
                                                                </tr>
                                                            );
                                                        }

                                                        return timeSegments.map(timeRange => (
                                                            <tr key={timeRange} className="hover:bg-gray-50/50">
                                                                <td className="border border-gray-200 p-3 font-bold text-gray-800 bg-gray-50/20">{timeRange}</td>
                                                                {['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'].map(day => {
                                                                    const slot = roomSlots.find(
                                                                        t => t.day_of_week === day &&
                                                                        `${t.start_time.substring(0, 5)} - ${t.end_time.substring(0, 5)}` === timeRange
                                                                    );

                                                                    return (
                                                                        <td key={day} className="border border-gray-200 p-2 min-h-[80px]">
                                                                            {slot ? (
                                                                                <div className="bg-bordeaux-50 border border-bordeaux-200 text-bordeaux-950 p-2.5 rounded-xl space-y-1 relative shadow-sm hover:shadow-md transition-shadow">
                                                                                    <div className="font-black text-[11px] truncate uppercase">{slot.subject?.libelle || 'Matière'}</div>
                                                                                    <div className="text-[10px] text-bordeaux-800 font-bold">Classe : {slot.school_class?.libelle || 'N/A'}</div>
                                                                                    <div className="text-[10px] text-gray-500 italic truncate">Prof : {slot.teacher?.person ? `${slot.teacher.person.firstname} ${slot.teacher.person.lastname}` : 'N/A'}</div>
                                                                                    <button 
                                                                                        onClick={() => {
                                                                                            if (confirm('Supprimer ce créneau ?')) {
                                                                                                dispatchAction({ action: 'delete_timetable', timetable_id: slot.id });
                                                                                            }
                                                                                        }}
                                                                                        className="absolute top-1 right-1 text-red-500 hover:text-red-700 bg-white p-0.5 rounded-full border border-gray-100 hover:bg-red-50"
                                                                                        title="Supprimer"
                                                                                    >
                                                                                        🗑
                                                                                    </button>
                                                                                </div>
                                                                            ) : (
                                                                                <span className="text-gray-300 italic text-[10px] block text-center">—</span>
                                                                            )}
                                                                        </td>
                                                                    );
                                                                })}
                                                            </tr>
                                                        ));
                                                    })()}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-xs">
                                            <thead><tr className="border-b border-gray-100">
                                                {['Jour','Horaire','Classe','Matière','Enseignant','Salle','Action'].map(h=><th key={h} className="text-left py-2 px-3 text-gray-400 font-bold uppercase">{h}</th>)}
                                            </tr></thead>
                                            <tbody>
                                                {timetables.filter(t=>!timetableFilter||String(t.class_id)===timetableFilter).map(slot=>(
                                                    <tr key={slot.id} className="border-b border-gray-50 hover:bg-gray-50">
                                                        <td className="py-2 px-3 font-bold text-gray-700">{slot.day_of_week}</td>
                                                        <td className="py-2 px-3 text-gray-500">{slot.start_time?.substring(0,5)} – {slot.end_time?.substring(0,5)}</td>
                                                        <td className="py-2 px-3">{slot.school_class?.libelle}</td>
                                                        <td className="py-2 px-3">{slot.subject?.libelle}</td>
                                                        <td className="py-2 px-3">{slot.teacher?.person?.firstname} {slot.teacher?.person?.lastname}</td>
                                                        <td className="py-2 px-3 text-gray-400">{slot.room || '—'}</td>
                                                        <td className="py-2 px-3">
                                                            <button onClick={()=>{ if(confirm('Supprimer ce créneau ?')) dispatchAction({action:'delete_timetable',timetable_id:slot.id})}} className="text-red-500 hover:text-red-700 font-bold text-xs px-2 py-1 rounded-lg bg-red-50 hover:bg-red-100 transition-colors">🗑 Suppr.</button>
                                                        </td>
                                                    </tr>
                                                ))}
                                                {timetables.length === 0 && <tr><td colSpan={7} className="text-center text-gray-400 py-6 italic">Aucun créneau enregistré.</td></tr>}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* ─────────────── ONGLET : PARAMÈTRES FINANCIERS ─────────────── */}
                    {activeTab === 'param_financiers' && (
                        <div className="space-y-6">
                            {tuitionFees.map(fee => (
                                <div key={fee.id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <h3 className="font-black text-bordeaux-950">{fee.level_name}</h3>
                                            <p className="text-xs text-gray-500 mt-0.5">Frais total : <span className="font-bold text-green-600">{formatCurrency(fee.amount)}</span></p>
                                        </div>
                                        <span className="text-[10px] bg-bordeaux-50 text-bordeaux-950 font-bold px-2 py-1 rounded-full border border-bordeaux-200">
                                            {(fee.payment_installments||[]).length} tranches
                                        </span>
                                    </div>

                                    {/* Tranches existantes */}
                                    <div className="space-y-2 mb-4">
                                        {(fee.payment_installments||[]).map(inst=>(
                                            <div key={inst.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl border border-gray-100">
                                                <div>
                                                    <p className="text-sm font-bold text-gray-800">{inst.libelle}</p>
                                                    <p className="text-[10px] text-gray-500">Échéance : {inst.due_date} · {inst.percentage}% · {formatCurrency(inst.amount)}</p>
                                                </div>
                                                <button onClick={()=>{ if(confirm('Supprimer cette tranche ?')) dispatchAction({action:'delete_payment_installment',installment_id:inst.id})}} className="text-red-500 hover:text-red-700 text-xs font-bold px-2 py-1 bg-red-50 rounded-lg hover:bg-red-100 transition-colors">🗑</button>
                                            </div>
                                        ))}
                                        {(fee.payment_installments||[]).length === 0 && <p className="text-xs text-gray-400 italic">Aucune tranche configurée.</p>}
                                    </div>

                                    {/* Formulaire ajout tranche */}
                                    <div className="border-t border-gray-100 pt-4">
                                        <p className="text-[10px] font-bold uppercase text-gray-400 mb-2">Ajouter une tranche</p>
                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                                            <input type="text" placeholder="Libellé (ex: 1ère Tranche)" value={installmentForm.tuition_fee_id===String(fee.id)?installmentForm.libelle:''} onChange={e=>setInstallmentForm({tuition_fee_id:String(fee.id),libelle:e.target.value,percentage:installmentForm.percentage,due_date:installmentForm.due_date})} className="border border-gray-200 rounded-xl px-3 py-2 text-xs" />
                                            <input type="number" placeholder="% (ex: 40)" min="1" max="100" value={installmentForm.tuition_fee_id===String(fee.id)?installmentForm.percentage:''} onChange={e=>setInstallmentForm(f=>({...f,tuition_fee_id:String(fee.id),percentage:e.target.value}))} className="border border-gray-200 rounded-xl px-3 py-2 text-xs" />
                                            <input type="date" value={installmentForm.tuition_fee_id===String(fee.id)?installmentForm.due_date:''} onChange={e=>setInstallmentForm(f=>({...f,tuition_fee_id:String(fee.id),due_date:e.target.value}))} className="border border-gray-200 rounded-xl px-3 py-2 text-xs" />
                                            <button onClick={()=>dispatchAction({action:'create_payment_installment',tuition_fee_id:fee.id,libelle:installmentForm.libelle,percentage:installmentForm.percentage,due_date:installmentForm.due_date})} className="bg-bordeaux-950 text-white rounded-xl px-3 py-2 text-xs font-bold hover:bg-bordeaux-800 transition-colors">+ Ajouter</button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                            {tuitionFees.length === 0 && (
                                <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 text-center">
                                    <p className="text-gray-400 italic">Aucun tarif de scolarité configuré. Créez-en dans l'onglet Scolarité & Caisse.</p>
                                </div>
                            )}
                        </div>
                    )}

                    {/* ─────────────── ONGLET : BULLETINS & NOTES ─────────────── */}
                    {activeTab === 'bulletins' && (
                        <div className="space-y-6">
                            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                                <h3 className="font-black text-bordeaux-950 text-sm uppercase tracking-wider mb-4">📋 Rechercher un Bulletin</h3>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
                                    <select value={bulletinFilter.class_id} onChange={e=>setBulletinFilter(f=>({...f,class_id:e.target.value}))} className="border border-gray-200 rounded-xl px-3 py-2 text-sm">
                                        <option value="">-- Toutes les classes --</option>
                                        {classesList.map(c=><option key={c.id} value={String(c.id)}>{c.libelle}</option>)}
                                    </select>
                                    <select value={bulletinFilter.trimester_id} onChange={e=>setBulletinFilter(f=>({...f,trimester_id:e.target.value, period_id: ''}))} className="border border-gray-200 rounded-xl px-3 py-2 text-sm">
                                        <option value="">-- Sélectionnez un Trimestre --</option>
                                        {trimesters.map(t=><option key={t.id} value={String(t.id)}>{t.libelle}</option>)}
                                    </select>
                                    <select 
                                        value={bulletinFilter.period_id} 
                                        onChange={e=>setBulletinFilter(f=>({...f,period_id:e.target.value}))} 
                                        className="border border-gray-200 rounded-xl px-3 py-2 text-sm"
                                        disabled={!bulletinFilter.trimester_id}
                                    >
                                        <option value="">-- Toute la période du trimestre (Optionnel) --</option>
                                        {bulletinFilter.trimester_id && gradingPeriods
                                            .filter(p => trimesters.find(t => String(t.id) === String(bulletinFilter.trimester_id))?.period_ids.includes(p.id))
                                            .map(p=><option key={p.id} value={String(p.id)}>{p.libelle}</option>)
                                        }
                                    </select>
                                </div>
                                <ExpandableList
                                    data={studentsList.filter(s=>!bulletinFilter.class_id||String(s.class_id)===bulletinFilter.class_id)}
                                    limit={10}
                                    renderList={(visibleStudents) => (
                                        <table className="w-full text-xs">
                                            <thead><tr className="border-b border-gray-100">
                                                {['Élève','Classe','Moyenne','Rang','Action'].map(h=><th key={h} className="text-left py-2 px-3 text-gray-400 font-bold uppercase">{h}</th>)}
                                            </tr></thead>
                                            <tbody>
                                                {visibleStudents.map(s=>{
                                                    const stats = getStudentRankAndAverage(s, bulletinFilter.trimester_id, bulletinFilter.period_id);
                                                    const isExpanded = expandedStudentId === s.id;
                                                    
                                                    let validGrades = s.grades || [];
                                                    if (bulletinFilter.period_id) {
                                                        validGrades = validGrades.filter(g => String(g.grading_period_id) === String(bulletinFilter.period_id));
                                                    } else if (bulletinFilter.trimester_id) {
                                                        const trimester = trimesters?.find(t => String(t.id) === String(bulletinFilter.trimester_id));
                                                        if (trimester) {
                                                            validGrades = validGrades.filter(g => trimester.period_ids.includes(g.grading_period_id));
                                                        }
                                                    }

                                                    return (
                                                    <React.Fragment key={s.id}>
                                                    <tr className={`border-b border-gray-50 hover:bg-gray-50 cursor-pointer ${isExpanded ? 'bg-gray-50' : ''}`} onClick={() => bulletinFilter.trimester_id && setExpandedStudentId(isExpanded ? null : s.id)}>
                                                        <td className="py-2 px-3 font-bold text-gray-800 flex items-center gap-2">
                                                            {bulletinFilter.trimester_id && (
                                                                <span className="text-gray-400 text-xs">{isExpanded ? '▼' : '▶'}</span>
                                                            )}
                                                            {s.person?.firstname} {s.person?.lastname}
                                                        </td>
                                                        <td className="py-2 px-3 text-gray-500">{s.current_class?.libelle || '—'}</td>
                                                        <td className="py-2 px-3 text-bordeaux-950 font-bold">{stats.avg !== 'N/A' ? `${stats.avg}/20` : '—'}</td>
                                                        <td className="py-2 px-3 text-gray-600 font-black">{stats.rank !== '-' ? `${stats.rank}${stats.rank === '1' ? 'er' : 'e'}` : '—'}</td>
                                                        <td className="py-2 px-3 flex gap-2">
                                                            {bulletinFilter.trimester_id ? (
                                                                 <a href={`/pedagogy/report-cards/${s.id}/download?trimester_id=${bulletinFilter.trimester_id}&period_id=${bulletinFilter.period_id}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 bg-bordeaux-950 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg hover:bg-bordeaux-800 transition-colors" onClick={(e) => e.stopPropagation()}>
                                                                     📄 Télécharger PDF
                                                                 </a>
                                                             ) : (
                                                                 <button onClick={(e) => { e.stopPropagation(); alert('Veuillez d\'abord sélectionner un trimestre en haut.'); }} className="inline-flex items-center gap-1 bg-gray-300 text-gray-700 text-[10px] font-bold px-3 py-1.5 rounded-lg">
                                                                     📄 Sélectionner un trimestre
                                                                 </button>
                                                             )}
                                                        </td>
                                                    </tr>
                                                    {isExpanded && (
                                                        <tr className="bg-gray-50 border-b border-gray-100">
                                                            <td colSpan={5} className="px-8 py-4">
                                                                <div className="bg-white rounded-xl border border-gray-200 p-4">
                                                                    <h4 className="font-bold text-xs uppercase text-gray-500 mb-3">Détail des notes saisies</h4>
                                                                    {validGrades.length === 0 ? (
                                                                        <p className="text-xs text-gray-400 italic">Aucune note n'a encore été saisie pour cette période.</p>
                                                                    ) : (
                                                                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                                                                            {validGrades.map((grade) => (
                                                                                <div key={grade.id} className="flex justify-between items-center border border-gray-100 rounded-lg p-2 bg-gray-50">
                                                                                    <div>
                                                                                        <p className="text-xs font-bold text-gray-800 truncate" title={grade.subject?.libelle}>{grade.subject?.libelle}</p>
                                                                                        <p className="text-[10px] text-gray-500">Coeff: {grade.subject?.coefficient || 1}</p>
                                                                                    </div>
                                                                                    <div className="text-right">
                                                                                        <p className={`text-sm font-black ${grade.score_value >= 10 ? 'text-green-600' : 'text-red-600'}`}>
                                                                                            {grade.score_value !== null ? grade.score_value : '-'}
                                                                                        </p>
                                                                                        <p className="text-[10px] text-gray-400">/20</p>
                                                                                    </div>
                                                                                </div>
                                                                            ))}
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    )}
                                                    </React.Fragment>
                                                )})}
                                                {visibleStudents.length === 0 && <tr><td colSpan={5} className="text-center text-gray-400 py-6 italic">Aucun élève trouvé.</td></tr>}
                                            </tbody>
                                        </table>
                                    )}
                                />
                            </div>
                        </div>
                    )}

                    {/* ─────────────── ONGLET : PERFORMANCE ─────────────── */}
                    {activeTab === 'performance' && (
                        <div className="space-y-6">
                            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                                <h3 className="font-black text-bordeaux-950 text-sm uppercase tracking-wider mb-4">🏆 Analyse des Performances</h3>
                                
                                <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-6 bg-gray-50 p-4 rounded-xl border border-gray-200">
                                    <div>
                                        <label className="text-[10px] font-black uppercase text-gray-500 block mb-1">Classe (Optionnel)</label>
                                        <select value={performanceFilter.class_id} onChange={e=>setPerformanceFilter(f=>({...f,class_id:e.target.value}))} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white">
                                            <option value="">-- Toutes les classes --</option>
                                            {classesList.map(c=><option key={c.id} value={String(c.id)}>{c.libelle}</option>)}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="text-[10px] font-black uppercase text-gray-500 block mb-1">Trimestre</label>
                                        <select value={performanceFilter.trimester_id} onChange={e=>setPerformanceFilter(f=>({...f,trimester_id:e.target.value, period_id: ''}))} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white">
                                            <option value="">-- Sélectionnez un Trimestre --</option>
                                            {trimesters.map(t=><option key={t.id} value={String(t.id)}>{t.libelle}</option>)}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="text-[10px] font-black uppercase text-gray-500 block mb-1">Séquence (Optionnel)</label>
                                        <select 
                                            value={performanceFilter.period_id} 
                                            onChange={e=>setPerformanceFilter(f=>({...f,period_id:e.target.value}))} 
                                            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
                                            disabled={!performanceFilter.trimester_id}
                                        >
                                            <option value="">-- Toutes les séquences --</option>
                                            {performanceFilter.trimester_id && gradingPeriods
                                                .filter(p => trimesters.find(t => String(t.id) === String(performanceFilter.trimester_id))?.period_ids.includes(p.id))
                                                .map(p=><option key={p.id} value={String(p.id)}>{p.libelle}</option>)
                                            }
                                        </select>
                                    </div>
                                    <div>
                                        <label className="text-[10px] font-black uppercase text-gray-500 block mb-1">Matière (Optionnel)</label>
                                        <select value={performanceFilter.subject_id} onChange={e=>setPerformanceFilter(f=>({...f,subject_id:e.target.value}))} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white">
                                            <option value="">-- Toutes les matières --</option>
                                            {subjects.map(s=><option key={s.id} value={String(s.id)}>{s.libelle}</option>)}
                                        </select>
                                    </div>
                                </div>

                                {(!performanceFilter.trimester_id) ? (
                                    <div className="text-center py-12">
                                        <span className="text-4xl block mb-2">📊</span>
                                        <p className="text-gray-500 font-medium">Veuillez sélectionner au moins un trimestre pour afficher les performances.</p>
                                    </div>
                                ) : (() => {
                                    // Calcul des statistiques globales
                                    let classPerformances = [];
                                    let allStudentAverages = [];

                                    classesList.forEach(cls => {
                                        const studentsInClass = studentsList.filter(s => s.class_id === cls.id);
                                        let classTotalScore = 0;
                                        let classTotalStudents = 0;

                                        studentsInClass.forEach(s => {
                                            const avg = parseFloat(calculateStudentAverage(s, performanceFilter.trimester_id, performanceFilter.period_id, performanceFilter.subject_id));
                                            if (!isNaN(avg)) {
                                                classTotalScore += avg;
                                                classTotalStudents++;
                                                allStudentAverages.push({
                                                    student: s,
                                                    avg: avg
                                                });
                                            }
                                        });

                                        if (classTotalStudents > 0) {
                                            classPerformances.push({
                                                classInfo: cls,
                                                avg: (classTotalScore / classTotalStudents).toFixed(2),
                                                teacher: cls.teacher
                                            });
                                        }
                                    });

                                    // Tri des classes
                                    classPerformances.sort((a, b) => parseFloat(b.avg) - parseFloat(a.avg));
                                    
                                    // Tri des élèves de l'établissement
                                    allStudentAverages.sort((a, b) => b.avg - a.avg);
                                    
                                    const bestStudent = allStudentAverages[0];
                                    const worstStudent = allStudentAverages[allStudentAverages.length - 1];
                                    const bestTeacherClass = classPerformances[0];

                                    return (
                                        <div className="space-y-8 animate-fade-in">
                                            {/* Top Metrics Cards */}
                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                                <div className="bg-gradient-to-br from-yellow-50 to-orange-50 p-5 rounded-2xl border border-yellow-100">
                                                    <p className="text-[10px] font-black uppercase text-yellow-600 mb-2">👑 Meilleur Élève (École)</p>
                                                    {bestStudent ? (
                                                        <div>
                                                            <p className="font-black text-gray-900 text-lg">{bestStudent.student.person.firstname} {bestStudent.student.person.lastname}</p>
                                                            <p className="text-xs text-gray-600 font-bold mb-2">Classe: {bestStudent.student.current_class?.libelle}</p>
                                                            <span className="bg-yellow-200 text-yellow-800 text-sm font-black px-3 py-1 rounded-lg">{bestStudent.avg} / 20</span>
                                                        </div>
                                                    ) : <p className="text-xs text-gray-400">Données insuffisantes</p>}
                                                </div>
                                                
                                                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-5 rounded-2xl border border-blue-100">
                                                    <p className="text-[10px] font-black uppercase text-blue-600 mb-2">👨‍🏫 Meilleur Enseignant (Moyenne Classe)</p>
                                                    {bestTeacherClass ? (
                                                        <div>
                                                            <p className="font-black text-gray-900 text-lg">{bestTeacherClass.teacher?.person ? `${bestTeacherClass.teacher.person.firstname} ${bestTeacherClass.teacher.person.lastname}` : 'Non assigné'}</p>
                                                            <p className="text-xs text-gray-600 font-bold mb-2">Classe: {bestTeacherClass.classInfo.libelle}</p>
                                                            <span className="bg-blue-200 text-blue-800 text-sm font-black px-3 py-1 rounded-lg">Moy: {bestTeacherClass.avg} / 20</span>
                                                        </div>
                                                    ) : <p className="text-xs text-gray-400">Données insuffisantes</p>}
                                                </div>

                                                <div className="bg-gradient-to-br from-red-50 to-rose-50 p-5 rounded-2xl border border-red-100">
                                                    <p className="text-[10px] font-black uppercase text-red-600 mb-2">📉 Dernier Élève (École)</p>
                                                    {worstStudent && allStudentAverages.length > 1 ? (
                                                        <div>
                                                            <p className="font-black text-gray-900 text-lg">{worstStudent.student.person.firstname} {worstStudent.student.person.lastname}</p>
                                                            <p className="text-xs text-gray-600 font-bold mb-2">Classe: {worstStudent.student.current_class?.libelle}</p>
                                                            <span className="bg-red-200 text-red-800 text-sm font-black px-3 py-1 rounded-lg">{worstStudent.avg} / 20</span>
                                                        </div>
                                                    ) : <p className="text-xs text-gray-400">Données insuffisantes</p>}
                                                </div>
                                            </div>

                                            {/* ── Conditional Layout based on Class Filter ── */}
                                            {performanceFilter.class_id ? (
                                                <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
                                                    <div className="bg-gray-50 px-5 py-4 border-b border-gray-200">
                                                        <h4 className="font-bold text-gray-800 text-sm">📊 Classement de la classe : {classesList.find(c => String(c.id) === String(performanceFilter.class_id))?.libelle}</h4>
                                                    </div>
                                                    <table className="w-full text-sm">
                                                        <thead className="bg-gray-100">
                                                            <tr>
                                                                <th className="py-3 px-4 text-left font-black text-gray-500 uppercase tracking-wider text-xs">Rang</th>
                                                                <th className="py-3 px-4 text-left font-black text-gray-500 uppercase tracking-wider text-xs">Élève</th>
                                                                <th className="py-3 px-4 text-left font-black text-gray-500 uppercase tracking-wider text-xs">Moyenne /20</th>
                                                            </tr>
                                                        </thead>
                                                        <tbody className="divide-y divide-gray-100">
                                                            {allStudentAverages.filter(item => String(item.student.class_id) === String(performanceFilter.class_id)).length === 0 ? (
                                                                <tr><td colSpan={3} className="py-8 text-center text-gray-400 italic">Aucune donnée disponible pour cette classe</td></tr>
                                                            ) : allStudentAverages
                                                                .filter(item => String(item.student.class_id) === String(performanceFilter.class_id))
                                                                .map((item, index) => (
                                                                <tr key={item.student.id} className="hover:bg-gray-50 transition-colors">
                                                                    <td className="py-3 px-4 font-black">
                                                                        {index === 0 ? <span className="text-yellow-500 text-lg">🥇 1er</span> : 
                                                                         index === 1 ? <span className="text-gray-400 text-lg">🥈 2ème</span> : 
                                                                         index === 2 ? <span className="text-orange-400 text-lg">🥉 3ème</span> : 
                                                                         <span className="text-gray-500">{index + 1}ème</span>}
                                                                    </td>
                                                                    <td className="py-3 px-4 font-bold text-gray-800">
                                                                        {item.student.person?.firstname} {item.student.person?.lastname}
                                                                    </td>
                                                                    <td className="py-3 px-4">
                                                                        <span className={`px-3 py-1 rounded-md font-bold ${item.avg >= 14 ? 'bg-green-100 text-green-800' : item.avg >= 10 ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-800'}`}>
                                                                            {item.avg.toFixed(2)}
                                                                        </span>
                                                                    </td>
                                                                </tr>
                                                            ))}
                                                        </tbody>
                                                    </table>
                                                </div>
                                            ) : (
                                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                                    {/* Class Rankings Table */}
                                                    <div>
                                                        <h4 className="font-bold text-gray-800 text-sm mb-3">📈 Classement des Classes</h4>
                                                        <div className="border border-gray-200 rounded-xl overflow-hidden">
                                                            <table className="w-full text-xs">
                                                                <thead className="bg-gray-50">
                                                                    <tr>
                                                                        <th className="py-3 px-4 text-left font-black text-gray-500 uppercase tracking-wider">Rang</th>
                                                                        <th className="py-3 px-4 text-left font-black text-gray-500 uppercase tracking-wider">Classe</th>
                                                                        <th className="py-3 px-4 text-left font-black text-gray-500 uppercase tracking-wider">Moy. /20</th>
                                                                        <th className="py-3 px-4 text-left font-black text-gray-500 uppercase tracking-wider">Titulaire</th>
                                                                    </tr>
                                                                </thead>
                                                                <tbody className="divide-y divide-gray-100">
                                                                    {classPerformances.length === 0 ? (
                                                                        <tr><td colSpan={4} className="py-6 text-center text-gray-400 italic">Aucune donnée disponible</td></tr>
                                                                    ) : classPerformances.map((cPerf, index) => (
                                                                        <tr key={cPerf.classInfo.id} className="hover:bg-gray-50 transition-colors">
                                                                            <td className="py-3 px-4 font-black">
                                                                                {index === 0 ? <span className="text-yellow-500 text-lg">🥇</span> : 
                                                                                 index === 1 ? <span className="text-gray-400 text-lg">🥈</span> : 
                                                                                 index === 2 ? <span className="text-orange-400 text-lg">🥉</span> : 
                                                                                 <span className="text-gray-500">{index + 1}</span>}
                                                                            </td>
                                                                            <td className="py-3 px-4 font-bold text-gray-800">{cPerf.classInfo.libelle}</td>
                                                                            <td className="py-3 px-4">
                                                                                <span className={`px-2 py-1 rounded-md font-bold ${parseFloat(cPerf.avg) >= 10 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                                                                    {cPerf.avg}
                                                                                </span>
                                                                            </td>
                                                                            <td className="py-3 px-4 text-gray-600">
                                                                                {cPerf.teacher?.person ? `${cPerf.teacher.person.firstname} ${cPerf.teacher.person.lastname}` : '—'}
                                                                            </td>
                                                                        </tr>
                                                                    ))}
                                                                </tbody>
                                                            </table>
                                                        </div>
                                                    </div>

                                                    {/* School-wide Student Leaderboard – Top 10 */}
                                                    <div>
                                                        <h4 className="font-bold text-gray-800 text-sm mb-3">🏅 Top 10 Élèves (Établissement)</h4>
                                                        <div className="border border-gray-200 rounded-xl overflow-hidden">
                                                            <table className="w-full text-xs">
                                                                <thead className="bg-gray-50">
                                                                    <tr>
                                                                        <th className="py-3 px-4 text-left font-black text-gray-500 uppercase tracking-wider">Rang</th>
                                                                        <th className="py-3 px-4 text-left font-black text-gray-500 uppercase tracking-wider">Élève</th>
                                                                        <th className="py-3 px-4 text-left font-black text-gray-500 uppercase tracking-wider">Classe</th>
                                                                        <th className="py-3 px-4 text-left font-black text-gray-500 uppercase tracking-wider">Moy. /20</th>
                                                                    </tr>
                                                                </thead>
                                                                <tbody className="divide-y divide-gray-100">
                                                                    {allStudentAverages.length === 0 ? (
                                                                        <tr><td colSpan={4} className="py-6 text-center text-gray-400 italic">Aucune donnée disponible</td></tr>
                                                                    ) : allStudentAverages.slice(0, 10).map((item, index) => (
                                                                        <tr key={item.student.id} className={`hover:bg-gray-50 transition-colors ${index === 0 ? 'bg-yellow-50' : ''}`}>
                                                                            <td className="py-3 px-4 font-black">
                                                                                {index === 0 ? <span className="text-yellow-500 text-lg">🥇</span> : 
                                                                                 index === 1 ? <span className="text-gray-400 text-lg">🥈</span> : 
                                                                                 index === 2 ? <span className="text-orange-400 text-lg">🥉</span> : 
                                                                                 <span className="text-gray-500">{index + 1}</span>}
                                                                            </td>
                                                                            <td className="py-3 px-4 font-bold text-gray-800">
                                                                                {item.student.person?.firstname} {item.student.person?.lastname}
                                                                            </td>
                                                                            <td className="py-3 px-4 text-gray-500">
                                                                                {item.student.current_class?.libelle || '—'}
                                                                            </td>
                                                                            <td className="py-3 px-4">
                                                                                <span className={`px-2 py-1 rounded-md font-bold ${item.avg >= 14 ? 'bg-green-100 text-green-800' : item.avg >= 10 ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-800'}`}>
                                                                                    {item.avg.toFixed(2)}
                                                                                </span>
                                                                            </td>
                                                                        </tr>
                                                                    ))}
                                                                </tbody>
                                                            </table>
                                                        </div>

                                                        {/* Bottom of school leaderboard */}
                                                        {allStudentAverages.length > 1 && (
                                                            <div className="mt-3 p-3 bg-red-50 border border-red-100 rounded-xl">
                                                                <p className="text-[10px] font-black uppercase text-red-500 mb-1">📉 Dernier Classé (École)</p>
                                                                <div className="flex items-center justify-between">
                                                                    <div>
                                                                        <p className="font-bold text-gray-800 text-xs">
                                                                            {allStudentAverages[allStudentAverages.length - 1].student.person?.firstname} {allStudentAverages[allStudentAverages.length - 1].student.person?.lastname}
                                                                        </p>
                                                                        <p className="text-[10px] text-gray-500">
                                                                            {allStudentAverages[allStudentAverages.length - 1].student.current_class?.libelle}
                                                                        </p>
                                                                    </div>
                                                                    <span className="bg-red-200 text-red-800 text-xs font-black px-3 py-1 rounded-lg">
                                                                        {allStudentAverages[allStudentAverages.length - 1].avg.toFixed(2)} / 20
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })()}
                            </div>
                        </div>
                    )}

                </div>
            </div>

            {/* ═══════════════ MODAUX D'ÉDITION ═══════════════ */}

            {/* Modal Édition Enseignant */}
            {editTeacher && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md space-y-4">
                        <h3 className="font-black text-bordeaux-950 text-lg">✏️ Modifier l'Enseignant</h3>
                        <div className="grid grid-cols-2 gap-3">
                            {[['firstname','Prénom'],['lastname','Nom'],['email','Email'],['phone','Téléphone'],['matricule','Matricule']].map(([k,label])=>(
                                <input key={k} type={k==='email'?'email':'text'} placeholder={label} value={editTeacher[k]||''} onChange={e=>setEditTeacher(f=>({...f,[k]:e.target.value}))} className="border border-gray-200 rounded-xl px-3 py-2 text-sm col-span-1" />
                            ))}
                            <select value={editTeacher.section_id||''} onChange={e=>setEditTeacher(f=>({...f,section_id:e.target.value}))} className="border border-gray-200 rounded-xl px-3 py-2 text-sm col-span-1">
                                <option value="">-- Section --</option>
                                {sections.map(s=><option key={s.id} value={s.id}>{s.libelle}</option>)}
                            </select>
                        </div>
                        <div className="flex gap-3 pt-2">
                            <button onClick={()=>dispatchAction({action:'edit_teacher',teacher_id:editTeacher.teacher_id,...editTeacher})} className="flex-1 bg-bordeaux-950 text-white rounded-xl py-2 font-bold hover:bg-bordeaux-800 transition-colors text-sm">Enregistrer</button>
                            <button onClick={()=>setEditTeacher(null)} className="flex-1 border border-gray-200 rounded-xl py-2 font-bold text-gray-600 hover:bg-gray-50 text-sm">Annuler</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal Édition Parent */}
            {editParent && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md space-y-4">
                        <h3 className="font-black text-bordeaux-950 text-lg">✏️ Modifier le Parent</h3>
                        <div className="grid grid-cols-2 gap-3">
                            {[['firstname','Prénom'],['lastname','Nom'],['email','Email'],['phone','Téléphone'],['profession','Profession']].map(([k,label])=>(
                                <input key={k} type={k==='email'?'email':'text'} placeholder={label} value={editParent[k]||''} onChange={e=>setEditParent(f=>({...f,[k]:e.target.value}))} className="border border-gray-200 rounded-xl px-3 py-2 text-sm col-span-1" />
                            ))}
                        </div>
                        <div className="flex gap-3 pt-2">
                            <button onClick={()=>dispatchAction({action:'edit_parent',parent_id:editParent.parent_id,...editParent})} className="flex-1 bg-bordeaux-950 text-white rounded-xl py-2 font-bold hover:bg-bordeaux-800 transition-colors text-sm">Enregistrer</button>
                            <button onClick={()=>setEditParent(null)} className="flex-1 border border-gray-200 rounded-xl py-2 font-bold text-gray-600 hover:bg-gray-50 text-sm">Annuler</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal Édition Classe */}
            {editClass && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md space-y-4">
                        <h3 className="font-black text-bordeaux-950 text-lg">✏️ Modifier la Classe</h3>
                        <div className="grid grid-cols-2 gap-3">
                            <input placeholder="Libellé" value={editClass.libelle||''} onChange={e=>setEditClass(f=>({...f,libelle:e.target.value}))} className="border border-gray-200 rounded-xl px-3 py-2 text-sm" />
                            <input placeholder="Code" value={editClass.code||''} onChange={e=>setEditClass(f=>({...f,code:e.target.value}))} className="border border-gray-200 rounded-xl px-3 py-2 text-sm" />
                            <select value={editClass.level_id||''} onChange={e=>setEditClass(f=>({...f,level_id:e.target.value}))} className="border border-gray-200 rounded-xl px-3 py-2 text-sm">
                                <option value="">-- Niveau --</option>
                                {levels.map(l=><option key={l.id} value={l.id}>{l.libelle}</option>)}
                            </select>
                            <select value={editClass.section_id||''} onChange={e=>setEditClass(f=>({...f,section_id:e.target.value}))} className="border border-gray-200 rounded-xl px-3 py-2 text-sm">
                                <option value="">-- Section --</option>
                                {sections.map(s=><option key={s.id} value={s.id}>{s.libelle}</option>)}
                            </select>
                            <select value={editClass.teacher_id||''} onChange={e=>setEditClass(f=>({...f,teacher_id:e.target.value}))} className="border border-gray-200 rounded-xl px-3 py-2 text-sm col-span-2">
                                <option value="">-- Enseignant Principal --</option>
                                {teachers.map(t=><option key={t.id} value={t.id}>{t.person?.firstname} {t.person?.lastname}</option>)}
                            </select>
                        </div>
                        <div className="flex gap-3 pt-2">
                            <button onClick={()=>dispatchAction({action:'edit_class',class_id:editClass.class_id,...editClass})} className="flex-1 bg-bordeaux-950 text-white rounded-xl py-2 font-bold hover:bg-bordeaux-800 transition-colors text-sm">Enregistrer</button>
                            <button onClick={()=>setEditClass(null)} className="flex-1 border border-gray-200 rounded-xl py-2 font-bold text-gray-600 hover:bg-gray-50 text-sm">Annuler</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal Détails Élève */}
            {selectedStudent && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-3xl shadow-2xl border border-gray-100 max-w-lg w-full overflow-hidden transition-all transform duration-305">
                        {/* Header color strip */}
                        <div className="bg-bordeaux-950 px-6 py-4 flex justify-between items-center text-white">
                            <h3 className="font-black text-sm uppercase tracking-wider flex items-center gap-2">
                                🎓 Fiche Détaillée de l'Élève
                            </h3>
                            <button 
                                onClick={() => setSelectedStudent(null)} 
                                className="text-white hover:text-red-200 text-xl font-bold bg-white/10 hover:bg-white/20 rounded-full w-8 h-8 flex items-center justify-center transition-colors"
                            >
                                ✕
                            </button>
                        </div>
                        
                        <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
                            {/* Profile Info Section */}
                            <div className="flex flex-col sm:flex-row items-center gap-4 border-b border-gray-105 pb-5">
                                {selectedStudent.person?.photo ? (
                                    <img 
                                        src={selectedStudent.person.photo.startsWith('http') ? selectedStudent.person.photo : `/storage/${selectedStudent.person.photo}`} 
                                        alt={`${selectedStudent.person?.firstname} ${selectedStudent.person?.lastname}`}
                                        className="w-20 h-20 rounded-full object-cover border-4 border-bordeaux-100 shadow-md"
                                    />
                                ) : (
                                    <div className="w-20 h-20 rounded-full bg-bordeaux-50 border-4 border-bordeaux-100 shadow-inner flex items-center justify-center text-bordeaux-950 font-black text-2xl shrink-0">
                                        {selectedStudent.person?.firstname?.charAt(0)}{selectedStudent.person?.lastname?.charAt(0)}
                                    </div>
                                )}
                                <div className="text-center sm:text-left">
                                    <h4 className="text-lg font-black text-gray-900 leading-tight">
                                        {selectedStudent.person?.firstname} {selectedStudent.person?.lastname}
                                    </h4>
                                    <p className="text-xs text-bordeaux-800 font-bold bg-bordeaux-50 px-2.5 py-0.5 rounded-full inline-block mt-1">
                                        Classe : {selectedStudent.current_class?.libelle || 'Non classé'}
                                    </p>
                                </div>
                            </div>

                            {/* Details Grid */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-0.5">
                                    <span className="text-[10px] uppercase font-black text-gray-400">Matricule</span>
                                    <p className="text-sm font-bold text-gray-800 font-mono">{selectedStudent.matricule}</p>
                                </div>
                                <div className="space-y-0.5">
                                    <span className="text-[10px] uppercase font-black text-gray-400">Genre / Sexe</span>
                                    <p className="text-sm font-bold text-gray-800">
                                        {selectedStudent.person?.gender === 'M' || selectedStudent.person?.gender === 'male' ? '⚽ Masculin' : '🎀 Féminin'}
                                    </p>
                                </div>
                                <div className="space-y-0.5 col-span-2">
                                    <span className="text-[10px] uppercase font-black text-gray-400">Date d'inscription</span>
                                    <p className="text-sm font-bold text-gray-800">
                                        {selectedStudent.enrollment_date ? new Date(selectedStudent.enrollment_date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : 'Non renseignée'}
                                    </p>
                                </div>
                            </div>

                            {/* Parent Info Section */}
                            <div className="border-t border-gray-100 pt-5 space-y-3">
                                <h5 className="text-xs uppercase font-black text-bordeaux-950 tracking-wider flex items-center gap-1.5">
                                    👨‍👩‍👧 Parent / Tuteur Associé
                                </h5>
                                
                                {selectedStudent.parents && selectedStudent.parents.length > 0 ? (
                                    selectedStudent.parents.map(parent => (
                                        <div key={parent.id} className="bg-gray-50/80 rounded-2xl p-4 border border-gray-100 space-y-2.5">
                                            <div className="flex justify-between items-start">
                                                <div>
                                                    <p className="text-sm font-black text-gray-900">
                                                        {parent.person?.firstname} {parent.person?.lastname}
                                                    </p>
                                                    <p className="text-[10px] text-gray-400 font-bold uppercase mt-0.5">
                                                        💼 Profession : {parent.profession || 'Non spécifiée'}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs border-t border-gray-200/50 pt-2.5">
                                                <div className="flex items-center gap-1.5 text-gray-600">
                                                    <span>✉️</span>
                                                    <span className="font-medium truncate" title={parent.person?.user?.email}>{parent.person?.user?.email || parent.person?.email || 'Pas d\'email'}</span>
                                                </div>
                                                <div className="flex items-center gap-1.5 text-gray-600">
                                                    <span>📞</span>
                                                    <span className="font-medium">{parent.person?.phone || 'Pas de numéro'}</span>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="bg-yellow-50/50 border border-yellow-100 rounded-2xl p-4 text-center">
                                        <p className="text-xs text-yellow-800 font-bold">⚠️ Aucun parent associé à cet élève.</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Footer actions */}
                        <div className="bg-gray-50 border-t border-gray-100 p-4 flex justify-end">
                            <button
                                onClick={() => setSelectedStudent(null)}
                                className="bg-bordeaux-950 hover:bg-bordeaux-900 text-white text-xs font-bold px-5 py-2.5 rounded-xl transition-colors"
                            >
                                Fermer la fiche
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </AuthenticatedLayout>
    );
}
