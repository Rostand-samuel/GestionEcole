import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router, Link } from '@inertiajs/react';
import { useState } from 'react';

const DAY_LABELS = {
    monday: 'Lundi', tuesday: 'Mardi', wednesday: 'Mercredi',
    thursday: 'Jeudi', friday: 'Vendredi', saturday: 'Samedi',
};

export default function TeacherAttendance({
    auth, classes = [], timetables = [], attendances = {},
    teacherStats = [], filters = {}, weekDays = [], status
}) {
    const [filterClass, setFilterClass] = useState(filters.class_id || '');
    const [week, setWeek] = useState(filters.week || '');

    const applyFilters = (cls, wk) => {
        router.get(route('pedagogy.teacher-attendance.index'), { class_id: cls, week: wk }, {
            preserveState: true, replace: true,
        });
    };

    const { post: override, processing } = useForm();

    const handleStatusChange = (timetableId, date, currentStatus) => {
        const newStatus = currentStatus === 'present' ? 'absent' : 'present';
        router.post(route('pedagogy.teacher-attendance.override'), {
            timetable_id: timetableId,
            date: date,
            status: newStatus,
        }, { preserveScroll: true });
    };

    // Group timetables by teacher
    const byTeacher = {};
    timetables.forEach(tt => {
        const key = tt.teacher?.id;
        if (key) {
            if (!byTeacher[key]) byTeacher[key] = { teacher: tt.teacher, slots: [] };
            byTeacher[key].slots.push(tt);
        }
    });

    const getStatus = (timetableId, date) => {
        const key = `${timetableId}_${date}`;
        return attendances[key]?.status || null;
    };

    // Only days matching timetable days
    const activeDays = weekDays.filter(d =>
        timetables.some(tt => tt.day_of_week?.toLowerCase() === DAY_LABELS[d.key]?.toLowerCase())
    );

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-semibold text-xl text-gray-800">🧑‍🏫 Assiduité des Enseignants</h2>}
        >
            <Head title="Assiduité Enseignants" />

            <div className="py-10">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8 space-y-6">

                    {/* Rubriques Navigation */}
                    <div className="flex gap-2 border-b border-indigo-100 pb-2">
                        <Link
                            href={route('pedagogy.disciplines.index')}
                            className={`px-5 py-2.5 rounded-xl font-bold text-sm transition-all ${
                                route().current('pedagogy.disciplines.index')
                                    ? 'bg-indigo-600 text-white shadow-sm'
                                    : 'text-gray-500 hover:text-gray-900 hover:bg-indigo-50'
                            }`}
                        >
                            🏫 Discipline Élèves
                        </Link>
                        <Link
                            href={route('pedagogy.teacher-attendance.index')}
                            className={`px-5 py-2.5 rounded-xl font-bold text-sm transition-all ${
                                route().current('pedagogy.teacher-attendance.index')
                                    ? 'bg-indigo-600 text-white shadow-sm'
                                    : 'text-gray-500 hover:text-gray-900 hover:bg-indigo-50'
                            }`}
                        >
                            🧑‍🏫 Assiduité Enseignants
                        </Link>
                    </div>

                    {status && (
                        <div className="p-4 bg-emerald-100 text-emerald-800 rounded-xl font-medium">✓ {status}</div>
                    )}

                    {/* ── STATS GLOBALES ── */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {teacherStats.slice(0, 8).map(stat => {
                            const rate = stat.total > 0 ? Math.round((stat.present_count / stat.total) * 100) : 0;
                            return (
                                <div key={stat.teacher_id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
                                    <div className="flex items-center gap-2 mb-2">
                                        <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-black">
                                            {stat.teacher?.person?.firstname?.[0]}{stat.teacher?.person?.lastname?.[0]}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-xs font-bold text-gray-800 truncate">
                                                {stat.teacher?.person?.firstname} {stat.teacher?.person?.lastname}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                                            <div className={`h-full rounded-full ${rate >= 80 ? 'bg-emerald-500' : rate >= 50 ? 'bg-amber-500' : 'bg-red-500'}`}
                                                style={{ width: `${rate}%` }} />
                                        </div>
                                        <span className={`text-xs font-black ${rate >= 80 ? 'text-emerald-600' : rate >= 50 ? 'text-amber-600' : 'text-red-600'}`}>
                                            {rate}%
                                        </span>
                                    </div>
                                    <p className="text-[10px] text-gray-400 mt-1">
                                        {stat.present_count} présent{stat.present_count !== 1 ? 's' : ''} / {stat.total} cours
                                    </p>
                                </div>
                            );
                        })}
                    </div>

                    {/* ── FILTRES ── */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex flex-wrap gap-4 items-end">
                        <div className="flex-1 min-w-[200px]">
                            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Classe</label>
                            <select className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm"
                                value={filterClass}
                                onChange={e => { setFilterClass(e.target.value); applyFilters(e.target.value, week); }}>
                                <option value="">Sélectionner une classe…</option>
                                {classes.map(c => <option key={c.id} value={c.id}>{c.libelle}</option>)}
                            </select>
                        </div>
                        <div className="flex-1 min-w-[200px]">
                            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Semaine</label>
                            <input type="date" className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm"
                                value={week}
                                onChange={e => { setWeek(e.target.value); applyFilters(filterClass, e.target.value); }} />
                        </div>
                    </div>

                    {/* ── GRILLE HEBDOMADAIRE ── */}
                    {filterClass && timetables.length > 0 ? (
                        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                            <div className="p-5 border-b border-gray-100">
                                <h3 className="font-bold text-gray-800">Présences par cours – semaine du {weekDays[0]?.date}</h3>
                                <p className="text-xs text-gray-400 mt-0.5">Cliquez sur une cellule pour basculer présent/absent</p>
                            </div>

                            {Object.values(byTeacher).map(({ teacher, slots }) => (
                                <div key={teacher.id} className="border-b border-gray-50 last:border-0">
                                    <div className="px-5 py-3 bg-gray-50 flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center text-xs font-black">
                                            {teacher.person?.firstname?.[0]}{teacher.person?.lastname?.[0]}
                                        </div>
                                        <span className="font-semibold text-gray-800">
                                            {teacher.person?.firstname} {teacher.person?.lastname}
                                        </span>
                                    </div>
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-xs">
                                            <thead>
                                                <tr className="border-b border-gray-100">
                                                    <th className="px-4 py-2 text-left text-gray-500 font-semibold w-40">Matière / Heure</th>
                                                    {activeDays.map(d => (
                                                        <th key={d.key} className="px-3 py-2 text-center text-gray-500 font-semibold min-w-[100px]">
                                                            <div>{d.label}</div>
                                                            <div className="font-normal text-gray-400">{d.date}</div>
                                                        </th>
                                                    ))}
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {slots.map(slot => (
                                                    <tr key={slot.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                                                        <td className="px-4 py-3">
                                                            <p className="font-semibold text-gray-800">{slot.subject?.libelle}</p>
                                                            <p className="text-gray-400">{slot.start_time?.slice(0,5)} – {slot.end_time?.slice(0,5)}</p>
                                                        </td>
                                                        {activeDays.map(d => {
                                                            const isThisDay = slot.day_of_week?.toLowerCase() === DAY_LABELS[d.key]?.toLowerCase();
                                                            const status = getStatus(slot.id, d.date);
                                                            const isPast = new Date(d.date + 'T23:59:59') < new Date();
                                                            return (
                                                                <td key={d.key} className="px-3 py-3 text-center">
                                                                    {isThisDay ? (
                                                                        <button
                                                                            onClick={() => handleStatusChange(slot.id, d.date, status)}
                                                                            className={`w-full py-1.5 px-2 rounded-lg font-bold text-[11px] transition-all ${
                                                                                status === 'present'
                                                                                    ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                                                                                    : status === 'absent'
                                                                                    ? 'bg-red-100 text-red-700 hover:bg-red-200'
                                                                                    : isPast
                                                                                    ? 'bg-red-50 text-red-500 border border-dashed border-red-200 hover:bg-red-100'
                                                                                    : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
                                                                            }`}
                                                                        >
                                                                            {status === 'present' 
                                                                                ? '✓ Présent' 
                                                                                : status === 'absent' 
                                                                                ? '✗ Absent' 
                                                                                : isPast 
                                                                                ? '✗ Absent (Non saisi)' 
                                                                                : '– Non saisi'}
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
                                </div>
                            ))}
                        </div>
                    ) : filterClass ? (
                        <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-gray-200">
                            <div className="text-4xl mb-2 opacity-30">📅</div>
                            <p className="text-gray-500">Aucun créneau horaire pour cette classe.</p>
                        </div>
                    ) : (
                        <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-gray-200">
                            <div className="text-4xl mb-2 opacity-30">🏫</div>
                            <p className="text-gray-500">Sélectionnez une classe pour afficher les créneaux.</p>
                        </div>
                    )}

                </div>
            </div>
        </AuthenticatedLayout>
    );
}
