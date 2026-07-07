import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import InputLabel from '@/Components/InputLabel';
import InputError from '@/Components/InputError';
import { useState, useMemo } from 'react';

/**
 * Interface d'encaissement de la scolarité (Caisse).
 */
export default function Create({ auth, students, financialState, currentYear }) {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedStudent, setSelectedStudent] = useState(null);

    // Formulaire d'encaissement
    const { data, setData, post, processing, errors, reset } = useForm({
        student_id: '',
        amount: '',
        payment_method: 'cash',
        reference: '',
    });

    // Moteur de recherche local ultra-rapide
    const filteredStudents = useMemo(() => {
        if (!searchTerm.trim()) return [];
        const term = searchTerm.toLowerCase();
        return students.filter(s => 
            s.person?.firstname.toLowerCase().includes(term) || 
            s.person?.lastname.toLowerCase().includes(term) || 
            s.matricule.toLowerCase().includes(term)
        ).slice(0, 10); // Garder les 10 plus pertinents
    }, [students, searchTerm]);

    const selectStudent = (student) => {
        setSelectedStudent(student);
        setData('student_id', student.id);
        setSearchTerm('');
    };

    const clearSelection = () => {
        setSelectedStudent(null);
        reset();
    };

    const submitPayment = (e) => {
        e.preventDefault();
        
        // Sécurité frontend : empêcher de payer plus que le Reste à Payer
        const maxToPay = financialState[selectedStudent.id]?.remaining;
        if (parseFloat(data.amount) > maxToPay) {
            if (!confirm(`Attention ! Le montant saisi (${formatCurrency(data.amount)}) est supérieur au Reste à Payer (${formatCurrency(maxToPay)}). Continuer quand même ?`)) {
                return;
            }
        }

        post(route('financial.payments.store'));
    };

    // Formatteur Monétaire XAF
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'XAF', maximumFractionDigits: 0 }).format(amount);
    };

    const currentFinances = selectedStudent ? financialState[selectedStudent.id] : null;

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-semibold text-xl text-gray-800 dark:text-gray-200 leading-tight">Enregistrement d'un Encaissement</h2>}
        >
            <Head title="Caisse / Encaissement" />

            <div className="py-12 flex flex-col lg:flex-row gap-6 max-w-7xl mx-auto sm:px-6 lg:px-8">
                
                {/* --- Colonne de gauche : Recherche & Sélection --- */}
                <div className="w-full lg:w-1/3 space-y-6">
                    <div className="bg-white dark:bg-gray-800 shadow-sm sm:rounded-lg p-6">
                        <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-4 border-b pb-2 dark:border-gray-700">Rechercher un Élève</h3>
                        
                        {!selectedStudent ? (
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <span className="text-gray-500">🔍</span>
                                </div>
                                <TextInput
                                    type="text"
                                    className="pl-10 block w-full bg-gray-50 dark:bg-gray-900"
                                    placeholder="Nom, Prénom ou Matricule..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    autoFocus
                                />
                                
                                {/* Résultats de recherche volants */}
                                {searchTerm && (
                                    <div className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg max-h-60 overflow-y-auto">
                                        {filteredStudents.length > 0 ? (
                                            <ul>
                                                {filteredStudents.map(student => (
                                                    <li 
                                                        key={student.id} 
                                                        onClick={() => selectStudent(student)}
                                                        className="px-4 py-3 border-b border-gray-100 dark:border-gray-700 hover:bg-blue-50 dark:hover:bg-blue-900/30 cursor-pointer"
                                                    >
                                                        <div className="font-bold text-gray-900 dark:text-gray-100 uppercase">{student.person?.firstname} {student.person?.lastname}</div>
                                                        <div className="text-xs text-gray-500 flex justify-between mt-1">
                                                            <span>Mat: {student.matricule}</span>
                                                            <span className="font-semibold text-blue-600 dark:text-blue-400">{student.current_class?.libelle}</span>
                                                        </div>
                                                    </li>
                                                ))}
                                            </ul>
                                        ) : (
                                            <div className="p-4 text-center text-gray-500 text-sm">Aucun élève trouvé.</div>
                                        )}
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 rounded-lg p-4 relative">
                                <button 
                                    onClick={clearSelection}
                                    className="absolute top-2 right-2 text-blue-400 hover:text-blue-600 font-bold"
                                    title="Changer d'élève"
                                >
                                    ✕
                                </button>
                                <div className="text-center">
                                    <div className="w-16 h-16 bg-blue-200 dark:bg-blue-700 rounded-full flex items-center justify-center mx-auto mb-2 text-2xl">
                                        🧑‍🎓
                                    </div>
                                    <h4 className="font-bold text-lg text-gray-900 dark:text-white uppercase">
                                        {selectedStudent.person?.firstname} {selectedStudent.person?.lastname}
                                    </h4>
                                    <p className="text-gray-600 dark:text-gray-400 text-sm">{selectedStudent.current_class?.libelle}</p>
                                    <p className="text-gray-500 text-xs mt-1 font-mono">{selectedStudent.matricule}</p>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Historique du Journal */}
                    <div className="bg-white dark:bg-gray-800 shadow-sm sm:rounded-lg p-6">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-md font-bold text-gray-900 dark:text-gray-100">Journal de Caisse</h3>
                            <Link href={route('financial.payments.index')} className="text-sm text-blue-600 hover:underline">Voir tout</Link>
                        </div>
                        <p className="text-sm text-gray-500 italic">Historique des transactions récentes affiché ici dans la vue Journal.</p>
                    </div>
                </div>

                {/* --- Colonne de droite : Aperçu Financier et Formulaire --- */}
                <div className="w-full lg:w-2/3">
                    <div className="bg-white dark:bg-gray-800 shadow-sm sm:rounded-lg p-6 min-h-[500px]">
                        {!selectedStudent ? (
                            <div className="flex flex-col items-center justify-center h-full pt-20 text-gray-400">
                                <span className="text-6xl mb-4">💳</span>
                                <p className="text-xl text-gray-500">Sélectionnez un élève à gauche pour démarrer un encaissement.</p>
                            </div>
                        ) : (
                            <div>
                                <h3 className="text-xl font-bold text-blue-700 dark:text-blue-400 mb-6 border-b border-gray-200 dark:border-gray-700 pb-2">Situation Financière</h3>

                                {/* Bilan Financier (Solde Glissant) */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                                    <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg border border-gray-200 dark:border-gray-600 text-center">
                                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Mnt Total Scolarité</p>
                                        <p className="text-xl font-bold text-gray-800 dark:text-gray-200">
                                            {currentFinances?.hasConfiguredFee ? formatCurrency(currentFinances.totalDue) : 'Non Configuré'}
                                        </p>
                                    </div>
                                    <div className="bg-green-50 dark:bg-green-900/30 p-4 rounded-lg border border-green-200 dark:border-green-800 text-center">
                                        <p className="text-sm text-green-600 dark:text-green-400 mb-1">Total déjà payé</p>
                                        <p className="text-xl font-bold text-green-700 dark:text-green-300">
                                            {formatCurrency(currentFinances?.totalPaid || 0)}
                                        </p>
                                    </div>
                                    <div className="bg-red-50 dark:bg-red-900/30 p-4 rounded-lg border border-red-200 dark:border-red-800 text-center">
                                        <p className="text-sm text-red-600 dark:text-red-400 mb-1">Reste à payer</p>
                                        <p className="text-2xl font-black text-red-700 dark:text-red-400">
                                            {formatCurrency(currentFinances?.remaining || 0)}
                                        </p>
                                    </div>
                                </div>

                                {/* Cas où aucun tarif n'est défini */}
                                {!currentFinances?.hasConfiguredFee && (
                                    <div className="mb-6 p-4 bg-orange-50 dark:bg-orange-900 border-l-4 border-orange-400 text-orange-700 dark:text-orange-200 rounded">
                                        <strong>Attention :</strong> Aucun tarif global de scolarité n'a été défini pour la classe de cet élève. Vous pouvez quand même encaisser de l'argent mais le Reste à Payer sera faussé. Veuillez configurer le tarif de la classe dans l'onglet "Tarifs de Scolarité".
                                    </div>
                                )}

                                {/* Formulaire de Caisse */}
                                <form onSubmit={submitPayment} className="bg-gray-50 dark:bg-gray-750 p-6 rounded-lg border border-gray-200 dark:border-gray-700">
                                    <h4 className="font-bold text-gray-900 dark:text-gray-100 mb-4">Nouvel Encaissement</h4>
                                    
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                                        <div>
                                            <InputLabel htmlFor="amount" value="Montant versé (FCFA)" />
                                            <TextInput 
                                                id="amount" type="number" step="500" className="mt-1 block w-full text-2xl font-bold text-blue-600" 
                                                value={data.amount} 
                                                onChange={(e) => setData('amount', e.target.value)} 
                                                required autoFocus
                                                placeholder="ex: 15000"
                                            />
                                            <InputError message={errors.amount} className="mt-2" />
                                        </div>

                                        <div>
                                            <InputLabel htmlFor="payment_method" value="Mode de Paiement" />
                                            <select 
                                                id="payment_method" 
                                                className="mt-1 block w-full border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 rounded-md shadow-sm h-12"
                                                value={data.payment_method} 
                                                onChange={(e) => setData('payment_method', e.target.value)}
                                            >
                                                <option value="cash">Espèces</option>
                                                <option value="check">Chèque</option>
                                                <option value="bank_transfer">Virement Bancaire / Mobile Money</option>
                                                <option value="online">Paiement en ligne</option>
                                            </select>
                                            <InputError message={errors.payment_method} className="mt-2" />
                                        </div>
                                    </div>

                                    <div className="mb-6">
                                        <InputLabel htmlFor="reference" value="Référence (N° Chèque, Identifiant Mobile Money...)" />
                                        <TextInput 
                                            id="reference" type="text" className="mt-1 block w-full" 
                                            value={data.reference} 
                                            onChange={(e) => setData('reference', e.target.value)} 
                                            placeholder="Optionnel pour les espèces"
                                        />
                                        <InputError message={errors.reference} className="mt-2" />
                                    </div>

                                    <div className="flex justify-end pt-4 border-t border-gray-200 dark:border-gray-700">
                                        <PrimaryButton 
                                            disabled={processing || !data.amount} 
                                            className="px-8 py-4 text-lg bg-green-600 hover:bg-green-700"
                                        >
                                            💳 Valider le Paiement
                                        </PrimaryButton>
                                    </div>
                                </form>

                            </div>
                        )}
                    </div>
                </div>

            </div>
        </AuthenticatedLayout>
    );
}
