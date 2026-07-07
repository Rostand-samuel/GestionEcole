import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import DangerButton from '@/Components/DangerButton';
import Modal from '@/Components/Modal';
import TextInput from '@/Components/TextInput';
import InputLabel from '@/Components/InputLabel';
import InputError from '@/Components/InputError';
import { useState } from 'react';

/**
 * Page de gestion des sections (Module Académique).
 */
export default function Index({ auth, sections, status }) {
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [selectedSection, setSelectedSection] = useState(null);

    // Formulaire Inertia pour la création
    const { data, setData, post, processing, reset, errors } = useForm({
        libelle: '',
        description: '',
    });

    // Formulaire Inertia pour la modification
    const editForm = useForm({
        libelle: '',
        description: '',
        is_active: true,
    });

    const openCreateModal = () => setIsCreateModalOpen(true);
    const closeCreateModal = () => {
        setIsCreateModalOpen(false);
        reset();
    };

    const openEditModal = (section) => {
        setSelectedSection(section);
        editForm.setData({
            libelle: section.libelle,
            description: section.description || '',
            is_active: !!section.is_active,
        });
        setIsEditModalOpen(true);
    };

    const closeEditModal = () => {
        setIsEditModalOpen(false);
        editForm.reset();
    };

    const submitCreate = (e) => {
        e.preventDefault();
        post(route('admin.sections.store'), {
            onSuccess: () => closeCreateModal(),
        });
    };

    const submitUpdate = (e) => {
        e.preventDefault();
        editForm.put(route('admin.sections.update', selectedSection.id), {
            onSuccess: () => closeEditModal(),
        });
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-semibold text-xl text-gray-800 dark:text-gray-200 leading-tight">Gestion des Sections</h2>}
        >
            <Head title="Sections Linguistiques" />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    {/* Message de succès */}
                    {status && (
                        <div className="mb-4 font-medium text-sm text-green-600 dark:text-green-400 p-4 bg-green-100 dark:bg-green-900 rounded-lg">
                            {status}
                        </div>
                    )}

                    <div className="bg-white dark:bg-gray-800 overflow-hidden shadow-sm sm:rounded-lg p-6">
                        <div className="flex justify-between items-center mb-6">
                            <p className="text-gray-600 dark:text-gray-400">
                                Configurez ici les différentes sections (ex: Anglophone, Francophone, Bilingue).
                            </p>
                            <PrimaryButton onClick={openCreateModal}>
                                + Ajouter une Section
                            </PrimaryButton>
                        </div>

                        {/* Tableau des Sections */}
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                <thead className="bg-gray-50 dark:bg-gray-700">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Libellé</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Description</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">État</th>
                                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                    {sections.map((section) => (
                                        <tr key={section.id} className="hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors">
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100">{section.libelle}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{section.description || '-'}</td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${section.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                                    {section.is_active ? 'Active' : 'Désactivée'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                <Link href={route('admin.sections.show', section.id)} className="text-indigo-600 hover:text-indigo-900 dark:text-indigo-400 dark:hover:text-indigo-300 mr-4 font-bold">
                                                    Voir les salles
                                                </Link>
                                                <button onClick={() => openEditModal(section)} className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300 mr-4">
                                                    Modifier
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                    {sections.length === 0 && (
                                        <tr>
                                            <td colSpan="4" className="px-6 py-10 text-center text-gray-500 italic">Aucune section configurée pour le moment.</td>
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
                    <h2 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">Nouvelle Section</h2>
                    
                    <div className="mb-4">
                        <InputLabel htmlFor="libelle" value="Libellé" />
                        <TextInput
                            id="libelle"
                            type="text"
                            className="mt-1 block w-full"
                            value={data.libelle}
                            onChange={(e) => setData('libelle', e.target.value)}
                            placeholder="ex: Section Francophone"
                        />
                        <InputError message={errors.libelle} className="mt-2" />
                    </div>

                    <div className="mb-4">
                        <InputLabel htmlFor="description" value="Description" />
                        <textarea
                            id="description"
                            className="mt-1 block w-full border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 focus:border-blue-500 dark:focus:border-blue-600 focus:ring-blue-500 dark:focus:ring-blue-600 rounded-md shadow-sm"
                            value={data.description}
                            onChange={(e) => setData('description', e.target.value)}
                            rows="3"
                        ></textarea>
                        <InputError message={errors.description} className="mt-2" />
                    </div>

                    <div className="mt-6 flex justify-end gap-3">
                        <SecondaryButton onClick={closeCreateModal}>Annuler</SecondaryButton>
                        <PrimaryButton disabled={processing}>Créer la Section</PrimaryButton>
                    </div>
                </form>
            </Modal>

            {/* Modal de Modification */}
            <Modal show={isEditModalOpen} onClose={closeEditModal}>
                <form onSubmit={submitUpdate} className="p-6">
                    <h2 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">Modifier la Section</h2>
                    
                    <div className="mb-4">
                        <InputLabel htmlFor="edit_libelle" value="Libellé" />
                        <TextInput
                            id="edit_libelle"
                            type="text"
                            className="mt-1 block w-full"
                            value={editForm.data.libelle}
                            onChange={(e) => editForm.setData('libelle', e.target.value)}
                        />
                        <InputError message={editForm.errors.libelle} className="mt-2" />
                    </div>

                    <div className="mb-4">
                        <InputLabel htmlFor="edit_description" value="Description" />
                        <textarea
                            id="edit_description"
                            className="mt-1 block w-full border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 focus:border-blue-500 dark:focus:border-blue-600 focus:ring-blue-500 dark:focus:ring-blue-600 rounded-md shadow-sm"
                            value={editForm.data.description}
                            onChange={(e) => editForm.setData('description', e.target.value)}
                            rows="3"
                        ></textarea>
                    </div>

                    <div className="mb-4 flex items-center">
                        <input
                            type="checkbox"
                            className="rounded dark:bg-gray-900 border-gray-300 dark:border-gray-700 text-blue-600 shadow-sm focus:ring-blue-500 dark:focus:ring-blue-600 dark:focus:ring-offset-gray-800"
                            checked={editForm.data.is_active}
                            onChange={(e) => editForm.setData('is_active', e.target.checked)}
                        />
                        <span className="ml-2 text-sm text-gray-600 dark:text-gray-400">Section Active</span>
                    </div>

                    <div className="mt-6 flex justify-end gap-3">
                        <SecondaryButton onClick={closeEditModal}>Annuler</SecondaryButton>
                        <PrimaryButton disabled={editForm.processing}>Enregistrer les modifications</PrimaryButton>
                    </div>
                </form>
            </Modal>
        </AuthenticatedLayout>
    );
}
