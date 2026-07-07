import { useState, useEffect } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { router } from '@inertiajs/react';
import { useTranslation } from '@/Utils/useTranslation';

// Thèmes prédéfinis premium
const PRESETS = {
    aurore: {
        name: 'Aurore Boréale',
        emoji: '🌌',
        bg: '#f0f9ff',
        cardBg: '#ffffff',
        border: '#e0f2fe',
        text: '#1e293b',
        textMuted: '#64748b',
        primary: '#4f46e5',
        gradientStart: '#6366f1',
        gradientEnd: '#38bdf8',
        isDark: false
    },
    bordeaux: {
        name: 'Bordeaux Impérial',
        emoji: '🍷',
        bg: '#fff1f2',
        cardBg: '#ffffff',
        border: '#ffe4e6',
        text: '#1e293b',
        textMuted: '#64748b',
        primary: '#9f1239',
        gradientStart: '#881337',
        gradientEnd: '#e11d48',
        isDark: false
    },
    emeraude: {
        name: "Forêt d'Émeraude",
        emoji: '🌲',
        bg: '#ecfdf5',
        cardBg: '#ffffff',
        border: '#d1fae5',
        text: '#1e293b',
        textMuted: '#64748b',
        primary: '#059669',
        gradientStart: '#047857',
        gradientEnd: '#10b981',
        isDark: false
    },
    crepuscule: {
        name: 'Crépuscule Sombre',
        emoji: '🌙',
        bg: '#0f172a',
        cardBg: '#1e293b',
        border: '#334155',
        text: '#f8fafc',
        textMuted: '#94a3b8',
        primary: '#38bdf8',
        gradientStart: '#1e293b',
        gradientEnd: '#0f172a',
        isDark: true
    },
    peche: {
        name: 'Douce Pêche',
        emoji: '🍑',
        bg: '#fffbeb',
        cardBg: '#ffffff',
        border: '#fef3c7',
        text: '#1e293b',
        textMuted: '#64748b',
        primary: '#d97706',
        gradientStart: '#ea580c',
        gradientEnd: '#f59e0b',
        isDark: false
    },
    nuit: {
        name: 'Nuit Étoilée',
        emoji: '🌌',
        bg: '#020617',
        cardBg: '#0f172a',
        border: '#1e293b',
        text: '#f1f5f9',
        textMuted: '#94a3b8',
        primary: '#8b5cf6',
        gradientStart: '#1e1b4b',
        gradientEnd: '#311042',
        isDark: true
    }
};

// Formule de calcul de la luminosité pour ajuster le contraste du mode personnalisé
const getBrightness = (hex) => {
    if (!hex || hex.charAt(0) !== '#') return 255;
    const r = parseInt(hex.substr(1, 2), 16) || 0;
    const g = parseInt(hex.substr(3, 2), 16) || 0;
    const b = parseInt(hex.substr(5, 2), 16) || 0;
    return (r * 299 + g * 587 + b * 114) / 1000;
};

const NavItem = ({ href, icon, label, badge, active }) => (
    <Link
        href={href}
        className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
            active
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30'
                : 'text-slate-600 dark:text-slate-300 hover:bg-white hover:text-indigo-600 dark:hover:bg-slate-800 dark:hover:text-indigo-400 hover:shadow-sm'
        }`}
    >
        <span className="text-lg">{icon}</span>
        <span className="flex-1">{label}</span>
        {badge > 0 && (
            <span className="bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                {badge}
            </span>
        )}
    </Link>
);

export default function ParentLayout({ children, title, backHref, backLabel, unreadCount = 0 }) {
    const { auth } = usePage().props;
    const user = auth.user;
    const { t, lang, changeLanguage } = useTranslation();
    const [mobileOpen, setMobileOpen] = useState(false);
    const [customizerOpen, setCustomizerOpen] = useState(false);

    // États de personnalisation
    const [activeThemeId, setActiveThemeId] = useState('aurore');
    const [customBg, setCustomBg] = useState('#f0f9ff');

    // Charger les thèmes enregistrés
    useEffect(() => {
        const savedTheme = localStorage.getItem('parent-theme') || 'aurore';
        const savedCustomBg = localStorage.getItem('parent-custom-bg') || '#f0f9ff';
        setActiveThemeId(savedTheme);
        setCustomBg(savedCustomBg);
    }, []);

    // Déterminer les valeurs actives du thème
    const getActiveThemeValues = () => {
        if (activeThemeId === 'custom') {
            const brightness = getBrightness(customBg);
            const isDark = brightness < 135;
            return {
                name: 'Customisé',
                emoji: '🎨',
                bg: customBg,
                cardBg: isDark ? '#111827' : '#ffffff',
                border: isDark ? '#1f2937' : '#e2e8f0',
                text: isDark ? '#f9fafb' : '#111827',
                textMuted: isDark ? '#9ca3af' : '#6b7280',
                primary: isDark ? '#818cf8' : '#4f46e5',
                gradientStart: customBg,
                gradientEnd: isDark ? '#1f2937' : '#6366f1',
                isDark: isDark
            };
        }
        return PRESETS[activeThemeId] || PRESETS.aurore;
    };

    const activeTheme = getActiveThemeValues();

    const handleThemeSelect = (themeId) => {
        setActiveThemeId(themeId);
        localStorage.setItem('parent-theme', themeId);
    };

    const handleCustomBgChange = (color) => {
        setActiveThemeId('custom');
        setCustomBg(color);
        localStorage.setItem('parent-theme', 'custom');
        localStorage.setItem('parent-custom-bg', color);
    };

    const handleReset = () => {
        setActiveThemeId('aurore');
        setCustomBg('#f0f9ff');
        localStorage.setItem('parent-theme', 'aurore');
        localStorage.setItem('parent-custom-bg', '#f0f9ff');
    };

    const handleLogout = () => {
        router.post(route('logout'));
    };

    const navItems = [
        { href: route('portal.dashboard'), icon: '🏠', label: t('Ma Famille'), active: route().current('portal.dashboard') },
        { href: route('portal.library'), icon: '📚', label: t('Bibliothèque'), active: route().current('portal.library') },
        { href: route('portal.exam-subjects'), icon: '📄', label: t('Anciens Sujets'), active: route().current('portal.exam-subjects') },
        { href: route('communication.inbox'), icon: '✉️', label: t('Message'), badge: unreadCount, active: route().current('communication.inbox') },
        { href: route('portal.settings'), icon: '⚙️', label: t('Mon Profil'), active: route().current('portal.settings') },
    ];

    return (
        <div className={`min-h-screen font-sans transition-colors duration-500`} style={{ backgroundColor: activeTheme.bg }}>
            
            {/* Injection dynamique de styles pour écraser les classes fixes Tailwind de l'application */}
            <style dangerouslySetInnerHTML={{ __html: `
                :root {
                    --theme-bg: ${activeTheme.bg};
                    --theme-card-bg: ${activeTheme.cardBg};
                    --theme-border: ${activeTheme.border};
                    --theme-text: ${activeTheme.text};
                    --theme-text-muted: ${activeTheme.textMuted};
                    --theme-primary: ${activeTheme.primary};
                    --theme-grad-start: ${activeTheme.gradientStart};
                    --theme-grad-end: ${activeTheme.gradientEnd};
                }

                /* Arrière-plan global */
                .bg-sky-50 { background-color: var(--theme-bg) !important; }
                
                /* Cartes blanches standard */
                .bg-white { 
                    background-color: var(--theme-card-bg) !important; 
                    color: var(--theme-text) !important; 
                    border-color: var(--theme-border) !important; 
                }

                /* Textes */
                .text-slate-900, .text-slate-800, .text-slate-700, .text-slate-600 {
                    color: var(--theme-text) !important;
                }
                .text-slate-500, .text-slate-400 {
                    color: var(--theme-text-muted) !important;
                }

                /* Bordures */
                .border-sky-100, .border-sky-200, .border-slate-100 { 
                    border-color: var(--theme-border) !important; 
                }

                /* Séparateurs */
                .divide-sky-50 > :not([hidden]) ~ :not([hidden]), .divide-sky-100 > :not([hidden]) ~ :not([hidden]) {
                    border-color: var(--theme-border) !important;
                }

                /* Sidebar et header bureau */
                aside.bg-white {
                    background-color: var(--theme-card-bg) !important;
                    border-right-color: var(--theme-border) !important;
                }
                header.bg-white {
                    background-color: var(--theme-card-bg) !important;
                    border-bottom-color: var(--theme-border) !important;
                }

                /* Sidebar & Header Mobile */
                header.lg\\:hidden {
                    background-color: var(--theme-card-bg) !important;
                    border-bottom-color: var(--theme-border) !important;
                }
                .lg\\:hidden.bg-white {
                    background-color: var(--theme-card-bg) !important;
                    border-bottom-color: var(--theme-border) !important;
                }

                /* Éléments interactifs secondaires */
                .bg-sky-50\\/50 { background-color: ${activeTheme.isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.02)'} !important; }
                .bg-indigo-50 { background-color: ${activeTheme.isDark ? 'rgba(99, 102, 241, 0.15)' : 'rgba(99, 102, 241, 0.08)'} !important; }
                .bg-indigo-50\\/50 { background-color: ${activeTheme.isDark ? 'rgba(99, 102, 241, 0.08)' : 'rgba(99, 102, 241, 0.04)'} !important; }

                /* Gradients d'accueil réactifs */
                .bg-gradient-to-r.from-indigo-600 {
                    background-image: linear-gradient(135deg, var(--theme-grad-start) 0%, var(--theme-grad-end) 100%) !important;
                }

                /* Carte utilisateur */
                .from-indigo-50.to-sky-50 {
                    background-image: linear-gradient(to bottom right, ${activeTheme.isDark ? 'rgba(255, 255, 255, 0.03)' : '#f5f3ff'}, ${activeTheme.isDark ? 'rgba(255, 255, 255, 0.01)' : '#e0f2fe'}) !important;
                    border-color: var(--theme-border) !important;
                }

                /* Modals ou Popups */
                .bg-white.rounded-3xl.shadow-2xl {
                    background-color: var(--theme-card-bg) !important;
                    border: 1px solid var(--theme-border) !important;
                }

                /* Input placeholders */
                input, textarea {
                    background-color: ${activeTheme.isDark ? '#1f2937' : '#ffffff'} !important;
                    color: var(--theme-text) !important;
                    border-color: var(--theme-border) !important;
                }

                /* Boutons de formulaires */
                .bg-indigo-600 {
                    background-color: var(--theme-primary) !important;
                }
                .hover\\:bg-indigo-500:hover {
                    opacity: 0.9 !important;
                }
                .text-indigo-600 { color: var(--theme-primary) !important; }
                .text-indigo-500 { color: var(--theme-primary) !important; }
                .border-indigo-200:hover { border-color: var(--theme-primary) !important; }

                /* Onglets et Détails */
                .border-b-2.border-indigo-600 {
                    border-color: var(--theme-primary) !important;
                }
                .text-indigo-700 { color: var(--theme-primary) !important; }
                
                /* Badges spécifiques */
                .bg-emerald-50 { background-color: rgba(16, 185, 129, 0.1) !important; color: #10b981 !important; }
                .bg-amber-50 { background-color: rgba(245, 158, 11, 0.1) !important; color: #f59e0b !important; }
                .bg-red-50 { background-color: rgba(239, 68, 68, 0.1) !important; color: #ef4444 !important; }
            ` }} />

            {/* ===== TOP NAV MOBILE ===== */}
            <header className="lg:hidden bg-white border-b border-sky-100 px-4 py-3 flex items-center justify-between sticky top-0 z-30 shadow-sm">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-black text-sm">GE</div>
                    <span className="font-bold text-slate-800">Portail Famille</span>
                </div>
                <div className="flex items-center gap-2">
                    <select 
                        value={lang} 
                        onChange={(e) => changeLanguage(e.target.value)}
                        className="bg-slate-100 text-slate-800 border border-slate-200 text-[10px] font-bold rounded-lg py-1 px-1.5 focus:outline-none cursor-pointer mr-2"
                    >
                        <option value="fr">FR</option>
                        <option value="en">EN</option>
                    </select>
                    {unreadCount > 0 && (
                        <Link href={route('communication.inbox')} className="relative mr-2">
                            <span className="text-xl">✉️</span>
                            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full w-4 h-4 flex items-center justify-center">{unreadCount}</span>
                        </Link>
                    )}
                    <button onClick={() => setMobileOpen(!mobileOpen)} className="p-2 rounded-lg text-slate-600 hover:bg-sky-50">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={mobileOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
                        </svg>
                    </button>
                </div>
            </header>

            {/* ===== MOBILE MENU ===== */}
            {mobileOpen && (
                <div className="lg:hidden bg-white border-b border-sky-100 px-4 pb-4 space-y-1 z-20">
                    {navItems.map(item => <NavItem key={item.href} {...item} />)}
                    <button 
                        onClick={() => { setCustomizerOpen(true); setMobileOpen(false); }} 
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-indigo-600 hover:bg-indigo-50 transition-all text-left"
                    >
                        <span>🎨</span> Personnaliser
                    </button>
                    <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 transition-all text-left">
                        <span>🚪</span> Se déconnecter
                    </button>
                </div>
            )}

            <div className="flex min-h-screen">
                {/* ===== SIDEBAR DESKTOP ===== */}
                <aside className="hidden lg:flex flex-col w-64 bg-white border-r border-sky-100 p-6 sticky top-0 h-screen shadow-sm shrink-0">
                    {/* Logo */}
                    <div className="flex items-center gap-3 mb-8">
                        <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/30">
                            <span className="text-white font-black text-sm">GE</span>
                        </div>
                        <div>
                            <div className="font-black text-slate-800 text-sm leading-tight">GestionEcole</div>
                            <div className="text-xs text-indigo-500 font-medium">Portail Famille</div>
                        </div>
                    </div>

                    {/* User card */}
                    <div className="bg-gradient-to-br from-indigo-50 to-sky-50 rounded-2xl p-4 mb-6 border border-indigo-100">
                        <div className="w-10 h-10 bg-indigo-600 rounded-full flex items-center justify-center text-white font-bold text-sm mb-2 shadow-sm">
                            {user?.name?.charAt(0)?.toUpperCase()}
                        </div>
                        <div className="font-semibold text-slate-800 text-sm truncate">{user?.name}</div>
                        <div className="text-xs text-slate-500 truncate">{user?.email}</div>

                        <div className="mt-3 pt-3 border-t border-indigo-200/40 flex items-center justify-between">
                            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Langue:</span>
                            <select 
                                value={lang} 
                                onChange={(e) => changeLanguage(e.target.value)}
                                className="bg-white/60 dark:bg-slate-800 text-slate-800 dark:text-white border border-indigo-150 text-[11px] font-bold rounded-lg py-1 px-2 focus:outline-none cursor-pointer"
                            >
                                <option value="fr">🇫🇷 FR</option>
                                <option value="en">🇺🇸 EN</option>
                            </select>
                        </div>
                    </div>

                    {/* Nav */}
                    <nav className="space-y-1 flex-1">
                        {navItems.map(item => <NavItem key={item.href} {...item} />)}
                        <button 
                            onClick={() => setCustomizerOpen(true)}
                            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-white hover:text-indigo-600 dark:hover:bg-slate-800 dark:hover:text-indigo-400 hover:shadow-sm transition-all"
                        >
                            <span className="text-lg">🎨</span>
                            <span className="flex-1 text-left">Personnaliser</span>
                        </button>
                    </nav>

                    {/* Logout */}
                    <button
                        onClick={handleLogout}
                        className="mt-4 flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 transition-all w-full"
                    >
                        <span>🚪</span> Se déconnecter
                    </button>
                </aside>

                {/* ===== MAIN CONTENT ===== */}
                <main className="flex-1 min-w-0">
                    {/* Page header */}
                    {(title || backHref) && (
                        <div className="bg-white border-b border-sky-100 px-6 py-4 flex items-center gap-4">
                            {backHref && (
                                <Link href={backHref} className="flex items-center gap-1 text-sm text-indigo-500 hover:text-indigo-700 font-medium transition-colors">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"/>
                                    </svg>
                                    {backLabel || 'Retour'}
                                </Link>
                            )}
                            {title && (
                                <>
                                    {backHref && <span className="text-slate-300">|</span>}
                                    <h1 className="text-lg font-bold text-slate-800">{title}</h1>
                                </>
                            )}
                        </div>
                    )}

                    <div className="p-6">
                        {children}
                    </div>
                </main>
            </div>

            {/* ===== BOUTON FLOTTANT DE PERSONNALISATION ===== */}
            <button
                onClick={() => setCustomizerOpen(true)}
                className="fixed bottom-6 right-6 z-40 w-14 h-14 bg-gradient-to-tr from-indigo-600 to-sky-500 hover:from-indigo-50 hover:to-sky-400 text-white rounded-full flex items-center justify-center shadow-2xl hover:shadow-indigo-500/40 transition-all duration-300 hover:scale-110 active:scale-95 group"
                title="Personnaliser l'apparence"
            >
                <span className="text-2xl group-hover:rotate-45 transition-transform duration-300">🎨</span>
            </button>

            {/* ===== TIROIR DE PERSONNALISATION (DRAWER) ===== */}
            {customizerOpen && (
                <div className="fixed inset-0 z-50 overflow-hidden">
                    {/* Backdrop transparent avec flou */}
                    <div 
                        className="absolute inset-0 bg-black/40 backdrop-blur-xs transition-opacity duration-300"
                        onClick={() => setCustomizerOpen(false)}
                    />
                    
                    {/* Panneau latéral coulissant */}
                    <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
                        <div className="w-screen max-w-md bg-white border-l border-sky-100 shadow-2xl flex flex-col transition-all duration-300">
                            {/* Header */}
                            <div className="p-6 border-b border-sky-100 bg-gradient-to-r from-indigo-50 to-sky-50 flex items-center justify-between">
                                <div>
                                    <h3 className="text-lg font-black text-slate-800">🎨 Thème & Arrière-plans</h3>
                                    <p className="text-xs text-slate-500 mt-0.5">Personnalisez votre espace en temps réel</p>
                                </div>
                                <button 
                                    onClick={() => setCustomizerOpen(false)}
                                    className="p-2 rounded-xl hover:bg-slate-200/50 text-slate-500 transition-colors"
                                >
                                    ✕
                                </button>
                            </div>
                            
                            {/* Corps */}
                            <div className="flex-1 overflow-y-auto p-6 space-y-6">
                                {/* Thèmes prédéfinis */}
                                <div>
                                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Thèmes Prédéfinis</h4>
                                    <div className="grid grid-cols-2 gap-3">
                                        {Object.entries(PRESETS).map(([id, p]) => (
                                            <button
                                                key={id}
                                                onClick={() => handleThemeSelect(id)}
                                                className={`relative p-3 rounded-2xl border-2 text-left transition-all duration-200 group flex flex-col gap-2 ${
                                                    activeThemeId === id
                                                        ? 'border-indigo-600 bg-indigo-50/20'
                                                        : 'border-slate-100 hover:border-slate-200 bg-slate-50/50'
                                                }`}
                                            >
                                                <div className="flex items-center justify-between w-full">
                                                    <span className="text-2xl">{p.emoji}</span>
                                                    {activeThemeId === id && (
                                                        <span className="w-2.5 h-2.5 bg-indigo-600 rounded-full" />
                                                    )}
                                                </div>
                                                <div>
                                                    <p className="text-xs font-bold text-slate-800">{p.name}</p>
                                                    <p className="text-[10px] text-slate-400 uppercase tracking-wider mt-0.5">{p.isDark ? 'Sombre' : 'Clair'}</p>
                                                </div>
                                                
                                                {/* Mini barre d'aperçu des couleurs */}
                                                <div className="flex gap-1 w-full mt-1.5 h-1.5 rounded-full overflow-hidden">
                                                    <div className="flex-1" style={{ backgroundColor: p.bg }} />
                                                    <div className="flex-1" style={{ backgroundColor: p.primary }} />
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                
                                {/* Couleur personnalisée */}
                                <div className="border-t border-slate-100 pt-6">
                                    <div className="flex items-center justify-between mb-3">
                                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Couleur de fond sur mesure</h4>
                                        <span className="text-[10px] bg-indigo-100 text-indigo-700 font-bold px-2 py-0.5 rounded-full">Premium</span>
                                    </div>
                                    
                                    <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-4">
                                        <div className="flex items-center gap-3">
                                            <div className="relative w-12 h-12 rounded-xl overflow-hidden border border-slate-200 shrink-0 shadow-inner">
                                                <input 
                                                    type="color" 
                                                    value={customBg}
                                                    onChange={(e) => handleCustomBgChange(e.target.value)}
                                                    className="absolute inset-0 w-full h-full p-0 border-0 cursor-pointer scale-150"
                                                />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-xs font-bold text-slate-700">Ajustez la couleur</p>
                                                <p className="text-[10px] text-slate-400 font-mono uppercase truncate mt-0.5">{customBg}</p>
                                            </div>
                                        </div>
                                        
                                        {/* Palette rapide */}
                                        <div className="flex flex-wrap gap-2">
                                            {[
                                                '#f0fdf4', '#f0f9ff', '#fef2f2', '#fdf2f8', '#fffbeb', '#fafaf9',
                                                '#020617', '#0f172a', '#18181b', '#111827', '#0b1329', '#1a052e'
                                            ].map(color => (
                                                <button
                                                    key={color}
                                                    onClick={() => handleCustomBgChange(color)}
                                                    className={`w-6 h-6 rounded-full border border-slate-300/40 hover:scale-110 active:scale-95 shadow-sm transition-transform ${
                                                        customBg === color ? 'ring-2 ring-indigo-600 ring-offset-2' : ''
                                                    }`}
                                                    style={{ backgroundColor: color }}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                            
                            {/* Pied du tiroir */}
                            <div className="p-6 border-t border-sky-100 bg-slate-50 flex gap-3">
                                <button
                                    onClick={handleReset}
                                    className="flex-1 py-3 text-center border border-slate-200 text-slate-600 font-bold rounded-2xl hover:bg-slate-100 transition-colors text-sm"
                                >
                                    Réinitialiser
                                </button>
                                <button
                                    onClick={() => setCustomizerOpen(false)}
                                    className="flex-grow-[2] py-3 text-center bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-2xl transition-all shadow-md text-sm"
                                >
                                    Enregistrer
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
