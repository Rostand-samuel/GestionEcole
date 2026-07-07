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
 * Page de gestion des classes (ex: CP Francophone A).
 */
export default function Index({ auth, classes, levels, sections, teachers, currentYear, status }) {
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [selectedClass, setSelectedClass] = useState(null);

    // Formulaire Inertia pour la création
    const { data, setData, post, processing, reset, errors } = useForm({
        libelle: '',
        level_id: '',
        section_id: '',
        teacher_id: '',
        year_id: currentYear?.id || '',
    });

    // Formulaire Inertia pour la modification
    const editForm = useForm({
        libelle: '',
        level_id: '',
        section_id: '',
        teacher_id: '',
    });

    const openCreateModal = () => setIsCreateModalOpen(true);
    const closeCreateModal = () => {
        setIsCreateModalOpen(false);
        reset();
    };

    const openEditModal = (schoolClass) => {
        setSelectedClass(schoolClass);
        editForm.setData({
            libelle: schoolClass.libelle,
            level_id: schoolClass.level_id,
            section_id: schoolClass.section_id,
            teacher_id: schoolClass.teacher_id || '',
        });
        setIsEditModalOpen(true);
    };

    const closeEditModal = () => {
        setIsEditModalOpen(false);
        editForm.reset();
    };

    const submitCreate = (e) => {
        e.preventDefault();
        post(route('admin.school-classes.store'), {
            onSuccess: () => closeCreateModal(),
        });
    };

    const submitUpdate = (e) => {
        e.preventDefault();
        editForm.put(route('admin.school-classes.update', selectedClass.id), {
            onSuccess: () => closeEditModal(),
        });
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-semibold text-xl text-gray-800 dark:text-gray-200 leading-tight">Gestion des Classes</h2>}
        >
            <Head title="Classes" />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    {/* Infos Année Académique */}
                    <div className="mb-4 flex items-center justify-between p-4 bg-blue-50 dark:bg-blue-900 border-l-4 border-blue-400 text-blue-700 dark:text-blue-200 rounded">
                        <span>Année Académique Active : <strong>{currentYear?.libelle || 'Aucune année activée'}</strong></span>
                    </div>

                    {status && (
                        <div className="mb-4 font-medium text-sm text-green-600 dark:text-green-400 p-4 bg-green-100 dark:bg-green-900 rounded-lg text-center">
                            {status}
                        </div>
                    )}

                    <div className="bg-white dark:bg-gray-800 overflow-hidden shadow-sm sm:rounded-lg p-6">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-gray-900 dark:text-gray-100 font-bold">Liste des Classes</h3>
                            <PrimaryButton onClick={openCreateModal}>+ Nouvelle Classe</PrimaryButton>
                        </div>

                        {/* Tableau des Classes */}
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                <thead className="bg-gray-50 dark:bg-gray-700">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Libellé</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Niveau / Cycle</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Section</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Titulaire</th>
                                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                    {classes.map((cls) => (
                                        <tr key={cls.id}>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900 dark:text-gray-100">{cls.libelle}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{cls.level.libelle} ({cls.level.type_cycle})</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{cls.section.libelle}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400 italic">
                                                {cls.teacher ? `${cls.teacher.person?.firstname} ${cls.teacher.person?.lastname}` : 'Non assigné'}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                <button onClick={() => openEditModal(cls)} className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300">Modifier</button>
                                            </td>
                                        </tr>
                                    ))}
                                    {classes.length === 0 && (
                                        <tr>
                                            <td colSpan="5" className="px-6 py-10 text-center text-gray-500 italic">Aucune classe créée pour cette année.</td>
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
                    <h2 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">Créer une Classe</h2>
                    
                    <div className="mb-4">
                        <InputLabel htmlFor="libelle" value="Nom de la classe (ex: CM1-A)" />
                        <TextInput id="libelle" type="text" className="mt-1 block w-full" value={data.libelle} onChange={(e) => setData('libelle', e.target.value)} />
                        <InputError message={errors.libelle} className="mt-2" />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="mb-4">
                            <InputLabel htmlFor="level" value="Niveau" />
                            <select className="mt-1 block w-full border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 rounded-md shadow-sm" value={data.level_id} onChange={(e) => setData('level_id', e.target.value)}>
                                <option value="">Sélectionner un niveau</option>
                                {levels.map(l => <option key={l.id} value={l.id}>{l.libelle}</option>)}
                            </select>
                            <InputError message={errors.level_id} className="mt-2" />
                        </div>
                        <div className="mb-4">
                            <InputLabel htmlFor="section" value="Section" />
                            <select className="mt-1 block w-full border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 rounded-md shadow-sm" value={data.section_id} onChange={(e) => setData('section_id', e.target.value)}>
                                <option value="">Sélectionner une section</option>
                                {sections.map(s => <option key={s.id} value={s.id}>{s.libelle}</option>)}
                            </select>
                            <InputError message={errors.section_id} className="mt-2" />
                        </div>
                    </div>

                    <div className="mb-4">
                        <InputLabel htmlFor="teacher" value="Enseignant Titulaire (Optionnel)" />
                        <select className="mt-1 block w-full border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 rounded-md shadow-sm" value={data.teacher_id} onChange={(e) => setData('teacher_id', e.target.value)}>
                            <option value="">-- Aucun --</option>
                            {teachers.map(t => <option key={t.id} value={t.id}>{t.person?.firstname} {t.person?.lastname}</option>)}
                        </select>
                    </div>

                    <div className="mt-6 flex justify-end gap-3">
                        <SecondaryButton onClick={closeCreateModal}>Annuler</SecondaryButton>
                        <PrimaryButton disabled={processing}>Créer la Classe</PrimaryButton>
                    </div>
                </form>
            </Modal>

            {/* Modal de Modification */}
            <Modal show={isEditModalOpen} onClose={closeEditModal}>
                <form onSubmit={submitUpdate} className="p-6">
                    <h2 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">Modifier la Classe</h2>
                    
                    <div className="mb-4">
                        <InputLabel htmlFor="edit_libelle" value="Nom de la classe" />
                        <TextInput id="edit_libelle" type="text" className="mt-1 block w-full" value={editForm.data.libelle} onChange={(e) => editForm.setData('libelle', e.target.value)} />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="mb-4">
                            <InputLabel value="Niveau" />
                            <select className="mt-1 block w-full border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 rounded-md shadow-sm" value={editForm.data.level_id} onChange={(e) => editForm.setData('level_id', e.target.value)}>
                                {levels.map(l => <option key={l.id} value={l.id}>{l.libelle}</option>)}
                            </select>
                        </div>
                        <div className="mb-4">
                            <InputLabel value="Section" />
                            <select className="mt-1 block w-full border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 rounded-md shadow-sm" value={editForm.data.section_id} onChange={(e) => editForm.setData('section_id', e.target.value)}>
                                {sections.map(s => <option key={s.id} value={s.id}>{s.libelle}</option>)}
                            </select>
                        </div>
                    </div>

                    <div className="mb-4">
                        <InputLabel value="Enseignant Titulaire" />
                        <select className="mt-1 block w-full border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 rounded-md shadow-sm" value={editForm.data.teacher_id} onChange={(e) => editForm.setData('teacher_id', e.target.value)}>
                            <option value="">-- Aucun --</option>
                            {teachers.map(t => <option key={t.id} value={t.id}>{t.person?.firstname} {t.person?.lastname}</option>)}
                        </select>
                    </div>

                    <div className="mt-6 flex justify-end gap-3">
                        <SecondaryButton onClick={closeEditModal}>Annuler</SecondaryButton>
                        <PrimaryButton disabled={editForm.processing}>Enregistrer</PrimaryButton>
                    </div>
                </form>
            </Modal>
        </AuthenticatedLayout>
    );
}
