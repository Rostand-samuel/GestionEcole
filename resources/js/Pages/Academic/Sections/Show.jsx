import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';

export default function Show({ auth, section }) {
    const activeClasses   = section.classes?.filter(c => c.is_active) ?? [];
    const inactiveClasses = section.classes?.filter(c => !c.is_active) ?? [];

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={
                <div className="flex items-center gap-3">
                    <Link
                        href={route('admin.sections.index')}
                        className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all"
                        title="Retour aux sections"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                        </svg>
                    </Link>
                    <div>
                        <h2 className="font-black text-xl text-slate-800 leading-tight">
                            {section.libelle}
                        </h2>
                        <p className="text-sm text-slate-400 font-medium">{section.description}</p>
                    </div>
                </div>
            }
        >
            <Head title={`Section — ${section.libelle}`} />

            <div className="py-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">

                {/* Statistiques rapides */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {[
                        {
                            label: 'Salles au total',
                            value: section.classes?.length ?? 0,
                            icon: '🏫',
                            color: 'from-violet-500 to-indigo-500',
                        },
                        {
                            label: 'Salles actives',
                            value: activeClasses.length,
                            icon: '✅',
                            color: 'from-emerald-500 to-teal-500',
                        },
                        {
                            label: 'Salles désactivées',
                            value: inactiveClasses.length,
                            icon: '⏸️',
                            color: 'from-slate-400 to-slate-500',
                        },
                    ].map(stat => (
                        <div key={stat.label} className={`bg-gradient-to-br ${stat.color} rounded-2xl p-5 text-white shadow-lg`}>
                            <div className="text-3xl mb-2">{stat.icon}</div>
                            <p className="text-3xl font-black">{stat.value}</p>
                            <p className="text-sm opacity-80 mt-1 font-semibold">{stat.label}</p>
                        </div>
                    ))}
                </div>

                {/* Table des salles actives */}
                <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
                    <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                        <h3 className="font-black text-slate-800 text-base flex items-center gap-2">
                            🟢 Salles Actives
                            <span className="bg-emerald-100 text-emerald-700 text-xs font-bold px-2 py-0.5 rounded-full ml-1">
                                {activeClasses.length}
                            </span>
                        </h3>
                    </div>

                    {activeClasses.length === 0 ? (
                        <div className="p-16 text-center">
                            <div className="text-5xl mb-4 opacity-30">🏫</div>
                            <p className="text-slate-400 font-medium">Aucune salle active dans cette section.</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="bg-slate-50 border-b border-slate-100 text-xs text-slate-500 uppercase tracking-wider">
                                        <th className="px-6 py-3 text-left font-semibold">#</th>
                                        <th className="px-6 py-3 text-left font-semibold">Libellé</th>
                                        <th className="px-6 py-3 text-left font-semibold">Niveau</th>
                                        <th className="px-6 py-3 text-left font-semibold">Code</th>
                                        <th className="px-6 py-3 text-center font-semibold">Statut</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50">
                                    {activeClasses.map((cls, idx) => (
                                        <tr key={cls.id} className="hover:bg-slate-50/60 transition-colors">
                                            <td className="px-6 py-4 text-slate-400 font-medium">{idx + 1}</td>
                                            <td className="px-6 py-4 font-bold text-slate-800">{cls.libelle}</td>
                                            <td className="px-6 py-4 text-slate-600">{cls.level?.libelle ?? '—'}</td>
                                            <td className="px-6 py-4">
                                                <span className="font-mono text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded">
                                                    {cls.code ?? '—'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-100 text-emerald-700 text-xs font-bold rounded-full">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" />
                                                    Active
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {/* Salles inactives (affichées uniquement s'il y en a) */}
                {inactiveClasses.length > 0 && (
                    <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-100">
                            <h3 className="font-black text-slate-500 text-base flex items-center gap-2">
                                ⏸️ Salles Désactivées
                                <span className="bg-slate-100 text-slate-500 text-xs font-bold px-2 py-0.5 rounded-full ml-1">
                                    {inactiveClasses.length}
                                </span>
                            </h3>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="bg-slate-50 border-b border-slate-100 text-xs text-slate-500 uppercase tracking-wider">
                                        <th className="px-6 py-3 text-left font-semibold">Libellé</th>
                                        <th className="px-6 py-3 text-left font-semibold">Niveau</th>
                                        <th className="px-6 py-3 text-center font-semibold">Statut</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50">
                                    {inactiveClasses.map(cls => (
                                        <tr key={cls.id} className="opacity-60">
                                            <td className="px-6 py-4 font-semibold text-slate-600 line-through">{cls.libelle}</td>
                                            <td className="px-6 py-4 text-slate-500">{cls.level?.libelle ?? '—'}</td>
                                            <td className="px-6 py-4 text-center">
                                                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-100 text-slate-500 text-xs font-bold rounded-full">
                                                    Désactivée
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

            </div>
        </AuthenticatedLayout>
    );
}
