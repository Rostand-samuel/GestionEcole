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
 * Page de gestion des niveaux scolaires (ex: Petite Section, CP, CM2).
 */
export default function Index({ auth, levels, sections, status }) {
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [selectedLevel, setSelectedLevel] = useState(null);

    // Formulaire Inertia pour la création
    const { data, setData, post, processing, reset, errors } = useForm({
        libelle: '',
        type_cycle: 'primaire',
        ordre: 1,
    });

    // Formulaire Inertia pour la modification
    const editForm = useForm({
        libelle: '',
        type_cycle: '',
        ordre: 1,
    });

    const openCreateModal = () => setIsCreateModalOpen(true);
    const closeCreateModal = () => {
        setIsCreateModalOpen(false);
        reset();
    };

    const openEditModal = (level) => {
        setSelectedLevel(level);
        editForm.setData({
            libelle: level.libelle,
            type_cycle: level.type_cycle,
            ordre: level.ordre,
        });
        setIsEditModalOpen(true);
    };

    const closeEditModal = () => {
        setIsEditModalOpen(false);
        editForm.reset();
    };

    const submitCreate = (e) => {
        e.preventDefault();
        post(route('admin.levels.store'), {
            onSuccess: () => closeCreateModal(),
        });
    };

    const submitUpdate = (e) => {
        e.preventDefault();
        editForm.put(route('admin.levels.update', selectedLevel.id), {
            onSuccess: () => closeEditModal(),
        });
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-semibold text-xl text-gray-800 dark:text-gray-200 leading-tight">Gestion des Niveaux (Cycles)</h2>}
        >
            <Head title="Niveaux Scolaires" />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    {/* Notification de succès */}
                    {status && (
                        <div className="mb-4 font-medium text-sm text-green-600 dark:text-green-400 p-4 bg-green-100 dark:bg-green-900 rounded-lg">
                            {status}
                        </div>
                    )}

                    <div className="bg-white dark:bg-gray-800 overflow-hidden shadow-sm sm:rounded-lg p-6">
                        <div className="flex justify-between items-center mb-6">
                            <p className="text-gray-600 dark:text-gray-400">
                                Définissez ici les différents niveaux pédagogiques de votre établissement.
                            </p>
                            <PrimaryButton onClick={openCreateModal}>
                                + Ajouter un Niveau
                            </PrimaryButton>
                        </div>

                        {/* Tableau des Niveaux */}
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                <thead className="bg-gray-50 dark:bg-gray-700">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Ordre</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Libellé</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Cycle</th>
                                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                    {levels.map((level) => (
                                        <tr key={level.id} className="hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors">
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400 font-bold">{level.ordre}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100">{level.libelle}</td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className="capitalize px-2 py-1 text-xs font-semibold rounded bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                                                    {level.type_cycle}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                <button onClick={() => openEditModal(level)} className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300">
                                                    Modifier
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                    {levels.length === 0 && (
                                        <tr>
                                            <td colSpan="4" className="px-6 py-10 text-center text-gray-500 italic">Aucun niveau configuré.</td>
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
                    <h2 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">Nouveau Niveau</h2>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="mb-4">
                            <InputLabel htmlFor="libelle" value="Libellé du Niveau" />
                            <TextInput
                                id="libelle"
                                type="text"
                                className="mt-1 block w-full"
                                value={data.libelle}
                                onChange={(e) => setData('libelle', e.target.value)}
                                placeholder="ex: CM2"
                            />
                            <InputError message={errors.libelle} className="mt-2" />
                        </div>

                        <div className="mb-4">
                            <InputLabel htmlFor="type_cycle" value="Cycle / Section administrative" />
                            <select
                                id="type_cycle"
                                className="mt-1 block w-full border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 focus:border-blue-500 dark:focus:border-blue-600 focus:ring-blue-500 dark:focus:ring-blue-600 rounded-md shadow-sm"
                                value={data.type_cycle}
                                onChange={(e) => setData('type_cycle', e.target.value)}
                            >
                                <option value="crèche">Crèche</option>
                                <option value="maternelle">Maternelle</option>
                                <option value="primaire">Primaire</option>
                            </select>
                            <InputError message={errors.type_cycle} className="mt-2" />
                        </div>
                    </div>

                    <div className="mb-4">
                        <InputLabel htmlFor="ordre" value="Ordre de progression (ex: 1 pour CP, 2 pour CE1...)" />
                        <TextInput
                            id="ordre"
                            type="number"
                            className="mt-1 block w-full"
                            value={data.ordre}
                            onChange={(e) => setData('ordre', e.target.value)}
                        />
                        <InputError message={errors.ordre} className="mt-2" />
                    </div>

                    <div className="mt-6 flex justify-end gap-3">
                        <SecondaryButton onClick={closeCreateModal}>Annuler</SecondaryButton>
                        <PrimaryButton disabled={processing}>Enregistrer le Niveau</PrimaryButton>
                    </div>
                </form>
            </Modal>

            {/* Modal de Modification */}
            <Modal show={isEditModalOpen} onClose={closeEditModal}>
                <form onSubmit={submitUpdate} className="p-6">
                    <h2 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">Modifier le Niveau</h2>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                            <InputLabel htmlFor="edit_type_cycle" value="Cycle" />
                            <select
                                id="edit_type_cycle"
                                className="mt-1 block w-full border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 focus:border-blue-500 dark:focus:border-blue-600 focus:ring-blue-500 dark:focus:ring-blue-600 rounded-md shadow-sm"
                                value={editForm.data.type_cycle}
                                onChange={(e) => editForm.setData('type_cycle', e.target.value)}
                            >
                                <option value="crèche">Crèche</option>
                                <option value="maternelle">Maternelle</option>
                                <option value="primaire">Primaire</option>
                            </select>
                        </div>
                    </div>

                    <div className="mb-4">
                        <InputLabel htmlFor="edit_ordre" value="Ordre" />
                        <TextInput
                            id="edit_ordre"
                            type="number"
                            className="mt-1 block w-full"
                            value={editForm.data.ordre}
                            onChange={(e) => editForm.setData('ordre', e.target.value)}
                        />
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
