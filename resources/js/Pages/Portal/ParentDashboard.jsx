import { Head, Link } from '@inertiajs/react';
import ParentLayout from '@/Layouts/ParentLayout';
import { useState, useRef, useEffect } from 'react';

/* ──────────────────────────────────────────────────────────────
   Base de connaissances du chatbot (questions / réponses)
   ────────────────────────────────────────────────────────────── */
const KB = [
    {
        keywords: ['note', 'bulletin', 'résultat', 'résultats', 'résultat', 'moyenne', 'trimestre', 'composition'],
        answer: '📊 Pour consulter les notes de votre enfant, cliquez sur **"Consulter le dossier complet"** depuis sa carte. Vous y verrez toutes les notes par matière et par trimestre, ainsi que la possibilité de télécharger le bulletin PDF.',
    },
    {
        keywords: ['absence', 'présence', 'assiduité', 'absent', 'retard'],
        answer: '📋 Les absences et retards de votre enfant sont visibles dans son **dossier complet**. Vous pouvez également justifier une absence en contactant la direction via la messagerie.',
    },
    {
        keywords: ['paiement', 'scolarité', 'frais', 'payer', 'facture', 'reçu', 'solde', 'impayé', 'reste'],
        answer: '💳 Vous pouvez vérifier le solde de scolarité depuis la carte de chaque enfant. Si un montant reste dû, le bouton **"Effectuer un paiement"** apparaît. Un reçu PDF est généré automatiquement après chaque paiement.',
    },
    {
        keywords: ['emploi', 'temps', 'planning', 'horaire', 'cours', 'programme', 'classe'],
        answer: '📅 L\'emploi du temps de votre enfant est accessible depuis son **dossier complet** → onglet "Emploi du temps". Il affiche tous les cours de la semaine avec les horaires, matières et salles.',
    },
    {
        keywords: ['message', 'messagerie', 'contacter', 'direction', 'communication', 'annonce'],
        answer: '✉️ Pour contacter la direction ou consulter les annonces, rendez-vous dans **"Messages"** (lien rapide en bas du tableau de bord). Vous pourrez envoyer un message et recevoir les réponses de l\'équipe pédagogique.',
    },
    {
        keywords: ['mot de passe', 'mdp', 'password', 'connexion', 'identifiant', 'compte'],
        answer: '🔑 Pour modifier votre mot de passe, cliquez sur **"Mon Compte"** dans les liens rapides en bas du tableau de bord, puis allez dans la section "Sécurité".',
    },
    {
        keywords: ['inscription', 'réinscription', 'inscrire', 'dossier', 'document', 'naissance', 'acte'],
        answer: '📁 Pour toute demande d\'inscription ou de réinscription, veuillez contacter directement le secrétariat via la **messagerie**. Vous pouvez aussi demander la liste des documents requis par ce biais.',
    },
    {
        keywords: ['discipline', 'punition', 'sanction', 'rapport', 'comportement', 'incident'],
        answer: '⚠️ Les rapports disciplinaires concernant votre enfant vous sont notifiés par messagerie. Vous pouvez consulter l\'historique complet dans le **dossier de votre enfant**.',
    },
    {
        keywords: ['pharmacie', 'santé', 'médical', 'infirmerie', 'accident', 'blessure', 'soin'],
        answer: '🏥 En cas d\'incident médical, l\'infirmier(e) vous notifie automatiquement par message. L\'historique des soins est consultable dans le **dossier complet** de votre enfant.',
    },
    {
        keywords: ['cantine', 'repas', 'déjeuner', 'restaurant', 'menu'],
        answer: '🍽️ Le menu de la cantine est mis à jour quotidiennement par le gestionnaire. Vous pouvez consulter les menus récents dans la section **Cantine** si vous y avez accès, ou contacter la direction.',
    },
    {
        keywords: ['géolocalisation', 'localisation', 'adresse', 'où', 'emplacement', 'itinéraire'],
        answer: '📍 L\'adresse et la localisation de l\'école sont disponibles dans le **dossier de votre enfant** → section "École". Vous trouverez également un lien vers Google Maps.',
    },
    {
        keywords: ['bibliothèque', 'livre', 'ressource', 'document', 'manuel', 'cours en ligne'],
        answer: '📚 La bibliothèque numérique de l\'école est accessible via le menu de navigation. Vous y trouvez des manuels, exercices et ressources pédagogiques organisés par classe.',
    },
    {
        keywords: ['changement', 'classe', 'transfert', 'mutation', 'demande'],
        answer: '🔄 Une demande de changement de classe peut être soumise depuis le **dossier complet** de votre enfant → "Demander un changement de classe". La direction traitera votre demande et vous en informera par messagerie.',
    },
    {
        keywords: ['aide', 'bonjour', 'salut', 'hello', 'bonsoir', 'comment'],
        answer: '👋 Bonjour ! Je suis l\'assistant virtuel du portail parent. Je peux vous aider avec :\n\n• 📊 Notes & bulletins\n• 📋 Absences & présences\n• 💳 Paiements & scolarité\n• 📅 Emplois du temps\n• ✉️ Messagerie\n• 📁 Inscriptions\n\nPosez-moi votre question !',
    },
];

const findAnswer = (text) => {
    const lower = text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    for (const entry of KB) {
        if (entry.keywords.some(kw => lower.includes(kw.normalize('NFD').replace(/[\u0300-\u036f]/g, '')))) {
            return entry.answer;
        }
    }
    return '🤔 Je n\'ai pas compris votre question. Essayez des mots-clés comme **notes**, **paiement**, **absence**, **emploi du temps**, ou **message**. Vous pouvez aussi contacter directement la direction via la messagerie.';
};

const formatMessage = (text) =>
    text.split(/\*\*(.*?)\*\*/g).map((part, i) =>
        i % 2 === 1 ? <strong key={i}>{part}</strong> : <span key={i}>{part}</span>
    );

/* ──────────────────────────────────────────────────────────────
   Composant Chatbot Flottant
   ────────────────────────────────────────────────────────────── */
function ChatBot() {
    const [open, setOpen] = useState(false);
    const [messages, setMessages] = useState([
        { from: 'bot', text: '👋 Bonjour ! Je suis votre assistant scolaire. Comment puis-je vous aider ?' }
    ]);
    const [input, setInput] = useState('');
    const [typing, setTyping] = useState(false);
    const [unread, setUnread] = useState(0);
    const bottomRef = useRef(null);
    const inputRef = useRef(null);

    useEffect(() => {
        if (open) {
            setUnread(0);
            setTimeout(() => inputRef.current?.focus(), 100);
        }
    }, [open]);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, typing]);

    const send = () => {
        const text = input.trim();
        if (!text) return;
        setMessages(prev => [...prev, { from: 'user', text }]);
        setInput('');
        setTyping(true);
        setTimeout(() => {
            const answer = findAnswer(text);
            setMessages(prev => [...prev, { from: 'bot', text: answer }]);
            setTyping(false);
            if (!open) setUnread(prev => prev + 1);
        }, 800 + Math.random() * 400);
    };

    const handleKey = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
    };

    const suggestions = ['Notes de mon enfant', 'Paiement scolarité', 'Emploi du temps', 'Contacter la direction'];

    return (
        <>
            {/* ── Widget fermé ── */}
            {!open && (
                <button
                    onClick={() => setOpen(true)}
                    className="fixed bottom-6 right-6 z-50 w-16 h-16 bg-gradient-to-br from-indigo-600 to-sky-500 rounded-full shadow-2xl shadow-indigo-500/40 flex items-center justify-center hover:scale-110 transition-transform duration-200 group"
                    title="Assistant virtuel"
                >
                    <span className="text-2xl">🤖</span>
                    {unread > 0 && (
                        <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-black rounded-full w-5 h-5 flex items-center justify-center animate-pulse">
                            {unread}
                        </span>
                    )}
                    <span className="absolute right-full mr-3 bg-slate-800 text-white text-xs font-semibold px-3 py-1.5 rounded-xl whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-lg">
                        Assistant IA
                    </span>
                </button>
            )}

            {/* ── Fenêtre chat ── */}
            {open && (
                <div className="fixed bottom-6 right-6 z-50 w-80 sm:w-96 flex flex-col bg-white rounded-3xl shadow-2xl shadow-indigo-500/20 border border-slate-100 overflow-hidden" style={{ height: '520px' }}>

                    {/* Header */}
                    <div className="bg-gradient-to-r from-indigo-600 to-sky-500 px-4 py-3 flex items-center justify-between shrink-0">
                        <div className="flex items-center gap-3">
                            <div className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center text-lg backdrop-blur">🤖</div>
                            <div>
                                <p className="text-white font-black text-sm leading-none">Assistant Scolaire</p>
                                <p className="text-indigo-200 text-xs mt-0.5 flex items-center gap-1">
                                    <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full inline-block animate-pulse"></span>
                                    En ligne
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={() => setOpen(false)}
                            className="w-8 h-8 bg-white/10 hover:bg-white/20 rounded-xl flex items-center justify-center text-white transition-colors"
                        >
                            ✕
                        </button>
                    </div>

                    {/* Messages */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50">
                        {messages.map((msg, i) => (
                            <div key={i} className={`flex ${msg.from === 'user' ? 'justify-end' : 'justify-start'}`}>
                                {msg.from === 'bot' && (
                                    <div className="w-7 h-7 bg-indigo-100 rounded-full flex items-center justify-center text-sm mr-2 shrink-0 mt-0.5">🤖</div>
                                )}
                                <div className={`max-w-[78%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed shadow-sm ${
                                    msg.from === 'user'
                                        ? 'bg-indigo-600 text-white rounded-br-sm'
                                        : 'bg-white text-slate-700 border border-slate-100 rounded-bl-sm'
                                }`}>
                                    {msg.from === 'bot'
                                        ? formatMessage(msg.text).map((part, j) => <span key={j}>{part}</span>)
                                        : msg.text
                                    }
                                </div>
                            </div>
                        ))}
                        {typing && (
                            <div className="flex justify-start items-center gap-2">
                                <div className="w-7 h-7 bg-indigo-100 rounded-full flex items-center justify-center text-sm shrink-0">🤖</div>
                                <div className="bg-white border border-slate-100 px-4 py-3 rounded-2xl rounded-bl-sm shadow-sm flex gap-1">
                                    {[0, 1, 2].map(d => (
                                        <span key={d} className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: `${d * 0.15}s` }} />
                                    ))}
                                </div>
                            </div>
                        )}
                        <div ref={bottomRef} />
                    </div>

                    {/* Suggestions rapides */}
                    {messages.length <= 2 && !typing && (
                        <div className="px-3 py-2 bg-white border-t border-slate-100 flex gap-1.5 overflow-x-auto shrink-0">
                            {suggestions.map(s => (
                                <button
                                    key={s}
                                    onClick={() => { setInput(s); setTimeout(send, 50); }}
                                    className="whitespace-nowrap text-xs bg-indigo-50 text-indigo-700 border border-indigo-100 px-3 py-1.5 rounded-full hover:bg-indigo-100 transition-colors font-medium shrink-0"
                                >
                                    {s}
                                </button>
                            ))}
                        </div>
                    )}

                    {/* Input */}
                    <div className="px-3 py-3 bg-white border-t border-slate-100 flex items-center gap-2 shrink-0">
                        <input
                            ref={inputRef}
                            value={input}
                            onChange={e => setInput(e.target.value)}
                            onKeyDown={handleKey}
                            placeholder="Posez votre question…"
                            className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-sm text-slate-700 placeholder-slate-400 focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all"
                        />
                        <button
                            onClick={send}
                            disabled={!input.trim() || typing}
                            className="w-9 h-9 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl flex items-center justify-center transition-all hover:scale-105 active:scale-95 shrink-0"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                            </svg>
                        </button>
                    </div>
                </div>
            )}
        </>
    );
}

/* ──────────────────────────────────────────────────────────────
   Composants utilitaires
   ────────────────────────────────────────────────────────────── */
const StatusBadge = ({ remaining, total }) => {
    if (remaining === 0) return <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 text-xs font-bold rounded-full">✓ Soldé</span>;
    if (remaining >= total * 0.5) return <span className="px-2 py-0.5 bg-red-100 text-red-700 text-xs font-bold rounded-full">⚠ Retard</span>;
    return <span className="px-2 py-0.5 bg-amber-100 text-amber-700 text-xs font-bold rounded-full">~ Partiel</span>;
};

const formatCfa = (n) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'XAF', maximumFractionDigits: 0 }).format(n);

/* ──────────────────────────────────────────────────────────────
   Page principale
   ────────────────────────────────────────────────────────────── */
export default function ParentDashboard({ auth, children, currentYear, unreadMessagesCount = 0 }) {
    const firstName = auth.user?.name?.split(' ')[0] || auth.user?.username || 'Parent';

    return (
        <ParentLayout title="Espace Famille" unreadCount={unreadMessagesCount}>
            <Head title="Portail Parents — Ma Famille" />

            {/* ===== BANNIÈRE D'ACCUEIL ===== */}
            <div className="relative bg-gradient-to-r from-indigo-600 via-indigo-500 to-sky-500 rounded-3xl p-6 mb-8 overflow-hidden shadow-xl shadow-indigo-500/20">
                <div className="absolute inset-0 opacity-10">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full -translate-y-1/2 translate-x-1/2" />
                    <div className="absolute bottom-0 left-0 w-32 h-32 bg-white rounded-full translate-y-1/2 -translate-x-1/2" />
                </div>
                <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center text-2xl backdrop-blur">🏡</div>
                            <div>
                                <h2 className="text-2xl font-black text-white">Bonjour, {firstName} !</h2>
                                <p className="text-indigo-100 text-sm">Année scolaire {currentYear?.libelle}</p>
                            </div>
                        </div>
                        <p className="text-indigo-100 text-sm max-w-md">
                            Suivez en temps réel la progression scolaire et financière de vos enfants.
                        </p>
                    </div>
                    {unreadMessagesCount > 0 && (
                        <Link
                            href={route('communication.inbox')}
                            className="flex items-center gap-2 bg-white text-indigo-700 font-bold px-5 py-3 rounded-2xl shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5 whitespace-nowrap text-sm"
                        >
                            <span>🔔</span>
                            {unreadMessagesCount} message{unreadMessagesCount > 1 ? 's' : ''} non lu{unreadMessagesCount > 1 ? 's' : ''}
                        </Link>
                    )}
                </div>
            </div>

            {/* ===== CARTES ENFANTS ===== */}
            {children.length === 0 ? (
                <div className="bg-white rounded-3xl border-2 border-dashed border-sky-200 p-16 text-center">
                    <div className="text-5xl mb-4">👶</div>
                    <h3 className="text-xl font-bold text-slate-700 mb-2">Aucun enfant rattaché</h3>
                    <p className="text-slate-500 max-w-sm mx-auto">
                        Aucun enfant n'est actuellement associé à votre compte. Contactez l'administration si cela est une erreur.
                    </p>
                </div>
            ) : (
                <>
                    <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">
                        {children.length} enfant{children.length > 1 ? 's' : ''} inscrit{children.length > 1 ? 's' : ''}
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                        {children.map(child => {
                            const pct = child.financial.totalDue > 0
                                ? Math.min(100, Math.round((child.financial.totalPaid / child.financial.totalDue) * 100))
                                : 100;
                            const initial = child.name.charAt(0).toUpperCase();

                            return (
                                <div key={child.id} className="bg-white rounded-3xl shadow-sm border border-sky-100 hover:shadow-lg hover:border-indigo-200 transition-all duration-300 overflow-hidden group">
                                    <div className="bg-gradient-to-r from-indigo-500 to-sky-500 p-5 text-white relative overflow-hidden">
                                        <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
                                        <div className="flex items-start gap-4 relative z-10">
                                            <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center text-2xl font-black backdrop-blur shrink-0">
                                                {initial}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h4 className="font-black text-lg leading-tight uppercase truncate">{child.name}</h4>
                                                <p className="text-indigo-100 text-sm font-medium">{child.class || 'Classe non assignée'}</p>
                                                <p className="text-indigo-200 text-xs font-mono mt-0.5">#{child.matricule}</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="p-5 space-y-4">
                                        <div>
                                            <div className="flex items-center justify-between mb-2">
                                                <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">Scolarité</span>
                                                <StatusBadge remaining={child.financial.remaining} total={child.financial.totalDue} />
                                            </div>
                                            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                                                <div
                                                    className={`h-2 rounded-full transition-all duration-700 ${pct === 100 ? 'bg-emerald-400' : pct >= 50 ? 'bg-amber-400' : 'bg-red-400'}`}
                                                    style={{ width: `${pct}%` }}
                                                />
                                            </div>
                                            <div className="flex justify-between mt-1.5 text-xs text-slate-500">
                                                <span>Payé : <strong className="text-slate-700">{formatCfa(child.financial.totalPaid)}</strong></span>
                                                {child.financial.remaining > 0 && (
                                                    <span className="text-red-500 font-semibold">Reste : {formatCfa(child.financial.remaining)}</span>
                                                )}
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-3">
                                            <div className={`rounded-2xl p-3 text-center ${child.absencesCount > 0 ? 'bg-red-50 border border-red-100' : 'bg-emerald-50 border border-emerald-100'}`}>
                                                <p className="text-xs text-slate-500 mb-1">Absences</p>
                                                <p className={`text-2xl font-black ${child.absencesCount > 0 ? 'text-red-600' : 'text-emerald-500'}`}>
                                                    {child.absencesCount}
                                                </p>
                                            </div>
                                            <div className="bg-sky-50 border border-sky-100 rounded-2xl p-3 text-center">
                                                <p className="text-xs text-slate-500 mb-1">Notes saisies</p>
                                                <p className="text-2xl font-black text-sky-600">{child.recentGrades.length}</p>
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <Link
                                                href={route('portal.child.show', child.id)}
                                                className="block w-full text-center py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-2xl transition-all duration-200 shadow-sm hover:shadow-md text-sm"
                                            >
                                                Consulter le dossier complet
                                            </Link>
                                            <Link
                                                    href={route('portal.child.payment', child.id)}
                                                    className="block w-full text-center py-2.5 border-2 border-amber-400 text-amber-600 hover:bg-amber-50 font-semibold rounded-2xl transition-all text-sm"
                                                >
                                                    💳 Paiement / Inscription
                                                </Link>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </>
            )}

            {/* ===== LIENS RAPIDES ===== */}
            <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                    { icon: '✉️', label: 'Messages', href: route('communication.inbox'), color: 'from-violet-500 to-purple-600', badge: unreadMessagesCount },
                    { icon: '⚙️', label: 'Mon Compte', href: route('portal.settings'), color: 'from-slate-500 to-slate-700' },
                    { icon: '🔑', label: 'Mot de passe', href: route('portal.settings') + '#password', color: 'from-amber-500 to-orange-500' },
                    { icon: '📞', label: 'Contacter l\'école', href: route('communication.inbox'), color: 'from-emerald-500 to-teal-600' },
                ].map(item => (
                    <Link key={item.label} href={item.href}
                        className={`relative bg-gradient-to-br ${item.color} rounded-2xl p-4 text-white flex flex-col items-center gap-2 shadow-sm hover:shadow-lg transition-all hover:-translate-y-0.5`}
                    >
                        {item.badge > 0 && (
                            <span className="absolute top-2 right-2 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                                {item.badge}
                            </span>
                        )}
                        <span className="text-2xl">{item.icon}</span>
                        <span className="text-xs font-semibold text-center leading-tight">{item.label}</span>
                    </Link>
                ))}
            </div>

            {/* ===== CHATBOT FLOTTANT ===== */}
            <ChatBot />

        </ParentLayout>
    );
}
