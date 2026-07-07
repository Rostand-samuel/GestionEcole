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
 * Interface de configuration des frais de scolarité (Tarifs).
 */
export default function Index({ auth, fees, availableLevels, currentYear, status }) {
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [selectedFee, setSelectedFee] = useState(null);

    // Formulaire d'ajout
    const { data, setData, post, processing, reset, errors } = useForm({
        class_level_id: '',
        amount: '',
        description: 'Scolarité Annuelle',
    });

    // Formulaire de modification
    const editForm = useForm({
        amount: '',
        description: '',
    });

    const openCreateModal = () => setIsCreateModalOpen(true);
    const closeCreateModal = () => {
        setIsCreateModalOpen(false);
        reset();
    };

    const openEditModal = (fee) => {
        setSelectedFee(fee);
        editForm.setData({
            amount: fee.amount,
            description: fee.description,
        });
        setIsEditModalOpen(true);
    };

    const closeEditModal = () => {
        setIsEditModalOpen(false);
        editForm.reset();
    };

    const submitCreate = (e) => {
        e.preventDefault();
        post(route('financial.fees.store'), {
            onSuccess: () => closeCreateModal(),
        });
    };

    const submitEdit = (e) => {
        e.preventDefault();
        editForm.put(route('financial.fees.update', selectedFee.id), {
            onSuccess: () => closeEditModal(),
        });
    };

    // Formatage monétaire
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'XAF', maximumFractionDigits: 0 }).format(amount);
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-semibold text-xl text-gray-800 dark:text-gray-200 leading-tight">Tarifs de Scolarité</h2>}
        >
            <Head title="Configuration des Frais" />

            <div className="py-12 max-w-7xl mx-auto sm:px-6 lg:px-8">
                
                {/* Alerte Informative */}
                <div className="bg-blue-50 dark:bg-blue-900 border-l-4 border-blue-400 p-4 mb-6 text-blue-700 dark:text-blue-200 rounded">
                    <strong>Année {currentYear?.libelle} :</strong> Configurez ici la scolarité globale due pour chaque niveau ou cycle.
                </div>

                {status && (
                    <div className="mb-4 bg-green-50 dark:bg-green-900 border-l-4 border-green-400 p-4 text-green-800 dark:text-green-200 rounded">
                        ✅ {status}
                    </div>
                )}

                <div className="bg-white dark:bg-gray-800 shadow-sm sm:rounded-lg p-6">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">Grille Tarifaire Active</h3>
                        
                        {availableLevels.length > 0 && (
                            <PrimaryButton onClick={openCreateModal}>
                                + Définir un tarif
                            </PrimaryButton>
                        )}
                    </div>

                    {/* Tableau des Tarifs Définis */}
                    {fees.length === 0 ? (
                        <div className="text-center p-10 text-gray-500 border border-dashed border-gray-300 dark:border-gray-700 rounded-lg">
                            Aucun tarif n'a encore été configuré pour cette année. Cliquez sur le bouton "Définir un tarif".
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {fees.map((fee) => (
                                <div key={fee.id} className="relative bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg shadow-sm hover:shadow-md transition-shadow overflow-hidden group">
                                    <div className="h-2 bg-blue-500 w-full"></div>
                                    <div className="p-6">
                                        <h4 className="text-lg font-bold text-gray-900 dark:text-white uppercase mb-1">{fee.level_name}</h4>
                                        <p className="text-gray-500 dark:text-gray-400 text-sm mb-4">{fee.description}</p>
                                        <div className="text-3xl font-black text-blue-600 dark:text-blue-400">
                                            {formatCurrency(fee.amount)}
                                        </div>
                                    </div>
                                    <div className="bg-gray-50 dark:bg-gray-800 px-6 py-3 border-t border-gray-100 dark:border-gray-600 flex justify-end">
                                        <button 
                                            onClick={() => openEditModal(fee)}
                                            className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300 text-sm font-semibold"
                                        >
                                            Modifier le montant
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Modal de Création */}
            <Modal show={isCreateModalOpen} onClose={closeCreateModal}>
                <form onSubmit={submitCreate} className="p-6">
                    <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-4 border-b pb-2 dark:border-gray-700">Définir une Scolarité</h2>
                    
                    <div className="mb-4">
                        <InputLabel htmlFor="class_level_id" value="Niveau d'Étude" />
                        <select 
                            id="class_level_id" 
                            className="mt-1 block w-full border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 rounded-md shadow-sm focus:ring-blue-500"
                            value={data.class_level_id}
                            onChange={(e) => setData('class_level_id', e.target.value)}
                            required
                        >
                            <option value="">-- Choisir un niveau sans tarif --</option>
                            {availableLevels.map(l => <option key={l.id} value={l.id}>{l.libelle} ({l.type_cycle})</option>)}
                        </select>
                        <InputError message={errors.class_level_id} className="mt-2" />
                    </div>

                    <div className="mb-4">
                        <InputLabel htmlFor="amount" value="Montant Total à payer (Annuel)" />
                        <TextInput 
                            id="amount" type="number" step="500" className="mt-1 block w-full text-xl font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20" 
                            value={data.amount} onChange={(e) => setData('amount', e.target.value)} required 
                        />
                        <InputError message={errors.amount} className="mt-2" />
                    </div>

                    <div className="mb-6">
                        <InputLabel htmlFor="description" value="Libellé / Description" />
                        <TextInput 
                            id="description" type="text" className="mt-1 block w-full" 
                            value={data.description} onChange={(e) => setData('description', e.target.value)} required 
                        />
                        <InputError message={errors.description} className="mt-2" />
                    </div>

                    <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                        <SecondaryButton onClick={closeCreateModal}>Annuler</SecondaryButton>
                        <PrimaryButton disabled={processing}>Enregistrer le Tarif</PrimaryButton>
                    </div>
                </form>
            </Modal>

            {/* Modal de Modification */}
            <Modal show={isEditModalOpen} onClose={closeEditModal}>
                <form onSubmit={submitEdit} className="p-6">
                    <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-4 border-b pb-2 dark:border-gray-700">Modifier le Tarif</h2>
                    
                    <div className="mb-4 bg-gray-50 dark:bg-gray-800 p-3 rounded text-sm text-gray-500 dark:text-gray-400">
                        Attention : La modification d'un tarif ne rétroagit pas automatiquement sur les sommes déjà payées par les élèves inscrits, mais elle modifiera leur Reste à Payer.
                    </div>

                    <div className="mb-4">
                        <InputLabel htmlFor="edit_amount" value="Nouveau Montant Annuel" />
                        <TextInput 
                            id="edit_amount" type="number" step="500" className="mt-1 block w-full text-xl font-bold text-blue-600 dark:text-blue-400" 
                            value={editForm.data.amount} onChange={(e) => editForm.setData('amount', e.target.value)} required 
                        />
                        <InputError message={editForm.errors.amount} className="mt-2" />
                    </div>

                    <div className="mb-6">
                        <InputLabel htmlFor="edit_description" value="Libellé" />
                        <TextInput 
                            id="edit_description" type="text" className="mt-1 block w-full" 
                            value={editForm.data.description} onChange={(e) => editForm.setData('description', e.target.value)} required 
                        />
                    </div>

                    <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                        <SecondaryButton onClick={closeEditModal}>Annuler</SecondaryButton>
                        <PrimaryButton disabled={editForm.processing}>Mettre à jour</PrimaryButton>
                    </div>
                </form>
            </Modal>
        </AuthenticatedLayout>
    );
}
