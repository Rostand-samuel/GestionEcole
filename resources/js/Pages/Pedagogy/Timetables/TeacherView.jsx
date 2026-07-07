import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';

export default function TeacherView({ auth, timetables, currentYear }) {
    const days = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-semibold text-xl text-gray-800 dark:text-gray-200 leading-tight">Mon Emploi du Temps</h2>}
        >
            <Head title="Mon Planning" />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <div className="mb-6 bg-indigo-50 dark:bg-indigo-900/30 p-4 rounded-lg border-l-4 border-indigo-500 flex justify-between items-center">
                        <div>
                            <p className="text-indigo-800 dark:text-indigo-200 font-bold">Année Scolaire : {currentYear?.libelle}</p>
                            <p className="text-sm text-indigo-600 dark:text-indigo-400">Voici votre planning hebdomadaire pour toutes vos classes.</p>
                        </div>
                        <button onClick={() => window.print()} className="no-print bg-white dark:bg-gray-800 px-3 py-1 text-xs border rounded shadow-sm">🖨️ Imprimer</button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {days.map(day => (
                            <div key={day} className="bg-white dark:bg-gray-800 shadow-sm sm:rounded-lg border border-gray-100 dark:border-gray-700 overflow-hidden">
                                <div className="bg-gray-100 dark:bg-gray-700 px-4 py-3 border-b border-gray-200 dark:border-gray-600">
                                    <h3 className="text-sm font-black text-gray-900 dark:text-white uppercase text-center tracking-widest">{day}</h3>
                                </div>
                                <div className="p-4 space-y-3 min-h-[100px]">
                                    {timetables.filter(t => t.day_of_week === day).length > 0 ? (
                                        timetables.filter(t => t.day_of_week === day).map(course => (
                                            <div key={course.id} className="p-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm">
                                                <div className="flex justify-between items-start mb-1">
                                                    <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase">{course.school_class?.libelle}</span>
                                                    <span className="text-[10px] font-mono text-gray-400">{course.start_time.substring(0,5)} - {course.end_time.substring(0,5)}</span>
                                                </div>
                                                <p className="text-sm font-bold text-gray-900 dark:text-white">{course.subject?.libelle}</p>
                                                {course.room && <p className="text-[10px] text-gray-500 mt-1">📍 Salle : {course.room}</p>}
                                            </div>
                                        ))
                                    ) : (
                                        <p className="text-center text-gray-400 text-xs italic mt-4">Aucun cours</p>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
            
            <style dangerouslySetInnerHTML={{ __html: `
                @media print {
                    .no-print { display: none !important; }
                    .max-w-7xl { max-width: 100% !important; margin: 0 !important; }
                    .grid { display: block !important; }
                    .sm\:rounded-lg { border: 1px solid #eee !important; margin-bottom: 20px !important; break-inside: avoid; }
                }
            `}} />
        </AuthenticatedLayout>
    );
}
