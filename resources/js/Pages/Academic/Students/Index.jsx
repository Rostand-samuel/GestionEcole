import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, useForm } from '@inertiajs/react';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import { useState } from 'react';
import debounce from 'lodash/debounce';
import Modal from '@/Components/Modal';
import SecondaryButton from '@/Components/SecondaryButton';
import ExpandableList from '@/Components/ExpandableList';

/**
 * Page de liste des élèves inscrits.
 */
export default function Index({ auth, students, classes, filters, status }) {
    const [search, setSearch] = useState(filters.search || '');
    const [classId, setClassId] = useState(filters.class_id || '');
    const [selectedStudent, setSelectedStudent] = useState(null);
    const { delete: destroy } = useForm();

    // Fonction de recherche avec debounce
    const handleSearch = debounce((value) => {
        router.get(route('admin.students.index'), 
            { search: value, class_id: classId }, 
            { preserveState: true, replace: true }
        );
    }, 300);

    const handleClassChange = (e) => {
        const value = e.target.value;
        setClassId(value);
        router.get(route('admin.students.index'), 
            { search, class_id: value }, 
            { preserveState: true, replace: true }
        );
    };

    const handlePrint = () => {
        window.print();
    };

    const handleDelete = (id) => {
        if (confirm("Êtes-vous sûr de vouloir supprimer cet élève ? Cette action est irréversible.")) {
            destroy(route('admin.students.destroy', id), { preserveScroll: true });
        }
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-bold text-2xl text-bordeaux-900 dark:text-bordeaux-200 leading-tight">Registre des Élèves</h2>}
        >
            <Head title="Élèves" />

            <div className="py-12 bg-gray-50 dark:bg-gray-900 min-h-screen">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    
                    {status && (
                        <div className="mb-6 font-medium text-sm text-green-700 bg-green-100 border border-green-200 dark:bg-green-900/50 dark:text-green-300 dark:border-green-800 p-4 rounded-xl shadow-sm flex items-center gap-2">
                            <span>✅</span> {status}
                        </div>
                    )}

                    <div className="bg-white dark:bg-gray-800 overflow-hidden shadow-lg border border-gray-100 dark:border-gray-700 sm:rounded-2xl p-6">
                        
                        {/* Barre d'outils no-print */}
                        <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-8 no-print bg-gray-50 dark:bg-gray-800/50 p-4 rounded-xl border border-gray-100 dark:border-gray-700">
                            <div className="flex flex-1 gap-4 w-full">
                                <div className="relative flex-1">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <span className="text-gray-500">🔍</span>
                                    </div>
                                    <TextInput
                                        className="w-full pl-10 border-gray-200 focus:border-bordeaux-500 focus:ring-bordeaux-500 rounded-lg shadow-sm"
                                        placeholder="Rechercher par nom ou matricule..."
                                        value={search}
                                        onChange={(e) => {
                                            setSearch(e.target.value);
                                            handleSearch(e.target.value);
                                        }}
                                    />
                                </div>
                                <select 
                                    className="border-gray-200 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 focus:border-bordeaux-500 focus:ring-bordeaux-500 rounded-lg shadow-sm text-sm"
                                    value={classId}
                                    onChange={handleClassChange}
                                >
                                    <option value="">🏫 Toutes les classes</option>
                                    {classes.map(c => (
                                        <option key={c.id} value={c.id}>{c.libelle}</option>
                                    ))}
                                </select>
                            </div>
                            
                            <div className="flex gap-3">
                                <button 
                                    onClick={handlePrint}
                                    className="inline-flex items-center px-4 py-2 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg font-bold text-xs text-gray-700 dark:text-gray-300 uppercase tracking-widest hover:bg-gray-50 hover:border-gray-300 transition-all shadow-sm"
                                >
                                    🖨️ Imprimer
                                </button>
                                <Link href={route('admin.students.create')}>
                                    <button className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-bordeaux-700 to-bordeaux-600 border border-transparent rounded-lg font-bold text-xs text-white uppercase tracking-widest hover:from-bordeaux-800 hover:to-bordeaux-700 focus:outline-none focus:ring-2 focus:ring-bordeaux-500 focus:ring-offset-2 transition-all shadow-md">
                                        + Inscrire
                                    </button>
                                </Link>
                            </div>
                        </div>

                        {/* Titre pour l'impression */}
                        <div className="hidden print:block mb-8 text-center border-b pb-4">
                            <h1 className="text-2xl font-bold uppercase tracking-widest">Registre Matricule des Élèves</h1>
                            <p className="text-sm text-gray-500 italic mt-1">Année Scolaire en cours</p>
                        </div>

                        {/* Tableau des Élèves */}
                        <div className="rounded-xl border border-gray-100 dark:border-gray-700">
                            <ExpandableList 
                                data={students} 
                                limit={10} 
                                renderList={(visibleStudents) => (
                                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                        <thead className="bg-gray-50/80 dark:bg-gray-800/80">
                                            <tr>
                                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Matricule</th>
                                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Élève</th>
                                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Classe</th>
                                                <th className="px-6 py-4 text-center text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Sexe</th>
                                                <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider no-print">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-100 dark:divide-gray-750">
                                            {visibleStudents.map((student) => (
                                                <tr 
                                                    key={student.id} 
                                                    onClick={() => setSelectedStudent(student)}
                                                    className="hover:bg-blue-50 dark:hover:bg-gray-750 transition-colors cursor-pointer"
                                                >
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-bordeaux-700 dark:text-bordeaux-400 font-bold bg-bordeaux-50/30">
                                                        {student.matricule}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="flex items-center">
                                                            <div className="flex-shrink-0 h-8 w-8 rounded-full bg-gray-100 flex items-center justify-center font-bold text-gray-500">
                                                                {student.person?.firstname?.charAt(0)}{student.person?.lastname?.charAt(0)}
                                                            </div>
                                                            <div className="ml-4">
                                                                <div className="text-sm font-bold text-gray-900 dark:text-gray-100 uppercase">
                                                                    {student.person?.firstname} {student.person?.lastname}
                                                                </div>
                                                                <div className="text-xs text-gray-500">Inscrit le {new Date(student.enrollment_date).toLocaleDateString()}</div>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <span className="px-3 py-1 inline-flex text-xs leading-5 font-black rounded-full bg-blue-600 text-white shadow-sm">
                                                            {student.current_class ? student.current_class.libelle : 'Non affecté'}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-bold text-gray-500 dark:text-gray-400">
                                                        {student.person?.gender === 'M' ? '👦' : '👧'} {student.person?.gender}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium no-print" onClick={(e) => e.stopPropagation()}>
                                                        <div className="flex justify-end gap-3">
                                                            <Link href={route('admin.students.show', student.id)} className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300 font-semibold" title="Dossier">
                                                                👁️
                                                            </Link>
                                                            <Link href={route('admin.students.edit', student.id)} className="text-orange-500 hover:text-orange-700 font-semibold" title="Modifier">
                                                                ✏️
                                                            </Link>
                                                            <button onClick={() => handleDelete(student.id)} className="text-red-500 hover:text-red-700 font-semibold" title="Supprimer">
                                                                🗑️
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                            {visibleStudents.length === 0 && (
                                                <tr>
                                                    <td colSpan="5" className="px-6 py-12 text-center">
                                                        <div className="text-gray-400 text-4xl mb-2">📭</div>
                                                        <p className="text-gray-500 italic">Aucun élève trouvé.</p>
                                                    </td>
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
                    .py-12 { padding: 0 !important; }
                    .shadow-lg { box-shadow: none !important; border: none !important; }
                    table { width: 100% !important; border-collapse: collapse; }
                    th, td { border: 1px solid #ddd !important; }
                    .dark\\:bg-gray-800 { background-color: white !important; }
                    .dark\\:text-gray-100 { color: black !important; }
                }
            `}} />

            {/* Modal de Détails Élève */}
            <Modal show={selectedStudent !== null} onClose={() => setSelectedStudent(null)} maxWidth="2xl">
                {selectedStudent && (
                    <div className="p-6">
                        <div className="flex justify-between items-start mb-6">
                            <h2 className="text-lg font-black text-gray-900 flex items-center gap-2">
                                🎓 Détails de l'Élève
                            </h2>
                            <button onClick={() => setSelectedStudent(null)} className="text-gray-400 hover:text-gray-600 transition-colors">
                                ✕
                            </button>
                        </div>
                        
                        <div className="flex flex-col md:flex-row gap-6">
                            {/* Photo / Initials */}
                            <div className="flex-shrink-0">
                                <div className="h-24 w-24 rounded-2xl bg-bordeaux-50 border-2 border-bordeaux-100 text-bordeaux-800 flex items-center justify-center text-3xl font-black shadow-inner">
                                    {selectedStudent.person?.firstname?.charAt(0)}{selectedStudent.person?.lastname?.charAt(0)}
                                </div>
                            </div>

                            {/* Informations de l'élève */}
                            <div className="flex-grow space-y-4">
                                <div>
                                    <h3 className="text-xl font-black text-gray-900 uppercase tracking-tight">
                                        {selectedStudent.person?.firstname} {selectedStudent.person?.lastname}
                                    </h3>
                                    <p className="text-gray-500 font-mono text-sm mt-1 flex items-center gap-2">
                                        <span className="bg-gray-100 px-2 py-0.5 rounded border border-gray-200">Matricule : {selectedStudent.matricule}</span>
                                        <span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded border border-blue-100">{selectedStudent.current_class?.libelle || 'Non classé'}</span>
                                    </p>
                                </div>

                                <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-xl border border-gray-100">
                                    <div>
                                        <span className="text-xs text-gray-400 font-bold uppercase tracking-wider block mb-1">Sexe</span>
                                        <span className="text-sm font-semibold">{selectedStudent.person?.gender === 'M' ? '👦 Masculin' : '👧 Féminin'}</span>
                                    </div>
                                    <div>
                                        <span className="text-xs text-gray-400 font-bold uppercase tracking-wider block mb-1">Date d'inscription</span>
                                        <span className="text-sm font-semibold">📅 {new Date(selectedStudent.enrollment_date).toLocaleDateString()}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Contacts Parents */}
                        <div className="mt-8 border-t border-gray-100 pt-6">
                            <h3 className="text-sm font-black text-gray-900 uppercase tracking-wider mb-4 flex items-center gap-2">
                                👨‍👩‍👧‍👦 Contacts Parents
                            </h3>
                            {selectedStudent.parents && selectedStudent.parents.length > 0 ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {selectedStudent.parents.map(parent => (
                                        <div key={parent.id} className="bg-white border border-gray-200 p-4 rounded-xl shadow-sm hover:shadow-md transition-shadow relative overflow-hidden">
                                            {parent.pivot?.is_primary_contact && (
                                                <div className="absolute top-0 right-0 bg-orange-100 text-orange-700 text-[10px] font-black px-2 py-1 rounded-bl-lg">
                                                    PRINCIPAL
                                                </div>
                                            )}
                                            <div className="font-bold text-gray-900 mb-1">{parent.person?.firstname} {parent.person?.lastname}</div>
                                            <div className="text-xs text-indigo-600 font-semibold mb-3">{parent.profession || 'Profession non renseignée'}</div>
                                            
                                            <div className="space-y-1.5 text-xs text-gray-600">
                                                <div className="flex items-center gap-2">
                                                    <span>📞</span> 
                                                    {parent.person?.phone ? <a href={`tel:${parent.person.phone}`} className="hover:text-blue-600 font-medium">{parent.person.phone}</a> : <span className="text-gray-400 italic">Non renseigné</span>}
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <span>✉️</span> 
                                                    {parent.person?.user?.email || parent.person?.email ? (
                                                        <a href={`mailto:${parent.person.user?.email || parent.person.email}`} className="hover:text-blue-600 font-medium truncate max-w-[180px]">
                                                            {parent.person.user?.email || parent.person.email}
                                                        </a>
                                                    ) : (
                                                        <span className="text-gray-400 italic">Non renseigné</span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="bg-gray-50 border border-gray-100 rounded-xl p-4 text-center text-sm text-gray-500 italic">
                                    Aucun contact parent associé à cet élève.
                                </div>
                            )}
                        </div>

                        <div className="mt-8 flex justify-end">
                            <SecondaryButton onClick={() => setSelectedStudent(null)}>Fermer</SecondaryButton>
                            <Link href={route('admin.students.show', selectedStudent.id)} className="ml-3 inline-flex items-center px-4 py-2 bg-bordeaux-900 border border-transparent rounded-md font-semibold text-xs text-white uppercase tracking-widest hover:bg-bordeaux-800 active:bg-bordeaux-950 focus:outline-none focus:ring-2 focus:ring-bordeaux-500 focus:ring-offset-2 transition ease-in-out duration-150">
                                Voir Dossier Complet
                            </Link>
                        </div>
                    </div>
                )}
            </Modal>
        </AuthenticatedLayout>
    );
}
