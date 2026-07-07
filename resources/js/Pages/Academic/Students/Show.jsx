import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import SecondaryButton from '@/Components/SecondaryButton';

export default function Show({ auth, student }) {
    const person = student.person;
    const currentClass = student.current_class;
    const parents = student.parents || [];

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-semibold text-xl text-gray-800 dark:text-gray-200 leading-tight">Dossier de l'Élève</h2>}
        >
            <Head title={`Dossier - ${person.firstname} ${person.lastname}`} />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center mb-6">
                        <Link href={route('admin.students.index')}>
                            <SecondaryButton>← Retour à la liste</SecondaryButton>
                        </Link>
                        <button 
                            onClick={() => window.print()}
                            className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 px-4 py-2 rounded-md shadow-sm text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition"
                        >
                            🖨️ Imprimer la Fiche
                        </button>
                    </div>

                    <div className="bg-white dark:bg-gray-800 shadow sm:rounded-lg overflow-hidden">
                        {/* --- Header / Bio --- */}
                        <div className="p-8 border-b border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 flex flex-col md:flex-row gap-8 items-center">
                            {person.photo ? (
                                <img 
                                    src={`/storage/${person.photo}`} 
                                    alt={`${person.firstname} ${person.lastname}`} 
                                    className="w-32 h-32 object-cover rounded-full border-4 border-white dark:border-gray-800 shadow-md"
                                />
                            ) : (
                                <div className="w-32 h-32 bg-indigo-100 dark:bg-indigo-900 flex items-center justify-center rounded-full text-indigo-500 dark:text-indigo-300 text-5xl font-bold">
                                    {person.firstname[0]}{person.lastname[0]}
                                </div>
                            )}
                            <div className="flex-1 text-center md:text-left">
                                <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white uppercase tracking-tight">
                                    {person.firstname} {person.lastname}
                                </h1>
                                <p className="text-indigo-600 dark:text-indigo-400 font-mono font-bold mt-1">
                                    MATRICULE : {student.matricule}
                                </p>
                                <div className="mt-4 flex flex-wrap justify-center md:justify-start gap-4">
                                    <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-full text-xs font-bold uppercase">
                                        Classe : {currentClass ? currentClass.libelle : 'Non affecté'}
                                    </span>
                                    <span className="px-3 py-1 bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 rounded-full text-xs font-bold uppercase">
                                        Statut : {student.status}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* --- Détails --- */}
                        <div className="grid grid-cols-1 lg:grid-cols-2">
                            {/* Colonne 1 : Infos Personnelles */}
                            <div className="p-8 border-r border-gray-100 dark:border-gray-700">
                                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                                    <span className="text-xl">📋</span> Informations Personnelles
                                </h3>
                                <div className="space-y-4">
                                    <div className="flex justify-between border-b dark:border-gray-700 pb-2">
                                        <span className="text-gray-500 dark:text-gray-400">Type d'élève</span>
                                        <span className="font-bold text-gray-900 dark:text-gray-100 uppercase">{student.student_type === 'ancien' ? 'Ancien Élève' : 'Nouveau venu'}</span>
                                    </div>
                                    {student.student_type === 'nouveau' && (
                                        <>
                                            <div className="flex justify-between border-b dark:border-gray-700 pb-2">
                                                <span className="text-gray-500 dark:text-gray-400">Établissement précédent</span>
                                                <span className="font-medium text-gray-900 dark:text-gray-100">{student.previous_school || 'Non renseigné'}</span>
                                            </div>
                                            <div className="flex justify-between border-b dark:border-gray-700 pb-2">
                                                <span className="text-gray-500 dark:text-gray-400">Ville de l'établ. préc.</span>
                                                <span className="font-medium text-gray-900 dark:text-gray-100">{student.previous_school_city || 'Non renseignée'}</span>
                                            </div>
                                            <div className="flex justify-between border-b dark:border-gray-700 pb-2">
                                                <span className="text-gray-500 dark:text-gray-400">Quartier/Ville de résidence</span>
                                                <span className="font-medium text-gray-900 dark:text-gray-100">{student.residence_neighborhood || 'Non renseigné'}</span>
                                            </div>
                                        </>
                                    )}
                                    <div className="flex justify-between border-b dark:border-gray-700 pb-2">
                                        <span className="text-gray-500 dark:text-gray-400">Date de Naissance</span>
                                        <span className="font-medium text-gray-900 dark:text-gray-100">{person.birth_date || 'N/A'}</span>
                                    </div>
                                    <div className="flex justify-between border-b dark:border-gray-700 pb-2">
                                        <span className="text-gray-500 dark:text-gray-400">Sexe</span>
                                        <span className="font-medium text-gray-900 dark:text-gray-100">{person.gender === 'M' ? 'Masculin' : 'Féminin'}</span>
                                    </div>
                                    <div className="flex justify-between border-b dark:border-gray-700 pb-2">
                                        <span className="text-gray-500 dark:text-gray-400">Adresse</span>
                                        <span className="font-medium text-gray-900 dark:text-gray-100">{person.address || 'Non renseignée'}</span>
                                    </div>
                                    <div className="flex justify-between border-b dark:border-gray-700 pb-2">
                                        <span className="text-gray-500 dark:text-gray-400">Date d'inscription</span>
                                        <span className="font-medium text-gray-900 dark:text-gray-100">{new Date(student.enrollment_date).toLocaleDateString()}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Colonne 2 : Parents / Tuteurs */}
                            <div className="p-8 bg-gray-50/50 dark:bg-gray-900/20">
                                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                                    <span className="text-xl">👨‍👩‍👦</span> Parents & Tuteurs
                                </h3>
                                
                                {parents.length > 0 ? (
                                    <div className="space-y-6">
                                        {parents.map(parent => (
                                            <div key={parent.id} className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700 flex gap-4">
                                                {parent.person?.photo ? (
                                                    <img 
                                                        src={`/storage/${parent.person.photo}`} 
                                                        alt={`${parent.person.firstname}`} 
                                                        className="w-16 h-16 object-cover rounded-full border border-gray-200 dark:border-gray-700 shadow-sm"
                                                    />
                                                ) : (
                                                    <div className="w-16 h-16 bg-gray-100 dark:bg-gray-750 flex items-center justify-center rounded-full text-gray-500 text-xl font-bold">
                                                        {parent.person?.firstname?.[0]}{parent.person?.lastname?.[0]}
                                                    </div>
                                                )}
                                                <div className="flex-1">
                                                    <div className="flex justify-between items-start">
                                                        <div>
                                                            <p className="font-bold text-gray-900 dark:text-white uppercase">
                                                                {parent.person?.firstname} {parent.person?.lastname}
                                                            </p>
                                                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 italic">
                                                                Profession : {parent.profession || 'N/A'}
                                                            </p>
                                                        </div>
                                                        {parent.pivot?.is_primary_contact && (
                                                            <span className="text-[10px] bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded uppercase font-bold">Contact Principal</span>
                                                        )}
                                                    </div>
                                                    <div className="mt-3 text-sm text-gray-600 dark:text-gray-400 space-y-1">
                                                        <p>📞 {parent.person?.phone || 'Pas de téléphone'}</p>
                                                        {(parent.person?.user?.email || parent.person?.email) && (
                                                            <p>✉️ <a href={`mailto:${parent.person.user?.email ?? parent.person.email}`} className="text-blue-600 hover:underline">{parent.person.user?.email ?? parent.person.email}</a></p>
                                                        )}
                                                        <p>🏠 {parent.person?.address || 'Pas d\'adresse'}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="p-6 text-center border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-xl text-gray-400 italic">
                                        Aucun parent enregistré pour cet élève.
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
