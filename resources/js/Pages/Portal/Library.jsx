import { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import ParentLayout from '@/Layouts/ParentLayout';

/**
 * Page Bibliothèque du Portail Parent.
 * - Affiche toutes les ressources de la bibliothèque scolaire
 * - Filtre les ressources par classe des enfants
 * - Intègre la carte de géolocalisation de l'école
 */
export default function Library({
    auth,
    allResources = [],
    classResources = [],
    classes = [],
    subjects = [],
    children = [],
    selectedClassId = '',
    selectedSubjectId = '',
    schoolSettings,
    unreadMessagesCount = 0
}) {
    const [activeTab, setActiveTab] = useState('all');
    const [search, setSearch] = useState('');
    const [filterClass, setFilterClass] = useState(selectedClassId || '');
    const [filterSubject, setFilterSubject] = useState(selectedSubjectId || '');

    const applyFilters = (cls, sub) => {
        router.get(route('portal.library'), { class_id: cls, subject_id: sub }, {
            preserveState: true, replace: true,
        });
    };

    const resources = activeTab === 'all' ? allResources : classResources;
    const filtered  = resources.filter(r => {
        const q = search.toLowerCase();
        return !q ||
            r.title?.toLowerCase().includes(q) ||
            r.description?.toLowerCase().includes(q) ||
            r.subject_area?.toLowerCase().includes(q);
    });

    const typeIcon = (type) => {
        const icons = { pdf: '📄', video: '🎥', link: '🔗', document: '📝', image: '🖼️' };
        return icons[type] || '📚';
    };

    const mapUrl = schoolSettings
        ? `https://www.openstreetmap.org/export/embed.html?bbox=${parseFloat(schoolSettings.longitude)-0.01}%2C${parseFloat(schoolSettings.latitude)-0.01}%2C${parseFloat(schoolSettings.longitude)+0.01}%2C${parseFloat(schoolSettings.latitude)+0.01}&layer=mapnik&marker=${schoolSettings.latitude}%2C${schoolSettings.longitude}`
        : null;

    return (
        <ParentLayout title="Bibliothèque & Géolocalisation" unreadCount={unreadMessagesCount}>
            <Head title="Bibliothèque de l'École" />

            <div className="space-y-6">

                {/* === SECTION GÉOLOCALISATION === */}
                <div className="bg-white rounded-3xl border border-sky-100 shadow-sm overflow-hidden">
                    <div className="p-5 border-b border-sky-100 flex items-center justify-between">
                        <div>
                            <h2 className="font-black text-slate-800 text-lg flex items-center gap-2">
                                <span>📍</span> Localisation de l'École
                            </h2>
                            <p className="text-sm text-slate-500 mt-0.5">
                                <strong>{schoolSettings?.name}</strong> · {schoolSettings?.address}
                            </p>
                        </div>
                        <a
                            href={`https://www.google.com/maps?q=${schoolSettings?.latitude},${schoolSettings?.longitude}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-4 py-2 rounded-xl transition-all shadow"
                        >
                            🗺️ Ouvrir dans Maps
                        </a>
                    </div>
                    <div className="h-64 md:h-80 w-full bg-slate-100">
                        {mapUrl ? (
                            <iframe
                                src={mapUrl}
                                width="100%"
                                height="100%"
                                className="border-0"
                                title="Localisation de l'école"
                                loading="lazy"
                            />
                        ) : (
                            <div className="flex items-center justify-center h-full text-slate-400">
                                <span>Coordonnées non configurées</span>
                            </div>
                        )}
                    </div>
                    {/* Infos rapides sous la carte */}
                    <div className="p-4 grid grid-cols-2 md:grid-cols-4 gap-3">
                        {children.map(child => (
                            <div key={child.id} className="bg-sky-50 rounded-xl p-3 text-center">
                                <p className="text-xs text-slate-500">Classe de</p>
                                <p className="font-bold text-slate-800 text-sm">{child.person?.firstname}</p>
                                <p className="text-xs text-indigo-600 font-semibold">{child.current_class?.libelle ?? '—'}</p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* === SECTION BIBLIOTHÈQUE === */}
                <div className="bg-white rounded-3xl border border-sky-100 shadow-sm overflow-hidden">
                    <div className="p-5 border-b border-sky-100">
                        <h2 className="font-black text-slate-800 text-lg flex items-center gap-2 mb-3">
                            <span>📚</span> Bibliothèque Scolaire
                        </h2>

                        {/* Tabs */}
                        <div className="flex gap-2 flex-wrap mb-4">
                            <button
                                onClick={() => setActiveTab('all')}
                                className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${activeTab === 'all' ? 'bg-indigo-600 text-white shadow' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                            >
                                📖 Tous les livres ({allResources.length})
                            </button>
                            <button
                                onClick={() => setActiveTab('class')}
                                className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${activeTab === 'class' ? 'bg-indigo-600 text-white shadow' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                            >
                                🎒 Livres de la classe ({classResources.length})
                            </button>
                        </div>

                        {/* Recherche */}
                        <div className="relative">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">🔍</span>
                            <input
                                type="text"
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                placeholder="Rechercher un livre, une matière..."
                                className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400"
                            />
                        </div>

                        {/* Filtres par classe et matière */}
                        <div className="flex flex-wrap gap-3 mt-3">
                            <select
                                className="flex-1 min-w-[150px] border border-slate-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-300"
                                value={filterClass}
                                onChange={e => { setFilterClass(e.target.value); applyFilters(e.target.value, filterSubject); }}
                            >
                                <option value="">Toutes les classes</option>
                                {classes.map(c => <option key={c.id} value={c.id}>{c.libelle}</option>)}
                            </select>
                            <select
                                className="flex-1 min-w-[150px] border border-slate-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-300"
                                value={filterSubject}
                                onChange={e => { setFilterSubject(e.target.value); applyFilters(filterClass, e.target.value); }}
                            >
                                <option value="">Toutes les matières</option>
                                {subjects.map(s => <option key={s.id} value={s.id}>{s.libelle}</option>)}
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

                    {/* Liste des ressources */}
                    <div className="p-5">
                        {filtered.length === 0 ? (
                            <div className="text-center py-16">
                                <div className="text-6xl mb-4 opacity-30">📚</div>
                                <p className="text-slate-500 font-semibold">Aucune ressource trouvée</p>
                                <p className="text-slate-400 text-sm mt-1">
                                    {activeTab === 'class' ? 'Aucun livre n\'est encore assigné à la classe de vos enfants.' : 'La bibliothèque est vide pour le moment.'}
                                </p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {filtered.map(resource => (
                                    <div
                                        key={resource.id}
                                        className="group bg-gradient-to-br from-white to-sky-50/50 rounded-2xl border border-sky-100 p-5 hover:shadow-md hover:border-indigo-200 transition-all"
                                    >
                                        <div className="flex items-start gap-3">
                                            <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center text-2xl shrink-0 group-hover:bg-indigo-200 transition-colors">
                                                {typeIcon(resource.resource_type)}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h3 className="font-bold text-slate-800 text-sm leading-tight mb-1 line-clamp-2">
                                                    {resource.title}
                                                </h3>
                                                {resource.subject_area && (
                                                    <span className="text-xs bg-sky-100 text-sky-700 px-2 py-0.5 rounded-full font-semibold">
                                                        {resource.subject_area}
                                                    </span>
                                                )}
                                                {resource.description && (
                                                    <p className="text-xs text-slate-500 mt-2 line-clamp-2">{resource.description}</p>
                                                )}
                                            </div>
                                        </div>
                                        {resource.file_url && (
                                            <a
                                                href={resource.file_url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="mt-4 flex items-center justify-center gap-2 w-full py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold text-xs rounded-xl transition-colors"
                                            >
                                                📥 Accéder au document
                                            </a>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </ParentLayout>
    );
}
