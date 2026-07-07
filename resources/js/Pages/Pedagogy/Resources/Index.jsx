import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router } from '@inertiajs/react';
import { useState } from 'react';
import { useTranslation } from '@/Utils/useTranslation';

export default function ResourceIndex({ auth, subjects, allSubjects = [], classes = [], selectedClassId = '', selectedSubjectId = '', status }) {
    const { t } = useTranslation();
    const [selectedClass, setSelectedClass] = useState(selectedClassId);
    const [selectedSubjectFilter, setSelectedSubjectFilter] = useState(selectedSubjectId);
    
    const { data, setData, post, processing, reset, errors, delete: destroy } = useForm({
        subject_id: '',
        class_id: '',
        title: '',
        type: 'textbook',
        file: null,
        description: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('pedagogy.resources.store'), {
            onSuccess: () => {
                reset();
                document.getElementById('file_input').value = '';
            },
        });
    };

    const applyFilters = (classId, subjectId) => {
        router.get(route('pedagogy.resources.index'), {
            class_id: classId,
            subject_id: subjectId,
        }, {
            preserveState: true,
            replace: true,
        });
    };

    const deleteResource = (id) => {
        if (confirm(t('Voulez-vous vraiment supprimer cet ouvrage ?') || 'Voulez-vous vraiment supprimer cet ouvrage ?')) {
            destroy(route('pedagogy.resources.destroy', id));
        }
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">{t('Bibliothèque Numérique')}</h2>}
        >
            <Head title={t('Bibliothèque')} />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8 space-y-6">
                    
                    {status && (
                        <div className="p-4 bg-green-100 text-green-700 rounded-lg shadow-sm">
                            {status}
                        </div>
                    )}

                    {/* Formulaire d'ajout (visible pour Direction/Enseignants) */}
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg p-6">
                        <h3 className="text-lg font-medium text-gray-900 mb-4">{t('Enregistrer dans la bibliothèque')}</h3>
                        <form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">{t('Matière')}</label>
                                <select 
                                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500"
                                    value={data.subject_id}
                                    onChange={e => setData('subject_id', e.target.value)}
                                >
                                    <option value="">{t('Sélectionnez une matière') || 'Sélectionnez une matière'}</option>
                                    {(allSubjects.length > 0 ? allSubjects : subjects).map(s => (
                                        <option key={s.id} value={s.id}>{s.libelle}</option>
                                    ))}
                                </select>
                                {errors.subject_id && <div className="text-red-500 text-xs mt-1">{errors.subject_id}</div>}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700">{t('Classe')} ({t('Optionnel')})</label>
                                <select 
                                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500"
                                    value={data.class_id}
                                    onChange={e => setData('class_id', e.target.value)}
                                >
                                    <option value="">Toutes les classes</option>
                                    {classes.map(c => (
                                        <option key={c.id} value={c.id}>{c.libelle}</option>
                                    ))}
                                </select>
                                {errors.class_id && <div className="text-red-500 text-xs mt-1">{errors.class_id}</div>}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700">{t('Titre de l\'ouvrage') || "Titre de l'ouvrage"}</label>
                                <input 
                                    type="text"
                                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500"
                                    value={data.title}
                                    onChange={e => setData('title', e.target.value)}
                                />
                                {errors.title && <div className="text-red-500 text-xs mt-1">{errors.title}</div>}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700">{t('Type')}</label>
                                <select 
                                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500"
                                    value={data.type}
                                    onChange={e => setData('type', e.target.value)}
                                >
                                    <option value="textbook">{t('Livre de cours') || 'Livre de cours'}</option>
                                    <option value="exercise">{t('Cahier d\'exercices') || "Cahier d'exercices"}</option>
                                    <option value="manual">{t('Guide pédagogique') || 'Guide pédagogique'}</option>
                                    <option value="other">{t('Autre') || 'Autre'}</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700">{t('Fichier PDF')}</label>
                                <input 
                                    id="file_input"
                                    type="file"
                                    accept=".pdf"
                                    className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                                    onChange={e => setData('file', e.target.files[0])}
                                />
                                {errors.file && <div className="text-red-500 text-xs mt-1">{errors.file}</div>}
                            </div>

                            <div className="md:col-span-2">
                                <button 
                                    disabled={processing}
                                    className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition"
                                >
                                    {processing ? t('Téléversement...') || 'Téléversement...' : t('Enregistrer dans la bibliothèque')}
                                </button>
                            </div>
                        </form>
                    </div>

                    {/* Filtres de recherche */}
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg p-6">
                        <h3 className="text-lg font-medium text-gray-900 mb-4">{t('Filtres')}</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">{t('Classe')}</label>
                                <select 
                                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500"
                                    value={selectedClass}
                                    onChange={e => {
                                        const val = e.target.value;
                                        setSelectedClass(val);
                                        applyFilters(val, selectedSubjectFilter);
                                    }}
                                >
                                    <option value="">{t('Toutes les classes') || 'Toutes les classes'}</option>
                                    {classes.map(c => (
                                        <option key={c.id} value={c.id}>{c.libelle}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700">{t('Matière')}</label>
                                <select 
                                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500"
                                    value={selectedSubjectFilter}
                                    onChange={e => {
                                        const val = e.target.value;
                                        setSelectedSubjectFilter(val);
                                        applyFilters(selectedClass, val);
                                    }}
                                >
                                    <option value="">Toutes les matières</option>
                                    {(allSubjects.length > 0 ? allSubjects : subjects).map(s => (
                                        <option key={s.id} value={s.id}>{s.libelle}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Liste des ressources par matière */}
                    <div className="grid grid-cols-1 gap-6">
                        {subjects.filter(s => s.resources.length > 0).map(subject => (
                            <div key={subject.id} className="bg-white shadow-sm sm:rounded-lg overflow-hidden border border-gray-100">
                                <div className="bg-gray-50 px-6 py-3 border-b border-gray-200">
                                    <h4 className="font-bold text-gray-700">{subject.libelle}</h4>
                                </div>
                                <div className="p-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                        {subject.resources.map(res => (
                                            <div key={res.id} className="flex flex-col p-4 border rounded-xl bg-slate-50 relative group">
                                                <div className="flex items-start space-x-3 mb-2">
                                                    <div className="p-2 bg-red-100 text-red-600 rounded-lg">
                                                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"></path>
                                                        </svg>
                                                    </div>
                                                    <div className="min-w-0 flex-1">
                                                        <div className="font-semibold text-gray-900 truncate">{res.title}</div>
                                                        <div className="text-xs text-gray-500 uppercase">{t(res.type) || res.type}</div>
                                                        <div className="flex flex-wrap gap-1 mt-1">
                                                            {res.school_class && (
                                                                <span className="text-[10px] bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded-full font-bold">
                                                                    {res.school_class.libelle}
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="mt-4 flex space-x-2">
                                                    <a 
                                                        href={`/storage/${res.file_path}`} 
                                                        target="_blank"
                                                        className="flex-1 text-center bg-white border border-gray-300 text-gray-700 px-3 py-1 rounded text-sm hover:bg-gray-50"
                                                    >
                                                        {t('Ouvrir')}
                                                    </a>
                                                    <button 
                                                        onClick={() => deleteResource(res.id)}
                                                        className="text-red-500 p-1 hover:bg-red-50 rounded"
                                                        title={t('Supprimer') || 'Supprimer'}
                                                    >
                                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                                                        </svg>
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        ))}

                        {subjects.every(s => s.resources.length === 0) && (
                            <div className="text-center py-12 bg-white rounded-lg shadow-sm border border-dashed border-gray-300">
                                <p className="text-gray-500 italic">{t('Aucun ouvrage n\'a encore été ajouté à la bibliothèque.') || 'Aucun ouvrage n\'a encore été ajouté à la bibliothèque.'}</p>
                            </div>
                        )}
                    </div>

                </div>
            </div>
        </AuthenticatedLayout>
    );
}
