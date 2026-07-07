import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router } from '@inertiajs/react';
import React from 'react';

/**
 * Centre de génération des Bulletins Scolaires (PDF).
 */
export default function Index({ auth, classes, periods, students, filters }) {

    const handleFilterChange = (key, value) => {
        const newFilters = { ...filters, [key]: value };
        router.get(route('pedagogy.report-cards.index'), newFilters, { preserveState: true });
    };

    const selectedPeriod = periods.find(p => String(p.id) === String(filters.period_id));
    const selectedClass  = classes.find(c => String(c.id) === String(filters.class_id));
    const isReady = filters.period_id && filters.class_id;

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={
                <div className="flex items-center gap-3">
                    <span className="text-2xl">📋</span>
                    <div>
                        <h2 className="font-black text-xl text-slate-800 leading-tight">Centre des Bulletins</h2>
                        <p className="text-sm text-slate-400 font-medium">Génération et téléchargement des bulletins PDF</p>
                    </div>
                </div>
            }
        >
            <Head title="Bulletins Scolaires" />

            <div className="py-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">

                {/* Bandeau d'info */}
                <div className="bg-blue-50 border border-blue-100 rounded-2xl p-5 flex items-start gap-3">
                    <span className="text-2xl mt-0.5">💡</span>
                    <div>
                        <p className="font-bold text-blue-800 text-sm">Instructions</p>
                        <p className="text-blue-600 text-sm mt-0.5">
                            Sélectionnez d'abord un <strong>trimestre / période</strong>, puis la <strong>classe</strong> souhaitée
                            pour afficher la liste des élèves et générer leurs bulletins en PDF.
                        </p>
                    </div>
                </div>

                {/* Filtres */}
                <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
                    <h3 className="font-black text-slate-700 mb-5 text-sm uppercase tracking-wider">
                        🔍 Paramètres de sélection
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                        {/* Période */}
                        <div>
                            <label className="block text-xs font-black text-slate-600 mb-2 uppercase tracking-wider">
                                1. Trimestre / Période
                            </label>
                            <select
                                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-sm font-semibold focus:outline-none focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 transition-all appearance-none"
                                value={filters.period_id || ''}
                                onChange={(e) => handleFilterChange('period_id', e.target.value)}
                            >
                                <option value="">— Sélectionner un trimestre —</option>
                                {periods.map(p => <option key={p.id} value={p.id}>{p.libelle}</option>)}
                            </select>
                        </div>

                        {/* Classe */}
                        <div>
                            <label className={`block text-xs font-black mb-2 uppercase tracking-wider ${filters.period_id ? 'text-slate-600' : 'text-slate-300'}`}>
                                2. Classe
                            </label>
                            <select
                                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-sm font-semibold focus:outline-none focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 transition-all appearance-none disabled:opacity-40 disabled:cursor-not-allowed"
                                value={filters.class_id || ''}
                                onChange={(e) => handleFilterChange('class_id', e.target.value)}
                                disabled={!filters.period_id}
                            >
                                <option value="">— Sélectionner une classe —</option>
                                {classes.map(c => <option key={c.id} value={c.id}>{c.libelle}</option>)}
                            </select>
                            {!filters.period_id && (
                                <p className="text-xs text-slate-400 mt-1.5">⚠️ Choisissez d'abord un trimestre</p>
                            )}
                        </div>
                    </div>

                    {/* Badge sélection active */}
                    {isReady && (
                        <div className="mt-5 p-4 bg-emerald-50 border border-emerald-100 rounded-2xl flex items-center gap-3">
                            <span className="text-xl">✅</span>
                            <p className="text-emerald-700 text-sm font-semibold">
                                <strong>{selectedPeriod?.libelle}</strong> · Classe <strong>{selectedClass?.libelle}</strong>
                                {students.length > 0 && ` · ${students.length} élève(s) trouvé(s)`}
                            </p>
                        </div>
                    )}
                </div>

                {/* Liste des élèves */}
                {isReady && (
                    <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                            <h3 className="font-black text-slate-800 text-base flex items-center gap-2">
                                👨‍🎓 Élèves — {selectedClass?.libelle}
                                <span className="bg-blue-100 text-blue-700 text-xs font-bold px-2 py-0.5 rounded-full">
                                    {students.length}
                                </span>
                            </h3>
                            {students.length > 0 && (
                                <span className="text-xs text-slate-400 font-medium">
                                    Période : {selectedPeriod?.libelle}
                                </span>
                            )}
                        </div>

                        {students.length === 0 ? (
                            <div className="p-16 text-center">
                                <div className="text-5xl mb-4 opacity-30">📄</div>
                                <p className="text-slate-400 font-semibold">Aucun élève trouvé dans cette classe pour cette période.</p>
                                <p className="text-slate-300 text-sm mt-1">Vérifiez que des notes ont été saisies.</p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="bg-slate-50 text-xs text-slate-500 uppercase tracking-wider border-b border-slate-100">
                                            <th className="px-6 py-3 text-left font-semibold">#</th>
                                            <th className="px-6 py-3 text-left font-semibold">Élève</th>
                                            <th className="px-6 py-3 text-left font-semibold">Matricule</th>
                                            <th className="px-6 py-3 text-right font-semibold">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-50">
                                        {students.map((student, index) => (
                                            <tr key={student.id} className="hover:bg-slate-50/60 transition-colors group">
                                                <td className="px-6 py-4 text-slate-400 font-medium">{index + 1}</td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center text-white font-black text-sm shrink-0">
                                                            {student.person?.firstname?.charAt(0)?.toUpperCase() ?? '?'}
                                                        </div>
                                                        <div>
                                                            <p className="font-bold text-slate-800 uppercase text-xs tracking-wide">
                                                                {student.person?.lastname} {student.person?.firstname}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className="font-mono text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded">
                                                        {student.matricule}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <a
                                                        href={route('pedagogy.report-cards.download', {
                                                            student: student.id,
                                                            period_id: filters.period_id,
                                                        })}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl transition-all shadow-sm hover:shadow-md group-hover:shadow-blue-500/20"
                                                    >
                                                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                                        </svg>
                                                        Télécharger PDF
                                                    </a>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        {/* Footer info */}
                        {students.length > 0 && (
                            <div className="px-6 py-3 bg-slate-50 border-t border-slate-100 flex justify-between items-center">
                                <p className="text-xs text-slate-400">
                                    Cliquez sur "Télécharger PDF" pour générer le bulletin individuel de chaque élève.
                                </p>
                                <p className="text-xs font-semibold text-slate-500">
                                    {students.length} bulletin(s) disponible(s)
                                </p>
                            </div>
                        )}
                    </div>
                )}

                {/* Placeholder si pas encore de sélection */}
                {!isReady && (
                    <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-16 text-center">
                        <div className="text-6xl mb-4 opacity-20">🎓</div>
                        <p className="text-slate-400 font-semibold">
                            {!filters.period_id ? 'Commencez par sélectionner un trimestre' : 'Sélectionnez une classe pour afficher les élèves'}
                        </p>
                    </div>
                )}

            </div>
        </AuthenticatedLayout>
    );
}
