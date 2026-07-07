import { useState } from 'react';
import { Head, useForm, usePage } from '@inertiajs/react';
import ParentLayout from '@/Layouts/ParentLayout';
import InputError from '@/Components/InputError';

const Tab = ({ id, label, icon, active, onClick }) => (
    <button onClick={() => onClick(id)}
        className={`flex items-center gap-2 px-5 py-3 text-sm font-semibold border-b-2 transition-all ${active ? 'border-indigo-600 text-indigo-700' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
        {icon} {label}
    </button>
);

export default function ProfileSettings({ auth, person, unreadMessagesCount = 0 }) {
    const [tab, setTab] = useState('profile');
    const { flash } = usePage().props;

    const profileForm = useForm({
        phone: person?.phone ?? '',
        address: person?.address ?? '',
        email: auth.user.email,
    });

    const passwordForm = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const submitProfile = (e) => {
        e.preventDefault();
        profileForm.post(route('portal.settings.update'));
    };

    const submitPassword = (e) => {
        e.preventDefault();
        passwordForm.put(route('password.update'), {
            onSuccess: () => passwordForm.reset(),
        });
    };

    return (
        <ParentLayout title="Mon Compte" backHref={route('portal.dashboard')} backLabel="Ma Famille" unreadCount={unreadMessagesCount}>
            <Head title="Paramètres du compte" />

            <div className="max-w-xl mx-auto">
                {flash?.success && (
                    <div className="mb-4 p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-700 text-sm font-semibold">
                        ✅ {flash.success}
                    </div>
                )}

                <div className="bg-white rounded-2xl border border-sky-100 shadow-sm overflow-hidden">
                    <div className="flex border-b border-sky-100">
                        <Tab id="profile" label="Mes coordonnées" icon="👤" active={tab === 'profile'} onClick={setTab} />
                        <Tab id="password" label="Sécurité" icon="🔑" active={tab === 'password'} onClick={setTab} />
                    </div>

                    <div className="p-6">
                        {/* ===== PROFIL ===== */}
                        {tab === 'profile' && (
                            <form onSubmit={submitProfile} className="space-y-5">
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">Adresse e-mail</label>
                                    <input type="email" value={profileForm.data.email}
                                        onChange={e => profileForm.setData('email', e.target.value)}
                                        className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500"
                                    />
                                    <InputError message={profileForm.errors.email} />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">Téléphone</label>
                                    <input type="tel" value={profileForm.data.phone}
                                        onChange={e => profileForm.setData('phone', e.target.value)}
                                        placeholder="+237 6XX XXX XXX"
                                        className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500"
                                    />
                                    <InputError message={profileForm.errors.phone} />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">Adresse postale</label>
                                    <textarea value={profileForm.data.address}
                                        onChange={e => profileForm.setData('address', e.target.value)}
                                        rows={3} placeholder="Votre adresse complète"
                                        className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 resize-none"
                                    />
                                    <InputError message={profileForm.errors.address} />
                                </div>
                                <button type="submit" disabled={profileForm.processing}
                                    className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-2xl transition-all shadow-sm disabled:opacity-60">
                                    {profileForm.processing ? 'Enregistrement...' : 'Sauvegarder les modifications'}
                                </button>
                            </form>
                        )}

                        {/* ===== MOT DE PASSE ===== */}
                        {tab === 'password' && (
                            <form onSubmit={submitPassword} className="space-y-5">
                                <div className="bg-sky-50 rounded-xl p-4 text-sm text-sky-700 border border-sky-100">
                                    🔒 Pour votre sécurité, utilisez un mot de passe d'au moins 8 caractères.
                                </div>
                                {[
                                    { label: 'Mot de passe actuel', key: 'current_password' },
                                    { label: 'Nouveau mot de passe', key: 'password' },
                                    { label: 'Confirmer le nouveau mot de passe', key: 'password_confirmation' },
                                ].map(({ label, key }) => (
                                    <div key={key}>
                                        <label className="block text-sm font-semibold text-slate-700 mb-2">{label}</label>
                                        <input type="password" value={passwordForm.data[key]}
                                            onChange={e => passwordForm.setData(key, e.target.value)}
                                            placeholder="••••••••"
                                            className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500"
                                        />
                                        <InputError message={passwordForm.errors[key]} />
                                    </div>
                                ))}
                                <button type="submit" disabled={passwordForm.processing}
                                    className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-2xl transition-all shadow-sm disabled:opacity-60">
                                    {passwordForm.processing ? 'Mise à jour...' : 'Changer le mot de passe'}
                                </button>
                            </form>
                        )}
                    </div>
                </div>
            </div>
        </ParentLayout>
    );
}
