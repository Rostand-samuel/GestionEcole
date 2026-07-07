import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router } from '@inertiajs/react';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import InputLabel from '@/Components/InputLabel';
import { useState, useEffect } from 'react';

// Verrouillage désactivé — les enseignants peuvent modifier librement leurs notes
const LOCK_DAYS = Infinity;

/**
 * Interface d'enregistrement des notes (Grille de Saisie) — Version Enseignant améliorée.
 * Inclut : verrouillage des notes après délai, notifications aux parents.
 */
export default function Index({ auth, classes, subjects, periods, students, existingGrades, selectedSubject, filters, status }) {
    
    const [selectedClass, setSelectedClass] = useState(filters.class_id || '');
    const [selectedSubjectId, setSelectedSubjectId] = useState(filters.subject_id || '');
    const [selectedPeriod, setSelectedPeriod] = useState(filters.period_id || '');
    const [notifyProcessing, setNotifyProcessing] = useState(false);

    const { data, setData, post, processing, isDirty } = useForm({
        class_id: filters.class_id || '',
        subject_id: filters.subject_id || '',
        period_id: filters.period_id || '',
        grades: {}
    });

    // Vérifie si une note est verrouillée (saisie il y a plus de LOCK_DAYS jours)
    const isGradeLocked = (studentId) => {
        const existing = existingGrades[studentId];
        if (!existing || !existing.updated_at) return false;
        const updatedAt = new Date(existing.updated_at);
        const now = new Date();
        const diffDays = (now - updatedAt) / (1000 * 60 * 60 * 24);
        return diffDays > LOCK_DAYS;
    };

    useEffect(() => {
        if (students.length > 0 && selectedSubject) {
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
            setData('grades', initialGrades);
        }
    }, [students, existingGrades]);

    const handleFilterChange = (key, value) => {
        const newFilters = { ...filters, [key]: value };
        router.get(route('pedagogy.grades.index'), newFilters, { preserveState: true });
        if (key === 'class_id')   setSelectedClass(value);
        if (key === 'subject_id') setSelectedSubjectId(value);
        if (key === 'period_id')  setSelectedPeriod(value);
        setData(key, value);
    };

    const handleGradeChange = (studentId, field, value) => {
        if (isGradeLocked(studentId)) return; // Sécurité frontend
        setData('grades', {
            ...data.grades,
            [studentId]: { ...data.grades[studentId], [field]: value }
        });
    };

    const submitGrades = (e) => {
        e.preventDefault();
        post(route('pedagogy.grades.batch'), { preserveScroll: true });
    };

    const handleNotifyParents = () => {
        if (!data.class_id || !data.subject_id || !data.period_id) return;
        setNotifyProcessing(true);
        router.post(route('pedagogy.grades.notify'), {
            class_id:   data.class_id,
            subject_id: data.subject_id,
            period_id:  data.period_id,
        }, {
            preserveScroll: true,
            onFinish: () => setNotifyProcessing(false),
        });
    };

    const lockedCount = students.filter(s => isGradeLocked(s.id)).length;
    const hasGrades   = Object.values(existingGrades || {}).length > 0;

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-semibold text-xl leading-tight">📓 Saisies des Notes</h2>}
        >
            <Head title="Évaluations" />

            <div className="py-12 flex flex-col md:flex-row gap-6 max-w-7xl mx-auto sm:px-6 lg:px-8">

                {/* --- Filtres (gauche) --- */}
                <div className="w-full md:w-1/3 space-y-5">
                    <div className="bg-white shadow-sm sm:rounded-2xl p-6 border border-orange-100">
                        <h3 className="text-lg font-bold mb-4 border-b border-orange-100 pb-2 flex items-center gap-2">
                            <span>⚙️</span> Paramètres de Saisie
                        </h3>

                        <div className="mb-4">
                            <InputLabel htmlFor="period_filter" value="1. Trimestre / Période" />
                            <select
                                id="period_filter"
                                className="mt-1 block w-full rounded-lg shadow-sm text-sm"
                                value={selectedPeriod}
                                onChange={(e) => handleFilterChange('period_id', e.target.value)}
                            >
                                <option value="">-- Sélectionner --</option>
                                {periods.map(p => <option key={p.id} value={p.id}>{p.libelle}</option>)}
                            </select>
                        </div>

                        <div className="mb-4">
                            <InputLabel htmlFor="class_filter" value="2. Classe" />
                            <select
                                id="class_filter"
                                className="mt-1 block w-full rounded-lg shadow-sm text-sm"
                                value={selectedClass}
                                onChange={(e) => handleFilterChange('class_id', e.target.value)}
                                disabled={!selectedPeriod}
                            >
                                <option value="">-- Sélectionner --</option>
                                {classes.map(c => <option key={c.id} value={c.id}>{c.libelle}</option>)}
                            </select>
                        </div>

                        <div className="mb-4">
                            <InputLabel htmlFor="subject_filter" value="3. Matière" />
                            <select
                                id="subject_filter"
                                className="mt-1 block w-full rounded-lg shadow-sm text-sm"
                                value={selectedSubjectId}
                                onChange={(e) => handleFilterChange('subject_id', e.target.value)}
                                disabled={!selectedClass}
                            >
                                <option value="">-- Sélectionner --</option>
                                {subjects.map(s => <option key={s.id} value={s.id}>{s.libelle} (Coeff {s.coefficient})</option>)}
                            </select>
                        </div>
                    </div>



                    {/* Bouton notification parents */}
                    {hasGrades && data.class_id && data.subject_id && data.period_id && (
                        <div className="bg-white shadow-sm sm:rounded-2xl p-5 border border-orange-100">
                            <h4 className="font-semibold mb-2 text-sm">📨 Informer les Parents</h4>
                            <p className="text-xs text-gray-500 mb-3">Envoyer un récapitulatif des notes publiées à tous les parents de cette classe.</p>
                            <button
                                type="button"
                                onClick={handleNotifyParents}
                                disabled={notifyProcessing}
                                className="w-full inline-flex justify-center items-center gap-2 px-4 py-2 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white font-semibold text-sm rounded-xl shadow transition-all"
                            >
                                {notifyProcessing ? '⏳ Envoi...' : '📤 Envoyer les Notes aux Parents'}
                            </button>
                        </div>
                    )}

                    {/* Alertes */}
                    {isDirty && (
                        <div className="bg-yellow-50 border-l-4 border-yellow-400 text-yellow-800 p-4 rounded-xl text-sm">
                            <strong>Attention :</strong> Notes non enregistrées. N'oubliez pas de sauvegarder.
                        </div>
                    )}
                    {status && (
                        <div className="bg-green-50 border-l-4 border-green-400 text-green-800 p-4 rounded-xl text-sm">
                            ✅ {status}
                        </div>
                    )}
                </div>

                {/* --- Grille de saisie (droite) --- */}
                <div className="w-full md:w-2/3">
                    <div className="bg-white shadow-sm sm:rounded-2xl p-6 min-h-[500px] border border-orange-100">

                        {students.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-full text-center mt-20">
                                <span className="text-6xl mb-4 opacity-50">📓</span>
                                <p className="text-lg text-gray-500">Sélectionnez une période, une classe et une matière<br/>pour afficher le bordereau de notes.</p>
                            </div>
                        ) : (
                            <form onSubmit={submitGrades}>
                                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-5 pb-4 border-b border-orange-100 gap-3">
                                    <div>
                                        <h3 className="text-lg font-bold uppercase tracking-wider">{selectedSubject?.libelle}</h3>
                                        <p className="text-xs text-gray-500 mt-1">
                                            Notation : <strong className="text-orange-700">{selectedSubject?.grading_type}</strong>
                                            {' · '} Coeff : <strong className="text-orange-700">{selectedSubject?.coefficient}</strong>
                                            {' · '} {students.length} élève(s)
                                        </p>
                                    </div>
                                    <PrimaryButton
                                        type="submit"
                                        disabled={processing}
                                        className={`rounded-xl px-5 py-2.5 bg-orange-600 hover:bg-orange-700 ${isDirty ? 'animate-pulse ring-2 ring-orange-400' : ''}`}
                                    >
                                        💾 Enregistrer les Notes
                                    </PrimaryButton>
                                </div>

                                <div className="overflow-x-auto">
                                    <table className="min-w-full border-collapse text-sm">
                                        <thead>
                                            <tr className="border-y border-orange-100">
                                                <th className="py-3 px-4 text-left text-xs font-semibold uppercase text-gray-500 w-10">#</th>
                                                <th className="py-3 px-4 text-left text-xs font-semibold uppercase text-gray-500">Élève</th>
                                                <th className="py-3 px-4 text-center text-xs font-semibold uppercase text-orange-600 w-36">Note</th>
                                                <th className="py-3 px-4 text-left text-xs font-semibold uppercase text-gray-500">Appréciation</th>
                                                <th className="py-3 px-2 text-center text-xs font-semibold uppercase text-gray-400 w-10"></th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {students.map((student, index) => {
                                                const locked = isGradeLocked(student.id);
                                                return (
                                                    <tr
                                                        key={student.id}
                                                        className={`border-b border-orange-50 transition-colors ${locked ? 'bg-gray-50 opacity-80' : 'hover:bg-orange-50/40'}`}
                                                    >
                                                        <td className="py-2.5 px-4 text-gray-400">{index + 1}</td>
                                                        <td className="py-2.5 px-4 font-medium uppercase">
                                                            {student.person?.firstname} <span className="font-bold">{student.person?.lastname}</span>
                                                        </td>

                                                        {/* Champ de saisie dynamique */}
                                                        <td className="py-2.5 px-4 text-center">
                                                            {selectedSubject?.grading_type === 'numeric' && (
                                                                <input
                                                                    type="number" step="0.25" min="0" max="20"
                                                                    className="w-24 text-center rounded-lg text-sm font-bold disabled:bg-gray-100 disabled:cursor-not-allowed"
                                                                    value={data.grades[student.id]?.score_value || ''}
                                                                    onChange={(e) => handleGradeChange(student.id, 'score_value', e.target.value)}
                                                                    placeholder="/20"
                                                                    disabled={locked}
                                                                />
                                                            )}
                                                            {selectedSubject?.grading_type === 'alpha' && (
                                                                <select
                                                                    className="w-24 text-center rounded-lg text-sm font-bold disabled:cursor-not-allowed"
                                                                    value={data.grades[student.id]?.alpha_grade || ''}
                                                                    onChange={(e) => handleGradeChange(student.id, 'alpha_grade', e.target.value)}
                                                                    disabled={locked}
                                                                >
                                                                    <option value=""></option>
                                                                    {['A+','A','B','C','D','E','F (Fail)'].map(g => <option key={g} value={g}>{g}</option>)}
                                                                </select>
                                                            )}
                                                            {selectedSubject?.grading_type === 'french' && (
                                                                <select
                                                                    className="w-28 text-center rounded-lg text-xs font-bold disabled:cursor-not-allowed"
                                                                    value={data.grades[student.id]?.french_grade || ''}
                                                                    onChange={(e) => handleGradeChange(student.id, 'french_grade', e.target.value)}
                                                                    disabled={locked}
                                                                >
                                                                    <option value=""></option>
                                                                    <option value="TB">Très Bien</option>
                                                                    <option value="B">Bien</option>
                                                                    <option value="AB">Assez Bien</option>
                                                                    <option value="P">Passable</option>
                                                                    <option value="I">Insuffisant</option>
                                                                </select>
                                                            )}
                                                        </td>

                                                        <td className="py-2.5 px-4">
                                                            <input
                                                                type="text"
                                                                className="w-full border-b border-orange-200 bg-transparent text-sm focus:border-orange-500 focus:ring-0 disabled:opacity-50"
                                                                value={data.grades[student.id]?.appreciation || ''}
                                                                onChange={(e) => handleGradeChange(student.id, 'appreciation', e.target.value)}
                                                                placeholder="Commentaire..."
                                                                disabled={locked}
                                                            />
                                                        </td>

                                                        <td className="py-2.5 px-2 text-center">
                                                            {locked && (
                                                                <span title={`Verrouillé après ${LOCK_DAYS} jours`} className="text-base cursor-help">🔒</span>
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
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
