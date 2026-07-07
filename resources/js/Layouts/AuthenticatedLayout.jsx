import { useState } from 'react';
import ApplicationLogo from '@/Components/ApplicationLogo';
import Dropdown from '@/Components/Dropdown';
import NavLink from '@/Components/NavLink';
import ResponsiveNavLink from '@/Components/ResponsiveNavLink';
import { Link } from '@inertiajs/react';
import { useTranslation } from '@/Utils/useTranslation';

export default function Authenticated({ user, header, children }) {
    const { t, lang, changeLanguage } = useTranslation();
    const [showingNavigationDropdown, setShowingNavigationDropdown] = useState(false);
    const activeTab = typeof window !== 'undefined' ? (new URLSearchParams(window.location.search).get('tab') || 'students') : 'students';

    const isDirecteur = user?.role === 'directeur';

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 font-sans">
            <style dangerouslySetInnerHTML={{ __html: `
                /* Fond orange clair doux et premium ou bordeaux très clair beige chic */
                body, .bg-gray-50, .dark\\:bg-gray-900, .bg-gray-900 {
                    background-color: ${isDirecteur ? '#faf2f3' : '#fdf6ec'} !important;
                    background-image: ${isDirecteur ? 'none' : 'radial-gradient(at 0% 0%, #fff7ed 0px, transparent 50%), radial-gradient(at 50% 0%, #ffedd5 0px, transparent 50%), radial-gradient(at 100% 0%, #fef3c7 0px, transparent 50%)'} !important;
                    background-attachment: fixed !important;
                }

                /* Style des cartes et conteneurs (visibilité accrue sur fond blanc pour l'admin) */
                .bg-white, .dark\\:bg-gray-800 {
                    background-color: ${isDirecteur ? '#ffffff' : 'rgba(255, 255, 255, 0.85)'} !important;
                    backdrop-filter: ${isDirecteur ? 'none' : 'blur(12px)'} !important;
                    -webkit-backdrop-filter: ${isDirecteur ? 'none' : 'blur(12px)'} !important;
                    border: 1px solid ${isDirecteur ? 'rgba(128, 0, 32, 0.1)' : 'rgba(253, 186, 116, 0.4)'} !important;
                    box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.04), 0 4px 6px -2px rgba(0, 0, 0, 0.02) !important;
                }

                /* Bordures douces */
                .border-gray-200, .dark\\:border-gray-700, .border-gray-300, .dark\\:border-gray-600 {
                    border-color: ${isDirecteur ? 'rgba(128, 0, 32, 0.1)' : 'rgba(253, 186, 116, 0.3)'} !important;
                }

                /* Couleurs des textes */
                .text-gray-900, .dark\\:text-gray-100, .text-gray-800, .dark\\:text-gray-200 {
                    color: #431407 !important;
                }

                .text-gray-600, .dark\\:text-gray-300, .text-gray-500, .dark\\:text-gray-400 {
                    color: #78350f !important;
                }

                .text-gray-700 {
                    color: #612c06 !important;
                }

                /* Inputs, Selects, Textareas */
                input, select, textarea {
                    background-color: rgba(255, 255, 255, 0.9) !important;
                    color: #431407 !important;
                    border-color: rgba(253, 186, 116, 0.6) !important;
                }

                input:focus, select:focus, textarea:focus {
                    border-color: #f97316 !important;
                    --tw-ring-color: rgba(249, 115, 22, 0.2) !important;
                    box-shadow: 0 0 0 3px rgba(249, 115, 22, 0.25) !important;
                }

                /* Titres & Headers */
                .bg-white\\/60, .dark\\:bg-gray-800\\/60 {
                    background-color: rgba(255, 255, 255, 0.75) !important;
                    border-bottom: 1px solid rgba(253, 186, 116, 0.3) !important;
                }

                /* Lignes de tableau */
                tr:hover {
                    background-color: rgba(255, 237, 213, 0.4) !important;
                }
                .bg-gray-100, .bg-gray-50, .dark\\:bg-gray-700 {
                    background-color: rgba(254, 243, 199, 0.4) !important;
                }
                .border-b {
                    border-color: rgba(253, 186, 116, 0.15) !important;
                }

                /* Liens d'en-tête : visibilité par défaut (blanc/gris clair) et survol (fond blanc, texte bordeaux) */
                nav a, nav button {
                    color: rgba(255, 255, 255, 0.85) !important;
                    transition: all 0.2s ease-in-out !important;
                }
                
                nav a svg, nav button svg {
                    color: rgba(255, 255, 255, 0.85) !important;
                    transition: all 0.2s ease-in-out !important;
                }

                nav a:hover,
                nav button:hover,
                nav .hidden.sm\\:flex a:hover,
                nav .hidden.sm\\:flex button:hover,
                nav .sm\\:ms-6 button:hover,
                nav .pt-2.pb-3 a:hover,
                nav .pt-2.pb-3 button:hover,
                nav .space-y-1 a:hover,
                nav .space-y-1 button:hover {
                    background-color: #ffffff !important;
                    color: #800020 !important;
                    border-radius: 9999px !important;
                    border-color: transparent !important;
                    padding-left: 0.75rem !important;
                    padding-right: 0.75rem !important;
                }

                nav a:hover svg,
                nav button:hover svg,
                nav .hidden.sm\\:flex a:hover svg,
                nav .hidden.sm\\:flex button:hover svg,
                nav .sm\\:ms-6 button:hover svg {
                    color: #800020 !important;
                }

                /* Liens actifs dans le menu */
                nav a[class*="text-gray-900"],
                nav a[class*="dark:text-gray-100"],
                nav a.border-blue-400,
                nav a.dark\\:border-blue-600 {
                    color: #ffffff !important;
                    background-color: rgba(255, 255, 255, 0.15) !important;
                    border-color: #ffffff !important;
                    border-radius: 9999px !important;
                    font-weight: 800 !important;
                    padding-left: 0.75rem !important;
                    padding-right: 0.75rem !important;
                }
            ` }} />
            <nav className="bg-gradient-to-r from-bordeaux-900 via-bordeaux-800 to-bordeaux-700 shadow-lg border-b border-bordeaux-950">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16">
                        <div className="flex">
                            <div className="shrink-0 flex items-center">
                                <Link href="/">
                                    {/* Using a text logo since ApplicationLogo might not contrast well with the dark background */}
                                    <span className="text-2xl font-black text-white tracking-wider flex items-center gap-2">
                                        <span className="bg-white text-bordeaux-900 rounded-full w-8 h-8 flex items-center justify-center shadow-inner">
                                            GE
                                        </span>
                                        GestionEcole
                                    </span>
                                </Link>
                            </div>

                            <div className="hidden space-x-2 sm:-my-px sm:ms-10 sm:flex">
                                {user.role === 'directeur' && (
                                    <NavLink href={route('dashboard')} active={route().current('dashboard')} className="text-gray-100 hover:text-white border-transparent hover:border-white focus:text-white focus:border-white">
                                        {t('Tableau de Bord')}
                                    </NavLink>
                                )}

                                {/* --- Menu Directeur --- */}
                                {user.role === 'directeur' && (
                                    <>
                                        <div className="hidden sm:flex sm:items-center px-1 pt-1">
                                            <Dropdown>
                                                <Dropdown.Trigger>
                                                    <button className="inline-flex items-center px-3 py-2 text-sm font-medium leading-4 text-gray-100 transition duration-150 ease-in-out bg-white/10 border border-transparent rounded-full hover:bg-white/20 focus:outline-none backdrop-blur-sm">
                                                        {t('Administration')}
                                                        <svg className="ms-2 -me-0.5 h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                                                            <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                                                        </svg>
                                                    </button>
                                                </Dropdown.Trigger>
                                                <Dropdown.Content contentClasses="py-1 bg-white dark:bg-gray-800 shadow-xl rounded-xl ring-1 ring-black ring-opacity-5">
                                                    <Dropdown.Link href={route('admin.sections.index')}>{t('Sections & Niveaux')}</Dropdown.Link>
                                                    <Dropdown.Link href={route('admin.school-classes.index')}>{t('Classes')}</Dropdown.Link>
                                                    <Dropdown.Link href={route('admin.teachers.index')}>{t('Enseignants')}</Dropdown.Link>
                                                    <Dropdown.Link href={route('admin.students.index')}>{t('Élèves')}</Dropdown.Link>
                                                    <Dropdown.Link href={route('admin.subjects.index')}>{t('Matières')}</Dropdown.Link>
                                                    <Dropdown.Link href={route('admin.timetables.index')}>{t('Emploi du Temps')}</Dropdown.Link>
                                                </Dropdown.Content>
                                            </Dropdown>
                                        </div>

                                        <div className="hidden sm:flex sm:items-center px-1 pt-1">
                                            <Dropdown>
                                                <Dropdown.Trigger>
                                                    <button className="inline-flex items-center px-3 py-2 text-sm font-medium leading-4 text-gray-100 transition duration-150 ease-in-out bg-white/10 border border-transparent rounded-full hover:bg-white/20 focus:outline-none backdrop-blur-sm">
                                                        {t('Pédagogie')}
                                                        <svg className="ms-2 -me-0.5 h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                                                            <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                                                        </svg>
                                                    </button>
                                                </Dropdown.Trigger>
                                                <Dropdown.Content contentClasses="py-1 bg-white dark:bg-gray-800 shadow-xl rounded-xl ring-1 ring-black ring-opacity-5">
                                                    <Dropdown.Link href={route('pedagogy.grades.index')}>{t('Saisie des Notes')}</Dropdown.Link>
                                                    <Dropdown.Link href={route('pedagogy.attendances.index')}>{t('Appel / Présences')}</Dropdown.Link>
                                                    <Dropdown.Link href={route('pedagogy.disciplines.index')}>{t('Discipline')}</Dropdown.Link>
                                                    <Dropdown.Link href={route('pedagogy.teacher-attendance.index')}>{t('Assiduité Enseignants')}</Dropdown.Link>
                                                    <Dropdown.Link href={route('pedagogy.report-cards.index')}>{t('Bulletins PDF')}</Dropdown.Link>
                                                </Dropdown.Content>
                                            </Dropdown>
                                        </div>

                                        <div className="hidden sm:flex sm:items-center px-1 pt-1">
                                            <Dropdown>
                                                <Dropdown.Trigger>
                                                    <button className="inline-flex items-center px-3 py-2 text-sm font-medium leading-4 text-gray-100 transition duration-150 ease-in-out bg-white/10 border border-transparent rounded-full hover:bg-white/20 focus:outline-none backdrop-blur-sm">
                                                        {t('Ressources')}
                                                        <svg className="ms-2 -me-0.5 h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                                                            <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                                                        </svg>
                                                     </button>
                                                </Dropdown.Trigger>
                                                <Dropdown.Content contentClasses="py-1 bg-white dark:bg-gray-800 shadow-xl rounded-xl ring-1 ring-black ring-opacity-5">
                                                    <Dropdown.Link href={route('pedagogy.resources.index')}>{t('Bibliothèque')}</Dropdown.Link>
                                                    <Dropdown.Link href={route('pedagogy.exam-subjects.index')}>{t('Anciens Sujets')}</Dropdown.Link>
                                                </Dropdown.Content>
                                            </Dropdown>
                                        </div>

                                        <div className="hidden sm:flex sm:items-center px-1 pt-1">
                                            <Dropdown>
                                                <Dropdown.Trigger>
                                                    <button className="inline-flex items-center px-3 py-2 text-sm font-medium leading-4 text-gray-100 transition duration-150 ease-in-out bg-white/10 border border-transparent rounded-full hover:bg-white/20 focus:outline-none backdrop-blur-sm">
                                                        {t('Finances')}
                                                        <svg className="ms-2 -me-0.5 h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                                                            <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                                                        </svg>
                                                    </button>
                                                </Dropdown.Trigger>
                                                <Dropdown.Content contentClasses="py-1 bg-white dark:bg-gray-800 shadow-xl rounded-xl ring-1 ring-black ring-opacity-5">
                                                    <Dropdown.Link href={route('financial.fees.index')}>{t('Tarifs Scolarité')}</Dropdown.Link>
                                                    <Dropdown.Link href={route('financial.payments.index')}>{t('Caisse / Journal')}</Dropdown.Link>
                                                    <Dropdown.Link href={route('financial.debtors.index')}>{t('Suivi des Impayés')}</Dropdown.Link>
                                                </Dropdown.Content>
                                            </Dropdown>
                                        </div>

                                        <NavLink href={route('communication.index')} active={route().current('communication.*')} className="text-gray-100 hover:text-white border-transparent hover:border-white focus:text-white focus:border-white">
                                            {t('Annonces')}
                                        </NavLink>
                                    </>
                                )}

                                {/* --- Menu Enseignant --- */}
                                {user.role === 'enseignant' && (
                                    <>
                                        <NavLink href={route('pedagogy.teacher.classes')} active={route().current('pedagogy.teacher.classes') && activeTab === 'students'} className="text-gray-100 hover:text-white border-transparent hover:border-white focus:text-white focus:border-white">
                                            {t('Mes Classes')}
                                        </NavLink>
                                        <NavLink href={route('pedagogy.teacher.classes', { tab: 'grades' })} active={route().current('pedagogy.teacher.classes') && activeTab === 'grades'} className="text-gray-100 hover:text-white border-transparent hover:border-white focus:text-white focus:border-white">
                                            {t('Mes Notes')}
                                        </NavLink>
                                        <NavLink href={route('pedagogy.teacher.classes', { tab: 'attendance' })} active={route().current('pedagogy.teacher.classes') && activeTab === 'attendance'} className="text-gray-100 hover:text-white border-transparent hover:border-white focus:text-white focus:border-white">
                                            {t("Faire l'Appel")}
                                        </NavLink>
                                        <NavLink href={route('pedagogy.resources.index')} active={route().current('pedagogy.resources.*')} className="text-gray-100 hover:text-white border-transparent hover:border-white focus:text-white focus:border-white">
                                            {t('Bibliothèque')}
                                        </NavLink>
                                        <NavLink href={route('pedagogy.exam-subjects.index')} active={route().current('pedagogy.exam-subjects.*')} className="text-gray-100 hover:text-white border-transparent hover:border-white focus:text-white focus:border-white">
                                            {t('Anciens Sujets')}
                                        </NavLink>
                                        <NavLink href={route('pedagogy.timetable.mine')} active={route().current('pedagogy.timetable.mine')} className="text-gray-100 hover:text-white border-transparent hover:border-white focus:text-white focus:border-white">
                                            {t('Emploi du Temps')}
                                        </NavLink>
                                    </>
                                )}

                                {/* --- Menu Parent --- */}
                                {user.role === 'parent' && (
                                    <>
                                        <NavLink href={route('portal.dashboard')} active={route().current('portal.dashboard')} className="text-gray-100 hover:text-white border-transparent hover:border-white focus:text-white focus:border-white">
                                            {t('Ma Famille')}
                                        </NavLink>
                                        <NavLink href={route('communication.inbox')} active={route().current('communication.inbox')} className="text-gray-100 hover:text-white border-transparent hover:border-white focus:text-white focus:border-white">
                                            {t('Message')} ({user.unread_messages_count || 0})
                                        </NavLink>
                                    </>
                                )}

                                {/* --- Menu Cantine --- */}
                                {user.role === 'gestionnaire_cantine' && (
                                    <NavLink href={route('canteen.dashboard')} active={route().current('canteen.dashboard')} className="text-gray-100 hover:text-white border-transparent hover:border-white focus:text-white focus:border-white">
                                        {t('Cantine Dashboard')}
                                    </NavLink>
                                )}

                                {/* --- Menu Pharmacie --- */}
                                {user.role === 'gestionnaire_pharmacie' && (
                                    <NavLink href={route('pharmacy.dashboard')} active={route().current('pharmacy.dashboard')} className="text-gray-100 hover:text-white border-transparent hover:border-white focus:text-white focus:border-white">
                                        {t('Pharmacie Dashboard')}
                                    </NavLink>
                                )}
                            </div>
                        </div>

                        <div className="hidden sm:flex sm:items-center sm:ms-6 gap-3">
                            <select 
                                value={lang} 
                                onChange={(e) => changeLanguage(e.target.value)}
                                className="bg-white/10 text-white border border-white/20 text-xs font-bold rounded-full py-1 px-3 focus:outline-none cursor-pointer backdrop-blur-sm"
                                style={{ color: 'white' }}
                            >
                                <option value="fr" style={{ color: 'black' }}>🇫🇷 FR</option>
                                <option value="en" style={{ color: 'black' }}>🇺🇸 EN</option>
                            </select>

                            <div className="ms-3 relative">
                                <Dropdown>
                                    <Dropdown.Trigger>
                                        <span className="inline-flex rounded-md">
                                            <button
                                                type="button"
                                                className="inline-flex items-center px-4 py-2 border border-white/20 text-sm leading-4 font-bold rounded-full text-white bg-white/10 hover:bg-white/20 focus:outline-none transition ease-in-out duration-150 backdrop-blur-sm"
                                            >
                                                {user.name}

                                                <svg
                                                    className="ms-2 -me-0.5 h-4 w-4"
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    viewBox="0 0 20 20"
                                                    fill="currentColor"
                                                >
                                                    <path
                                                        fillRule="evenodd"
                                                        d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                                                        clipRule="evenodd"
                                                    />
                                                </svg>
                                            </button>
                                        </span>
                                    </Dropdown.Trigger>

                                    <Dropdown.Content contentClasses="py-1 bg-white dark:bg-gray-800 shadow-xl rounded-xl ring-1 ring-black ring-opacity-5">
                                        <Dropdown.Link href={route('profile.edit')}>Mon Profil</Dropdown.Link>
                                        <Dropdown.Link href={route('logout')} method="post" as="button">
                                            Se Déconnecter
                                        </Dropdown.Link>
                                    </Dropdown.Content>
                                </Dropdown>
                            </div>
                        </div>

                        <div className="-me-2 flex items-center sm:hidden">
                            <button
                                onClick={() => setShowingNavigationDropdown((previousState) => !previousState)}
                                className="inline-flex items-center justify-center p-2 rounded-md text-gray-200 hover:text-white hover:bg-white/20 focus:outline-none focus:bg-white/20 focus:text-white transition duration-150 ease-in-out"
                            >
                                <svg className="h-6 w-6" stroke="currentColor" fill="none" viewBox="0 0 24 24">
                                    <path
                                        className={!showingNavigationDropdown ? 'inline-flex' : 'hidden'}
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2"
                                        d="M4 6h16M4 12h16M4 18h16"
                                    />
                                    <path
                                        className={showingNavigationDropdown ? 'inline-flex' : 'hidden'}
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2"
                                        d="M6 18L18 6M6 6l12 12"
                                    />
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>

                <div className={(showingNavigationDropdown ? 'block' : 'hidden') + ' sm:hidden bg-bordeaux-800 shadow-inner'}>
                    <div className="pt-2 pb-3 space-y-1">
                        {user.role === 'directeur' && (
                            <ResponsiveNavLink href={route('dashboard')} active={route().current('dashboard')} className="text-gray-200">
                                Dashboard
                            </ResponsiveNavLink>
                        )}
                        {user.role === 'enseignant' && (
                            <>
                                <ResponsiveNavLink href={route('pedagogy.teacher.classes')} active={route().current('pedagogy.teacher.classes')} className="text-gray-200">
                                    Mes Classes
                                </ResponsiveNavLink>
                                <ResponsiveNavLink href={route('pedagogy.resources.index')} active={route().current('pedagogy.resources.*')} className="text-gray-200">
                                    Bibliothèque
                                </ResponsiveNavLink>
                                <ResponsiveNavLink href={route('pedagogy.exam-subjects.index')} active={route().current('pedagogy.exam-subjects.*')} className="text-gray-200">
                                    Anciens Sujets
                                </ResponsiveNavLink>
                            </>
                        )}
                        {user.role === 'parent' && (
                            <>
                                <ResponsiveNavLink href={route('portal.dashboard')} active={route().current('portal.dashboard')} className="text-gray-200">
                                    Ma Famille
                                </ResponsiveNavLink>
                                <ResponsiveNavLink href={route('communication.inbox')} active={route().current('communication.inbox')} className="text-gray-200">
                                    Message
                                </ResponsiveNavLink>
                            </>
                        )}
                        {user.role === 'gestionnaire_cantine' && (
                            <ResponsiveNavLink href={route('canteen.dashboard')} active={route().current('canteen.dashboard')} className="text-gray-200">
                                🍽️ Cantine Dashboard
                            </ResponsiveNavLink>
                        )}
                        {user.role === 'gestionnaire_pharmacie' && (
                            <ResponsiveNavLink href={route('pharmacy.dashboard')} active={route().current('pharmacy.dashboard')} className="text-gray-200">
                                💊 Pharmacie Dashboard
                            </ResponsiveNavLink>
                        )}
                    </div>

                    <div className="pt-4 pb-1 border-t border-bordeaux-700">
                        <div className="px-4">
                            <div className="font-medium text-base text-white">{user.name}</div>
                            <div className="font-medium text-sm text-bordeaux-200">{user.email}</div>
                        </div>

                        <div className="mt-3 space-y-1">
                            <ResponsiveNavLink href={route('profile.edit')} className="text-gray-200">Profil</ResponsiveNavLink>
                            <ResponsiveNavLink method="post" href={route('logout')} as="button" className="text-gray-200">
                                Se Déconnecter
                            </ResponsiveNavLink>
                        </div>
                    </div>
                </div>
            </nav>

            {header && (
                <header className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-md shadow-sm border-b border-gray-200 dark:border-gray-700 relative z-10">
                    <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8 text-bordeaux-900 dark:text-bordeaux-200 font-black tracking-wide">{header}</div>
                </header>
            )}

            <main className="relative z-0">{children}</main>
        </div>
    );
}
