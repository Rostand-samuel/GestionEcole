import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router } from '@inertiajs/react';
import { useState } from 'react';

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
    examen_officiel: 'bg-red-100 text-red-700',
    autre: 'bg-gray-100 text-gray-600',
};

export default function ExamSubjectsIndex({
    auth, examSubjects = [], classes = [], subjects = [],
    selectedClassId = '', selectedSubjectId = '', status
}) {
    const [filterClass, setFilterClass]     = useState(selectedClassId || '');
    const [filterSubject, setFilterSubject] = useState(selectedSubjectId || '');
    const [showForm, setShowForm]           = useState(false);

    const { data, setData, post, processing, reset, errors, delete: destroy } = useForm({
        subject_id:  '',
        class_id:    '',
        title:       '',
        year_label:  '',
        exam_type:   'composition',
        file:        null,
        description: '',
    });

    const applyFilters = (cls, sub) => {
        router.get(route('pedagogy.exam-subjects.index'), { class_id: cls, subject_id: sub }, {
            preserveState: true, replace: true,
        });
    };

    const submit = (e) => {
        e.preventDefault();
        post(route('pedagogy.exam-subjects.store'), {
            onSuccess: () => { reset(); document.getElementById('exam_file_input').value = ''; setShowForm(false); },
        });
    };

    const del = (id) => {
        if (confirm('Supprimer ce sujet ?')) destroy(route('pedagogy.exam-subjects.destroy', id));
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={
                <div className="flex items-center justify-between">
                    <h2 className="font-semibold text-xl text-gray-800">📄 Anciens Sujets d'Examens</h2>
                    <button
                        onClick={() => setShowForm(!showForm)}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-bold rounded-xl hover:bg-indigo-700 transition"
                    >
                        {showForm ? '✕ Annuler' : '＋ Ajouter un sujet'}
                    </button>
                </div>
            }
        >
            <Head title="Anciens Sujets" />

            <div className="py-10">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8 space-y-6">

                    {status && (
                        <div className="p-4 bg-emerald-100 text-emerald-800 rounded-xl font-medium shadow-sm">
                            ✓ {status}
                        </div>
                    )}

                    {/* ── FORMULAIRE D'AJOUT ── */}
                    {showForm && (
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                            <h3 className="text-lg font-bold text-gray-800 mb-5">Ajouter un sujet (PDF)</h3>
                            <form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">Matière *</label>
                                    <select className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-300"
                                        value={data.subject_id} onChange={e => setData('subject_id', e.target.value)}>
                                        <option value="">Sélectionner…</option>
                                        {subjects.map(s => <option key={s.id} value={s.id}>{s.libelle}</option>)}
                                    </select>
                                    {errors.subject_id && <p className="text-red-500 text-xs mt-1">{errors.subject_id}</p>}
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">Classe (optionnel)</label>
                                    <select className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-300"
                                        value={data.class_id} onChange={e => setData('class_id', e.target.value)}>
                                        <option value="">Toutes les classes</option>
                                        {classes.map(c => <option key={c.id} value={c.id}>{c.libelle}</option>)}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">Type d'examen *</label>
                                    <select className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-300"
                                        value={data.exam_type} onChange={e => setData('exam_type', e.target.value)}>
                                        {Object.entries(TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">Titre *</label>
                                    <input type="text" className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-300"
                                        value={data.title} onChange={e => setData('title', e.target.value)} placeholder="ex: Composition 1 – Maths" />
                                    {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title}</p>}
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">Année scolaire</label>
                                    <input type="text" className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-300"
                                        value={data.year_label} onChange={e => setData('year_label', e.target.value)} placeholder="ex: 2024-2025" />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">Fichier PDF *</label>
                                    <input id="exam_file_input" type="file" accept=".pdf"
                                        className="w-full text-sm text-gray-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                                        onChange={e => setData('file', e.target.files[0])} />
                                    {errors.file && <p className="text-red-500 text-xs mt-1">{errors.file}</p>}
                                </div>

                                <div className="md:col-span-2 lg:col-span-3">
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">Description (optionnel)</label>
                                    <textarea className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-300"
                                        rows={2} value={data.description} onChange={e => setData('description', e.target.value)} />
                                </div>

                                <div className="md:col-span-2 lg:col-span-3 flex justify-end">
                                    <button disabled={processing}
                                        className="px-6 py-2.5 bg-indigo-600 text-white font-bold text-sm rounded-xl hover:bg-indigo-700 disabled:opacity-60 transition">
                                        {processing ? 'Envoi…' : 'Enregistrer le sujet'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}

                    {/* ── FILTRES ── */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex flex-wrap gap-4 items-end">
                        <div className="flex-1 min-w-[180px]">
                            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Classe</label>
                            <select className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm"
                                value={filterClass}
                                onChange={e => { setFilterClass(e.target.value); applyFilters(e.target.value, filterSubject); }}>
                                <option value="">Toutes les classes</option>
                                {classes.map(c => <option key={c.id} value={c.id}>{c.libelle}</option>)}
                            </select>
                        </div>
                        <div className="flex-1 min-w-[180px]">
                            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Matière</label>
                            <select className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm"
                                value={filterSubject}
                                onChange={e => { setFilterSubject(e.target.value); applyFilters(filterClass, e.target.value); }}>
                                <option value="">Toutes les matières</option>
                                {subjects.map(s => <option key={s.id} value={s.id}>{s.libelle}</option>)}
                            </select>
                        </div>
                        {(filterClass || filterSubject) && (
                            <button className="px-4 py-2 text-sm text-gray-500 hover:text-gray-800 border border-gray-200 rounded-xl"
                                onClick={() => { setFilterClass(''); setFilterSubject(''); applyFilters('', ''); }}>
                                ✕ Réinitialiser
                            </button>
                        )}
                        <div className="ml-auto text-sm text-gray-500 font-medium self-center">
                            {examSubjects.length} sujet{examSubjects.length !== 1 ? 's' : ''}
                        </div>
                    </div>

                    {/* ── LISTE DES SUJETS ── */}
                    {examSubjects.length === 0 ? (
                        <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-200">
                            <div className="text-5xl mb-3 opacity-30">📄</div>
                            <p className="text-gray-500 font-semibold">Aucun sujet trouvé</p>
                            <p className="text-gray-400 text-sm mt-1">Ajoutez le premier sujet avec le bouton ci-dessus.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                            {examSubjects.map(es => (
                                <div key={es.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow p-5 flex flex-col gap-3">
                                    {/* Header */}
                                    <div className="flex items-start gap-3">
                                        <div className="w-11 h-11 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center text-xl shrink-0">📄</div>
                                        <div className="flex-1 min-w-0">
                                            <h3 className="font-bold text-gray-900 text-sm leading-snug line-clamp-2">{es.title}</h3>
                                            <div className="flex flex-wrap gap-1 mt-1.5">
                                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${TYPE_COLORS[es.exam_type] || 'bg-gray-100 text-gray-600'}`}>
                                                    {TYPE_LABELS[es.exam_type] || es.exam_type}
                                                </span>
                                                {es.year_label && (
                                                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700">
                                                        {es.year_label}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Meta */}
                                    <div className="text-xs text-gray-500 space-y-0.5">
                                        {es.subject_area && <p>📚 {es.subject_area}</p>}
                                        {es.school_class && <p>🏫 {es.school_class.libelle}</p>}
                                        {es.description && <p className="line-clamp-2 text-gray-400">{es.description}</p>}
                                    </div>

                                    {/* Actions */}
                                    <div className="flex gap-2 mt-auto pt-2 border-t border-gray-50">
                                        <a href={es.file_url} target="_blank" rel="noopener noreferrer"
                                            className="flex-1 text-center py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs rounded-xl transition">
                                            📥 Ouvrir le PDF
                                        </a>
                                        <button onClick={() => del(es.id)}
                                            className="p-2 text-red-400 hover:bg-red-50 rounded-xl transition" title="Supprimer">
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                            </svg>
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                </div>
            </div>
        </AuthenticatedLayout>
    );
}
