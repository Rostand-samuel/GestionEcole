import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router, Link } from '@inertiajs/react';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import DangerButton from '@/Components/DangerButton';
import Modal from '@/Components/Modal';
import TextInput from '@/Components/TextInput';
import InputLabel from '@/Components/InputLabel';
import InputError from '@/Components/InputError';
import { useState, useEffect } from 'react';

/**
 * Interface Visuelle pour l'Emploi du Temps.
 */
export default function Index({ auth, classes, subjects, teachers, timetables, selectedClassId, currentYear, status }) {
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    
    // Formulaire d'ajout de créneau
    const { data, setData, post, processing, reset, errors } = useForm({
        class_id: selectedClassId || '',
        subject_id: '',
        teacher_id: '',
        day_of_week: 'Lundi',
        start_time: '08:00',
        end_time: '10:00',
        room: '',
    });

    const days = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];

    // Recharge la page lorsqu'on change de classe dans le filtre
    const handleClassChange = (e) => {
        const classId = e.target.value;
        router.get(route('admin.timetables.index'), { class_id: classId }, { preserveState: true });
        setData('class_id', classId);
    };

    const openCreateModal = () => setIsCreateModalOpen(true);
    const closeCreateModal = () => {
        setIsCreateModalOpen(false);
        reset('subject_id', 'teacher_id', 'start_time', 'end_time', 'room');
    };

    const submitCreate = (e) => {
        e.preventDefault();
        post(route('admin.timetables.store'), {
            onSuccess: () => closeCreateModal(),
        });
    };

    const deleteTimetable = (id) => {
        if (confirm("Voulez-vous vraiment libérer ce créneau ?")) {
            router.delete(route('admin.timetables.destroy', id), {
                preserveScroll: true
            });
        }
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-semibold text-xl text-gray-800 dark:text-gray-200 leading-tight">Emploi du Temps</h2>}
        >
            <Head title="Planning des Classes" />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    
                    {/* Bandeau Informatif */}
                    <div className="mb-4 flex items-center justify-between p-4 bg-blue-50 dark:bg-blue-900 border-l-4 border-blue-400 text-blue-700 dark:text-blue-200 rounded">
                        <span>Sélectionnez une classe pour visualiser ou modifier son emploi du temps.</span>
                    </div>

                    {status && (
                        <div className="mb-4 font-medium text-sm text-green-600 dark:text-green-400 p-4 bg-green-100 dark:bg-green-900 rounded-lg">
                            {status}
                        </div>
                    )}

                    <div className="bg-white dark:bg-gray-800 overflow-hidden shadow-sm sm:rounded-lg p-6 mb-8">
                        {/* Filtre et Action */}
                        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                            <div className="w-full md:w-1/3">
                                <InputLabel htmlFor="class_filter" value="Afficher l'emploi du temps de :" />
                                <select 
                                    id="class_filter" 
                                    className="mt-1 block w-full border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 focus:border-blue-500 rounded-md shadow-sm"
                                    value={selectedClassId || ''}
                                    onChange={handleClassChange}
                                >
                                    <option value="">-- Choisir une classe --</option>
                                    {classes.map(c => <option key={c.id} value={c.id}>{c.libelle} ({c.level?.type_cycle})</option>)}
                                </select>
                            </div>

                            {selectedClassId && (
                                <PrimaryButton onClick={openCreateModal}>
                                    + Ajouter un Cours
                                </PrimaryButton>
                            )}
                        </div>
                    </div>

                    {/* Grille Hebdomadaire (Uniquement si une classe est sélectionnée) */}
                    {selectedClassId ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {days.map(day => (
                                <div key={day} className="bg-white dark:bg-gray-800 shadow-sm sm:rounded-lg border border-gray-200 dark:border-gray-700">
                                    <div className="bg-gray-50 dark:bg-gray-700 px-4 py-3 border-b border-gray-200 dark:border-gray-600">
                                        <h3 className="text-lg font-bold text-gray-900 dark:text-white text-center uppercase tracking-wider">{day}</h3>
                                    </div>
                                    <div className="p-4 flex flex-col gap-3 min-h-[150px]">
                                        {timetables.filter(t => t.day_of_week === day).length > 0 ? (
                                            timetables.filter(t => t.day_of_week === day).map(course => (
                                                <div key={course.id} className="relative p-3 bg-blue-50 dark:bg-blue-900/30 border-l-4 border-blue-500 rounded text-sm group">
                                                    <p className="font-bold text-gray-900 dark:text-gray-100">{course.subject?.libelle}</p>
                                                    <p className="text-gray-600 dark:text-gray-400 text-xs mt-1">
                                                        <span className="inline-block mr-2 font-mono">🕒 {course.start_time.substring(0,5)} - {course.end_time.substring(0,5)}</span>
                                                        {course.room && <span>📍 {course.room}</span>}
                                                    </p>
                                                    <p className="text-gray-500 dark:text-gray-500 text-xs mt-1 italic">
                                                        👤 {course.teacher?.person?.firstname} {course.teacher?.person?.lastname}
                                                    </p>
                                                    
                                                    {/* Bouton de suppression visible au survol */}
                                                    <button 
                                                        onClick={() => deleteTimetable(course.id)}
                                                        className="absolute top-2 right-2 text-red-400 hover:text-red-600 dark:hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                                                        title="Supprimer ce créneau"
                                                    >
                                                        X
                                                    </button>
                                                </div>
                                            ))
                                        ) : (
                                            <div className="flex items-center justify-center h-full text-gray-400 italic text-sm">
                                                Aucun cours programmé
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="bg-white dark:bg-gray-800 shadow-sm sm:rounded-lg p-12 text-center">
                            <p className="text-gray-500 dark:text-gray-400 text-lg">💡 Veuillez sélectionner une classe ci-dessus pour afficher son emploi du temps.</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Modal de Création de Créneau */}
            <Modal show={isCreateModalOpen} onClose={closeCreateModal}>
                <form onSubmit={submitCreate} className="p-6">
                    <h2 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">Ajouter un Cours à l'Emploi du Temps</h2>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="mb-4">
                            <InputLabel htmlFor="day_of_week" value="Jour de la Semaine" />
                            <select id="day_of_week" className="mt-1 block w-full border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 rounded-md shadow-sm" value={data.day_of_week} onChange={(e) => setData('day_of_week', e.target.value)}>
                                {days.map(d => <option key={d} value={d}>{d}</option>)}
                            </select>
                            <InputError message={errors.day_of_week} className="mt-2" />
                        </div>

                        <div className="mb-4">
                            <InputLabel htmlFor="room" value="Salle (Optionnel)" />
                            <TextInput id="room" type="text" className="mt-1 block w-full" value={data.room} onChange={(e) => setData('room', e.target.value)} placeholder="ex: Salle 3A" />
                            <InputError message={errors.room} className="mt-2" />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="mb-4">
                            <InputLabel htmlFor="start_time" value="Heure de début" />
                            <TextInput id="start_time" type="time" className="mt-1 block w-full" value={data.start_time} onChange={(e) => setData('start_time', e.target.value)} required />
                            <InputError message={errors.start_time} className="mt-2" />
                        </div>

                        <div className="mb-4">
                            <InputLabel htmlFor="end_time" value="Heure de fin" />
                            <TextInput id="end_time" type="time" className="mt-1 block w-full" value={data.end_time} onChange={(e) => setData('end_time', e.target.value)} required />
                            <InputError message={errors.end_time} className="mt-2" />
                        </div>
                    </div>

                    <div className="border-t border-gray-200 dark:border-gray-700 pt-4 mt-2">
                        <div className="mb-4">
                            <InputLabel htmlFor="subject_id" value="Matière Enseignée" />
                            <select id="subject_id" className="mt-1 block w-full border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 rounded-md shadow-sm" value={data.subject_id} onChange={(e) => setData('subject_id', e.target.value)} required>
                                <option value="">-- Choisir la matière --</option>
                                {subjects.map(s => <option key={s.id} value={s.id}>{s.libelle} (Coeff {s.coefficient})</option>)}
                            </select>
                            <InputError message={errors.subject_id} className="mt-2" />
                        </div>

                        <div className="mb-4">
                            <InputLabel htmlFor="teacher_id" value="Enseignant Assigné" />
                            <select id="teacher_id" className="mt-1 block w-full border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 rounded-md shadow-sm" value={data.teacher_id} onChange={(e) => setData('teacher_id', e.target.value)} required>
                                <option value="">-- Choisir le professeur --</option>
                                {teachers.map(t => <option key={t.id} value={t.id}>{t.person?.firstname} {t.person?.lastname}</option>)}
                            </select>
                            <InputError message={errors.teacher_id} className="mt-2" />
                        </div>
                    </div>

                    <div className="mt-6 flex justify-end gap-3">
                        <SecondaryButton onClick={closeCreateModal}>Annuler</SecondaryButton>
                        <PrimaryButton disabled={processing}>Ajouter au Planning</PrimaryButton>
                    </div>
                </form>
            </Modal>
        </AuthenticatedLayout>
    );
}
