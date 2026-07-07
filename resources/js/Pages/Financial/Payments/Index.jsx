import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import PrimaryButton from '@/Components/PrimaryButton';

export default function Index({ auth, recentPayments, currentYear, status }) {
    
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'XAF', maximumFractionDigits: 0 }).format(amount);
    };

    const translateMethod = (method) => {
        const methods = {
            'cash': 'Espèces',
            'check': 'Chèque',
            'bank_transfer': 'Transfert / MoMo',
            'online': 'En ligne'
        };
        return methods[method] || method;
    };

    const totalCaisse = recentPayments.reduce((sum, p) => sum + parseFloat(p.amount_paid), 0);

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-semibold text-xl text-gray-800 dark:text-gray-200 leading-tight">Journal de Caisse</h2>}
        >
            <Head title="Historique des Paiements" />

            <div className="py-12 max-w-7xl mx-auto sm:px-6 lg:px-8">
                
                {status && (
                    <div className="mb-6 bg-green-50 dark:bg-green-900 border-l-4 border-green-500 p-4 text-green-800 dark:text-green-200 shadow-sm rounded-lg flex justify-between items-center">
                        <span>✅ {status}</span>
                    </div>
                )}

                {/* Dashboard Metrics */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6 border-l-4 border-blue-500">
                        <div className="flex justify-between items-center">
                            <div>
                                <p className="text-gray-500 text-sm font-semibold uppercase tracking-wider mb-1">Caisse du Jour (Récent)</p>
                                <p className="text-3xl font-black text-gray-900 dark:text-white">{formatCurrency(totalCaisse)}</p>
                            </div>
                            <div className="text-4xl">💰</div>
                        </div>
                    </div>
                    <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg shadow-sm p-6 text-white flex justify-between items-center">
                        <div>
                            <p className="text-white/80 text-sm font-semibold uppercase tracking-wider mb-1">Nouveau Paiement</p>
                            <p className="text-xl font-bold">Ouvrir la caisse</p>
                        </div>
                        <Link href={route('financial.payments.create')}>
                            <PrimaryButton className="bg-white text-blue-700 hover:bg-gray-100">
                                + Encaisser
                            </PrimaryButton>
                        </Link>
                    </div>
                </div>

                {/* Tableau de l'historique */}
                <div className="bg-white dark:bg-gray-800 shadow-sm sm:rounded-lg overflow-hidden">
                    <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                        <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">50 Dernières Transactions</h3>
                    </div>

                    <div className="overflow-x-auto">
                        {recentPayments.length === 0 ? (
                            <div className="p-10 text-center text-gray-500">Aucun paiement enregistré pour l'instant.</div>
                        ) : (
                            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                <thead className="bg-gray-50 dark:bg-gray-700">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase">Date & Reçu</th>
                                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase">Élève</th>
                                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase">Mode</th>
                                        <th className="px-6 py-3 text-right text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase">Montant</th>
                                        <th className="px-6 py-3 text-right text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                    {recentPayments.map((payment) => (
                                        <tr key={payment.id} className="hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm font-bold text-gray-900 dark:text-gray-200">{payment.reference}</div>
                                                <div className="text-xs text-gray-500">{new Date(payment.payment_date).toLocaleString('fr-FR')}</div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm font-bold text-gray-900 dark:text-white uppercase">{payment.student?.person?.firstname} {payment.student?.person?.lastname}</div>
                                                <div className="text-xs text-gray-500">{payment.student?.current_class?.libelle}</div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300">
                                                    {translateMethod(payment.payment_method)}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-black text-green-600 dark:text-green-400">
                                                +{formatCurrency(payment.amount_paid)}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                <a 
                                                    href={route('financial.payments.receipt', payment.id)}
                                                    target="_blank"
                                                    className="inline-flex items-center text-blue-600 dark:text-blue-400 hover:text-blue-900"
                                                >
                                                    🖨️ Imprimer Reçu
                                                </a>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>

            </div>
        </AuthenticatedLayout>
    );
}
