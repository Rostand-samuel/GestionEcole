import { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import ParentLayout from '@/Layouts/ParentLayout';

const formatCfa = (n) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'XAF', maximumFractionDigits: 0 }).format(n ?? 0);

const Tab = ({ id, label, icon, active, onClick }) => (
    <button
        onClick={() => onClick(id)}
        className={`flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition-all whitespace-nowrap ${
            active ? 'border-indigo-600 text-indigo-700' : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
        }`}
    >
        <span>{icon}</span>{label}
    </button>
);

/* ======= ONGLET PROFIL ======= */
const TabProfil = ({ student }) => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-6 border border-sky-100 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-700 text-sm uppercase tracking-widest">Informations scolaires</h3>
            {[
                ['Nom complet', `${student.person.lastname} ${student.person.firstname}`],
                ['Matricule', student.matricule],
                ['Classe', student.current_class?.libelle ?? '—'],
                ['Section', student.current_class?.section?.libelle ?? '—'],
                ['Statut', student.is_enrolled ? 'Inscrit(e)' : 'Non inscrit(e)'],
            ].map(([k, v]) => (
                <div key={k} className="flex justify-between items-center py-2 border-b border-sky-50 last:border-0">
                    <span className="text-sm text-slate-500">{k}</span>
                    <span className="text-sm font-semibold text-slate-800">{v}</span>
                </div>
            ))}
        </div>
        <div className="bg-white rounded-2xl p-6 border border-sky-100 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-700 text-sm uppercase tracking-widest">Actions rapides</h3>
            <Link href={route('portal.child.timetable', student.id)}
                className="flex items-center gap-3 p-4 bg-indigo-50 rounded-xl hover:bg-indigo-100 transition-colors group">
                <span className="text-2xl">📅</span>
                <div>
                    <p className="font-semibold text-indigo-700 text-sm">Emploi du temps</p>
                    <p className="text-xs text-slate-500">Voir l'emploi du temps de la classe</p>
                </div>
            </Link>
            <a href={route('portal.child.certificate', student.id)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-4 bg-emerald-50 rounded-xl hover:bg-emerald-100 transition-colors group">
                <span className="text-2xl">📄</span>
                <div>
                    <p className="font-semibold text-emerald-700 text-sm">Justificatif de scolarité</p>
                    <p className="text-xs text-slate-500">Télécharger le certificat PDF</p>
                </div>
            </a>
            <Link href={route('portal.child.class-change', student.id)}
                className="flex items-center gap-3 p-4 bg-amber-50 rounded-xl hover:bg-amber-100 transition-colors group">
                <span className="text-2xl">🔄</span>
                <div>
                    <p className="font-semibold text-amber-700 text-sm">Demande de changement de classe</p>
                    <p className="text-xs text-slate-500">Soumettre une demande à l'administration</p>
                </div>
            </Link>
        </div>
    </div>
);

/* ======= ONGLET NOTES ======= */
const TabNotes = ({ grades, trimesters = [], periods = [] }) => {
    const [trimesterId, setTrimesterId] = useState('all');
    const [periodId, setPeriodId] = useState('all');

    let filtered = grades;
    if (periodId !== 'all') {
        filtered = grades.filter(g => String(g.grading_period_id) === String(periodId));
    } else if (trimesterId !== 'all') {
        const trimester = trimesters?.find(t => String(t.id) === String(trimesterId));
        if (trimester) {
            filtered = grades.filter(g => trimester.period_ids.includes(g.grading_period_id));
        }
    }

    const bySubject = filtered.reduce((acc, g) => {
        const key = g.subject?.libelle ?? 'Autre';
        if (!acc[key]) acc[key] = [];
        acc[key].push(g);
        return acc;
    }, {});

    const getScore = (g) => g.score_value ?? g.alpha_grade ?? g.french_grade ?? '—';
    const scoreColor = (v) => {
        const n = parseFloat(v);
        if (isNaN(n)) return 'text-slate-600';
        if (n >= 14) return 'text-emerald-600';
        if (n >= 10) return 'text-amber-600';
        return 'text-red-600';
    };

    return (
        <div className="space-y-4">
            {/* Filtres Trimestre / Séquence */}
            <div className="flex flex-wrap gap-4 p-4 bg-sky-50 rounded-2xl border border-sky-100">
                <div className="flex items-center gap-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">Trimestre :</label>
                    <select 
                        value={trimesterId} 
                        onChange={(e) => { setTrimesterId(e.target.value); setPeriodId('all'); }} 
                        className="text-sm border-slate-200 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                    >
                        <option value="all">Tous les trimestres</option>
                        {trimesters.map(t => <option key={t.id} value={t.id}>{t.libelle}</option>)}
                    </select>
                </div>
                <div className="flex items-center gap-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">Séquence :</label>
                    <select 
                        value={periodId} 
                        onChange={(e) => setPeriodId(e.target.value)} 
                        className="text-sm border-slate-200 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                        disabled={trimesterId === 'all'}
                    >
                        <option value="all">Toutes les séquences</option>
                        {trimesterId !== 'all' && periods
                            .filter(p => trimesters.find(t => String(t.id) === String(trimesterId))?.period_ids.includes(p.id))
                            .map(p => <option key={p.id} value={p.id}>{p.libelle}</option>)
                        }
                    </select>
                </div>
            </div>

            {Object.keys(bySubject).length === 0 ? (
                <div className="bg-white rounded-2xl p-12 text-center border border-sky-100">
                    <div className="text-4xl mb-3">📊</div>
                    <p className="text-slate-500">Aucune note saisie pour cette période.</p>
                </div>
            ) : (
                <div className="bg-white rounded-2xl border border-sky-100 shadow-sm overflow-hidden">
                    <table className="w-full text-sm">
                        <thead className="bg-sky-50 text-xs text-slate-500 uppercase tracking-wide">
                            <tr>
                                <th className="px-6 py-3 text-left">Matière</th>
                                <th className="px-6 py-3 text-center">Séquence</th>
                                <th className="px-6 py-3 text-right">Note /20</th>
                                <th className="px-6 py-3 text-right">Appréciation</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-sky-50">
                            {Object.entries(bySubject).map(([subject, gs]) =>
                                gs.map((g, i) => (
                                    <tr key={g.id} className="hover:bg-sky-50/50 transition-colors">
                                        {i === 0 && (
                                            <td className="px-6 py-4 font-semibold text-slate-800" rowSpan={gs.length}>
                                                {subject}
                                            </td>
                                        )}
                                        <td className="px-6 py-4 text-center text-slate-500 text-xs font-medium">{g.grading_period?.libelle ?? '—'}</td>
                                        <td className="px-6 py-4 text-right">
                                            <span className={`text-xl font-black ${scoreColor(getScore(g))}`}>{getScore(g)}</span>
                                            {g.score_value != null && <span className="text-slate-400 text-xs">/20</span>}
                                        </td>
                                        <td className="px-6 py-4 text-right text-slate-500 text-xs italic">{g.appreciation ?? '—'}</td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

/* ======= ONGLET ABSENCES ======= */
const TabAbsences = ({ attendances }) => {
    const absences = attendances.filter(a => a.status === 'absent');
    return (
        <div className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
                {[
                    { label: 'Total absences', value: absences.length, color: 'bg-red-50 text-red-700 border-red-100' },
                    { label: 'Présences', value: attendances.filter(a => a.status === 'present').length, color: 'bg-emerald-50 text-emerald-700 border-emerald-100' },
                    { label: 'Retards', value: attendances.filter(a => a.status === 'late').length, color: 'bg-amber-50 text-amber-700 border-amber-100' },
                ].map(s => (
                    <div key={s.label} className={`rounded-2xl p-4 text-center border ${s.color}`}>
                        <p className="text-3xl font-black">{s.value}</p>
                        <p className="text-xs font-semibold mt-1">{s.label}</p>
                    </div>
                ))}
            </div>
            {absences.length === 0 ? (
                <div className="bg-white rounded-2xl p-12 text-center border border-sky-100">
                    <div className="text-4xl mb-3">✅</div>
                    <p className="text-slate-500 font-semibold">Aucune absence enregistrée. Bravo !</p>
                </div>
            ) : (
                <div className="bg-white rounded-2xl border border-sky-100 shadow-sm overflow-hidden">
                    <table className="w-full text-sm">
                        <thead className="bg-sky-50 text-xs text-slate-500 uppercase tracking-wide">
                            <tr>
                                <th className="px-6 py-3 text-left">Date</th>
                                <th className="px-6 py-3 text-center">Statut</th>
                                <th className="px-6 py-3 text-right">Motif</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-sky-50">
                            {absences.map(a => (
                                <tr key={a.id} className="hover:bg-red-50/30 transition-colors">
                                    <td className="px-6 py-4 font-medium text-slate-700">
                                        {new Date(a.attendance_date).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <span className="px-3 py-1 bg-red-100 text-red-700 text-xs font-bold rounded-full">Absent(e)</span>
                                    </td>
                                    <td className="px-6 py-4 text-right text-slate-500 text-xs">{a.reason ?? 'Non justifié'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

/* ======= ONGLET DISCIPLINE ======= */
const TabDiscipline = ({ disciplineReports, correspondences }) => (
    <div className="space-y-6">
        <div>
            <h3 className="font-bold text-slate-700 mb-3 flex items-center gap-2"><span>🚩</span> Signalements disciplinaires</h3>
            {disciplineReports.length === 0 ? (
                <div className="bg-emerald-50 rounded-2xl p-6 text-center border border-emerald-100">
                    <p className="text-emerald-700 font-semibold">✅ Aucun incident disciplinaire à signaler.</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {disciplineReports.map(r => (
                        <div key={r.id} className="bg-white rounded-2xl p-5 border-l-4 border-orange-400 border border-orange-100 shadow-sm">
                            <div className="flex justify-between items-start">
                                <p className="font-bold text-slate-800">{r.behavior_type}</p>
                                <span className="text-xs text-slate-400">{r.created_at ? new Date(r.created_at).toLocaleDateString('fr-FR') : ''}</span>
                            </div>
                            <p className="text-sm text-slate-600 italic mt-1">"{r.description}"</p>
                        </div>
                    ))}
                </div>
            )}
        </div>
        <div>
            <h3 className="font-bold text-slate-700 mb-3 flex items-center gap-2"><span>📬</span> Correspondances</h3>
            {!correspondences || correspondences.length === 0 ? (
                <div className="bg-sky-50 rounded-2xl p-6 text-center border border-sky-100">
                    <p className="text-sky-600 text-sm">Aucune correspondance officielle.</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {correspondences.map(c => (
                        <div key={c.id} className="bg-white rounded-2xl p-5 border border-sky-100 shadow-sm">
                            <div className="flex justify-between items-center mb-2">
                                <p className="font-semibold text-slate-800">{c.subject}</p>
                                <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${c.status === 'acknowledged' ? 'bg-emerald-100 text-emerald-700' : c.status === 'sent' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-600'}`}>
                                    {c.status === 'acknowledged' ? 'Accusé reçu' : c.status === 'sent' ? 'Envoyé' : 'Brouillon'}
                                </span>
                            </div>
                            <p className="text-sm text-slate-600">{c.content}</p>
                            {c.status === 'sent' && (
                                <button
                                    onClick={() => router.post(route('portal.correspondence.acknowledge', c.id))}
                                    className="mt-3 text-xs bg-indigo-600 text-white px-4 py-1.5 rounded-lg hover:bg-indigo-500 transition-colors"
                                >
                                    Accuser réception
                                </button>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    </div>
);

/* ======= ONGLET FINANCES ======= */
const TabFinances = ({ student, financial }) => {
    const formatCfa = (n) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'XAF', maximumFractionDigits: 0 }).format(n ?? 0);
    const pct = financial.totalDue > 0 ? Math.min(100, Math.round((financial.totalPaid / financial.totalDue) * 100)) : 100;

    return (
        <div className="space-y-6">
            <div className="bg-white rounded-2xl p-6 border border-sky-100 shadow-sm">
                <h3 className="font-bold text-slate-700 mb-4">Situation financière</h3>
                <div className="flex items-center justify-between mb-2 text-sm">
                    <span className="text-slate-500">Progression du paiement</span>
                    <span className="font-bold text-slate-800">{pct}%</span>
                </div>
                <div className="h-3 bg-slate-100 rounded-full overflow-hidden mb-4">
                    <div className={`h-3 rounded-full transition-all duration-700 ${pct === 100 ? 'bg-emerald-400' : pct >= 50 ? 'bg-amber-400' : 'bg-red-400'}`} style={{ width: `${pct}%` }} />
                </div>
                <div className="grid grid-cols-3 gap-4">
                    {[
                        { label: 'Total dû', value: formatCfa(financial.totalDue), color: 'text-slate-800' },
                        { label: 'Payé', value: formatCfa(financial.totalPaid), color: 'text-emerald-600' },
                        { label: 'Reste', value: formatCfa(financial.remaining), color: financial.remaining > 0 ? 'text-red-600' : 'text-emerald-600' },
                    ].map(s => (
                        <div key={s.label} className="bg-sky-50 rounded-xl p-3 text-center">
                            <p className="text-xs text-slate-500 mb-1">{s.label}</p>
                            <p className={`font-bold text-sm ${s.color}`}>{s.value}</p>
                        </div>
                    ))}
                </div>
            </div>
            <div className="bg-white rounded-2xl p-6 border border-sky-100 shadow-sm">
                <h3 className="font-bold text-slate-700 mb-4">Historique des paiements</h3>
                {financial.payments && financial.payments.length > 0 ? (
                    <div className="space-y-3">
                        {financial.payments.map(p => (
                            <div key={p.id} className="flex items-center justify-between p-3 bg-sky-50 rounded-xl">
                                <div>
                                    <p className="text-sm font-semibold text-slate-800">{formatCfa(p.amount_paid)}</p>
                                    <p className="text-xs text-slate-500">{new Date(p.payment_date).toLocaleDateString('fr-FR')} · {p.payment_method}</p>
                                </div>
                                {p.reference && <span className="font-mono text-xs bg-slate-100 px-2 py-1 rounded text-slate-600">#{p.reference}</span>}
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-sm text-slate-500 text-center py-4">Aucun paiement enregistré.</p>
                )}
                {financial.remaining > 0 && (
                    <Link
                        href={route('portal.child.payment', student.id)}
                        className="mt-4 block w-full text-center py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-2xl transition-all shadow-sm hover:shadow-md"
                    >
                        💳 Effectuer un paiement
                    </Link>
                )}
            </div>
        </div>
    );
};

/* ======= ONGLET GEOLOCALISATION ======= */
const TabGeoloc = ({ student, schoolSettings }) => {
    const mapUrl = schoolSettings
        ? `https://www.openstreetmap.org/export/embed.html?bbox=${parseFloat(schoolSettings.longitude)-0.01}%2C${parseFloat(schoolSettings.latitude)-0.01}%2C${parseFloat(schoolSettings.longitude)+0.01}%2C${parseFloat(schoolSettings.latitude)+0.01}&layer=mapnik&marker=${schoolSettings.latitude}%2C${schoolSettings.longitude}`
        : null;

    return (
        <div className="space-y-4">
            <div className="bg-sky-50 rounded-2xl p-5 border border-sky-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h3 className="font-bold text-slate-800 text-base">📍 Position en temps réel</h3>
                    <p className="text-sm text-slate-650 mt-1">
                        Votre enfant <strong>{student.person.firstname}</strong> est actuellement localisé(e) au sein de l'établissement :
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                        🏢 {schoolSettings?.name} · {schoolSettings?.address}
                    </p>
                </div>
                <a
                    href={`https://www.google.com/maps?q=${schoolSettings?.latitude},${schoolSettings?.longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-4 py-2.5 rounded-xl transition-all shadow shrink-0"
                >
                    🗺️ Ouvrir Google Maps
                </a>
            </div>
            
            <div className="bg-white border border-sky-100 rounded-2xl overflow-hidden shadow-sm h-96 w-full animate-fade-in">
                {mapUrl ? (
                    <iframe
                        src={mapUrl}
                        width="100%"
                        height="100%"
                        className="border-0"
                        title="Géolocalisation de l'enfant"
                        loading="lazy"
                    />
                ) : (
                    <div className="flex items-center justify-center h-full text-slate-400">
                        <span>Coordonnées de l'école non configurées</span>
                    </div>
                )}
            </div>
        </div>
    );
};

/* ======= PAGE PRINCIPALE ======= */
export default function ChildDetails({ auth, student, financial, schoolSettings, trimesters, periods, unreadMessagesCount = 0 }) {
    const [tab, setTab] = useState('profil');
    const name = `${student.person.firstname} ${student.person.lastname}`;
    const initial = student.person.firstname.charAt(0).toUpperCase();

    const tabs = [
        { id: 'profil',    icon: '👤', label: 'Profil' },
        { id: 'notes',     icon: '📊', label: 'Notes' },
        { id: 'absences',  icon: '📅', label: 'Absences' },
        { id: 'discipline',icon: '🚩', label: 'Discipline' },
        { id: 'finances',  icon: '💰', label: 'Finances' },
        { id: 'geoloc',    icon: '📍', label: 'Géolocalisation' },
    ];

    return (
        <ParentLayout
            title={`Dossier de ${name}`}
            backHref={route('portal.dashboard')}
            backLabel="Ma Famille"
            unreadCount={unreadMessagesCount}
        >
            <Head title={`Dossier ${name}`} />

            {/* Bannière enfant */}
            <div className="bg-gradient-to-r from-indigo-600 to-sky-500 rounded-3xl p-6 mb-6 text-white shadow-xl shadow-indigo-500/20">
                <div className="flex items-center gap-5">
                    <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center text-3xl font-black backdrop-blur shrink-0">
                        {initial}
                    </div>
                    <div>
                        <h2 className="text-2xl font-black uppercase tracking-tight">{student.person.lastname} {student.person.firstname}</h2>
                        <p className="text-indigo-100">Classe : <strong>{student.current_class?.libelle ?? '—'}</strong> · Matricule : <code className="font-mono">{student.matricule}</code></p>
                    </div>
                </div>
            </div>

            {/* Onglets */}
            <div className="bg-white rounded-2xl border border-sky-100 shadow-sm overflow-hidden">
                <div className="flex border-b border-sky-100 overflow-x-auto">
                    {tabs.map(t => <Tab key={t.id} {...t} active={tab === t.id} onClick={setTab} />)}
                </div>
                <div className="p-6">
                    {tab === 'profil'    && <TabProfil student={student} />}
                    {tab === 'notes'     && <TabNotes grades={student.grades ?? []} trimesters={trimesters} periods={periods} />}
                    {tab === 'absences'  && <TabAbsences attendances={student.attendances ?? []} />}
                    {tab === 'discipline'&& <TabDiscipline disciplineReports={student.discipline_reports ?? []} correspondences={student.correspondences ?? []} />}
                    {tab === 'finances'  && <TabFinances student={student} financial={financial ?? { totalDue: 0, totalPaid: 0, remaining: 0, payments: [] }} />}
                    {tab === 'geoloc'    && <TabGeoloc student={student} schoolSettings={schoolSettings} />}
                </div>
            </div>
        </ParentLayout>
    );
}
