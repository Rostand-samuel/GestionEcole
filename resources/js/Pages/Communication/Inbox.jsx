import { useState, useEffect, useRef } from 'react';
import { Head, useForm, router } from '@inertiajs/react';
import ParentLayout from '@/Layouts/ParentLayout';
import axios from 'axios';

/**
 * Boîte de réception parent avec polling toutes les 30 secondes.
 * Messagerie bidirectionnelle parent ↔ direction.
 */
export default function Inbox({ auth, messages: initialMessages = [], unreadMessagesCount = 0 }) {
    const [messages, setMessages] = useState(initialMessages);
    const [unreadCount, setUnreadCount] = useState(unreadMessagesCount);
    const [selectedMsg, setSelectedMsg] = useState(null);
    const [showCompose, setShowCompose] = useState(false);
    const [polling, setPolling]     = useState(false);
    const [newAlert, setNewAlert]   = useState(null);
    const pollingRef = useRef(null);

    const { data, setData, post, processing, reset } = useForm({
        subject: '',
        message: '',
    });

    // Polling toutes les 30 secondes pour simuler le temps réel
    useEffect(() => {
        const poll = async () => {
            try {
                setPolling(true);
                const res = await axios.get(route('communication.poll'));
                const { unread_count, messages: newMsgs } = res.data;

                if (unread_count > unreadCount) {
                    setUnreadCount(unread_count);
                    // Rafraîchir la page Inertia pour avoir les nouveaux messages
                    setNewAlert(`📬 ${unread_count - unreadCount} nouveau(x) message(s) reçu(s) !`);
                    setTimeout(() => {
                        router.reload({ only: ['messages', 'unreadMessagesCount'] });
                        setNewAlert(null);
                    }, 3000);
                }
            } catch (e) {
                // Silencieux en cas d'erreur réseau
            } finally {
                setPolling(false);
            }
        };

        pollingRef.current = setInterval(poll, 30000);
        return () => clearInterval(pollingRef.current);
    }, [unreadCount]);

    // Synchroniser les messages quand Inertia recharge
    useEffect(() => {
        setMessages(initialMessages);
        setUnreadCount(unreadMessagesCount);
    }, [initialMessages, unreadMessagesCount]);

    const handleSelect = (msg) => {
        setSelectedMsg(msg);
        if (!msg.pivot?.is_read) {
            router.post(route('communication.read', msg.id), {}, {
                preserveScroll: true,
                onSuccess: () => {
                    setMessages(prev => prev.map(m =>
                        m.id === msg.id ? { ...m, pivot: { ...m.pivot, is_read: true } } : m
                    ));
                    setUnreadCount(c => Math.max(0, c - 1));
                }
            });
        }
    };

    const handleSend = (e) => {
        e.preventDefault();
        post(route('communication.send'), {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                setShowCompose(false);
            }
        });
    };

    const formatDate = (d) => {
        if (!d) return '';
        return new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
    };

    const typeColor = (type) => {
        const colors = {
            announcement: 'bg-blue-100 text-blue-700',
            discipline:   'bg-red-100 text-red-700',
            pharmacie:    'bg-emerald-100 text-emerald-700',
            message:      'bg-violet-100 text-violet-700',
        };
        return colors[type] || 'bg-slate-100 text-slate-600';
    };

    const typeLabel = (type) => {
        const labels = {
            announcement: '📢 Communiqué',
            discipline:   '🚩 Discipline',
            pharmacie:    '🏥 Pharmacie',
            message:      '✉️ Message',
        };
        return labels[type] || type;
    };

    return (
        <ParentLayout title="Messagerie" unreadCount={unreadCount}>
            <Head title="Messagerie — Boîte de réception" />

            {/* Alerte temps réel */}
            {newAlert && (
                <div className="fixed top-4 right-4 z-50 bg-indigo-600 text-white px-5 py-3 rounded-2xl shadow-xl flex items-center gap-3 animate-bounce">
                    <span className="text-xl">🔔</span>
                    <span className="font-semibold text-sm">{newAlert}</span>
                </div>
            )}

            <div className="flex gap-6 h-[calc(100vh-160px)]">

                {/* Liste des messages */}
                <div className="w-full md:w-2/5 flex flex-col bg-white rounded-2xl border border-sky-100 shadow-sm overflow-hidden">
                    {/* Header */}
                    <div className="p-4 border-b border-sky-100 flex items-center justify-between">
                        <div>
                            <h2 className="font-bold text-slate-800">Messagerie</h2>
                            <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                                {polling && <span className="inline-block w-2 h-2 bg-green-400 rounded-full animate-pulse" />}
                                {unreadCount > 0
                                    ? <span className="text-indigo-600 font-semibold">{unreadCount} non lu(s)</span>
                                    : 'Tout est lu'}
                            </p>
                        </div>
                        <button
                            onClick={() => { setShowCompose(true); setSelectedMsg(null); }}
                            className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold px-3 py-2 rounded-xl transition-all shadow"
                        >
                            ✏️ Écrire
                        </button>
                    </div>

                    {/* Liste */}
                    <div className="flex-1 overflow-y-auto divide-y divide-sky-50">
                        {messages.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-full text-center p-8">
                                <span className="text-5xl mb-3 opacity-40">📭</span>
                                <p className="text-slate-500 text-sm">Votre boîte de réception est vide.</p>
                            </div>
                        ) : messages.map(msg => {
                            const isRead   = msg.pivot?.is_read;
                            const isActive = selectedMsg?.id === msg.id;
                            return (
                                <button
                                    key={msg.id}
                                    onClick={() => handleSelect(msg)}
                                    className={`w-full text-left p-4 transition-colors ${
                                        isActive ? 'bg-indigo-50' : isRead ? 'hover:bg-slate-50' : 'bg-indigo-50/50 hover:bg-indigo-50'
                                    }`}
                                >
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 mb-1">
                                                {!isRead && <span className="w-2 h-2 bg-indigo-500 rounded-full shrink-0" />}
                                                <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${typeColor(msg.communication_type)}`}>
                                                    {typeLabel(msg.communication_type)}
                                                </span>
                                            </div>
                                            <p className={`text-sm truncate ${isRead ? 'text-slate-600' : 'text-slate-900 font-bold'}`}>
                                                {msg.subject}
                                            </p>
                                            <p className="text-xs text-slate-400 mt-1 truncate">
                                                De : {msg.sender?.person?.firstname} {msg.sender?.person?.lastname}
                                            </p>
                                        </div>
                                        <span className="text-xs text-slate-400 shrink-0 mt-1">
                                            {formatDate(msg.sent_date)}
                                        </span>
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Panneau de droite */}
                <div className="flex-1 bg-white rounded-2xl border border-sky-100 shadow-sm overflow-hidden flex flex-col">
                    {showCompose ? (
                        /* Formulaire de composition */
                        <div className="p-6 flex-1 overflow-y-auto">
                            <div className="flex items-center justify-between mb-5">
                                <h3 className="font-bold text-slate-800 text-lg">✏️ Nouveau message à la direction</h3>
                                <button onClick={() => setShowCompose(false)} className="text-slate-400 hover:text-slate-600 text-xl">✕</button>
                            </div>
                            <form onSubmit={handleSend} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-1">Objet</label>
                                    <input
                                        type="text"
                                        value={data.subject}
                                        onChange={e => setData('subject', e.target.value)}
                                        placeholder="Ex: Demande d'information sur les notes..."
                                        className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-1">Message</label>
                                    <textarea
                                        rows={8}
                                        value={data.message}
                                        onChange={e => setData('message', e.target.value)}
                                        placeholder="Écrivez votre message ici..."
                                        className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400 resize-none"
                                        required
                                    />
                                </div>
                                <div className="flex gap-3">
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold px-6 py-2.5 rounded-xl transition-all shadow"
                                    >
                                        {processing ? '⏳ Envoi...' : '📤 Envoyer'}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setShowCompose(false)}
                                        className="bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold px-5 py-2.5 rounded-xl transition-all"
                                    >
                                        Annuler
                                    </button>
                                </div>
                            </form>
                        </div>
                    ) : selectedMsg ? (
                        /* Affichage du message */
                        <div className="p-6 flex-1 overflow-y-auto">
                            <div className="mb-5 pb-5 border-b border-sky-100">
                                <span className={`text-xs px-2 py-1 rounded-full font-semibold ${typeColor(selectedMsg.communication_type)}`}>
                                    {typeLabel(selectedMsg.communication_type)}
                                </span>
                                <h3 className="text-xl font-black text-slate-800 mt-3 mb-1">{selectedMsg.subject}</h3>
                                <div className="flex items-center gap-3 text-sm text-slate-500">
                                    <span>De : <strong>{selectedMsg.sender?.person?.firstname} {selectedMsg.sender?.person?.lastname}</strong></span>
                                    <span>·</span>
                                    <span>{formatDate(selectedMsg.sent_date)}</span>
                                </div>
                            </div>
                            <div className="text-slate-700 text-sm leading-relaxed whitespace-pre-wrap">
                                {selectedMsg.message}
                            </div>
                        </div>
                    ) : (
                        /* Placeholder */
                        <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
                            <span className="text-7xl mb-4 opacity-20">✉️</span>
                            <p className="text-slate-400 font-semibold">Sélectionnez un message pour le lire</p>
                            <p className="text-slate-400 text-sm mt-1">ou composez un nouveau message pour la direction</p>
                        </div>
                    )}
                </div>
            </div>
        </ParentLayout>
    );
}
