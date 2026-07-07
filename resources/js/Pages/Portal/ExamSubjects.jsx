import { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import ParentLayout from '@/Layouts/ParentLayout';

const TYPE_LABELS = {
    composition: 'Composition',
    devoir: 'Devoir',
    concours: 'Concours',
    examen_officiel: 'Examen Officiel',
    autre: 'Autre',
};

const TYPE_COLORS = {
    composition: 'bg-blue-100 text-blue-700',
    devoir: 'bg-green-100 text-green-700',
    concours: 'bg-purple-100 text-purple-700',
    examen_officiel: 'bg-rose-100 text-rose-700',
    autre: 'bg-gray-100 text-gray-600',
};

export default function ExamSubjectsPortal({
    auth,
    examSubjects = [],
    childClasses = [],
    childSubjects = [],
    children = [],
    selectedClassId = '',
    selectedSubjectId = '',
    unreadMessagesCount = 0,
}) {
    const [filterClass, setFilterClass]     = useState(selectedClassId || '');
    const [filterSubject, setFilterSubject] = useState(selectedSubjectId || '');
    const [search, setSearch]               = useState('');

    const applyFilters = (cls, sub) => {
        router.get(route('portal.exam-subjects'), { class_id: cls, subject_id: sub }, {
            preserveState: true, replace: true,
        });
    };

    const filtered = examSubjects.filter(es => {
        const q = search.toLowerCase();
        return !q ||
            es.title?.toLowerCase().includes(q) ||
            es.subject_area?.toLowerCase().includes(q) ||
            es.year_label?.toLowerCase().includes(q);
    });

    return (
        <ParentLayout title="Anciens Sujets d'Examens" unreadCount={unreadMessagesCount}>
            <Head title="Anciens Sujets" />

            <div className="space-y-6">

                {/* ── HEADER CARD ── */}
                <div className="bg-gradient-to-br from-rose-600 to-pink-700 rounded-3xl p-6 text-white shadow-xl">
                    <div className="flex items-start justify-between">
                        <div>
                            <h1 className="text-2xl font-black">📄 Anciens Sujets</h1>
                            <p className="text-rose-100 text-sm mt-1">Révisez avec les sujets des années précédentes</p>
                        </div>
                        <div className="text-right">
                            <p className="text-4xl font-black">{examSubjects.length}</p>
                            <p className="text-rose-200 text-xs">sujets disponibles</p>
                        </div>
                    </div>
                    {/* Classes des enfants */}
                    <div className="flex flex-wrap gap-2 mt-4">
                        {children.map(child => (
                            <span key={child.id} className="bg-white/20 text-white text-xs font-bold px-3 py-1 rounded-full">
                                {child.person?.firstname} – {child.current_class?.libelle ?? '?'}
                            </span>
                        ))}
                    </div>
                </div>

                {/* ── FILTRES & RECHERCHE ── */}
                <div className="bg-white rounded-3xl border border-sky-100 shadow-sm p-5 space-y-4">
                    <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">🔍</span>
                        <input
                            type="text"
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            placeholder="Rechercher un sujet, une matière…"
                            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-rose-300 focus:border-rose-400"
                        />
                    </div>
                    <div className="flex flex-wrap gap-3">
                        <select
                            className="flex-1 min-w-[150px] border border-slate-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-rose-300"
                            value={filterClass}
                            onChange={e => { setFilterClass(e.target.value); applyFilters(e.target.value, filterSubject); }}
                        >
                            <option value="">Toutes les classes</option>
                            {childClasses.map(c => <option key={c.id} value={c.id}>{c.libelle}</option>)}
                        </select>
                        <select
                            className="flex-1 min-w-[150px] border border-slate-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-rose-300"
                            value={filterSubject}
                            onChange={e => { setFilterSubject(e.target.value); applyFilters(filterClass, e.target.value); }}
                        >
                            <option value="">Toutes les matières</option>
                            {childSubjects.map(s => <option key={s.id} value={s.id}>{s.libelle}</option>)}
                        </select>
                        {(filterClass || filterSubject) && (
                            <button
                                className="px-4 py-2 text-sm text-slate-500 hover:text-slate-800 border border-slate-200 rounded-xl"
                                onClick={() => { setFilterClass(''); setFilterSubject(''); applyFilters('', ''); }}
                            >
                                ✕ Effacer
                            </button>
                        )}
                    </div>
                </div>

                {/* ── LISTE ── */}
                {filtered.length === 0 ? (
                    <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-slate-200">
                        <div className="text-5xl mb-3 opacity-30">📄</div>
                        <p className="text-slate-500 font-semibold">Aucun sujet disponible</p>
                        <p className="text-slate-400 text-sm mt-1">
                            {examSubjects.length === 0
                                ? "Les sujets seront disponibles dès que l'administration les aura ajoutés."
                                : "Essayez d'autres filtres."}
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {filtered.map(es => (
                            <div key={es.id}
                                className="bg-white rounded-2xl border border-sky-100 shadow-sm hover:shadow-md hover:border-rose-200 transition-all p-5 flex flex-col gap-3">
                                <div className="flex items-start gap-3">
                                    <div className="w-12 h-12 rounded-xl bg-rose-100 flex items-center justify-center text-2xl shrink-0">📄</div>
                                    <div className="flex-1 min-w-0">
                                        <h3 className="font-bold text-slate-800 text-sm leading-snug line-clamp-2">{es.title}</h3>
                                        <div className="flex flex-wrap gap-1 mt-1.5">
                                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${TYPE_COLORS[es.exam_type] || ''}`}>
                                                {TYPE_LABELS[es.exam_type] || es.exam_type}
                                            </span>
                                            {es.year_label && (
                                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700">
                                                    {es.year_label}
                                                </span>
                                            )}
                                            {es.subject_area && (
                                                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-sky-100 text-sky-700">
                                                    {es.subject_area}
                                                </span>
                                            )}
                                            {es.school_class && (
                                                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-purple-100 text-purple-700">
                                                    {es.school_class.libelle}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {es.description && (
                                    <p className="text-xs text-slate-500 line-clamp-2">{es.description}</p>
                                )}

                                {es.file_url && (
                                    <a
                                        href={es.file_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="mt-auto flex items-center justify-center gap-2 w-full py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs rounded-xl transition"
                                    >
                                        📥 Télécharger le sujet
                                    </a>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </ParentLayout>
    );
}
