import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import { useState, useEffect } from 'react';
import debounce from 'lodash/debounce';
import ExpandableList from '@/Components/ExpandableList';

/**
 * Page de liste des enseignants.
 */
export default function Index({ auth, teachers, sections, filters, status }) {
    const [search, setSearch] = useState(filters.search || '');
    const [sectionId, setSectionId] = useState(filters.section_id || '');

    // Fonction de recherche avec debounce pour éviter trop de requêtes
    const handleSearch = debounce((value) => {
        router.get(route('admin.teachers.index'), 
            { search: value, section_id: sectionId }, 
            { preserveState: true, replace: true }
        );
    }, 300);

    const handleSectionChange = (e) => {
        const value = e.target.value;
        setSectionId(value);
        router.get(route('admin.teachers.index'), 
            { search, section_id: value }, 
            { preserveState: true, replace: true }
        );
    };

    const handlePrint = () => {
        window.print();
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-semibold text-xl text-gray-800 dark:text-gray-200 leading-tight">Gestion du Corps Enseignant</h2>}
        >
            <Head title="Enseignants" />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    
                    {status && (
                        <div className="mb-4 font-medium text-sm text-green-600 dark:text-green-400 p-4 bg-green-100 dark:bg-green-900 rounded-lg">
                            {status}
                        </div>
                    )}

                    <div className="bg-white dark:bg-gray-800 overflow-hidden shadow-sm sm:rounded-lg p-6">
                        
                        {/* Barre d'outils : Recherche, Filtre, Actions */}
                        <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-6 no-print">
                            <div className="flex flex-1 gap-4 w-full">
                                <div className="relative flex-1">
                                    <TextInput
                                        className="w-full"
                                        placeholder="Rechercher un nom ou matricule..."
                                        value={search}
                                        onChange={(e) => {
                                            setSearch(e.target.value);
                                            handleSearch(e.target.value);
                                        }}
                                    />
                                </div>
                                <select 
                                    className="border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 focus:border-indigo-500 dark:focus:border-indigo-600 focus:ring-indigo-500 dark:focus:ring-indigo-600 rounded-md shadow-sm"
                                    value={sectionId}
                                    onChange={handleSectionChange}
                                >
                                    <option value="">Toutes les sections</option>
                                    {sections.map(s => (
                                        <option key={s.id} value={s.id}>{s.libelle}</option>
                                    ))}
                                </select>
                            </div>
                            
                            <div className="flex gap-2">
                                <button 
                                    onClick={handlePrint}
                                    className="inline-flex items-center px-4 py-2 bg-gray-100 dark:bg-gray-700 border border-transparent rounded-md font-semibold text-xs text-gray-700 dark:text-gray-300 uppercase tracking-widest hover:bg-gray-200 dark:hover:bg-gray-600 focus:outline-none transition ease-in-out duration-150"
                                >
                                    🖨️ Imprimer
                                </button>
                                <Link href={route('admin.teachers.create')}>
                                    <PrimaryButton>
                                        + Nouvel Enseignant
                                    </PrimaryButton>
                                </Link>
                            </div>
                        </div>

                        {/* Titre pour l'impression */}
                        <div className="hidden print:block mb-8 text-center border-b pb-4">
                            <h1 className="text-2xl font-bold uppercase">Liste du Corps Enseignant</h1>
                            <p className="text-sm text-gray-500 italic">Généré le {new Date().toLocaleDateString()}</p>
                        </div>

                        {/* Tableau des Enseignants */}
                        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700">
                            <ExpandableList 
                                data={teachers} 
                                limit={10} 
                                renderList={(visibleTeachers) => (
                                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                        <thead className="bg-gray-50 dark:bg-gray-700">
                                            <tr>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Matricule</th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Nom Complet</th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Section</th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Classe(s)</th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Status</th>
                                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider no-print">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                            {visibleTeachers.map((teacher) => (
                                                <tr key={teacher.id} className="hover:bg-gray-50 dark:hover:bg-gray-750">
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-blue-600 dark:text-blue-400 font-bold">{teacher.matricule}</td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100 uppercase">
                                                        {teacher.person?.firstname} {teacher.person?.lastname}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                                                        {teacher.section?.libelle}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                                                        {teacher.classes && teacher.classes.length > 0 ? (
                                                            <span className="px-2.5 py-1 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 text-xs font-bold rounded-lg">
                                                                {teacher.classes.map(c => c.libelle).join(', ')}
                                                            </span>
                                                        ) : (
                                                            <span className="text-gray-400 dark:text-gray-500 italic text-xs">Aucune</span>
                                                        )}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                                                        {teacher.is_active ? (
                                                            <span className="px-2 py-1 bg-green-100 text-green-800 text-[10px] rounded-full font-bold uppercase">Actif</span>
                                                        ) : (
                                                            <span className="px-2 py-1 bg-red-100 text-red-800 text-[10px] rounded-full font-bold uppercase">Inactif</span>
                                                        )}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium no-print">
                                                        <Link href={route('admin.teachers.edit', teacher.id)} className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300 mr-4">
                                                            Modifier
                                                        </Link>
                                                    </td>
                                                </tr>
                                            ))}
                                            {visibleTeachers.length === 0 && (
                                                <tr>
                                                    <td colSpan="6" className="px-6 py-10 text-center text-gray-500 italic">Aucun enseignant trouvé.</td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                )}
                            />
                        </div>
                    </div>
                </div>
            </div>

            <style dangerouslySetInnerHTML={{ __html: `
                @media print {
                    .no-print { display: none !important; }
                    body { background: white !important; }
                    .max-w-7xl { max-width: 100% !important; margin: 0 !important; padding: 0 !important; }
                    .py-12 { padding-top: 0 !important; padding-bottom: 0 !important; }
                    .shadow-sm { shadow: none !important; }
                    table { width: 100% !important; border: 1px solid #eee; }
                }
            `}} />
        </AuthenticatedLayout>
    );
}
