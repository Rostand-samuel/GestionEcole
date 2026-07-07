import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';
import PrimaryButton from '@/Components/PrimaryButton';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import InputError from '@/Components/InputError';

export default function Edit({ auth, teacher, sections, classes, current_class }) {
    const { data, setData, patch, processing, errors } = useForm({
        firstname: teacher.person.firstname,
        lastname: teacher.person.lastname,
        gender: teacher.person.gender,
        matricule: teacher.matricule,
        section_id: teacher.section_id,
        titulaire_class_id: current_class ? current_class.id : '',
    });

    const submit = (e) => {
        e.preventDefault();
        patch(route('admin.teachers.update', teacher.id));
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-semibold text-xl text-gray-800 dark:text-gray-200 leading-tight">Modifier Enseignant</h2>}
        >
            <Head title="Modifier Enseignant" />

            <div className="py-12">
                <div className="max-w-3xl mx-auto sm:px-6 lg:px-8">
                    <div className="bg-white dark:bg-gray-800 overflow-hidden shadow-sm sm:rounded-lg p-8">
                        
                        <form onSubmit={submit} className="space-y-6">
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Nom */}
                                <div>
                                    <InputLabel htmlFor="lastname" value="Nom" />
                                    <TextInput
                                        id="lastname"
                                        className="mt-1 block w-full"
                                        value={data.lastname}
                                        onChange={(e) => setData('lastname', e.target.value.toUpperCase())}
                                        required
                                    />
                                    <InputError message={errors.lastname} className="mt-2" />
                                </div>

                                {/* Prénom */}
                                <div>
                                    <InputLabel htmlFor="firstname" value="Prénom" />
                                    <TextInput
                                        id="firstname"
                                        className="mt-1 block w-full"
                                        value={data.firstname}
                                        onChange={(e) => setData('firstname', e.target.value)}
                                        required
                                    />
                                    <InputError message={errors.firstname} className="mt-2" />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Sexe */}
                                <div>
                                    <InputLabel htmlFor="gender" value="Sexe" />
                                    <select
                                        id="gender"
                                        className="mt-1 block w-full border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 focus:border-indigo-500 dark:focus:border-indigo-600 focus:ring-indigo-500 dark:focus:ring-indigo-600 rounded-md shadow-sm"
                                        value={data.gender}
                                        onChange={(e) => setData('gender', e.target.value)}
                                        required
                                    >
                                        <option value="M">Masculin</option>
                                        <option value="F">Féminin</option>
                                    </select>
                                    <InputError message={errors.gender} className="mt-2" />
                                </div>

                                {/* Matricule */}
                                <div>
                                    <InputLabel htmlFor="matricule" value="Matricule / Identifiant" />
                                    <TextInput
                                        id="matricule"
                                        className="mt-1 block w-full font-mono"
                                        value={data.matricule}
                                        onChange={(e) => setData('matricule', e.target.value)}
                                        required
                                    />
                                    <InputError message={errors.matricule} className="mt-2" />
                                </div>
                            </div>

                            {/* Section */}
                            <div>
                                <InputLabel htmlFor="section_id" value="Section Linguistique" />
                                <select
                                    id="section_id"
                                    className="mt-1 block w-full border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 focus:border-indigo-500 dark:focus:border-indigo-600 focus:ring-indigo-500 dark:focus:ring-indigo-600 rounded-md shadow-sm"
                                    value={data.section_id}
                                    onChange={(e) => setData('section_id', e.target.value)}
                                    required
                                >
                                    <option value="">Sélectionner une section</option>
                                    {sections.map(s => (
                                        <option key={s.id} value={s.id}>{s.libelle}</option>
                                    ))}
                                </select>
                                <InputError message={errors.section_id} className="mt-2" />
                            </div>

                            <hr className="border-gray-100 dark:border-gray-700" />

                            {/* Affectation Titulaire */}
                            <div className="bg-blue-50 dark:bg-blue-900/30 p-4 rounded-lg">
                                <h4 className="text-blue-700 dark:text-blue-300 font-bold text-sm mb-4 flex items-center gap-2">
                                    <span>🏫</span> Affectation Titulaire (Optionnel)
                                </h4>
                                <InputLabel htmlFor="titulaire_class_id" value="Assigner cette personne comme titulaire de la classe :" />
                                <select
                                    id="titulaire_class_id"
                                    className="mt-1 block w-full border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 focus:border-indigo-500 dark:focus:border-indigo-600 focus:ring-indigo-500 dark:focus:ring-indigo-600 rounded-md shadow-sm"
                                    value={data.titulaire_class_id}
                                    onChange={(e) => setData('titulaire_class_id', e.target.value)}
                                >
                                    <option value="">Aucune classe (Enseignant simple)</option>
                                    {classes.map(c => (
                                        <option key={c.id} value={c.id}>{c.libelle} ({c.level?.libelle})</option>
                                    ))}
                                </select>
                                <p className="mt-2 text-xs text-blue-600 dark:text-blue-400">
                                    {current_class 
                                        ? `Actuellement titulaire de la classe : ${current_class.libelle}`
                                        : "Cet enseignant n'est titulaire d'aucune classe."
                                    }
                                </p>
                            </div>

                            <div className="flex items-center justify-end mt-6 gap-4">
                                <Link href={route('admin.teachers.index')} className="text-sm text-gray-600 dark:text-gray-400 hover:underline">
                                    Annuler
                                </Link>
                                <PrimaryButton disabled={processing}>
                                    Mettre à jour
                                </PrimaryButton>
                            </div>
                        </form>

                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
