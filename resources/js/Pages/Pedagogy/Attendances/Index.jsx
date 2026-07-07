import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router } from '@inertiajs/react';
import PrimaryButton from '@/Components/PrimaryButton';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import Modal from '@/Components/Modal';
import { useState, useEffect } from 'react';

/**
 * Interface pour effectuer l'appel (Gestion des Présences).
 * Inclut : historique d'absences par élève.
 */
export default function Index({ auth, classes, students, existingAttendances, filters, status }) {
    const [selectedClass, setSelectedClass] = useState(filters.class_id || '');
    const [selectedDate, setSelectedDate] = useState(filters.date || '');
    const [searchQuery, setSearchQuery] = useState('');
    const [historyStudent, setHistoryStudent] = useState(null); // Élève dont on affiche l'historique

    const { data, setData, post, processing, isDirty } = useForm({
        class_id: filters.class_id || '',
        date:     filters.date || '',
        attendances: {}
    });

    useEffect(() => {
        if (students.length > 0) {
            const initialData = {};
            students.forEach(student => {
                const existing = existingAttendances[student.id];
                initialData[student.id] = {
                    status:        existing?.status || 'present',
                    justification: existing?.justification || '',
                };
            });
            setData('attendances', initialData);
        }
    }, [students, existingAttendances]);

    const handleFilterChange = (key, value) => {
        router.get(route('pedagogy.attendances.index'), { ...filters, [key]: value }, { preserveState: true });
        if (key === 'class_id') setSelectedClass(value);
        if (key === 'date')     setSelectedDate(value);
        setData(key, value);
    };

    const setAttendanceStatus = (studentId, statusValue) => {
        setData('attendances', {
            ...data.attendances,
            [studentId]: { ...data.attendances[studentId], status: statusValue }
        });
    };

    const handleJustificationChange = (studentId, value) => {
        setData('attendances', {
            ...data.attendances,
            [studentId]: { ...data.attendances[studentId], justification: value }
        });
    };

    const submitAttendances = (e) => {
        e.preventDefault();
        post(route('pedagogy.attendances.batch'), { preserveScroll: true });
    };

    const getButtonClass = (studentId, statusValue) => {
        const isSelected = data.attendances[studentId]?.status === statusValue;
        const base = "px-3 py-1.5 text-xs font-bold rounded-lg shadow-sm transition-all focus:outline-none border";
        if (!isSelected) return `${base} bg-white border-gray-200 text-gray-500 hover:bg-gray-50`;
        switch (statusValue) {
            case 'present': return `${base} bg-green-500 border-green-600 text-white`;
            case 'absent':  return `${base} bg-red-500 border-red-600 text-white`;
            case 'late':    return `${base} bg-orange-500 border-orange-600 text-white`;
            case 'excused': return `${base} bg-blue-500 border-blue-600 text-white`;
            default:        return base;
        }
    };

    const getStatusLabel = (status) => {
        const map = {
            present: { label: 'Présent', cls: 'bg-green-100 text-green-800' },
            absent:  { label: 'Absent',  cls: 'bg-red-100 text-red-800' },
            late:    { label: 'Retard',  cls: 'bg-orange-100 text-orange-800' },
            excused: { label: 'Excusé',  cls: 'bg-blue-100 text-blue-800' },
        };
        const s = map[status] ?? { label: status, cls: 'bg-gray-100 text-gray-800' };
        return <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${s.cls}`}>{s.label}</span>;
    };

    const filteredStudents = students.filter(s => {
        const fullName = `${s.person?.firstname} ${s.person?.lastname}`.toLowerCase();
        return fullName.includes(searchQuery.toLowerCase()) || s.matricule?.toLowerCase().includes(searchQuery.toLowerCase());
    });

    const presentCount = Object.values(data.attendances).filter(a => a.status === 'present').length;
    const absentCount  = Object.values(data.attendances).filter(a => a.status === 'absent').length;

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-semibold text-xl leading-tight">🖐️ Cahier d'Appel Numérique</h2>}
        >
            <Head title="Appel en classe" />

            <div className="py-12 flex flex-col md:flex-row gap-6 max-w-7xl mx-auto sm:px-6 lg:px-8">

                {/* --- Filtres (gauche) --- */}
                <div className="w-full md:w-1/4 space-y-5">
                    <div className="bg-white shadow-sm sm:rounded-2xl p-6 border border-orange-100">
                        <h3 className="text-base font-bold mb-4 border-b border-orange-100 pb-2">📅 Contexte</h3>

                        <div className="mb-4">
                            <InputLabel htmlFor="date_filter" value="Date du jour" />
                            <TextInput
                                id="date_filter" type="date" className="mt-1 block w-full text-sm rounded-lg"
                                value={selectedDate}
                                onChange={(e) => handleFilterChange('date', e.target.value)}
                            />
                        </div>

                        <div className="mb-2">
                            <InputLabel htmlFor="class_filter" value="Classe" />
                            <select
                                id="class_filter"
                                className="mt-1 block w-full rounded-lg text-sm"
                                value={selectedClass}
                                onChange={(e) => handleFilterChange('class_id', e.target.value)}
                                disabled={!selectedDate}
                            >
                                <option value="">-- Sélectionner --</option>
                                {classes.map(c => <option key={c.id} value={c.id}>{c.libelle}</option>)}
                            </select>
                        </div>
                    </div>

                    {/* Compteurs rapides */}
                    {students.length > 0 && (
                        <div className="bg-white shadow-sm sm:rounded-2xl p-5 border border-orange-100 grid grid-cols-2 gap-3 text-center">
                            <div className="bg-green-50 rounded-xl p-3">
                                <div className="text-2xl font-black text-green-700">{presentCount}</div>
                                <div className="text-xs text-green-600">Présents</div>
                            </div>
                            <div className="bg-red-50 rounded-xl p-3">
                                <div className="text-2xl font-black text-red-700">{absentCount}</div>
                                <div className="text-xs text-red-600">Absents</div>
                            </div>
                        </div>
                    )}
                </div>

                {/* --- Liste des élèves (droite) --- */}
                <div className="w-full md:w-3/4 space-y-4">
                    {isDirty && (
                        <div className="bg-yellow-50 border-l-4 border-yellow-400 text-yellow-800 p-4 rounded-xl text-sm">
                            <strong>N'oubliez pas !</strong> Enregistrez l'appel avant de quitter.
                        </div>
                    )}
                    {status && (
                        <div className="bg-green-50 border-l-4 border-green-400 text-green-800 p-4 rounded-xl text-sm">
                            ✅ {status}
                        </div>
                    )}

                    <div className="bg-white shadow-sm sm:rounded-2xl p-6 min-h-[500px] border border-orange-100">
                        {students.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-full text-center mt-20">
                                <span className="text-6xl mb-4 opacity-40">🖐️</span>
                                <p className="text-lg text-gray-400">Sélectionnez une classe pour faire l'appel.</p>
                            </div>
                        ) : (
                            <form onSubmit={submitAttendances}>
                                <div className="flex flex-col md:flex-row justify-between items-center mb-5 gap-3 no-print">
                                    <div>
                                        <h3 className="text-base font-bold">{students.length} élève(s) — <span className="font-normal text-gray-500 text-sm">{selectedDate}</span></h3>
                                    </div>
                                    <div className="flex gap-2">
                                        <TextInput
                                            placeholder="Filtrer par nom..."
                                            className="text-xs rounded-lg"
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => window.print()}
                                            className="px-3 py-2 bg-gray-100 border border-gray-200 rounded-xl text-xs text-gray-600 hover:bg-gray-200 transition"
                                        >🖨️</button>
                                        <PrimaryButton
                                            type="submit"
                                            disabled={processing}
                                            className={`rounded-xl px-4 py-2 bg-orange-600 hover:bg-orange-700 text-sm ${isDirty ? 'animate-pulse ring-2 ring-orange-400' : ''}`}
                                        >
                                            💾 Sauvegarder
                                        </PrimaryButton>
                                    </div>
                                </div>

                                <div className="overflow-x-auto">
                                    <table className="min-w-full text-sm">
                                        <thead>
                                            <tr className="border-y border-orange-100">
                                                <th className="px-3 py-3 text-left text-xs font-semibold uppercase text-gray-500 w-10">#</th>
                                                <th className="px-3 py-3 text-left text-xs font-semibold uppercase text-gray-500">Élève</th>
                                                <th className="px-3 py-3 text-center text-xs font-semibold uppercase text-gray-500 w-72">Statut</th>
                                                <th className="px-3 py-3 text-left text-xs font-semibold uppercase text-gray-500">Motif</th>
                                                <th className="px-3 py-3 text-center text-xs font-semibold uppercase text-gray-400 w-12">Hist.</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {filteredStudents.map((student, index) => (
                                                <tr key={student.id} className="border-b border-orange-50 hover:bg-orange-50/40 transition-colors">
                                                    <td className="px-3 py-3 text-gray-400">{index + 1}</td>
                                                    <td className="px-3 py-3">
                                                        <div className="font-bold uppercase text-xs">{student.person?.firstname} {student.person?.lastname}</div>
                                                        <div className="text-gray-400 text-xs">Mat: {student.matricule}</div>
                                                    </td>
                                                    <td className="px-3 py-3">
                                                        <div className="flex justify-center gap-1.5">
                                                            {['present', 'absent', 'late', 'excused'].map(s => (
                                                                <button key={s} type="button" onClick={() => setAttendanceStatus(student.id, s)} className={getButtonClass(student.id, s)}>
                                                                    {{ present: 'Présent', absent: 'Absent', late: 'Retard', excused: 'Excusé' }[s]}
                                                                </button>
                                                            ))}
                                                        </div>
                                                    </td>
                                                    <td className="px-3 py-3">
                                                        <input
                                                            type="text"
                                                            className="w-full border-b border-orange-200 bg-transparent text-xs focus:border-orange-500 focus:ring-0 disabled:opacity-40"
                                                            value={data.attendances[student.id]?.justification || ''}
                                                            onChange={(e) => handleJustificationChange(student.id, e.target.value)}
                                                            placeholder="Justification..."
                                                            disabled={data.attendances[student.id]?.status === 'present'}
                                                        />
                                                    </td>
                                                    <td className="px-3 py-3 text-center">
                                                        <button
                                                            type="button"
                                                            onClick={() => setHistoryStudent(student)}
                                                            title="Voir l'historique des absences"
                                                            className="text-orange-500 hover:text-orange-700 text-lg transition-colors"
                                                        >📋</button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            </div>

            {/* Modal Historique d'absences */}
            <Modal show={!!historyStudent} onClose={() => setHistoryStudent(null)} maxWidth="lg">
                <div className="p-6">
                    <h2 className="text-lg font-bold mb-1">
                        📋 Historique des Présences
                    </h2>
                    <p className="text-sm text-gray-500 mb-5 border-b border-orange-100 pb-3">
                        {historyStudent?.person?.firstname} {historyStudent?.person?.lastname}
                    </p>

                    {(!historyStudent?.attendances || historyStudent.attendances.length === 0) ? (
                        <div className="text-center py-10 text-gray-400">
                            <span className="text-4xl block mb-2">✅</span>
                            Aucune absence enregistrée pour cet élève.
                        </div>
                    ) : (
                        <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                            {historyStudent.attendances
                                .filter(a => a.status !== 'present')
                                .sort((a, b) => new Date(b.attendance_date) - new Date(a.attendance_date))
                                .map(att => (
                                    <div key={att.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl border border-gray-100">
                                        <div>
                                            <div className="text-sm font-bold text-gray-800">
                                                {new Date(att.attendance_date).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                                            </div>
                                            {att.justification && (
                                                <div className="text-xs text-gray-500 mt-0.5 italic">Motif : {att.justification}</div>
                                            )}
                                        </div>
                                        {getStatusLabel(att.status)}
                                    </div>
                                ))
                            }
                            {historyStudent.attendances.filter(a => a.status === 'absent').length === 0 && (
                                <p className="text-center text-green-600 text-sm py-4">Aucune absence non-excusée trouvée.</p>
                            )}
                        </div>
                    )}

                    <div className="mt-5 pt-4 border-t border-orange-100 flex justify-between items-center">
                        <div className="text-xs text-gray-400">
                            Total : {historyStudent?.attendances?.filter(a => a.status !== 'present').length ?? 0} absence(s) / retard(s)
                        </div>
                        <button
                            onClick={() => setHistoryStudent(null)}
                            className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-sm font-medium transition"
                        >
                            Fermer
                        </button>
                    </div>
                </div>
            </Modal>

            <style dangerouslySetInnerHTML={{ __html: `
                @media print {
                    .no-print { display: none !important; }
                    body { background: white !important; }
                    .max-w-7xl { max-width: 100% !important; margin: 0; padding: 0; }
                    .py-12 { padding: 0 !important; }
                    .md\\:w-1\\/4 { display: none !important; }
                    .md\\:w-3\\/4 { width: 100% !important; }
                    table { width: 100% !important; border-collapse: collapse; }
                    th, td { border: 1px solid #eee !important; padding: 4px !important; font-size: 10px !important; }
                }
            `}} />
        </AuthenticatedLayout>
    );
}
