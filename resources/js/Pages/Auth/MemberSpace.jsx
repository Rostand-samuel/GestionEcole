import { useEffect, useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import InputError from '@/Components/InputError';

export default function MemberSpace({ status, canResetPassword, defaultTab = 'login' }) {
    const [activeTab, setActiveTab] = useState(defaultTab);
    const [showLoginPassword, setShowLoginPassword] = useState(false);
    const [showRegisterPassword, setShowRegisterPassword] = useState(false);
    const [showRegisterConfirmPassword, setShowRegisterConfirmPassword] = useState(false);

    // ---- Formulaire Connexion ----
    const loginForm = useForm({
        email: '',
        password: '',
        remember: false,
    });

    useEffect(() => {
        return () => { loginForm.reset('password'); };
    }, []);

    const submitLogin = (e) => {
        e.preventDefault();
        loginForm.post(route('login'));
    };

    // ---- Formulaire Inscription ----
    const registerForm = useForm({
        username: '',
        email: '',
        password: '',
        password_confirmation: '',
        role: 'directeur',
    });

    useEffect(() => {
        return () => { registerForm.reset('password', 'password_confirmation'); };
    }, []);

    const submitRegister = (e) => {
        e.preventDefault();
        registerForm.post(route('register'));
    };

    return (
        <>
            <Head title="Espace Membre — SmartDigiSchool" />

            <div className="min-h-screen flex flex-col items-center justify-center bg-[#080f21] text-white px-4 py-12 relative overflow-hidden font-sans">

                {/* Logo + Titre */}
                <div className="relative z-10 text-center mb-8">
                    <Link href="/" className="inline-flex items-center gap-3 mb-4 group">
                        <div className="w-12 h-12 bg-blue-950/40 border border-blue-900/40 rounded-2xl flex items-center justify-center group-hover:bg-blue-900/20 transition-colors">
                            <svg className="w-7 h-7 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                                    d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14zm-4 6v-7.5l4-2.222" />
                            </svg>
                        </div>
                        <span className="text-2xl font-extrabold text-white tracking-tight">
                            Smart<span className="text-blue-500">DigiSchool</span>
                        </span>
                    </Link>
                    <p className="text-slate-400 text-sm font-semibold">Votre espace personnel sécurisé</p>
                </div>

                {/* Carte principale */}
                <div className="relative z-10 w-full max-w-md">
                    <div className="bg-[#131f37]/80 border border-slate-800/80 rounded-3xl shadow-2xl shadow-black/40 overflow-hidden">

                        {/* Onglets */}
                        <div className="flex border-b border-slate-800/80">
                            <button
                                onClick={() => setActiveTab('login')}
                                className={`flex-1 py-4 text-sm font-bold tracking-wide transition-all duration-300 ${
                                    activeTab === 'login'
                                        ? 'text-white border-b-2 border-blue-500 bg-[#0f1a30]/30'
                                        : 'text-slate-400 hover:text-slate-300 hover:bg-[#131f37]/30'
                                }`}
                            >
                                Connexion
                            </button>
                            <button
                                onClick={() => setActiveTab('register')}
                                className={`flex-1 py-4 text-sm font-bold tracking-wide transition-all duration-300 ${
                                    activeTab === 'register'
                                        ? 'text-white border-b-2 border-blue-500 bg-[#0f1a30]/30'
                                        : 'text-slate-400 hover:text-slate-300 hover:bg-[#131f37]/30'
                                }`}
                            >
                                Inscription
                            </button>
                        </div>

                        <div className="p-8">

                            {/* ===== FORMULAIRE CONNEXION ===== */}
                            {activeTab === 'login' && (
                                <form onSubmit={submitLogin} className="space-y-5">
                                    {status && (
                                        <div className="p-3 bg-green-950/30 border border-green-800/50 rounded-xl text-green-400 text-sm text-center">
                                            {status}
                                        </div>
                                    )}

                                    <div>
                                        <label className="block text-xs font-bold text-slate-300 mb-1.5 uppercase tracking-wider">
                                            Adresse e-mail
                                        </label>
                                        <input
                                            type="email"
                                            value={loginForm.data.email}
                                            onChange={e => loginForm.setData('email', e.target.value)}
                                            autoComplete="email"
                                            autoFocus
                                            required
                                            placeholder="vous@exemple.com"
                                            className="w-full px-4 py-3 bg-[#11192e] border border-slate-800/80 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all font-semibold"
                                        />
                                        <InputError message={loginForm.errors.email} className="mt-1.5 text-red-400 text-xs" />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-slate-300 mb-1.5 uppercase tracking-wider">
                                            Mot de passe
                                        </label>
                                        <div className="relative">
                                            <input
                                                type={showLoginPassword ? 'text' : 'password'}
                                                value={loginForm.data.password}
                                                onChange={e => loginForm.setData('password', e.target.value)}
                                                autoComplete="current-password"
                                                required
                                                placeholder="••••••••"
                                                className="w-full px-4 py-3 bg-[#11192e] border border-slate-800/80 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all pr-12 font-semibold"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowLoginPassword(!showLoginPassword)}
                                                className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400 hover:text-slate-200 focus:outline-none"
                                            >
                                                {showLoginPassword ? (
                                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.542-7a10.024 10.024 0 014.138-4.755M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3l18 18" />
                                                    </svg>
                                                ) : (
                                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                    </svg>
                                                )}
                                            </button>
                                        </div>
                                        <InputError message={loginForm.errors.password} className="mt-1.5 text-red-400 text-xs" />
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <label className="flex items-center gap-2 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={loginForm.data.remember}
                                                onChange={e => loginForm.setData('remember', e.target.checked)}
                                                className="w-4 h-4 rounded border-slate-800 bg-[#11192e] text-blue-500 focus:ring-blue-500/20 focus:ring-offset-0"
                                            />
                                            <span className="text-sm text-slate-400 font-semibold">Se souvenir de moi</span>
                                        </label>
                                        {canResetPassword && (
                                            <Link
                                                href={route('password.request')}
                                                className="text-xs text-blue-500 hover:text-blue-400 transition-colors font-bold"
                                            >
                                                Mot de passe oublié ?
                                            </Link>
                                        )}
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={loginForm.processing}
                                        className="w-full py-3.5 px-6 bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800/50 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-all duration-200 shadow-lg shadow-blue-500/20 hover:shadow-xl hover:shadow-blue-500/35 flex items-center justify-center gap-2"
                                    >
                                        {loginForm.processing ? (
                                            <>
                                                <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                                </svg>
                                                Connexion...
                                            </>
                                        ) : 'Se connecter'}
                                    </button>

                                    <p className="text-center text-sm text-slate-400">
                                        Pas encore de compte ?{' '}
                                        <button type="button" onClick={() => setActiveTab('register')}
                                            className="text-blue-500 hover:text-blue-400 font-bold transition-colors">
                                            S'inscrire
                                         </button>
                                    </p>
                                </form>
                             )}

                            {/* ===== FORMULAIRE INSCRIPTION ===== */}
                            {activeTab === 'register' && (
                                <form onSubmit={submitRegister} className="space-y-4">

                                    <div>
                                        <label className="block text-xs font-bold text-slate-300 mb-1.5 uppercase tracking-wider">
                                            Nom d'utilisateur
                                        </label>
                                        <input
                                            type="text"
                                            value={registerForm.data.username}
                                            onChange={e => registerForm.setData('username', e.target.value)}
                                            autoFocus
                                            required
                                            placeholder="jean.dupont"
                                            className="w-full px-4 py-3 bg-[#11192e] border border-slate-800/80 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all font-semibold"
                                        />
                                        <InputError message={registerForm.errors.username} className="mt-1.5 text-red-400 text-xs" />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-slate-300 mb-1.5 uppercase tracking-wider">
                                            Adresse e-mail
                                        </label>
                                        <input
                                            type="email"
                                            value={registerForm.data.email}
                                            onChange={e => registerForm.setData('email', e.target.value)}
                                            required
                                            placeholder="vous@exemple.com"
                                            className="w-full px-4 py-3 bg-[#11192e] border border-slate-800/80 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all font-semibold"
                                        />
                                        <InputError message={registerForm.errors.email} className="mt-1.5 text-red-400 text-xs" />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-slate-300 mb-1.5 uppercase tracking-wider">
                                            Rôle
                                        </label>
                                        <select
                                            value={registerForm.data.role}
                                            onChange={e => registerForm.setData('role', e.target.value)}
                                            className="w-full px-4 py-3 bg-[#11192e] border border-slate-800/80 rounded-xl text-white focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all appearance-none font-semibold"
                                            style={{ colorScheme: 'dark' }}
                                        >
                                            <option value="directeur">Directeur / Administration</option>
                                            <option value="enseignant">Enseignant</option>
                                            <option value="comptable">Comptable</option>
                                            <option value="admin_personnel">Personnel Administratif</option>
                                            <option value="gestionnaire_cantine">Gestionnaire de Cantine</option>
                                            <option value="gestionnaire_pharmacie">Gestionnaire de Pharmacie</option>
                                        </select>
                                        <InputError message={registerForm.errors.role} className="mt-1.5 text-red-400 text-xs" />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-slate-300 mb-1.5 uppercase tracking-wider">
                                            Mot de passe
                                        </label>
                                        <div className="relative">
                                            <input
                                                type={showRegisterPassword ? 'text' : 'password'}
                                                value={registerForm.data.password}
                                                onChange={e => registerForm.setData('password', e.target.value)}
                                                required
                                                placeholder="••••••••"
                                                className="w-full px-4 py-3 bg-[#11192e] border border-slate-800/80 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all pr-12 font-semibold"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowRegisterPassword(!showRegisterPassword)}
                                                className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400 hover:text-slate-200 focus:outline-none"
                                            >
                                                {showRegisterPassword ? (
                                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.542-7a10.024 10.024 0 014.138-4.755M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3l18 18" />
                                                    </svg>
                                                ) : (
                                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                    </svg>
                                                )}
                                            </button>
                                        </div>
                                        <InputError message={registerForm.errors.password} className="mt-1.5 text-red-400 text-xs" />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-slate-300 mb-1.5 uppercase tracking-wider">
                                            Confirmer le mot de passe
                                        </label>
                                        <div className="relative">
                                            <input
                                                type={showRegisterConfirmPassword ? 'text' : 'password'}
                                                value={registerForm.data.password_confirmation}
                                                onChange={e => registerForm.setData('password_confirmation', e.target.value)}
                                                required
                                                placeholder="••••••••"
                                                className="w-full px-4 py-3 bg-[#11192e] border border-slate-800/80 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all pr-12 font-semibold"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowRegisterConfirmPassword(!showRegisterConfirmPassword)}
                                                className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400 hover:text-slate-200 focus:outline-none"
                                            >
                                                {showRegisterConfirmPassword ? (
                                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.542-7a10.024 10.024 0 014.138-4.755M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3l18 18" />
                                                    </svg>
                                                ) : (
                                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                    </svg>
                                                )}
                                            </button>
                                        </div>
                                        <InputError message={registerForm.errors.password_confirmation} className="mt-1.5 text-red-400 text-xs" />
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={registerForm.processing}
                                        className="w-full py-3.5 px-6 bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800/50 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-all duration-200 shadow-lg shadow-blue-500/20 hover:shadow-xl hover:shadow-blue-500/35 flex items-center justify-center gap-2 mt-2"
                                    >
                                        {registerForm.processing ? (
                                            <>
                                                <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                                </svg>
                                                Création...
                                            </>
                                        ) : 'Créer mon compte'}
                                    </button>

                                    <p className="text-center text-sm text-slate-400 font-semibold">
                                        Déjà un compte ?{' '}
                                        <button type="button" onClick={() => setActiveTab('login')}
                                            className="text-blue-500 hover:text-blue-400 font-bold transition-colors">
                                            Se connecter
                                        </button>
                                    </p>
                                </form>
                            )}
                        </div>
                    </div>

                    {/* Lien retour */}
                    <div className="mt-6 text-center">
                        <Link href="/" className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-slate-200 transition-colors font-bold">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                            </svg>
                            Retour à l'accueil
                        </Link>
                    </div>
                </div>
            </div>
        </>
    );
}
