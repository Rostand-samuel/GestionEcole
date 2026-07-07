import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import InputError from '@/Components/InputError';

/**
 * Interface pour composer et diffuser un message (Annonce).
 */
export default function Create({ auth, classes }) {
    const { data, setData, post, processing, errors } = useForm({
        subject: '',
        message: '',
        recipient_type: 'all_parents', // all_parents, class
        class_id: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('communication.store'));
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-semibold text-xl text-gray-800 dark:text-gray-200 leading-tight">Diffuser une Annonce</h2>}
        >
            <Head title="Composer Message" />

            <div className="py-12 max-w-4xl mx-auto sm:px-6 lg:px-8">
                <div className="bg-white dark:bg-gray-800 shadow-sm sm:rounded-lg p-6 lg:p-8">
                    
                    <form onSubmit={submit} className="space-y-6">
                        
                        <div>
                            <InputLabel htmlFor="recipient_type" value="Cible de l'annonce" />
                            <select 
                                id="recipient_type"
                                className="mt-1 block w-full border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 rounded-md shadow-sm h-12"
                                value={data.recipient_type}
                                onChange={(e) => setData('recipient_type', e.target.value)}
                            >
                                <option value="all_parents">📢 Tous les Parents de l'établissement</option>
                                <option value="class">🎓 Parents d'une classe spécifique</option>
                            </select>
                        </div>

                        {data.recipient_type === 'class' && (
                            <div className="animate-in fade-in slide-in-from-top-2">
                                <InputLabel htmlFor="class_id" value="Sélectionner la classe concernée" />
                                <select 
                                    id="class_id"
                                    className="mt-1 block w-full border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 rounded-md shadow-sm h-12"
                                    value={data.class_id}
                                    onChange={(e) => setData('class_id', e.target.value)}
                                    required
                                >
                                    <option value="">-- Choisir la classe --</option>
                                    {classes.map(c => <option key={c.id} value={c.id}>{c.libelle}</option>)}
                                </select>
                                <InputError message={errors.class_id} className="mt-2" />
                            </div>
                        )}

                        <div>
                            <InputLabel htmlFor="subject" value="Titre / Objet du message" />
                            <TextInput 
                                id="subject" type="text" className="mt-1 block w-full" 
                                value={data.subject} 
                                onChange={(e) => setData('subject', e.target.value)} 
                                placeholder="ex: Réunion de rentrée scolaire"
                                required
                            />
                            <InputError message={errors.subject} className="mt-2" />
                        </div>

                        <div>
                            <InputLabel htmlFor="message" value="Corps du message" />
                            <textarea 
                                id="message" rows="8"
                                className="mt-1 block w-full border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 rounded-md shadow-sm focus:border-blue-500 focus:ring-blue-500"
                                value={data.message} 
                                onChange={(e) => setData('message', e.target.value)}
                                placeholder="Rédigez ici votre communiqué aux familles..."
                                required
                            ></textarea>
                            <InputError message={errors.message} className="mt-2" />
                        </div>

                        <div className="flex items-center justify-end gap-4 pt-4 border-t border-gray-100 dark:border-gray-700">
                            <Link href={route('communication.index')}>
                                <SecondaryButton>Annuler</SecondaryButton>
                            </Link>
                            <PrimaryButton disabled={processing} className="px-8">
                                🚀 Envoyer le Message
                            </PrimaryButton>
                        </div>

                    </form>

                </div>
            </div>
        </AuthenticatedLayout>
    );
}
