import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import InputLabel from '@/Components/InputLabel';
import InputError from '@/Components/InputError';

/**
 * Formulaire de modification d'un élève existant.
 */
export default function Edit({ auth, student, currentParentId, classes, parents }) {
    const { data, setData, post, processing, errors } = useForm({
        _method: 'PUT',
        firstname: student.person?.firstname || '',
        lastname: student.person?.lastname || '',
        date_of_birth: student.person?.birth_date || '',
        place_of_birth: student.person?.place_of_birth || '',
        gender: student.person?.gender || 'M',
        address: student.person?.address || '',
        school_class_id: student.class_id || '',
        matricule: student.matricule || '',
        student_type: student.student_type || 'nouveau',
        previous_school: student.previous_school || '',
        previous_school_city: student.previous_school_city || '',
        residence_neighborhood: student.residence_neighborhood || '',
        parent_id: currentParentId || '',
        photo: null,
    });

    const submit = (e) => {
        e.preventDefault();
        // Laravel handles PUT requests containing files via POST with a spoofed _method
        post(route('admin.students.update', student.id));
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-semibold text-xl text-gray-800 dark:text-gray-200 leading-tight">Modifier l'Élève : {student.person?.firstname} {student.person?.lastname}</h2>}
        >
            <Head title="Modifier l'élève" />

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
                                        <InputLabel htmlFor="photo" value="Photo de profil de l'élève (laisser vide pour conserver l'actuelle)" />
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
                                        <InputLabel htmlFor="matricule" value="Matricule" />
                                        <TextInput id="matricule" type="text" className="mt-1 block w-full" value={data.matricule} onChange={(e) => setData('matricule', e.target.value)} required />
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

                            {/* --- Section 3 : Parent --- */}
                            <div className="mb-8 border-b border-gray-200 dark:border-gray-700 pb-6">
                                <h3 className="text-lg font-bold text-blue-600 dark:text-blue-400 mb-4">3. Lien de Parenté</h3>
                                <div>
                                    <InputLabel htmlFor="parent_id" value="Sélectionner le Parent / Tuteur" />
                                    <select id="parent_id" className="mt-1 block w-full border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 rounded-md shadow-sm" value={data.parent_id} onChange={(e) => setData('parent_id', e.target.value)}>
                                        <option value="">-- Aucun parent sélectionné --</option>
                                        {parents.map(p => <option key={p.id} value={p.id}>{p.person?.firstname} {p.person?.lastname}</option>)}
                                    </select>
                                </div>
                            </div>

                            <div className="flex items-center justify-end gap-4">
                                <Link href={route('admin.students.index')}>
                                    <SecondaryButton>Annuler</SecondaryButton>
                                </Link>
                                <PrimaryButton disabled={processing}>
                                    Enregistrer les Modifications
                                </PrimaryButton>
                            </div>
                        </form>

                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
