import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import InputLabel from '@/Components/InputLabel';
import InputError from '@/Components/InputError';

/**
 * Formulaire d'inscription (Enrôlement) d'un nouvel élève.
 */
export default function Create({ auth, classes, parents }) {
    const { data, setData, post, processing, errors } = useForm({
        firstname: '',
        lastname: '',
        date_of_birth: '',
        place_of_birth: '',
        gender: 'M',
        address: '',
        school_class_id: '',
        matricule: '',
        student_type: 'nouveau',
        previous_school: '',
        previous_school_city: '',
        residence_neighborhood: '',
        parent_id: '',
        is_new_parent: false,
        parent_firstname: '',
        parent_lastname: '',
        parent_email: '',
        parent_phone: '',
        parent_profession: '',
        parent_gender: 'M',
        photo: null,
        parent_photo: null,
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('admin.students.store'));
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-semibold text-xl text-gray-800 dark:text-gray-200 leading-tight">Nouvelle Inscription</h2>}
        >
            <Head title="Inscrire un élève" />

            <div className="py-12">
                <div className="max-w-4xl mx-auto sm:px-6 lg:px-8">
                    <div className="bg-white dark:bg-gray-800 overflow-hidden shadow-sm sm:rounded-lg p-8">
                        
                        <form onSubmit={submit}>
                            {/* --- Section 1 : État Civil --- */}
                            <div className="border-b border-gray-200 dark:border-gray-700 pb-6 mb-6">
                                <h3 className="text-lg font-bold text-blue-600 dark:text-blue-400 mb-4">1. Identité de l'élève</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <InputLabel htmlFor="firstname" value="Prénom(s)" />
                                        <TextInput id="firstname" type="text" className="mt-1 block w-full" value={data.firstname} onChange={(e) => setData('firstname', e.target.value)} required />
                                        <InputError message={errors.firstname} className="mt-2" />
                                    </div>
                                    <div>
                                        <InputLabel htmlFor="lastname" value="Nom (Famille)" />
                                        <TextInput id="lastname" type="text" className="mt-1 block w-full" value={data.lastname} onChange={(e) => setData('lastname', e.target.value)} required />
                                        <InputError message={errors.lastname} className="mt-2" />
                                    </div>
                                    <div>
                                        <InputLabel htmlFor="date_of_birth" value="Date de Naissance" />
                                        <TextInput id="date_of_birth" type="date" className="mt-1 block w-full" value={data.date_of_birth} onChange={(e) => setData('date_of_birth', e.target.value)} required />
                                        <InputError message={errors.date_of_birth} className="mt-2" />
                                    </div>
                                    <div>
                                        <InputLabel htmlFor="gender" value="Sexe" />
                                        <select id="gender" className="mt-1 block w-full border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 rounded-md shadow-sm" value={data.gender} onChange={(e) => setData('gender', e.target.value)}>
                                            <option value="M">Masculin (M)</option>
                                            <option value="F">Féminin (F)</option>
                                        </select>
                                    </div>
                                    <div className="md:col-span-2">
                                        <InputLabel htmlFor="place_of_birth" value="Lieu de Naissance" />
                                        <TextInput id="place_of_birth" type="text" className="mt-1 block w-full" value={data.place_of_birth} onChange={(e) => setData('place_of_birth', e.target.value)} />
                                    </div>
                                    <div className="md:col-span-2">
                                        <InputLabel htmlFor="photo" value="Photo de profil de l'élève" />
                                        <input 
                                            id="photo" 
                                            type="file" 
                                            accept="image/*"
                                            className="mt-1 block w-full text-sm text-gray-900 border border-gray-300 rounded-lg cursor-pointer bg-gray-50 dark:text-gray-300 focus:outline-none dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400"
                                            onChange={(e) => setData('photo', e.target.files[0])} 
                                        />
                                        <InputError message={errors.photo} className="mt-2" />
                                    </div>
                                </div>
                            </div>

                            {/* --- Section 2 : Scolarité --- */}
                            <div className="border-b border-gray-200 dark:border-gray-700 pb-6 mb-6">
                                <h3 className="text-lg font-bold text-blue-600 dark:text-blue-400 mb-4">2. Informations Scolaires</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <InputLabel htmlFor="school_class_id" value="Affecter à la classe" />
                                        <select id="school_class_id" className="mt-1 block w-full border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 rounded-md shadow-sm" value={data.school_class_id} onChange={(e) => setData('school_class_id', e.target.value)} required>
                                            <option value="">Sélectionner une classe</option>
                                            {classes.map(c => <option key={c.id} value={c.id}>{c.libelle} ({c.level?.libelle})</option>)}
                                        </select>
                                        <InputError message={errors.school_class_id} className="mt-2" />
                                    </div>
                                    <div>
                                        <InputLabel htmlFor="matricule" value="Matricule (Optionnel - généré par défaut)" />
                                        <TextInput id="matricule" type="text" className="mt-1 block w-full" value={data.matricule} onChange={(e) => setData('matricule', e.target.value)} placeholder="ex: 2024-STUD-001" />
                                        <InputError message={errors.matricule} className="mt-2" />
                                    </div>
                                    <div>
                                        <InputLabel htmlFor="student_type" value="Type d'élève" />
                                        <select id="student_type" className="mt-1 block w-full border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 rounded-md shadow-sm" value={data.student_type} onChange={(e) => setData('student_type', e.target.value)}>
                                            <option value="nouveau">Nouveau</option>
                                            <option value="ancien">Ancien</option>
                                        </select>
                                        <InputError message={errors.student_type} className="mt-2" />
                                    </div>
                                    {data.student_type === 'nouveau' && (
                                        <>
                                            <div>
                                                <InputLabel htmlFor="previous_school" value="Établissement précédent (brève description)" />
                                                <TextInput id="previous_school" type="text" className="mt-1 block w-full" value={data.previous_school} onChange={(e) => setData('previous_school', e.target.value)} required />
                                                <InputError message={errors.previous_school} className="mt-2" />
                                            </div>
                                            <div>
                                                <InputLabel htmlFor="previous_school_city" value="Ville de l'établissement précédent" />
                                                <TextInput id="previous_school_city" type="text" className="mt-1 block w-full" value={data.previous_school_city} onChange={(e) => setData('previous_school_city', e.target.value)} required />
                                                <InputError message={errors.previous_school_city} className="mt-2" />
                                            </div>
                                            <div>
                                                <InputLabel htmlFor="residence_neighborhood" value="Ville/Quartier de résidence actuel" />
                                                <TextInput id="residence_neighborhood" type="text" className="mt-1 block w-full" value={data.residence_neighborhood} onChange={(e) => setData('residence_neighborhood', e.target.value)} required />
                                                <InputError message={errors.residence_neighborhood} className="mt-2" />
                                            </div>
                                        </>
                                    )}
                                </div>
                            </div>

                            {/* --- Section 3 : Parents/Tuteurs --- */}
                            <div className="mb-8 border-b border-gray-200 dark:border-gray-700 pb-6">
                                <h3 className="text-lg font-bold text-blue-600 dark:text-blue-400 mb-4">3. Lien de Parenté</h3>
                                
                                <div className="mb-6 flex items-center gap-4">
                                    <label className="flex items-center cursor-pointer">
                                        <input 
                                            type="radio" 
                                            name="parent_type" 
                                            className="text-blue-600 border-gray-300 focus:ring-blue-500"
                                            checked={!data.is_new_parent}
                                            onChange={() => setData('is_new_parent', false)}
                                        />
                                        <span className="ml-2 text-gray-700 dark:text-gray-300 font-medium">Parent déjà enregistré</span>
                                    </label>
                                    <label className="flex items-center cursor-pointer">
                                        <input 
                                            type="radio" 
                                            name="parent_type" 
                                            className="text-blue-600 border-gray-300 focus:ring-blue-500"
                                            checked={data.is_new_parent}
                                            onChange={() => setData('is_new_parent', true)}
                                        />
                                        <span className="ml-2 text-gray-700 dark:text-gray-300 font-medium">Créer un nouveau parent</span>
                                    </label>
                                </div>

                                {!data.is_new_parent ? (
                                    <div className="animate-in fade-in">
                                        <InputLabel htmlFor="parent_id" value="Sélectionner le Parent / Tuteur" />
                                        <select id="parent_id" className="mt-1 block w-full border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 rounded-md shadow-sm" value={data.parent_id} onChange={(e) => setData('parent_id', e.target.value)}>
                                            <option value="">-- Aucun parent sélectionné --</option>
                                            {parents.map(p => <option key={p.id} value={p.id}>{p.person?.firstname} {p.person?.lastname}</option>)}
                                        </select>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in slide-in-from-top-2 p-4 bg-gray-50 dark:bg-gray-900/50 rounded-lg border border-gray-100 dark:border-gray-800">
                                        <div>
                                            <InputLabel htmlFor="parent_firstname" value="Prénom(s) du parent" />
                                            <TextInput id="parent_firstname" type="text" className="mt-1 block w-full" value={data.parent_firstname} onChange={(e) => setData('parent_firstname', e.target.value)} required={data.is_new_parent} />
                                            <InputError message={errors.parent_firstname} className="mt-2" />
                                        </div>
                                        <div>
                                            <InputLabel htmlFor="parent_lastname" value="Nom du parent" />
                                            <TextInput id="parent_lastname" type="text" className="mt-1 block w-full" value={data.parent_lastname} onChange={(e) => setData('parent_lastname', e.target.value)} required={data.is_new_parent} />
                                            <InputError message={errors.parent_lastname} className="mt-2" />
                                        </div>
                                        <div>
                                            <InputLabel htmlFor="parent_email" value="Email (pour la connexion)" />
                                            <TextInput id="parent_email" type="email" className="mt-1 block w-full" value={data.parent_email} onChange={(e) => setData('parent_email', e.target.value)} required={data.is_new_parent} />
                                            <InputError message={errors.parent_email} className="mt-2" />
                                        </div>
                                        <div>
                                            <InputLabel htmlFor="parent_phone" value="Téléphone" />
                                            <TextInput id="parent_phone" type="text" className="mt-1 block w-full" value={data.parent_phone} onChange={(e) => setData('parent_phone', e.target.value)} />
                                        </div>
                                        <div>
                                            <InputLabel htmlFor="parent_profession" value="Profession" />
                                            <TextInput id="parent_profession" type="text" className="mt-1 block w-full" value={data.parent_profession} onChange={(e) => setData('parent_profession', e.target.value)} />
                                        </div>
                                        <div>
                                            <InputLabel htmlFor="parent_gender" value="Sexe du parent" />
                                            <select id="parent_gender" className="mt-1 block w-full border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 rounded-md shadow-sm" value={data.parent_gender} onChange={(e) => setData('parent_gender', e.target.value)}>
                                                <option value="M">Masculin (Père / Tuteur)</option>
                                                <option value="F">Féminin (Mère / Tutrice)</option>
                                            </select>
                                        </div>
                                        <div className="md:col-span-2">
                                            <InputLabel htmlFor="parent_photo" value="Photo de profil du parent" />
                                            <input 
                                                id="parent_photo" 
                                                type="file" 
                                                accept="image/*"
                                                className="mt-1 block w-full text-sm text-gray-900 border border-gray-300 rounded-lg cursor-pointer bg-gray-50 dark:text-gray-300 focus:outline-none dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400"
                                                onChange={(e) => setData('parent_photo', e.target.files[0])} 
                                            />
                                            <InputError message={errors.parent_photo} className="mt-2" />
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="flex items-center justify-end gap-4">
                                <Link href={route('admin.students.index')}>
                                    <SecondaryButton>Annuler</SecondaryButton>
                                </Link>
                                <PrimaryButton disabled={processing}>
                                    Confirmer l'Inscription
                                </PrimaryButton>
                            </div>
                        </form>

                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
