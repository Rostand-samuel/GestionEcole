import { useState } from 'react';
import { Head, useForm, router } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
    ResponsiveContainer, LineChart, Line, Cell
} from 'recharts';
import ExpandableList from '@/Components/ExpandableList';
import Modal from '@/Components/Modal';

const formatCfa = (n) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'XAF', maximumFractionDigits: 0 }).format(n ?? 0);

const COLORS = ['#f59e0b', '#fb923c', '#f87171', '#a78bfa', '#34d399', '#60a5fa', '#f472b6', '#94a3b8', '#4ade80', '#e879f9'];

const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
        <div className="bg-white border border-orange-100 rounded-xl shadow-lg p-3 text-xs">
            <p className="font-black text-gray-800 mb-1">{label}</p>
            {payload.map((p, i) => (
                <p key={i} style={{ color: p.color }} className="font-semibold">
                    {p.name}: <span className="font-black">{typeof p.value === 'number' && p.name.includes('CFA') ? formatCfa(p.value) : p.value}</span>
                </p>
            ))}
        </div>
    );
};

export default function CanteenDashboard({
    auth,
    activities = [],
    stats = {},
    manager,
    mensByMonth = [],
    topMenus = [],
    menusByClass = [],
    classesList = [],
}) {
    const [showForm, setShowForm] = useState(false);
    const [flash, setFlash] = useState(null);
    const [activeChart, setActiveChart] = useState('month'); // 'month' | 'menus' | 'class'
    const [selectedActivity, setSelectedActivity] = useState(null);
    const [activeMainTab, setActiveMainTab] = useState('dashboard');

    const { data, setData, post, processing, reset, errors } = useForm({
        activity_date:         new Date().toISOString().split('T')[0],
        class_id:              '',
        menu:                  '',
        total_students_served: '',
        total_revenue:         '',
        notes:                 '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('canteen.activities.store'), {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                setShowForm(false);
                setFlash('✅ Activité enregistrée avec succès !');
                setTimeout(() => setFlash(null), 4000);
            }
        });
    };

    const handleDelete = (id) => {
        if (!confirm('Supprimer cette activité ?')) return;
        router.delete(route('canteen.activities.destroy', id), { preserveScroll: true });
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-center justify-between flex-1">
                        <h2 className="font-black text-xl flex items-center gap-2">🍽️ Gestion de la Cantine</h2>
                        <span className="text-sm text-gray-500 hidden sm:block">Gestionnaire : {manager?.username}</span>
                    </div>
                    <div className="flex bg-white rounded-xl shadow-sm border border-orange-100 overflow-hidden shrink-0">
                        <button 
                            onClick={() => setActiveMainTab('dashboard')}
                            className={`px-4 py-2 text-sm font-bold transition-colors ${activeMainTab === 'dashboard' ? 'bg-orange-500 text-white' : 'text-slate-600 hover:bg-orange-50'}`}
                        >
                            📊 Tableau de bord
                        </button>
                        <button 
                            onClick={() => setActiveMainTab('history')}
                            className={`px-4 py-2 text-sm font-bold transition-colors ${activeMainTab === 'history' ? 'bg-orange-500 text-white' : 'text-slate-600 hover:bg-orange-50'}`}
                        >
                            📜 Historique
                        </button>
                    </div>
                </div>
            }
        >
            <Head title="Cantine — Tableau de Bord" />

            <div className="py-8 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">

                {/* Flash */}
                {flash && (
                    <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-5 py-3 rounded-2xl text-sm font-semibold">
                        {flash}
                    </div>
                )}

                {activeMainTab === 'dashboard' && (
                    <>
                        {/* Stats KPIs */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                        { label: 'Total Activités',       value: stats.total_activities ?? 0,           icon: '📋', color: 'from-violet-500 to-indigo-500' },
                        { label: 'Élèves Servis (total)', value: stats.total_served ?? 0,               icon: '👨‍🍳', color: 'from-amber-500 to-orange-500' },
                        { label: 'Ce Mois-ci',            value: stats.this_month_served ?? 0,          icon: '📅', color: 'from-sky-500 to-cyan-500' },
                        { label: 'Recettes Totales',      value: formatCfa(stats.total_revenue),        icon: '💰', color: 'from-emerald-500 to-teal-500' },
                    ].map(s => (
                        <div key={s.label} className={`bg-gradient-to-br ${s.color} rounded-2xl p-5 text-white shadow-lg`}>
                            <div className="text-3xl mb-2">{s.icon}</div>
                            <p className="text-2xl font-black">{s.value}</p>
                            <p className="text-sm opacity-80 mt-1">{s.label}</p>
                        </div>
                    ))}
                </div>

                {/* ── Charts Section ── */}
                {activities.length > 0 && (
                    <div className="bg-white rounded-3xl border border-orange-100 p-6 shadow-sm space-y-5">
                        <div className="flex items-center justify-between flex-wrap gap-3">
                            <h3 className="font-black text-slate-800 text-sm uppercase tracking-wider flex items-center gap-2">
                                <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                                Statistiques Analytiques
                            </h3>
                            {/* Tab switcher */}
                            <div className="flex rounded-xl overflow-hidden border border-orange-100 text-xs font-bold">
                                {[
                                    { key: 'month',  label: '📅 Par Mois' },
                                    { key: 'menus',  label: '🍛 Menus Populaires' },
                                    { key: 'class',  label: '🏫 Par Classe' },
                                ].map(tab => (
                                    <button
                                        key={tab.key}
                                        onClick={() => setActiveChart(tab.key)}
                                        className={`px-4 py-2 transition-colors ${activeChart === tab.key ? 'bg-amber-500 text-white' : 'bg-white text-gray-500 hover:bg-orange-50'}`}
                                    >
                                        {tab.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Chart 1 : Par mois */}
                        {activeChart === 'month' && (
                            <div className="h-72">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={mensByMonth} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#fef3c7" vertical={false} />
                                        <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#6b7280' }} tickLine={false} />
                                        <YAxis tick={{ fontSize: 10, fill: '#6b7280' }} tickLine={false} axisLine={false} />
                                        <Tooltip content={<CustomTooltip />} />
                                        <Legend wrapperStyle={{ fontSize: '11px' }} />
                                        <Bar dataKey="served" name="Élèves servis" fill="#f59e0b" radius={[4, 4, 0, 0]} maxBarSize={40} />
                                        <Bar dataKey="count"  name="Nb d'activités"  fill="#fed7aa" radius={[4, 4, 0, 0]} maxBarSize={40} />
                                    </BarChart>
                                </ResponsiveContainer>
                                <p className="text-center text-[10px] text-gray-400 mt-2 italic">Évolution mensuelle des élèves servis à la cantine</p>
                            </div>
                        )}

                        {/* Chart 2 : Menus populaires */}
                        {activeChart === 'menus' && (
                            topMenus.length === 0 ? (
                                <div className="h-72 flex items-center justify-center text-gray-400 italic text-sm">
                                    Aucun menu enregistré. Commencez par ajouter des activités avec un menu.
                                </div>
                            ) : (
                                <div className="h-72">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart
                                            data={topMenus}
                                            layout="vertical"
                                            margin={{ top: 5, right: 30, left: 10, bottom: 5 }}
                                        >
                                            <CartesianGrid strokeDasharray="3 3" stroke="#fef3c7" horizontal={false} />
                                            <XAxis type="number" tick={{ fontSize: 10, fill: '#6b7280' }} tickLine={false} axisLine={false} />
                                            <YAxis dataKey="menu" type="category" tick={{ fontSize: 10, fill: '#374151' }} width={130} />
                                            <Tooltip content={<CustomTooltip />} />
                                            <Bar dataKey="times" name="Fois servi" radius={[0, 4, 4, 0]} maxBarSize={22}>
                                                {topMenus.map((_, i) => (
                                                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                                                ))}
                                            </Bar>
                                        </BarChart>
                                    </ResponsiveContainer>
                                    <p className="text-center text-[10px] text-gray-400 mt-2 italic">Top {topMenus.length} menus les plus fréquemment servis</p>
                                </div>
                            )
                        )}

                        {/* Chart 3 : Par classe */}
                        {activeChart === 'class' && (
                            menusByClass.length === 0 ? (
                                <div className="h-72 flex flex-col items-center justify-center text-gray-400 italic text-sm gap-2">
                                    <span className="text-3xl">🏫</span>
                                    Aucune activité liée à une classe spécifique.<br/>
                                    <span className="text-xs">Sélectionnez une classe lors de l'ajout d'une activité.</span>
                                </div>
                            ) : (
                                <div className="h-72">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={menusByClass} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#fef3c7" vertical={false} />
                                            <XAxis dataKey="class" tick={{ fontSize: 10, fill: '#6b7280' }} tickLine={false} />
                                            <YAxis tick={{ fontSize: 10, fill: '#6b7280' }} tickLine={false} axisLine={false} />
                                            <Tooltip content={<CustomTooltip />} />
                                            <Legend wrapperStyle={{ fontSize: '11px' }} />
                                            <Bar dataKey="served" name="Élèves servis" fill="#f97316" radius={[4, 4, 0, 0]} maxBarSize={40} />
                                            <Bar dataKey="count"  name="Nb d'activités"  fill="#fed7aa" radius={[4, 4, 0, 0]} maxBarSize={40} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                    <p className="text-center text-[10px] text-gray-400 mt-2 italic">Élèves servis par classe</p>
                                </div>
                            )
                        )}
                    </div>
                )}
                </>
                )}

                {activeMainTab === 'history' && (
                <div className="bg-white rounded-3xl border border-orange-100 shadow-sm p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="font-bold text-slate-800 text-lg">📝 Activités Journalières</h3>
                        <button
                            onClick={() => setShowForm(!showForm)}
                            className="bg-orange-500 hover:bg-orange-400 text-white text-sm font-bold px-4 py-2 rounded-xl transition-all shadow"
                        >
                            {showForm ? '✕ Fermer' : '+ Nouvelle Activité'}
                        </button>
                    </div>

                    {/* Formulaire */}
                    {showForm && (
                        <form onSubmit={handleSubmit} className="bg-orange-50 rounded-2xl p-5 mb-5 space-y-4 border border-orange-100">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="text-sm font-semibold text-slate-700 mb-1 block">Date *</label>
                                    <input type="date" value={data.activity_date}
                                        onChange={e => setData('activity_date', e.target.value)}
                                        className="w-full rounded-xl border border-orange-200 text-sm px-3 py-2"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="text-sm font-semibold text-slate-700 mb-1 block">🏫 Classe concernée</label>
                                    <select
                                        value={data.class_id}
                                        onChange={e => setData('class_id', e.target.value)}
                                        className="w-full rounded-xl border border-orange-200 text-sm px-3 py-2"
                                    >
                                        <option value="">— Toutes les classes / Global —</option>
                                        {classesList.map(c => (
                                            <option key={c.id} value={c.id}>{c.libelle}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="text-sm font-semibold text-slate-700 mb-1 block">Élèves servis *</label>
                                    <input type="number" min="0" value={data.total_students_served}
                                        onChange={e => setData('total_students_served', e.target.value)}
                                        placeholder="Ex: 245"
                                        className="w-full rounded-xl border border-orange-200 text-sm px-3 py-2"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="text-sm font-semibold text-slate-700 mb-1 block">Recettes (FCFA)</label>
                                    <input type="number" min="0" step="50" value={data.total_revenue}
                                        onChange={e => setData('total_revenue', e.target.value)}
                                        placeholder="Ex: 122500"
                                        className="w-full rounded-xl border border-orange-200 text-sm px-3 py-2"
                                    />
                                </div>
                                <div className="md:col-span-2">
                                    <label className="text-sm font-semibold text-slate-700 mb-1 block">🍛 Menu du jour</label>
                                    <input type="text" value={data.menu}
                                        onChange={e => setData('menu', e.target.value)}
                                        placeholder="Ex: Riz sauce tomate, fruit, eau"
                                        className="w-full rounded-xl border border-orange-200 text-sm px-3 py-2"
                                    />
                                    <p className="text-[10px] text-gray-400 mt-1">⚡ Soyez précis : ce champ alimente les graphiques des menus populaires.</p>
                                </div>
                            </div>
                            <div>
                                <label className="text-sm font-semibold text-slate-700 mb-1 block">Notes / Observations</label>
                                <textarea rows={2} value={data.notes}
                                    onChange={e => setData('notes', e.target.value)}
                                    placeholder="Incidents, remarques..."
                                    className="w-full rounded-xl border border-orange-200 text-sm px-3 py-2 resize-none"
                                />
                            </div>
                            <button type="submit" disabled={processing}
                                className="bg-orange-500 hover:bg-orange-400 disabled:opacity-50 text-white font-bold px-6 py-2.5 rounded-xl transition-all shadow"
                            >
                                {processing ? '⏳ Enregistrement...' : '💾 Enregistrer'}
                            </button>
                        </form>
                    )}

                    {/* Table des activités */}
                    {activities.length === 0 ? (
                        <div className="text-center py-12">
                            <div className="text-5xl mb-3 opacity-30">🍽️</div>
                            <p className="text-slate-500">Aucune activité enregistrée pour l'instant.</p>
                        </div>
                    ) : (
                        <ExpandableList
                            data={activities}
                            limit={10}
                            renderList={(visibleActivities) => (
                                <table className="w-full text-sm">
                                    <thead className="bg-orange-50 text-xs text-slate-500 uppercase tracking-wide">
                                        <tr>
                                            <th className="px-4 py-3 text-left">Date</th>
                                            <th className="px-4 py-3 text-left">Classe</th>
                                            <th className="px-4 py-3 text-center">Élèves Servis</th>
                                            <th className="px-4 py-3 text-center">Recettes</th>
                                            <th className="px-4 py-3 text-left">Menu</th>
                                            <th className="px-4 py-3 text-center">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-orange-50">
                                        {visibleActivities.map(a => (
                                            <tr key={a.id} className="hover:bg-orange-50/50 transition-colors">
                                                <td className="px-4 py-3 font-semibold text-slate-700">
                                                    {new Date(a.activity_date).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })}
                                                </td>
                                                <td className="px-4 py-3 text-slate-500 text-xs">
                                                    {a.class_id ? (
                                                        <span className="bg-orange-100 text-orange-700 font-bold px-2 py-0.5 rounded-full text-[10px]">
                                                            {a.target_class?.libelle ?? `Classe #${a.class_id}`}
                                                        </span>
                                                    ) : (
                                                        <span className="text-gray-400 italic text-[10px]">Global</span>
                                                    )}
                                                </td>
                                                <td className="px-4 py-3 text-center">
                                                    <span className="bg-amber-100 text-amber-800 font-bold px-3 py-1 rounded-full text-xs">
                                                        {a.total_students_served} élève(s)
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3 text-center font-semibold text-emerald-700">
                                                    {formatCfa(a.total_revenue)}
                                                </td>
                                                <td className="px-4 py-3 text-slate-600 max-w-xs truncate">{a.menu || '—'}</td>
                                                <td className="px-4 py-3 text-center flex justify-center gap-2">
                                                    <button
                                                        onClick={() => setSelectedActivity(a)}
                                                        className="text-blue-400 hover:text-blue-600 transition-colors p-1 rounded bg-blue-50"
                                                        title="Voir les détails"
                                                    >👁️</button>
                                                    <button
                                                        onClick={() => handleDelete(a.id)}
                                                        className="text-red-400 hover:text-red-600 transition-colors p-1 rounded bg-red-50"
                                                        title="Supprimer"
                                                    >🗑️</button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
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
                        <h2 className="text-lg font-bold mb-1 border-b border-orange-100 pb-3 flex items-center gap-2">
                            <span className="text-2xl">🍽️</span> Détails de l'activité
                        </h2>
                        
                        <div className="space-y-4 mt-4 text-sm">
                            <div>
                                <span className="font-semibold text-slate-500 block text-xs uppercase tracking-wider">Date</span>
                                <span className="font-medium text-slate-800">{new Date(selectedActivity.activity_date).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</span>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <span className="font-semibold text-slate-500 block text-xs uppercase tracking-wider">Classe</span>
                                    <span className="font-bold text-slate-800">
                                        {selectedActivity.class_id ? selectedActivity.target_class?.libelle || `Classe #${selectedActivity.class_id}` : 'Global'}
                                    </span>
                                </div>
                                <div>
                                    <span className="font-semibold text-slate-500 block text-xs uppercase tracking-wider">Élèves servis</span>
                                    <span className="font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-lg border border-amber-100">
                                        {selectedActivity.total_students_served}
                                    </span>
                                </div>
                            </div>

                            <div>
                                <span className="font-semibold text-slate-500 block text-xs uppercase tracking-wider">Menu</span>
                                <p className="text-slate-800 font-medium bg-slate-50 p-2.5 rounded-xl border border-slate-100 mt-1">
                                    {selectedActivity.menu || <span className="italic text-slate-400">Non précisé</span>}
                                </p>
                            </div>

                            <div>
                                <span className="font-semibold text-slate-500 block text-xs uppercase tracking-wider">Recettes</span>
                                <span className="font-bold text-emerald-600 text-lg">
                                    {formatCfa(selectedActivity.total_revenue)}
                                </span>
                            </div>

                            {selectedActivity.notes && (
                                <div>
                                    <span className="font-semibold text-slate-500 block text-xs uppercase tracking-wider">Notes / Observations</span>
                                    <p className="text-slate-700 bg-orange-50/50 p-3 rounded-xl border border-orange-100 mt-1">
                                        {selectedActivity.notes}
                                    </p>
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
