import { Link, Head } from '@inertiajs/react';

export default function Welcome({ auth }) {
    return (
        <>
            <Head title="Bienvenue sur SmartDigitSchool" />
            <div className="relative min-h-screen bg-[#080f21] text-white">

                {/* Navigation — uniquement le lien tableau de bord si déjà connecté */}
                {auth.user && (
                    <nav className="absolute top-0 right-0 p-6 z-10">
                        <Link
                            href={route('dashboard')}
                            className="px-5 py-2.5 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-500 transition shadow-lg shadow-blue-500/20"
                        >
                            Accéder au Tableau de Bord
                        </Link>
                    </nav>
                )}

                <main className="max-w-7xl mx-auto px-6 py-20 lg:py-32">

                    {/* Hero Section */}
                    <div className="text-center mb-20">
                        <div className="inline-flex items-center justify-center p-4 mb-6 bg-[#131f37]/80 border border-slate-800/80 rounded-2xl">
                            <svg className="w-10 h-10 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path d="M12 14l9-5-9-5-9 5 9 5z" />
                                <path d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14zm-4 6v-7.5l4-2.222" />
                            </svg>
                        </div>
                        <h1 className="text-5xl lg:text-6xl font-extrabold mb-6 tracking-tight">
                            <span className="text-white">Smart</span><span className="text-blue-500">DigitSchool</span>
                        </h1>
                        <p className="max-w-2xl mx-auto text-base text-slate-400 leading-relaxed">
                            La plateforme unifiée pour une gestion scolaire intelligente. Pédagogie,
                            finance et communication réunies dans un seul espace.
                        </p>
                    </div>

                    {/* Features Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {/* Module 1 */}
                        <div className="group p-8 bg-[#131f37]/50 border border-slate-800/80 rounded-3xl transition-all duration-300 hover:-translate-y-1">
                            <div className="w-12 h-12 mb-6 bg-blue-950/50 border border-blue-900/50 text-blue-500 flex items-center justify-center rounded-2xl group-hover:scale-110 transition-transform">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                                </svg>
                            </div>
                            <h3 className="text-xl font-bold text-white mb-3">Gestion Académique</h3>
                            <p className="text-slate-400 text-sm leading-relaxed">Emplois du temps dynamiques, suivi des programmes et gestion des classes de la maternelle au lycée.</p>
                        </div>

                        {/* Module 2 */}
                        <div className="group p-8 bg-[#131f37]/50 border border-slate-800/80 rounded-3xl transition-all duration-300 hover:-translate-y-1">
                            <div className="w-12 h-12 mb-6 bg-emerald-950/50 border border-emerald-900/50 text-emerald-500 flex items-center justify-center rounded-2xl group-hover:scale-110 transition-transform">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                                </svg>
                            </div>
                            <h3 className="text-xl font-bold text-white mb-3">Finance &amp; Scolarité</h3>
                            <p className="text-slate-400 text-sm leading-relaxed">Suivi des paiements, édition de reçus numériques et gestion transparente des frais de scolarité.</p>
                        </div>

                        {/* Module 3 */}
                        <div className="group p-8 bg-[#131f37]/50 border border-slate-800/80 rounded-3xl transition-all duration-300 hover:-translate-y-1">
                            <div className="w-12 h-12 mb-6 bg-orange-950/50 border border-orange-900/50 text-orange-500 flex items-center justify-center rounded-2xl group-hover:scale-110 transition-transform">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            <h3 className="text-xl font-bold text-white mb-3">Espace Parents</h3>
                            <p className="text-slate-400 text-sm leading-relaxed">Suivez les notes, l'assiduité et les annonces importantes pour la réussite de vos enfants.</p>
                        </div>
                    </div>

                    {/* Bouton Espace Membre — visible seulement si non connecté */}
                    {!auth.user && (
                        <div className="mt-16 flex justify-center">
                            <Link
                                href={route('member.space')}
                                className="group inline-flex items-center gap-3 px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white text-base font-bold rounded-2xl shadow-lg shadow-blue-500/20 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-blue-500/30"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                                </svg>
                                Aller à l'espace membre
                                <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                                </svg>
                            </Link>
                        </div>
                    )}

                    {/* Footer */}
                    <div className="mt-24 text-center text-slate-600 text-xs">
                        <p>© 2026 SmartDigitSchool - Système Pro Intégré de Gestion Scolaire</p>
                    </div>
                </main>
            </div>
        </>
    );
}
