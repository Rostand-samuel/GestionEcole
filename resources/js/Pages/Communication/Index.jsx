import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import PrimaryButton from '@/Components/PrimaryButton';
import ExpandableList from '@/Components/ExpandableList';
import { useState } from 'react';

/**
 * Liste des communications envoyées par l'administration.
 */
export default function Index({ auth, communications }) {
    const [selectedAnnouncement, setSelectedAnnouncement] = useState(null);
    
    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-semibold text-xl text-gray-800 dark:text-gray-200 leading-tight">Historique des Communications</h2>}
        >
            <Head title="Journal des Annonces" />

            <div className="py-12 max-w-7xl mx-auto sm:px-6 lg:px-8">
                
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h3 className="text-2xl font-black text-gray-900 dark:text-white uppercase tracking-tight">Annonces Diffusées</h3>
                        <p className="text-gray-500">Retrouvez ici tous les messages envoyés aux familles (Annonces globales ou par classe).</p>
                    </div>
                    <Link href={route('communication.create')}>
                        <PrimaryButton className="px-6 py-3 bg-blue-600">
                            + Nouvelle Annonce
                        </PrimaryButton>
                    </Link>
                </div>

                <div className="bg-white dark:bg-gray-800 shadow-sm sm:rounded-lg overflow-hidden border border-gray-100 dark:border-gray-700">
                    {communications.length === 0 ? (
                        <div className="p-20 text-center flex flex-col items-center">
                            <span className="text-5xl mb-4">📭</span>
                            <p className="text-xl text-gray-500">Aucune annonce n'a encore été diffusée.</p>
                        </div>
                    ) : (
                        <ExpandableList
                            data={communications}
                            limit={10}
                            renderList={(visibleCommunications) => (
                                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                    <thead className="bg-gray-50 dark:bg-gray-900 text-left">
                                        <tr>
                                            <th className="px-6 py-4 text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-widest">Date d'envoi</th>
                                            <th className="px-6 py-4 text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-widest">Objet / Titre</th>
                                            <th className="px-6 py-4 text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-widest">Cible</th>
                                            <th className="px-6 py-4 text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-widest">Statut</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                        {visibleCommunications.map((msg) => (
                                            <tr 
                                                key={msg.id} 
                                                onClick={() => setSelectedAnnouncement(msg)}
                                                className="hover:bg-gray-50 dark:hover:bg-gray-750 cursor-pointer transition-colors"
                                                title="Cliquez pour lire l'intégralité"
                                            >
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-mono">
                                                    {new Date(msg.sent_date).toLocaleString('fr-FR')}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="text-sm font-bold text-gray-900 dark:text-white underline decoration-dotted decoration-bordeaux-200 hover:text-bordeaux-900">{msg.subject}</div>
                                                    <div className="text-[10px] text-gray-400 truncate max-w-sm italic">"{msg.message}"</div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    {msg.recipient_type === 'all_parents' ? (
                                                        <span className="px-3 py-1 text-[10px] font-bold uppercase rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                                                            📢 Tous Parents
                                                        </span>
                                                    ) : msg.recipient_type === 'admin' ? (
                                                        <span className="px-3 py-1 text-[10px] font-bold uppercase rounded-full bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300">
                                                            📩 Reçu d'un Parent
                                                        </span>
                                                    ) : (
                                                        <div className="flex flex-col">
                                                            <span className="px-3 py-1 text-[10px] font-bold uppercase rounded-full bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300 w-fit">
                                                                🎓 Classe : {msg.target_class?.libelle}
                                                            </span>
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className="text-xs text-green-600 font-bold flex items-center gap-1">
                                                        <span className="w-2 h-2 rounded-full bg-green-500"></span> Diffusé
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        />
                    )}
                </div>

            </div>

            {/* Modal Détails Annonce */}
            {selectedAnnouncement && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-3xl shadow-2xl border border-gray-100 max-w-lg w-full overflow-hidden transition-all transform duration-300 animate-fade-in">
                        {/* Header */}
                        <div className="bg-bordeaux-950 px-6 py-4 flex justify-between items-center text-white">
                            <h3 className="font-black text-sm uppercase tracking-wider flex items-center gap-2">
                                📢 Détails de l'Annonce
                            </h3>
                            <button 
                                onClick={() => setSelectedAnnouncement(null)} 
                                className="text-white hover:text-red-200 text-xl font-bold bg-white/10 hover:bg-white/20 rounded-full w-8 h-8 flex items-center justify-center transition-colors"
                            >
                                ✕
                            </button>
                        </div>
                        
                        <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
                            {/* Subject */}
                            <div>
                                <span className="text-[10px] uppercase font-black text-gray-400">Objet / Titre</span>
                                <h4 className="text-lg font-black text-gray-900 leading-snug mt-1">
                                    {selectedAnnouncement.subject}
                                </h4>
                            </div>

                            {/* Metadata Grid */}
                            <div className="grid grid-cols-2 gap-4 border-t border-b border-gray-100 py-4">
                                <div className="space-y-0.5">
                                    <span className="text-[10px] uppercase font-black text-gray-400">Date d'envoi</span>
                                    <p className="text-sm font-bold text-gray-800">
                                        {new Date(selectedAnnouncement.sent_date).toLocaleString('fr-FR')}
                                    </p>
                                </div>
                                <div className="space-y-0.5">
                                    <span className="text-[10px] uppercase font-black text-gray-400">Destinataires</span>
                                    <div className="mt-1">
                                        {selectedAnnouncement.recipient_type === 'all_parents' ? (
                                            <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                                                📢 Tous Parents
                                            </span>
                                        ) : selectedAnnouncement.recipient_type === 'admin' ? (
                                            <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase rounded-full bg-green-50 text-green-700 border border-green-200">
                                                📩 Reçu d'un Parent
                                            </span>
                                        ) : (
                                            <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase rounded-full bg-purple-50 text-purple-750 border border-purple-200">
                                                🎓 Classe : {selectedAnnouncement.target_class?.libelle}
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <div className="space-y-0.5 col-span-2">
                                    <span className="text-[10px] uppercase font-black text-gray-400">Expéditeur</span>
                                    <p className="text-sm font-bold text-gray-800">
                                        {selectedAnnouncement.sender?.person ? `${selectedAnnouncement.sender.person.firstname} ${selectedAnnouncement.sender.person.lastname}` : 'Administration'}
                                    </p>
                                </div>
                            </div>

                            {/* Message Body */}
                            <div className="space-y-1.5">
                                <span className="text-[10px] uppercase font-black text-gray-400">Message</span>
                                <div className="bg-gray-50/80 border border-gray-150 rounded-2xl p-5 text-sm text-gray-850 whitespace-pre-wrap leading-relaxed italic">
                                    "{selectedAnnouncement.message}"
                                </div>
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="bg-gray-50 border-t border-gray-100 p-4 flex justify-end">
                            <button
                                onClick={() => setSelectedAnnouncement(null)}
                                className="bg-bordeaux-950 hover:bg-bordeaux-900 text-white text-xs font-bold px-5 py-2.5 rounded-xl transition-colors"
                            >
                                Fermer
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
