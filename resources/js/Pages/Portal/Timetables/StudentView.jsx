import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';

export default function StudentView({ auth, student, timetables, currentYear }) {
    const days = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-semibold text-xl text-gray-800 dark:text-gray-200 leading-tight">Emploi du Temps : {student.person?.firstname}</h2>}
        >
            <Head title={`Planning - ${student.person?.firstname}`} />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <div className="mb-6 flex justify-between items-center no-print">
                        <Link href={route('portal.child.show', student.id)} className="text-sm text-indigo-600 hover:underline">
                            ← Retour au dossier de l'enfant
                        </Link>
                        <button onClick={() => window.print()} className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-xs font-bold uppercase shadow-lg">🖨️ Imprimer</button>
                    </div>

                    <div className="bg-white dark:bg-gray-800 shadow-sm sm:rounded-lg p-6 mb-8 border-b-4 border-indigo-500">
                        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                            <h3 className="text-xl font-black text-gray-900 dark:text-white uppercase tracking-tighter">Emploi du Temps Hebdomadaire</h3>
                            <div className="text-right">
                                <p className="text-sm font-bold text-gray-500 uppercase">Année Scolaire {currentYear?.libelle}</p>
                                <p className="text-xs text-gray-400 italic">Classe : {student.current_class?.libelle || 'N/A'}</p>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {days.map(day => (
                            <div key={day} className="bg-white dark:bg-gray-800 shadow-sm sm:rounded-lg border border-gray-100 dark:border-gray-700 overflow-hidden">
                                <div className="bg-indigo-50 dark:bg-indigo-900/40 px-4 py-3 border-b border-indigo-100 dark:border-indigo-800 text-center">
                                    <h4 className="text-sm font-black text-indigo-900 dark:text-indigo-100 uppercase tracking-widest">{day}</h4>
                                </div>
                                <div className="p-4 space-y-3 min-h-[120px]">
                                    {timetables.filter(t => t.day_of_week === day).length > 0 ? (
                                        timetables.filter(t => t.day_of_week === day).map(course => (
                                            <div key={course.id} className="p-3 bg-gray-50 dark:bg-gray-900/50 border-l-4 border-indigo-500 rounded flex flex-col gap-1">
                                                <div className="flex justify-between items-center">
                                                    <span className="text-[10px] font-black text-gray-400 font-mono tracking-tighter">{course.start_time.substring(0,5)} - {course.end_time.substring(0,5)}</span>
                                                    {course.room && <span className="text-[9px] bg-white dark:bg-gray-800 px-1 border rounded font-bold">{course.room}</span>}
                                                </div>
                                                <p className="text-sm font-bold text-gray-900 dark:text-white">{course.subject?.libelle}</p>
                                                <p className="text-[10px] text-gray-500 italic">M./Mme {course.teacher?.person?.lastname}</p>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="h-full flex items-center justify-center text-gray-300 italic text-xs mt-6">
                                            Pas de cours
                                        </div>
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
                    .sm\:rounded-lg { border: 1px solid #ddd !important; margin-bottom: 15px !important; break-inside: avoid; }
                }
            `}} />
        </AuthenticatedLayout>
    );
}
