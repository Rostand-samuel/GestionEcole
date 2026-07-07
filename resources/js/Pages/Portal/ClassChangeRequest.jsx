import { Head, useForm } from '@inertiajs/react';
import ParentLayout from '@/Layouts/ParentLayout';
import InputError from '@/Components/InputError';

export default function ClassChangeRequest({ auth, student, classes, existingRequest, unreadMessagesCount = 0 }) {
    const { data, setData, post, processing, errors } = useForm({
        requested_class_id: '',
        reason: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('portal.child.class-change.store', student.id));
    };

    const statusColors = {
        pending: 'bg-amber-100 text-amber-700 border-amber-200',
        approved: 'bg-emerald-100 text-emerald-700 border-emerald-200',
        rejected: 'bg-red-100 text-red-700 border-red-200',
    };
    const statusLabels = { pending: '⏳ En attente', approved: '✅ Approuvée', rejected: '❌ Refusée' };

    return (
        <ParentLayout
            title="Demande de changement de classe"
            backHref={route('portal.child.show', student.id)}
            backLabel="Retour au dossier"
            unreadCount={unreadMessagesCount}
        >
            <Head title="Changement de classe" />

            <div className="max-w-lg mx-auto space-y-6">
                {/* Infos élève */}
                <div className="bg-white rounded-2xl p-5 border border-sky-100 shadow-sm flex items-center gap-4">
                    <div className="w-12 h-12 bg-indigo-100 rounded-2xl flex items-center justify-center text-xl font-black text-indigo-600">
                        {student.person.firstname.charAt(0)}
                    </div>
                    <div>
                        <p className="font-bold text-slate-800">{student.person.firstname} {student.person.lastname}</p>
                        <p className="text-sm text-slate-500">Classe actuelle : <strong className="text-indigo-600">{student.current_class?.libelle ?? '—'}</strong></p>
                    </div>
                </div>

                {/* Demande existante */}
                {existingRequest && (
                    <div className={`rounded-2xl p-5 border-2 ${statusColors[existingRequest.status]}`}>
                        <h3 className="font-bold mb-2">{statusLabels[existingRequest.status]}</h3>
                        <p className="text-sm">Classe demandée : <strong>{existingRequest.requested_class?.libelle}</strong></p>
                        <p className="text-sm mt-1">Motif : {existingRequest.reason}</p>
                        {existingRequest.review_comment && (
                            <p className="text-sm mt-2 italic">Commentaire admin : "{existingRequest.review_comment}"</p>
                        )}
                    </div>
                )}

                {/* Formulaire (seulement si pas de demande en attente) */}
                {(!existingRequest || existingRequest.status === 'rejected') && (
                    <div className="bg-white rounded-2xl border border-sky-100 shadow-sm overflow-hidden">
                        <div className="bg-gradient-to-r from-amber-500 to-orange-400 px-6 py-4">
                            <h2 className="text-white font-bold">🔄 Nouvelle demande</h2>
                            <p className="text-amber-50 text-xs mt-1">La demande sera soumise à validation par l'administration.</p>
                        </div>
                        <form onSubmit={submit} className="p-6 space-y-5">
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-2">Classe souhaitée</label>
                                <select
                                    value={data.requested_class_id}
                                    onChange={e => setData('requested_class_id', e.target.value)}
                                    required
                                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                                >
                                    <option value="">— Choisir une classe —</option>
                                    {classes.filter(c => c.id !== student.class_id).map(c => (
                                        <option key={c.id} value={c.id}>{c.libelle}</option>
                                    ))}
                                </select>
                                <InputError message={errors.requested_class_id} />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-2">Motif de la demande</label>
                                <textarea
                                    value={data.reason}
                                    onChange={e => setData('reason', e.target.value)}
                                    required
                                    rows={4}
                                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500 resize-none"
                                    placeholder="Expliquez brièvement la raison de votre demande..."
                                />
                                <InputError message={errors.reason} />
                            </div>
                            <div className="bg-amber-50 rounded-xl p-4 text-xs text-amber-700 border border-amber-100">
                                ⚠️ Cette demande est soumise à validation. L'administration vous contactera pour confirmer le changement.
                            </div>
                            <button type="submit" disabled={processing}
                                className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-white font-bold rounded-2xl transition-all shadow-lg disabled:opacity-60">
                                {processing ? 'Envoi...' : 'Soumettre la demande'}
                            </button>
                        </form>
                    </div>
                )}
            </div>
        </ParentLayout>
    );
}
