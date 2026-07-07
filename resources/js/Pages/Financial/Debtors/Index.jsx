import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router } from '@inertiajs/react';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import { useState } from 'react';
import debounce from 'lodash/debounce';

/**
 * Tableau de Bord des élèves insolvables (Impayés).
 */
export default function Index({ auth, classes, debtors, totalSchoolDebt, filters }) {
    const [search, setSearch] = useState(filters.search || '');

    const handleFilterChange = (key, value) => {
        const newFilters = { ...filters, [key]: value };
        router.get(route('financial.debtors.index'), newFilters, { preserveState: true, replace: true });
    };

    const handleSearch = debounce((value) => {
        handleFilterChange('search', value);
    }, 300);

    const handlePrint = () => {
        window.print();
    };

    // Formatteur Monétaire
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'XAF', maximumFractionDigits: 0 }).format(amount);
    };

    // Détermine la couleur de la barre de complétion selon l'argent déjà payé
    const getProgressColor = (percentage) => {
        if (percentage >= 70) return 'bg-green-500';
        if (percentage >= 40) return 'bg-yellow-500';
        return 'bg-red-500';
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-semibold text-xl text-gray-800 dark:text-gray-200 leading-tight">Tableau de Suivi des Impayés</h2>}
        >
            <Head title="Suivi des Impayés" />

            <div className="py-12 max-w-7xl mx-auto sm:px-6 lg:px-8">
                
                {/* --- Indicateur Clé de Performance (KPI) --- */}
                <div className="mb-8 p-6 bg-gradient-to-r from-red-600 to-red-800 rounded-lg shadow-lg text-white flex flex-col md:flex-row justify-between items-center transform transition hover:scale-[1.01]">
                    <div>
                        <h3 className="text-red-100 font-semibold uppercase tracking-wider text-sm mb-2">Manque à gagner total (Dette Scolaire)</h3>
                        <p className="text-4xl md:text-5xl font-black drop-shadow-md">{formatCurrency(totalSchoolDebt)}</p>
                    </div>
                    <div className="mt-4 md:mt-0 text-red-200 text-right">
                        <p className="text-lg"><strong>{debtors.length}</strong> élève(s) ont des impayés.</p>
                        <p className="text-sm opacity-80">(Selon les filtres actuels)</p>
                    </div>
                </div>

                {/* --- Filtres & Actions --- */}
                <div className="bg-white dark:bg-gray-800 shadow-sm sm:rounded-lg p-6 mb-6 no-print">
                    <div className="flex flex-col md:flex-row justify-between items-end gap-4">
                        <div className="flex flex-1 gap-4 w-full">
                            <div className="flex-1">
                                <InputLabel htmlFor="search" value="Rechercher un élève" />
                                <TextInput 
                                    id="search"
                                    className="mt-1 block w-full"
                                    placeholder="Nom ou matricule..."
                                    value={search}
                                    onChange={(e) => {
                                        setSearch(e.target.value);
                                        handleSearch(e.target.value);
                                    }}
                                />
                            </div>
                            <div className="w-1/3">
                                <InputLabel htmlFor="class_filter" value="Filtrer par classe" />
                                <select 
                                    id="class_filter" 
                                    className="mt-1 block w-full border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 rounded-md shadow-sm focus:ring-blue-500"
                                    value={filters.class_id || ''}
                                    onChange={(e) => handleFilterChange('class_id', e.target.value)}
                                >
                                    <option value="">== Toute l'école ==</option>
                                    {classes.map(c => <option key={c.id} value={c.id}>{c.libelle}</option>)}
                                </select>
                            </div>
                        </div>
                        
                        <button 
                            onClick={handlePrint}
                            className="inline-flex items-center px-4 py-2 bg-gray-100 dark:bg-gray-700 border border-transparent rounded-md font-semibold text-xs text-gray-700 dark:text-gray-300 uppercase tracking-widest hover:bg-gray-200 dark:hover:bg-gray-600 focus:outline-none transition ease-in-out duration-150 h-10"
                        >
                            🖨️ Imprimer la liste
                        </button>
                    </div>
                </div>

                {/* --- Titre pour l'impression --- */}
                <div className="hidden print:block mb-8 text-center border-b-2 border-red-600 pb-4">
                    <h1 className="text-2xl font-bold uppercase text-red-700">État des Impayés - Scolarité</h1>
                    <p className="text-sm text-gray-500 italic mt-1">Document de travail confidentiel - Généré le {new Date().toLocaleDateString()}</p>
                </div>

                {/* --- Liste des Débiteurs --- */}
                <div className="bg-white dark:bg-gray-800 shadow-sm sm:rounded-lg overflow-hidden">
                    <div className="p-6 border-b border-gray-200 dark:border-gray-700 no-print">
                        <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-1">Détails des Impayés</h3>
                        <p className="text-sm text-gray-500">Les élèves sont classés par ordre de priorité (plus grosse dette en premier).</p>
                    </div>

                    <div className="overflow-x-auto">
                        {debtors.length === 0 ? (
                            <div className="p-16 flex flex-col items-center justify-center text-center">
                                <span className="text-5xl mb-4">🏆</span>
                                <h4 className="text-xl font-bold text-gray-700 dark:text-gray-300">Excellente Nouvelle !</h4>
                                <p className="text-gray-500">Aucun impayé détecté selon les filtres actuels.</p>
                            </div>
                        ) : (
                            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                <thead className="bg-gray-50 dark:bg-gray-700">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase">Élève</th>
                                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase">Classe</th>
                                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase w-32 no-print">Progression</th>
                                        <th className="px-6 py-3 text-right text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase">A Payé</th>
                                        <th className="px-6 py-3 text-right text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase">Dette</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                    {debtors.map((debtor) => (
                                        <tr key={debtor.id} className="hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="font-bold text-gray-900 dark:text-white uppercase text-xs">{debtor.name}</div>
                                                <div className="text-[10px] text-gray-500 font-mono">{debtor.matricule}</div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-300">
                                                {debtor.class_name || 'N/A'}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap no-print">
                                                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5 mb-1">
                                                    <div className={`${getProgressColor(debtor.completeness_percentage)} h-1.5 rounded-full`} style={{ width: `${debtor.completeness_percentage}%` }}></div>
                                                </div>
                                                <div className="text-[9px] text-gray-500 text-right">{debtor.completeness_percentage}%</div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-xs text-gray-500 dark:text-gray-400">
                                                {formatCurrency(debtor.total_paid)}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right font-black text-sm text-red-600 dark:text-red-400">
                                                {formatCurrency(debtor.remaining)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>

            </div>

            <style dangerouslySetInnerHTML={{ __html: `
                @media print {
                    .no-print { display: none !important; }
                    body { background: white !important; }
                    .max-w-7xl { max-width: 100% !important; margin: 0 !important; padding: 0 !important; }
                    .py-12 { padding: 0 !important; }
                    .bg-gradient-to-r { background: #fef2f2 !important; color: #991b1b !important; border: 1px solid #fee2e2; }
                    .text-white { color: black !important; }
                    table { width: 100% !important; border-collapse: collapse; }
                    th, td { border: 1px solid #eee !important; padding: 8px !important; }
                }
            `}} />
        </AuthenticatedLayout>
    );
}
