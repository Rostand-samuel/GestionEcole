import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router, Link } from '@inertiajs/react';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import DangerButton from '@/Components/DangerButton';
import Modal from '@/Components/Modal';
import TextInput from '@/Components/TextInput';
import InputLabel from '@/Components/InputLabel';
import InputError from '@/Components/InputError';
import { useState } from 'react';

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

/**
 * Interface pour la gestion de la Discipline des élèves — Version enseignant enrichie.
 * Inclut : comportements positifs/négatifs, demande de correspondance formelle.
 */
export default function Index({ auth, classes, students, filters, status }) {
    const [selectedClass, setSelectedClass] = useState(filters.class_id || '');
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [studentToReport, setStudentToReport] = useState(null);

    const { data, setData, post, processing, reset, errors } = useForm({
        student_id:              '',
        report_date:             new Date().toISOString().split('T')[0],
        behavior_type:           'Bavardage',
        severity:                'low',
        description:             '',
        action_taken:            '',
        request_correspondence:  false,
    });

    const selectedBehavior = BEHAVIOR_TYPES.find(b => b.value === data.behavior_type);
    const isPositive = selectedBehavior?.positive ?? false;

    const handleFilterChange = (e) => {
        router.get(route('pedagogy.disciplines.index'), { class_id: e.target.value }, { preserveState: true });
        setSelectedClass(e.target.value);
    };

    const openCreateModal = (student) => {
        setStudentToReport(student);
        setData('student_id', student.id);
        setIsCreateModalOpen(true);
    };

    const closeCreateModal = () => {
        setIsCreateModalOpen(false);
        setStudentToReport(null);
        reset('behavior_type', 'severity', 'description', 'action_taken', 'request_correspondence');
    };

    const submitReport = (e) => {
        e.preventDefault();
        post(route('pedagogy.disciplines.store'), { onSuccess: () => closeCreateModal() });
    };

    const deleteReport = (id) => {
        if (confirm("Êtes-vous sûr de vouloir retirer ce signalement ?")) {
            router.delete(route('pedagogy.disciplines.destroy', id), { preserveScroll: true });
        }
    };

    const getSeverityBadge = (severity) => {
        const map = {
            critical: { label: 'Critique', cls: 'bg-red-100 text-red-800 border border-red-200' },
            high:     { label: 'Élevée',   cls: 'bg-orange-100 text-orange-800 border border-orange-200' },
            medium:   { label: 'Moyenne',  cls: 'bg-yellow-100 text-yellow-800 border border-yellow-200' },
            low:      { label: 'Faible',   cls: 'bg-blue-100 text-blue-800 border border-blue-200' },
        };
        const { label, cls } = map[severity] ?? map.low;
        return <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${cls}`}>{label}</span>;
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-semibold text-xl leading-tight">🏫 Dossiers Disciplinaires</h2>}
        >
            <Head title="Discipline & Correspondances" />

            <div className="py-12 max-w-7xl mx-auto sm:px-6 lg:px-8 space-y-6">

                {/* Rubriques Navigation */}
                <div className="flex gap-2 border-b border-orange-100 pb-2">
                    <Link
                        href={route('pedagogy.disciplines.index')}
                        className={`px-5 py-2.5 rounded-xl font-bold text-sm transition-all ${
                            route().current('pedagogy.disciplines.index')
                                ? 'bg-orange-600 text-white shadow-sm'
                                : 'text-gray-500 hover:text-gray-900 hover:bg-orange-50'
                        }`}
                    >
                        🏫 Discipline Élèves
                    </Link>
                    <Link
                        href={route('pedagogy.teacher-attendance.index')}
                        className={`px-5 py-2.5 rounded-xl font-bold text-sm transition-all ${
                            route().current('pedagogy.teacher-attendance.index')
                                ? 'bg-orange-600 text-white shadow-sm'
                                : 'text-gray-500 hover:text-gray-900 hover:bg-orange-50'
                        }`}
                    >
                        🧑‍🏫 Assiduité Enseignants
                    </Link>
                </div>

                {status && (
                    <div className="bg-green-50 border-l-4 border-green-400 text-green-800 p-4 rounded-xl text-sm">
                        ✅ {status}
                    </div>
                )}

                <div className="bg-amber-50 border-l-4 border-amber-400 text-amber-800 p-4 rounded-xl text-sm">
                    Sélectionnez une classe pour afficher les élèves, consulter leur dossier disciplinaire et signaler de nouveaux incidents ou comportements remarquables.
                </div>

                {/* Filtre de Classe */}
                <div className="bg-white shadow-sm sm:rounded-2xl p-6 border border-orange-100">
                    <div className="w-full md:w-1/3">
                        <InputLabel htmlFor="class_filter" value="Filtrer par classe" />
                        <select
                            id="class_filter"
                            className="mt-1 block w-full rounded-lg shadow-sm text-sm"
                            value={selectedClass}
                            onChange={handleFilterChange}
                        >
                            <option value="">-- Choisir une classe --</option>
                            {classes.map(c => <option key={c.id} value={c.id}>{c.libelle}</option>)}
                        </select>
                    </div>
                </div>

                {/* Liste des Élèves */}
                {selectedClass && (
                    <div className="bg-white shadow-sm sm:rounded-2xl overflow-hidden border border-orange-100">
                        {students.length === 0 ? (
                            <div className="p-10 text-center text-gray-400">Aucun élève trouvé dans cette classe.</div>
                        ) : (
                            <ul className="divide-y divide-orange-50">
                                {students.map((student) => {
                                    const positiveCount = student.discipline_reports?.filter(r => BEHAVIOR_TYPES.find(b => b.value === r.behavior_type)?.positive).length ?? 0;
                                    const negativeCount = (student.discipline_reports?.length ?? 0) - positiveCount;
                                    return (
                                        <li key={student.id} className="p-6">
                                            <div className="flex flex-col md:flex-row justify-between items-start gap-4 mb-4">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-11 h-11 rounded-full bg-gradient-to-br from-orange-400 to-amber-500 flex items-center justify-center text-white font-black text-sm shadow-sm">
                                                        {student.person?.firstname?.charAt(0)}{student.person?.lastname?.charAt(0)}
                                                    </div>
                                                    <div>
                                                        <h3 className="text-base font-bold uppercase">
                                                            {student.person?.firstname} {student.person?.lastname}
                                                        </h3>
                                                        <div className="flex gap-2 mt-1">
                                                            <span className="text-xs text-green-700 bg-green-50 border border-green-200 px-2 py-0.5 rounded-full">
                                                                ⭐ {positiveCount} mérite(s)
                                                            </span>
                                                            <span className="text-xs text-red-700 bg-red-50 border border-red-200 px-2 py-0.5 rounded-full">
                                                                ⚠️ {negativeCount} incident(s)
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                                <button
                                                    onClick={() => openCreateModal(student)}
                                                    className="inline-flex items-center gap-2 px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold rounded-xl shadow transition-all"
                                                >
                                                    + Signaler
                                                </button>
                                            </div>

                                            {/* Historique disciplinaire */}
                                            <div className="pl-4 border-l-2 border-orange-200">
                                                {student.discipline_reports?.length > 0 ? (
                                                    <div className="space-y-3">
                                                        {student.discipline_reports.map(report => {
                                                            const beh = BEHAVIOR_TYPES.find(b => b.value === report.behavior_type);
                                                            return (
                                                                <div
                                                                    key={report.id}
                                                                    className={`relative group p-4 rounded-xl text-sm ${beh?.positive ? 'bg-green-50 border border-green-100' : 'bg-red-50 border border-red-100'}`}
                                                                >
                                                                    <div className="flex flex-wrap items-center gap-2 mb-1">
                                                                        <span className="font-mono text-xs text-gray-500 bg-gray-100 px-2 rounded">
                                                                            {new Date(report.report_date).toLocaleDateString('fr-FR')}
                                                                        </span>
                                                                        <strong>{report.behavior_type}</strong>
                                                                        {!beh?.positive && getSeverityBadge(report.severity)}
                                                                        {beh?.positive && <span className="text-xs bg-green-100 text-green-800 border border-green-200 px-2 py-0.5 rounded-full font-semibold">Positif ✨</span>}
                                                                    </div>
                                                                    <p className="text-gray-600 italic">"{report.description}"</p>
                                                                    {report.action_taken && (
                                                                        <p className="text-xs text-gray-500 mt-1"><strong>Action :</strong> {report.action_taken}</p>
                                                                    )}
                                                                    <p className="text-xs text-gray-400 mt-2 text-right">
                                                                        — Signalé par {report.teacher?.person?.firstname} {report.teacher?.person?.lastname}
                                                                    </p>
                                                                    <button
                                                                        onClick={() => deleteReport(report.id)}
                                                                        className="absolute top-3 right-3 text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all text-lg"
                                                                        title="Supprimer"
                                                                    >✕</button>
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                ) : (
                                                    <p className="text-sm text-green-600 italic">Dossier vierge — aucun signalement.</p>
                                                )}
                                            </div>
                                        </li>
                                    );
                                })}
                            </ul>
                        )}
                    </div>
                )}
            </div>

            {/* Modal : Nouveau Signalement */}
            <Modal show={isCreateModalOpen} onClose={closeCreateModal} maxWidth="lg">
                <form onSubmit={submitReport} className="p-6">
                    <h2 className="text-lg font-bold mb-1 border-b border-orange-100 pb-3">
                        {isPositive ? '⭐ Valoriser un comportement' : '⚠️ Signaler un incident'}
                        {studentToReport && (
                            <span className="text-orange-600 ml-2 font-bold">
                                — {studentToReport.person?.firstname} {studentToReport.person?.lastname}
                            </span>
                        )}
                    </h2>

                    {/* Sélection du comportement */}
                    <div className="mb-4 mt-4">
                        <InputLabel value="Type de comportement" />
                        <div className="grid grid-cols-1 gap-1 mt-2 max-h-48 overflow-y-auto pr-1">
                            {BEHAVIOR_TYPES.map(b => (
                                <button
                                    key={b.value}
                                    type="button"
                                    onClick={() => setData('behavior_type', b.value)}
                                    className={`text-left px-3 py-2 rounded-lg text-sm transition-all border ${
                                        data.behavior_type === b.value
                                            ? b.positive
                                                ? 'bg-green-100 border-green-400 font-bold text-green-900'
                                                : 'bg-red-100 border-red-400 font-bold text-red-900'
                                            : 'bg-gray-50 border-transparent hover:bg-gray-100'
                                    }`}
                                >
                                    {b.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                            <InputLabel htmlFor="report_date" value="Date" />
                            <TextInput
                                id="report_date" type="date" className="mt-1 block w-full"
                                value={data.report_date} onChange={(e) => setData('report_date', e.target.value)} required
                            />
                            <InputError message={errors.report_date} className="mt-1" />
                        </div>

                        {!isPositive && (
                            <div>
                                <InputLabel htmlFor="severity" value="Niveau de Gravité" />
                                <select
                                    id="severity"
                                    className="mt-1 block w-full rounded-lg text-sm"
                                    value={data.severity}
                                    onChange={(e) => setData('severity', e.target.value)}
                                >
                                    <option value="low">Faible (Rappel à l'ordre)</option>
                                    <option value="medium">Moyenne (Avertissement)</option>
                                    <option value="high">Élevée (Blâme)</option>
                                    <option value="critical">Critique (Exclusion possible)</option>
                                </select>
                            </div>
                        )}
                    </div>

                    <div className="mb-4">
                        <InputLabel htmlFor="description" value="Description détaillée" />
                        <textarea
                            id="description" rows="3"
                            className="mt-1 block w-full rounded-lg text-sm"
                            value={data.description}
                            onChange={(e) => setData('description', e.target.value)}
                            required
                            placeholder={isPositive ? "Décrivez le comportement exemplaire observé..." : "Que s'est-il passé exactement ?"}
                        />
                        <InputError message={errors.description} className="mt-1" />
                    </div>

                    <div className="mb-4">
                        <InputLabel htmlFor="action_taken" value="Action / Suite donnée (optionnel)" />
                        <TextInput
                            id="action_taken" type="text" className="mt-1 block w-full"
                            value={data.action_taken}
                            onChange={(e) => setData('action_taken', e.target.value)}
                            placeholder={isPositive ? "Ex: Mention au tableau d'honneur" : "Ex: Lettre de convocation"}
                        />
                    </div>

                    {/* Option correspondance — seulement pour incidents négatifs */}
                    {!isPositive && (
                        <div className="mb-5 p-4 bg-amber-50 border border-amber-200 rounded-xl">
                            <label className="flex items-start gap-3 cursor-pointer group">
                                <input
                                    type="checkbox"
                                    className="mt-0.5 w-4 h-4 rounded accent-orange-500 cursor-pointer"
                                    checked={data.request_correspondence}
                                    onChange={(e) => setData('request_correspondence', e.target.checked)}
                                />
                                <div>
                                    <span className="font-semibold text-amber-900 text-sm group-hover:text-orange-700 transition-colors">
                                        📮 Demander l'envoi d'une correspondance formelle aux parents
                                    </span>
                                    <p className="text-xs text-amber-700 mt-0.5">
                                        Un brouillon de lettre officielle sera automatiquement créé et soumis à la direction pour validation et envoi.
                                    </p>
                                </div>
                            </label>
                        </div>
                    )}

                    <div className="flex justify-end gap-3 pt-4 border-t border-orange-100">
                        <SecondaryButton onClick={closeCreateModal}>Annuler</SecondaryButton>
                        <button
                            type="submit"
                            disabled={processing}
                            className={`inline-flex items-center gap-2 px-5 py-2 rounded-xl font-semibold text-sm text-white shadow transition-all disabled:opacity-50 ${
                                isPositive ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'
                            }`}
                        >
                            {isPositive ? '⭐ Valoriser' : '📋 Enregistrer au Dossier'}
                        </button>
                    </div>
                </form>
            </Modal>
        </AuthenticatedLayout>
    );
}
