import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm } from '@inertiajs/react';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import Modal from '@/Components/Modal';
import TextInput from '@/Components/TextInput';
import InputLabel from '@/Components/InputLabel';
import InputError from '@/Components/InputError';
import { useState } from 'react';

/**
 * Page de gestion du catalogue des matières.
 */
export default function Index({ auth, subjects, status }) {
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [selectedSubject, setSelectedSubject] = useState(null);

    // Formulaire Inertia pour la création
    const { data, setData, post, processing, reset, errors } = useForm({
        libelle: '',
        code: '',
        coefficient: 1,
        grading_type: 'numeric',
    });

    // Formulaire Inertia pour la modification
    const editForm = useForm({
        libelle: '',
        code: '',
        coefficient: 1,
        grading_type: 'numeric',
    });

    const openCreateModal = () => setIsCreateModalOpen(true);
    const closeCreateModal = () => {
        setIsCreateModalOpen(false);
        reset();
    };

    const openEditModal = (subject) => {
        setSelectedSubject(subject);
        editForm.setData({
            libelle: subject.libelle,
            code: subject.code || '',
            coefficient: subject.coefficient,
            grading_type: subject.grading_type,
        });
        setIsEditModalOpen(true);
    };

    const closeEditModal = () => {
        setIsEditModalOpen(false);
        editForm.reset();
    };

    const submitCreate = (e) => {
        e.preventDefault();
        post(route('admin.subjects.store'), {
            onSuccess: () => closeCreateModal(),
        });
    };

    const submitUpdate = (e) => {
        e.preventDefault();
        editForm.put(route('admin.subjects.update', selectedSubject.id), {
            onSuccess: () => closeEditModal(),
        });
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-semibold text-xl text-gray-800 dark:text-gray-200 leading-tight">Catalogue des Matières</h2>}
        >
            <Head title="Matières" />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    {status && (
                        <div className="mb-4 font-medium text-sm text-green-600 dark:text-green-400 p-4 bg-green-100 dark:bg-green-900 rounded-lg">
                            {status}
                        </div>
                    )}

                    <div className="bg-white dark:bg-gray-800 overflow-hidden shadow-sm sm:rounded-lg p-6">
                        <div className="flex justify-between items-center mb-6">
                            <p className="text-gray-600 dark:text-gray-400">
                                Créez le catalogue des matières qui seront ensuite affectées (Maths, English...).
                            </p>
                            <PrimaryButton onClick={openCreateModal}>
                                + Ajouter une Matière
                            </PrimaryButton>
                        </div>

                        {/* Tableau des Matières */}
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                <thead className="bg-gray-50 dark:bg-gray-700">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Libellé</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Code</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Coeff</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Type de Notation</th>
                                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                    {subjects.map((subject) => (
                                        <tr key={subject.id} className="hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors">
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100">{subject.libelle}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{subject.code || '-'}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-500 dark:text-gray-400">{subject.coefficient}</td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`px-2 py-1 text-xs font-semibold rounded ${subject.grading_type === 'alpha' ? 'bg-purple-100 text-purple-800' : subject.grading_type === 'french' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'}`}>
                                                    {subject.grading_type === 'alpha' ? 'Lettres (A, B...)' : subject.grading_type === 'french' ? 'Appréciations (TB, B...)' : 'Numérique (/20, /10)'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                <button onClick={() => openEditModal(subject)} className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300">
                                                    Modifier
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                    {subjects.length === 0 && (
                                        <tr>
                                            <td colSpan="5" className="px-6 py-10 text-center text-gray-500 italic">Aucune matière enregistrée.</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>

            {/* Modal de Création */}
            <Modal show={isCreateModalOpen} onClose={closeCreateModal}>
                <form onSubmit={submitCreate} className="p-6">
                    <h2 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">Nouvelle Matière</h2>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="mb-4">
                            <InputLabel htmlFor="libelle" value="Libellé" />
                            <TextInput id="libelle" type="text" className="mt-1 block w-full" value={data.libelle} onChange={(e) => setData('libelle', e.target.value)} placeholder="ex: English Language" />
                            <InputError message={errors.libelle} className="mt-2" />
                        </div>

                        <div className="mb-4">
                            <InputLabel htmlFor="code" value="Code (Optionnel)" />
                            <TextInput id="code" type="text" className="mt-1 block w-full" value={data.code} onChange={(e) => setData('code', e.target.value)} placeholder="ex: ENGL101" />
                            <InputError message={errors.code} className="mt-2" />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="mb-4">
                            <InputLabel htmlFor="coefficient" value="Coefficient" />
                            <TextInput id="coefficient" type="number" className="mt-1 block w-full" value={data.coefficient} onChange={(e) => setData('coefficient', e.target.value)} />
                            <InputError message={errors.coefficient} className="mt-2" />
                        </div>

                        <div className="mb-4">
                            <InputLabel htmlFor="grading_type" value="Type de Notation" />
                            <select id="grading_type" className="mt-1 block w-full border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 rounded-md shadow-sm" value={data.grading_type} onChange={(e) => setData('grading_type', e.target.value)}>
                                <option value="numeric">Notes Numériques (/20, /10)</option>
                                <option value="alpha">Système Anglophone (A, B, C, F)</option>
                                <option value="french">Système Francophone (Très Bien, Assez Bien)</option>
                            </select>
                            <InputError message={errors.grading_type} className="mt-2" />
                        </div>
                    </div>

                    <div className="mt-6 flex justify-end gap-3">
                        <SecondaryButton onClick={closeCreateModal}>Annuler</SecondaryButton>
                        <PrimaryButton disabled={processing}>Créer</PrimaryButton>
                    </div>
                </form>
            </Modal>

            {/* Modal de Modification */}
            <Modal show={isEditModalOpen} onClose={closeEditModal}>
                <form onSubmit={submitUpdate} className="p-6">
                    <h2 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">Modifier la Matière</h2>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="mb-4">
                            <InputLabel htmlFor="edit_libelle" value="Libellé" />
                            <TextInput id="edit_libelle" type="text" className="mt-1 block w-full" value={editForm.data.libelle} onChange={(e) => editForm.setData('libelle', e.target.value)} />
                            <InputError message={editForm.errors.libelle} className="mt-2" />
                        </div>

                        <div className="mb-4">
                            <InputLabel htmlFor="edit_code" value="Code" />
                            <TextInput id="edit_code" type="text" className="mt-1 block w-full" value={editForm.data.code} onChange={(e) => editForm.setData('code', e.target.value)} />
                            <InputError message={editForm.errors.code} className="mt-2" />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="mb-4">
                            <InputLabel htmlFor="edit_coefficient" value="Coefficient" />
                            <TextInput id="edit_coefficient" type="number" className="mt-1 block w-full" value={editForm.data.coefficient} onChange={(e) => editForm.setData('coefficient', e.target.value)} />
                            <InputError message={editForm.errors.coefficient} className="mt-2" />
                        </div>

                        <div className="mb-4">
                            <InputLabel htmlFor="edit_grading_type" value="Type de Notation" />
                            <select id="edit_grading_type" className="mt-1 block w-full border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 rounded-md shadow-sm" value={editForm.data.grading_type} onChange={(e) => editForm.setData('grading_type', e.target.value)}>
                                <option value="numeric">Notes Numériques (/20, /10)</option>
                                <option value="alpha">Système Anglophone (A, B, C, F)</option>
                                <option value="french">Système Francophone (Très Bien, Assez Bien)</option>
                            </select>
                            <InputError message={editForm.errors.grading_type} className="mt-2" />
                        </div>
                    </div>

                    <div className="mt-6 flex justify-end gap-3">
                        <SecondaryButton onClick={closeEditModal}>Annuler</SecondaryButton>
                        <PrimaryButton disabled={editForm.processing}>Mettre à jour</PrimaryButton>
                    </div>
                </form>
            </Modal>
        </AuthenticatedLayout>
    );
}
