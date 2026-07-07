import { useState, useMemo } from 'react';
import { Head, useForm, router } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
    ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';
import ExpandableList from '@/Components/ExpandableList';
import Modal from '@/Components/Modal';

/**
 * Tableau de bord du gestionnaire de pharmacie.
 * Enregistre les incidents de santé et notifie les parents.
 */

const COLORS_PHARMA = {
    maladie:  '#ef4444',
    blessure: '#f97316',
    allergie: '#eab308',
    autre:    '#64748b',
};
const COLOR_LIST = Object.values(COLORS_PHARMA);

const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
        <div className="bg-white border border-emerald-100 rounded-xl shadow-lg p-3 text-xs">
            <p className="font-black text-gray-800 mb-1">{label}</p>
            {payload.map((p, i) => (
                <p key={i} style={{ color: p.color }} className="font-semibold">
                    {p.name}: <span className="font-black">{p.value}</span>
                </p>
            ))}
        </div>
    );
};

export default function PharmacyDashboard({
    auth,
    activities = [],
    stats = {},
    students = [],
    incidentsByMonth = [],
    incidentsByType  = [],
    incidentsByClass = [],
}) {
    const [showForm, setShowForm]   = useState(false);
    const [flash, setFlash]         = useState(null);
    const [activeChart, setActiveChart] = useState('month'); // 'month' | 'type' | 'class'
    const [selectedActivity, setSelectedActivity] = useState(null);
    const [activeMainTab, setActiveMainTab] = useState('dashboard');

    const { data, setData, post, processing, reset } = useForm({
        student_id:       '',
        incident_date:    new Date().toISOString().split('T')[0],
        incident_type:    '',
        description:      '',
        medication_given: '',
        notify_parent:    true,
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('pharmacy.activities.store'), {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                setShowForm(false);
                setFlash('✅ Incident enregistré. Les parents ont été notifiés dans leur messagerie.');
                setTimeout(() => setFlash(null), 5000);
            }
        });
    };

    const handleDelete = (id) => {
        if (!confirm('Supprimer cet incident ?')) return;
        router.delete(route('pharmacy.activities.destroy', id), { preserveScroll: true });
    };

    const typeColor = (type) => ({
        maladie:  'bg-red-100 text-red-700',
        blessure: 'bg-orange-100 text-orange-700',
        allergie: 'bg-yellow-100 text-yellow-700',
        autre:    'bg-slate-100 text-slate-600',
    }[type] || 'bg-slate-100 text-slate-600');

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <h2 className="font-black text-xl flex items-center gap-2">💊 Gestion de la Pharmacie</h2>
                    <div className="flex bg-white rounded-xl shadow-sm border border-emerald-100 overflow-hidden">
                        <button 
                            onClick={() => setActiveMainTab('dashboard')}
                            className={`px-4 py-2 text-sm font-bold transition-colors ${activeMainTab === 'dashboard' ? 'bg-emerald-600 text-white' : 'text-slate-600 hover:bg-emerald-50'}`}
                        >
                            📊 Tableau de bord
                        </button>
                        <button 
                            onClick={() => setActiveMainTab('history')}
                            className={`px-4 py-2 text-sm font-bold transition-colors ${activeMainTab === 'history' ? 'bg-emerald-600 text-white' : 'text-slate-600 hover:bg-emerald-50'}`}
                        >
                            📜 Historique
                        </button>
                    </div>
                </div>
            }
        >
            <Head title="Pharmacie — Tableau de Bord" />

            <div className="py-8 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">

                {flash && (
                    <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-5 py-3 rounded-2xl text-sm font-semibold flex items-center gap-2">
                        <span>🏥</span>{flash}
                    </div>
                )}

                {activeMainTab === 'dashboard' && (
                    <>
                        {/* Stats KPIs */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {[
                        { label: 'Total Incidents',    value: stats.total_incidents ?? 0,  icon: '📋', color: 'from-red-500 to-rose-500' },
                        { label: 'Ce Mois-ci',         value: stats.this_month ?? 0,        icon: '📅', color: 'from-sky-500 to-cyan-500' },
                        { label: 'Parents Notifiés',   value: stats.parents_notified ?? 0,  icon: '📨', color: 'from-emerald-500 to-teal-500' },
                    ].map(s => (
                        <div key={s.label} className={`bg-gradient-to-br ${s.color} rounded-2xl p-5 text-white shadow-lg`}>
                            <div className="text-3xl mb-2">{s.icon}</div>
                            <p className="text-3xl font-black">{s.value}</p>
                            <p className="text-sm opacity-80 mt-1">{s.label}</p>
                        </div>
                    ))}
                </div>

                {/* ── Charts Section ── */}
                {activities.length > 0 && (
                    <div className="bg-white rounded-3xl border border-emerald-100 p-6 shadow-sm space-y-5">
                        <div className="flex items-center justify-between flex-wrap gap-3">
                            <h3 className="font-black text-slate-800 text-sm uppercase tracking-wider flex items-center gap-2">
                                <span className="w-2.5 h-2.5 rounded-full bg-red-500"></span>
                                Statistiques des Incidents de Santé
                            </h3>
                            {/* Tab switcher */}
                            <div className="flex rounded-xl overflow-hidden border border-emerald-100 text-xs font-bold">
                                {[
                                    { key: 'month', label: '📅 Par Mois' },
                                    { key: 'type',  label: '🦠 Par Type' },
                                    { key: 'class', label: '🏫 Par Classe' },
                                ].map(tab => (
                                    <button
                                        key={tab.key}
                                        onClick={() => setActiveChart(tab.key)}
                                        className={`px-4 py-2 transition-colors ${activeChart === tab.key ? 'bg-emerald-600 text-white' : 'bg-white text-gray-500 hover:bg-emerald-50'}`}
                                    >
                                        {tab.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Chart 1 : Incidents par mois – barres empilées par type */}
                        {activeChart === 'month' && (
                            <div className="h-72">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={incidentsByMonth} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#d1fae5" vertical={false} />
                                        <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#6b7280' }} tickLine={false} />
                                        <YAxis tick={{ fontSize: 10, fill: '#6b7280' }} tickLine={false} axisLine={false} allowDecimals={false} />
                                        <Tooltip content={<CustomTooltip />} />
                                        <Legend wrapperStyle={{ fontSize: '11px' }} />
                                        <Bar dataKey="maladie"  name="Maladie"  stackId="a" fill={COLORS_PHARMA.maladie}  />
                                        <Bar dataKey="blessure" name="Blessure" stackId="a" fill={COLORS_PHARMA.blessure} />
                                        <Bar dataKey="allergie" name="Allergie" stackId="a" fill={COLORS_PHARMA.allergie} />
                                        <Bar dataKey="autre"    name="Autre"    stackId="a" fill={COLORS_PHARMA.autre}    radius={[4, 4, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                                <p className="text-center text-[10px] text-gray-400 mt-2 italic">Incidents de santé enregistrés par mois et par type (barres empilées)</p>
                            </div>
                        )}

                        {/* Chart 2 : Distribution par type (camembert + barre horizontale) */}
                        {activeChart === 'type' && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Pie */}
                                <div className="h-64">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie
                                                data={incidentsByType}
                                                dataKey="count"
                                                nameKey="type"
                                                cx="50%"
                                                cy="50%"
                                                innerRadius={55}
                                                outerRadius={85}
                                                paddingAngle={4}
                                                label={({ type, percent }) => `${type} ${(percent * 100).toFixed(0)}%`}
                                                labelLine={false}
                                            >
                                                {incidentsByType.map((_, i) => (
                                                    <Cell key={i} fill={COLOR_LIST[i % COLOR_LIST.length]} />
                                                ))}
                                            </Pie>
                                            <Tooltip formatter={(v, n) => [v, n]} />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                                {/* Liste détaillée */}
                                <div className="space-y-3 self-center">
                                    <p className="text-xs font-black text-gray-700 uppercase tracking-wider mb-2">Classement des cas</p>
                                    {incidentsByType.map((item, i) => (
                                        <div key={i} className="flex items-center gap-3">
                                            <span className="w-3 h-3 rounded-full shrink-0" style={{ background: COLOR_LIST[i % COLOR_LIST.length] }}></span>
                                            <div className="flex-1">
                                                <div className="flex justify-between text-xs font-bold text-gray-700 mb-1">
                                                    <span>{item.type}</span>
                                                    <span>{item.count} cas</span>
                                                </div>
                                                <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                                    <div
                                                        className="h-full rounded-full"
                                                        style={{
                                                            width: `${(item.count / (incidentsByType[0]?.count || 1)) * 100}%`,
                                                            background: COLOR_LIST[i % COLOR_LIST.length]
                                                        }}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Chart 3 : Incidents par classe */}
                        {activeChart === 'class' && (
                            incidentsByClass.length === 0 ? (
                                <div className="h-72 flex flex-col items-center justify-center text-gray-400 italic text-sm gap-2">
                                    <span className="text-3xl">🏫</span>
                                    Aucun incident associé à un élève d'une classe connue.
                                </div>
                            ) : (
                                <div className="h-72">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={incidentsByClass} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#d1fae5" vertical={false} />
                                            <XAxis dataKey="class" tick={{ fontSize: 10, fill: '#6b7280' }} tickLine={false} />
                                            <YAxis tick={{ fontSize: 10, fill: '#6b7280' }} tickLine={false} axisLine={false} allowDecimals={false} />
                                            <Tooltip content={<CustomTooltip />} />
                                            <Legend wrapperStyle={{ fontSize: '11px' }} />
                                            <Bar dataKey="maladie"  name="Maladie"  stackId="b" fill={COLORS_PHARMA.maladie}  />
                                            <Bar dataKey="blessure" name="Blessure" stackId="b" fill={COLORS_PHARMA.blessure} />
                                            <Bar dataKey="allergie" name="Allergie" stackId="b" fill={COLORS_PHARMA.allergie} />
                                            <Bar dataKey="autre"    name="Autre"    stackId="b" fill={COLORS_PHARMA.autre}    radius={[4, 4, 0, 0]} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                    <p className="text-center text-[10px] text-gray-400 mt-2 italic">Incidents de santé par classe (barres empilées par type)</p>
                                </div>
                            )
                        )}
                    </div>
                )}
                </>
                )}

                {activeMainTab === 'history' && (
                <div className="bg-white rounded-3xl border border-emerald-100 shadow-sm p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="font-bold text-slate-800 text-lg">📝 Registre des Incidents</h3>
                        <button
                            onClick={() => setShowForm(!showForm)}
                            className="bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold px-4 py-2 rounded-xl transition-all shadow"
                        >
                            {showForm ? '✕ Fermer' : '+ Nouvel Incident'}
                        </button>
                    </div>

                    {/* Formulaire */}
                    {showForm && (
                        <form onSubmit={handleSubmit} className="bg-emerald-50 rounded-2xl p-5 mb-5 space-y-4 border border-emerald-100">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="text-sm font-semibold text-slate-700 mb-1 block">Élève concerné</label>
                                    <select value={data.student_id}
                                        onChange={e => setData('student_id', e.target.value)}
                                        className="w-full rounded-xl border border-emerald-200 text-sm px-3 py-2"
                                    >
                                        <option value="">— Aucun / Incident général —</option>
                                        {students.map(s => (
                                            <option key={s.id} value={s.id}>
                                                {s.person?.lastname} {s.person?.firstname}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="text-sm font-semibold text-slate-700 mb-1 block">Date *</label>
                                    <input type="date" value={data.incident_date}
                                        onChange={e => setData('incident_date', e.target.value)}
                                        className="w-full rounded-xl border border-emerald-200 text-sm px-3 py-2"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="text-sm font-semibold text-slate-700 mb-1 block">Type d'incident *</label>
                                    <select value={data.incident_type}
                                        onChange={e => setData('incident_type', e.target.value)}
                                        className="w-full rounded-xl border border-emerald-200 text-sm px-3 py-2"
                                        required
                                    >
                                        <option value="">— Sélectionner —</option>
                                        <option value="maladie">🤒 Maladie</option>
                                        <option value="blessure">🩹 Blessure</option>
                                        <option value="allergie">🌿 Allergie</option>
                                        <option value="autre">🔹 Autre</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="text-sm font-semibold text-slate-700 mb-1 block">Médicament(s) administré(s)</label>
                                    <input type="text" value={data.medication_given}
                                        onChange={e => setData('medication_given', e.target.value)}
                                        placeholder="Ex: Paracétamol 500mg, Doliprane..."
                                        className="w-full rounded-xl border border-emerald-200 text-sm px-3 py-2"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="text-sm font-semibold text-slate-700 mb-1 block">Description *</label>
                                <textarea rows={3} value={data.description}
                                    onChange={e => setData('description', e.target.value)}
                                    placeholder="Décrivez l'incident en détail..."
                                    className="w-full rounded-xl border border-emerald-200 text-sm px-3 py-2 resize-none"
                                    required
                                />
                            </div>
                            <label className="flex items-center gap-3 cursor-pointer">
                                <input type="checkbox" checked={data.notify_parent}
                                    onChange={e => setData('notify_parent', e.target.checked)}
                                    className="w-4 h-4 rounded text-emerald-600"
                                />
                                <span className="text-sm font-semibold text-slate-700">
                                    📨 Notifier les parents dans leur messagerie
                                </span>
                            </label>
                            <button type="submit" disabled={processing}
                                className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold px-6 py-2.5 rounded-xl transition-all shadow"
                            >
                                {processing ? '⏳ Enregistrement...' : '💾 Enregistrer l\'incident'}
                            </button>
                        </form>
                    )}

                    {/* Liste des incidents */}
                    {activities.length === 0 ? (
                        <div className="text-center py-12">
                            <div className="text-5xl mb-3 opacity-30">💊</div>
                            <p className="text-slate-500">Aucun incident enregistré pour l'instant.</p>
                        </div>
                    ) : (
                        <ExpandableList
                            data={activities}
                            limit={10}
                            renderList={(visibleActivities) => (
                                <div className="space-y-3">
                                    {visibleActivities.map(a => (
                                        <div key={a.id} className="bg-white rounded-2xl border border-slate-100 p-4 hover:border-emerald-200 transition-colors shadow-sm">
                                            <div className="flex items-start justify-between gap-4">
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                                                        <span className={`text-xs px-2.5 py-1 rounded-full font-bold ${typeColor(a.incident_type)}`}>
                                                            {a.incident_type}
                                                        </span>
                                                        {a.student?.currentClass && (
                                                            <span className="text-xs px-2 py-0.5 bg-blue-50 text-blue-700 rounded-full font-semibold">
                                                                🏫 {a.student.currentClass.libelle}
                                                            </span>
                                                        )}
                                                        {a.parent_notified && (
                                                            <span className="text-xs px-2 py-0.5 bg-emerald-100 text-emerald-700 rounded-full font-semibold">
                                                                ✅ Parents notifiés
                                                            </span>
                                                        )}
                                                        <span className="text-xs text-slate-400 ml-auto">
                                                            {new Date(a.incident_date).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'long' })}
                                                        </span>
                                                    </div>
                                                    {a.student && (
                                                        <p className="font-bold text-slate-800 text-sm">
                                                            👤 {a.student.person?.lastname} {a.student.person?.firstname}
                                                        </p>
                                                    )}
                                                    <p className="text-sm text-slate-600 mt-1">{a.description}</p>
                                                    {a.medication_given && (
                                                        <p className="text-xs text-slate-500 mt-1">
                                                            💊 {a.medication_given}
                                                        </p>
                                                    )}
                                                </div>
                                                <div className="flex flex-col gap-2 shrink-0">
                                                    <button
                                                        onClick={() => setSelectedActivity(a)}
                                                        className="text-blue-400 hover:text-blue-600 transition-colors p-1 rounded bg-blue-50"
                                                        title="Voir les détails"
                                                    >👁️</button>
                                                    <button
                                                        onClick={() => handleDelete(a.id)}
                                                        className="text-red-300 hover:text-red-500 transition-colors p-1 rounded bg-red-50"
                                                        title="Supprimer"
                                                    >🗑️</button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        />
                    )}
                </div>
                )}
            </div>

            {/* Modal des détails de l'activité */}
            <Modal show={!!selectedActivity} onClose={() => setSelectedActivity(null)} maxWidth="md">
                {selectedActivity && (
                    <div className="p-6">
                        <h2 className="text-lg font-bold mb-1 border-b border-emerald-100 pb-3 flex items-center gap-2">
                            <span className="text-2xl">💊</span> Détails de l'incident
                        </h2>
                        
                        <div className="space-y-4 mt-4 text-sm">
                            <div>
                                <span className="font-semibold text-slate-500 block text-xs uppercase tracking-wider">Date</span>
                                <span className="font-medium text-slate-800">{new Date(selectedActivity.incident_date).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</span>
                            </div>
                            
                            <div>
                                <span className="font-semibold text-slate-500 block text-xs uppercase tracking-wider">Type d'incident</span>
                                <span className={`inline-block mt-1 text-xs px-2.5 py-1 rounded-full font-bold ${typeColor(selectedActivity.incident_type)}`}>
                                    {selectedActivity.incident_type}
                                </span>
                            </div>

                            {selectedActivity.student && (
                                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                                    <span className="font-semibold text-slate-500 block text-xs uppercase tracking-wider mb-2">Élève concerné</span>
                                    <p className="font-bold text-slate-800">
                                        👤 {selectedActivity.student.person?.lastname} {selectedActivity.student.person?.firstname}
                                    </p>
                                    {selectedActivity.student.currentClass && (
                                        <p className="text-xs text-slate-500 mt-1">🏫 {selectedActivity.student.currentClass.libelle}</p>
                                    )}
                                </div>
                            )}

                            <div>
                                <span className="font-semibold text-slate-500 block text-xs uppercase tracking-wider">Description</span>
                                <p className="text-slate-700 bg-emerald-50/50 p-3 rounded-xl border border-emerald-50 mt-1">
                                    {selectedActivity.description}
                                </p>
                            </div>

                            {selectedActivity.medication_given && (
                                <div>
                                    <span className="font-semibold text-slate-500 block text-xs uppercase tracking-wider">Médicament(s) administré(s)</span>
                                    <p className="text-slate-700 font-medium">💊 {selectedActivity.medication_given}</p>
                                </div>
                            )}

                            {selectedActivity.student?.parents && selectedActivity.student.parents.length > 0 && (
                                <div className="mt-6 pt-4 border-t border-emerald-100">
                                    <span className="font-semibold text-slate-500 block text-xs uppercase tracking-wider mb-3">📞 Contacts Parents</span>
                                    <div className="space-y-3">
                                        {selectedActivity.student.parents.map((parent, i) => (
                                            <div key={i} className="bg-slate-50 p-3 rounded-xl border border-slate-100 flex flex-col gap-1 text-xs">
                                                <div className="font-bold text-slate-800 flex justify-between">
                                                    <span>{parent.person?.firstname} {parent.person?.lastname}</span>
                                                    <span className="text-emerald-600">{parent.is_tutor ? 'Tuteur' : 'Parent'}</span>
                                                </div>
                                                <div className="flex gap-4 mt-1">
                                                    {parent.person?.phone && <a href={`tel:${parent.person.phone}`} className="text-emerald-600 hover:underline">📱 {parent.person.phone}</a>}
                                                    {(parent.person?.user?.email || parent.person?.email) && <a href={`mailto:${parent.person?.user?.email || parent.person?.email}`} className="text-emerald-600 hover:underline">✉️ Email</a>}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="mt-6 flex justify-end">
                            <button
                                onClick={() => setSelectedActivity(null)}
                                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-sm font-bold transition-colors"
                            >
                                Fermer
                            </button>
                        </div>
                    </div>
                )}
            </Modal>
        </AuthenticatedLayout>
    );
}
