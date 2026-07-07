import React, { useState } from 'react';
import { Head, useForm, Link, router, usePage } from '@inertiajs/react';

const fmt = (n) => new Intl.NumberFormat('fr-FR').format(n) + ' FCFA';

const StatusBadge = ({ status }) => {
    const cfg = {
        pending:   { bg: '#fef3c7', color: '#92400e', label: '⏳ En attente' },
        validated: { bg: '#d1fae5', color: '#065f46', label: '✅ Validé' },
        rejected:  { bg: '#fee2e2', color: '#991b1b', label: '❌ Refusé' },
    };
    const c = cfg[status] || cfg.pending;
    return (
        <span style={{
            background: c.bg, color: c.color,
            padding: '2px 10px', borderRadius: '999px',
            fontSize: '11px', fontWeight: 800,
        }}>{c.label}</span>
    );
};

export default function PaymentPortal({
    student,
    financial = {},
    registrationPaid = false,
    pendingPayments = [],
    unreadMessagesCount = 0,
    errors = {},
}) {
    const { flash } = usePage().props;
    const currentYear = student?.academic_year;
    const isEnrolled = student?.is_enrolled;
    // Nouveau: "ancien" = is_enrolled=true OU registration_paid=true
    const isAncien = isEnrolled || registrationPaid || student?.student_type === 'ancien';

    // Force inscription d'abord si nouveau et pas encore payé inscription
    const mustPayInscription = !isAncien && !registrationPaid;

    const [paymentMode, setPaymentMode] = useState('total'); // tranche | total
    const [paymentType, setPaymentType] = useState(mustPayInscription ? 'inscription' : 'scolarite');
    const [selectedInstallmentId, setSelectedInstallmentId] = useState('');
    const [step, setStep] = useState(1); // 1=choix, 2=formulaire

    const { data, setData, post, processing } = useForm({
        amount: mustPayInscription
            ? (financial.registrationFee || '')
            : (financial.remaining || financial.totalDue || ''),
        payment_method: 'mobile_money',
        payment_type: mustPayInscription ? 'inscription' : 'scolarite',
        payment_mode: 'total',
        notes: '',
    });

    const handleTypeChange = (type) => {
        setPaymentType(type);
        setData(d => ({
            ...d,
            payment_type: type,
            amount: type === 'inscription'
                ? (financial.registrationFee || '')
                : (financial.remaining || financial.totalDue || ''),
        }));
    };

    const handleModeChange = (mode) => {
        setPaymentMode(mode);
        setData(d => ({
            ...d,
            payment_mode: mode,
            amount: mode === 'total'
                ? (paymentType === 'inscription' ? financial.registrationFee : financial.remaining)
                : '',
        }));
    };

    const submit = (e) => {
        e.preventDefault();
        post(route('portal.child.payment.store', student.id));
    };

    const hasPending = pendingPayments.length > 0;

    return (
        <>
            <Head title={`Paiement — ${student?.person?.firstname}`} />
            <div style={{
                minHeight: '100vh',
                background: 'linear-gradient(135deg,#0f0c29,#1a1a4e,#24243e)',
                fontFamily: "'Inter','Segoe UI',sans-serif",
            }}>
                {/* Nav */}
                <nav style={{
                    background: 'rgba(255,255,255,0.06)',
                    backdropFilter: 'blur(20px)',
                    borderBottom: '1px solid rgba(255,255,255,0.1)',
                    padding: '14px 32px',
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                }}>
                    <Link href={route('portal.payment-initiate')} style={{
                        color: 'rgba(255,255,255,0.7)', textDecoration: 'none',
                        fontSize: '13px', fontWeight: 600,
                    }}>← Changer d'élève</Link>
                    <span style={{ color: 'white', fontWeight: 800, fontSize: '15px' }}>
                        💳 Portail de Paiement
                    </span>
                    <Link href={route('portal.dashboard')} style={{
                        color: 'rgba(255,255,255,0.7)', textDecoration: 'none',
                        fontSize: '13px', fontWeight: 600,
                    }}>🏠 Tableau de bord</Link>
                </nav>

                <div style={{ maxWidth: '860px', margin: '0 auto', padding: '32px 16px' }}>

                    {/* Success notification banner */}
                    {flash?.success && (
                        <div style={{
                            background: 'rgba(16,185,129,0.1)',
                            border: '1px solid rgba(16,185,129,0.4)',
                            borderRadius: '12px', padding: '14px 18px',
                            marginBottom: '20px', color: '#6ee7b7',
                            fontSize: '13px', fontWeight: 600,
                        }}>
                            ✅ <strong>Succès :</strong> {flash.success}
                        </div>
                    )}

                    {/* Student card */}
                    <div style={{
                        background: 'rgba(255,255,255,0.07)',
                        border: '1px solid rgba(255,255,255,0.12)',
                        borderRadius: '16px', padding: '20px 24px',
                        display: 'flex', alignItems: 'center', gap: '16px',
                        marginBottom: '24px',
                    }}>
                        <div style={{
                            width: '52px', height: '52px', borderRadius: '50%',
                            background: 'linear-gradient(135deg,#6366f1,#8b5cf6)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: '22px', flexShrink: 0,
                        }}>🎓</div>
                        <div style={{ flex: 1 }}>
                            <p style={{ color: 'white', fontWeight: 900, fontSize: '17px', margin: '0 0 2px' }}>
                                {student?.person?.firstname} {student?.person?.lastname}
                            </p>
                            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '12px', fontWeight: 600, margin: 0 }}>
                                Matricule : {student?.matricule} &nbsp;·&nbsp;
                                Classe : {student?.current_class?.libelle || 'Non affectée'}
                            </p>
                        </div>
                        <span style={{
                            background: isAncien ? 'rgba(16,185,129,0.2)' : 'rgba(245,158,11,0.2)',
                            color: isAncien ? '#6ee7b7' : '#fcd34d',
                            border: `1px solid ${isAncien ? '#6ee7b7' : '#fcd34d'}`,
                            borderRadius: '999px', padding: '4px 14px',
                            fontSize: '11px', fontWeight: 800,
                        }}>
                            {isAncien ? 'Ancien élève' : 'Nouvel élève'}
                        </span>
                    </div>

                    {/* Alert: paiement inscription obligatoire */}
                    {mustPayInscription && (
                        <div style={{
                            background: 'rgba(245,158,11,0.1)',
                            border: '1px solid rgba(245,158,11,0.4)',
                            borderRadius: '12px', padding: '14px 18px',
                            marginBottom: '20px', color: '#fcd34d',
                            fontSize: '13px', fontWeight: 600,
                        }}>
                            ⚠️ <strong>Action requise :</strong> Votre enfant est un <em>nouvel élève</em>.
                            Vous devez d'abord régler les <strong>frais d'inscription</strong> avant de pouvoir payer la scolarité.
                            {financial.registrationFee > 0 && (
                                <span> Montant : <strong>{fmt(financial.registrationFee)}</strong></span>
                            )}
                        </div>
                    )}

                    {/* Pending payments alert */}
                    {hasPending && (
                        <div style={{
                            background: 'rgba(99,102,241,0.1)',
                            border: '1px solid rgba(99,102,241,0.3)',
                            borderRadius: '12px', padding: '14px 18px',
                            marginBottom: '20px', color: '#a5b4fc',
                            fontSize: '13px', fontWeight: 600,
                        }}>
                            ⏳ Vous avez <strong>{pendingPayments.length} paiement(s) en attente</strong> de validation
                            par la direction. Vous recevrez une notification dès qu'ils seront traités.
                        </div>
                    )}

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
                        {/* Financial summary cards */}
                        {[
                            { label: 'Frais de scolarité', value: fmt(financial.totalDue || 0), icon: '🎓', color: '#6366f1' },
                            { label: 'Frais d\'inscription', value: fmt(financial.registrationFee || 0), icon: '📝', color: '#8b5cf6' },
                            { label: 'Total payé (validé)', value: fmt(financial.totalPaid || 0), icon: '✅', color: '#10b981' },
                            { label: 'Reste à payer', value: fmt(financial.remaining || 0), icon: '💰', color: financial.remaining > 0 ? '#f59e0b' : '#10b981' },
                        ].map(c => (
                            <div key={c.label} style={{
                                background: 'rgba(255,255,255,0.06)',
                                border: '1px solid rgba(255,255,255,0.1)',
                                borderRadius: '12px', padding: '16px',
                            }}>
                                <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '10px', fontWeight: 800, textTransform: 'uppercase', margin: '0 0 4px' }}>
                                    {c.icon} {c.label}
                                </p>
                                <p style={{ color: 'white', fontSize: '18px', fontWeight: 900, margin: 0 }}>{c.value}</p>
                            </div>
                        ))}
                    </div>

                    {/* Payment Form */}
                    <div style={{
                        background: 'rgba(255,255,255,0.07)',
                        border: '1px solid rgba(255,255,255,0.12)',
                        borderRadius: '16px', padding: '28px',
                        marginBottom: '24px',
                    }}>
                        <h2 style={{ color: 'white', fontWeight: 900, fontSize: '16px', margin: '0 0 20px' }}>
                            💳 Effectuer un Paiement
                        </h2>

                        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                            {/* Type de paiement */}
                            {!mustPayInscription && student?.student_type !== 'ancien' && (
                                <div>
                                    <label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px', display: 'block', marginBottom: '8px' }}>
                                        Type de Paiement
                                    </label>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                                        {[
                                            { v: 'scolarite', label: '🎓 Scolarité / Pension', desc: `Dû: ${fmt(financial.totalDue || 0)}` },
                                            { v: 'inscription', label: '📝 Inscription', desc: `${fmt(financial.registrationFee || 0)}` },
                                        ].map(opt => (
                                            <button key={opt.v} type="button"
                                                onClick={() => handleTypeChange(opt.v)}
                                                style={{
                                                    padding: '12px', borderRadius: '10px', cursor: 'pointer',
                                                    border: `2px solid ${paymentType === opt.v ? '#6366f1' : 'rgba(255,255,255,0.12)'}`,
                                                    background: paymentType === opt.v ? 'rgba(99,102,241,0.2)' : 'rgba(255,255,255,0.04)',
                                                    color: 'white', textAlign: 'left',
                                                }}>
                                                <div style={{ fontSize: '13px', fontWeight: 800 }}>{opt.label}</div>
                                                <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)', marginTop: '2px' }}>{opt.desc}</div>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Mode de paiement */}
                            <div>
                                <label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px', display: 'block', marginBottom: '8px' }}>
                                    Modalité de Paiement
                                </label>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                                    {[
                                        { v: 'total', label: '💯 Paiement Total', desc: 'Régler le montant en totalité' },
                                        { v: 'tranche', label: '📅 En Tranche', desc: 'Payer un acompte partiel' },
                                    ].map(opt => (
                                        <button key={opt.v} type="button"
                                            onClick={() => handleModeChange(opt.v)}
                                            style={{
                                                padding: '12px', borderRadius: '10px', cursor: 'pointer',
                                                border: `2px solid ${paymentMode === opt.v ? '#8b5cf6' : 'rgba(255,255,255,0.12)'}`,
                                                background: paymentMode === opt.v ? 'rgba(139,92,246,0.2)' : 'rgba(255,255,255,0.04)',
                                                color: 'white', textAlign: 'left',
                                            }}>
                                            <div style={{ fontSize: '13px', fontWeight: 800 }}>{opt.label}</div>
                                            <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)', marginTop: '2px' }}>{opt.desc}</div>
                                        </button>
                                    ))}
                                </div>

                                {paymentMode === 'tranche' && financial.installments && financial.installments.length > 0 && (
                                    <div style={{ marginTop: '12px' }}>
                                        <label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px', display: 'block', marginBottom: '8px' }}>
                                            Sélectionner une Tranche
                                        </label>
                                        <select
                                            value={selectedInstallmentId}
                                            onChange={e => {
                                                const instId = e.target.value;
                                                setSelectedInstallmentId(instId);
                                                const inst = financial.installments.find(i => String(i.id) === String(instId));
                                                if (inst) {
                                                    const amt = inst.amount || Math.round((financial.totalDue * inst.percentage) / 100);
                                                    setData('amount', amt);
                                                }
                                            }}
                                            style={{
                                                width: '100%', padding: '12px', borderRadius: '10px',
                                                background: 'rgba(255,255,255,0.06)',
                                                border: '1px solid rgba(255,255,255,0.15)',
                                                color: 'white', fontSize: '13px', fontWeight: 700,
                                            }}>
                                            <option value="">-- Choisir une tranche --</option>
                                            {financial.installments.map(inst => {
                                                const amt = inst.amount || Math.round((financial.totalDue * inst.percentage) / 100);
                                                return (
                                                    <option key={inst.id} value={inst.id} style={{ color: 'black' }}>
                                                        {inst.libelle} ({inst.percentage}%) - {fmt(amt)}
                                                    </option>
                                                );
                                            })}
                                        </select>
                                    </div>
                                )}
                            </div>

                            {/* Montant */}
                            <div>
                                <label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px', display: 'block', marginBottom: '8px' }}>
                                    Montant (FCFA)
                                </label>
                                <input
                                    type="number"
                                    value={data.amount}
                                    onChange={e => setData('amount', e.target.value)}
                                    readOnly={paymentMode === 'total'}
                                    min={1000}
                                    style={{
                                        width: '100%', boxSizing: 'border-box',
                                        padding: '14px', borderRadius: '10px',
                                        background: paymentMode === 'total' ? 'rgba(255,255,255,0.04)' : 'rgba(99,102,241,0.1)',
                                        border: `1px solid ${errors.amount ? '#ef4444' : 'rgba(255,255,255,0.15)'}`,
                                        color: 'white', fontSize: '18px', fontWeight: 900,
                                        outline: 'none',
                                    }}
                                />
                                {errors.amount && <p style={{ color: '#f87171', fontSize: '11px', marginTop: '4px' }}>{errors.amount}</p>}
                            </div>

                            {/* Mode de paiement */}
                            <div>
                                <label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px', display: 'block', marginBottom: '8px' }}>
                                    Moyen de Paiement
                                </label>
                                <select
                                    value={data.payment_method}
                                    onChange={e => setData('payment_method', e.target.value)}
                                    style={{
                                        width: '100%', padding: '12px', borderRadius: '10px',
                                        background: 'rgba(255,255,255,0.06)',
                                        border: '1px solid rgba(255,255,255,0.15)',
                                        color: 'white', fontSize: '13px', fontWeight: 700,
                                    }}>
                                    <option value="mobile_money">📱 Mobile Money (MTN / Orange)</option>
                                    <option value="bank_transfer">🏦 Virement Bancaire</option>
                                    <option value="cash">💵 Espèces (en personne)</option>
                                    <option value="other">📋 Autre</option>
                                </select>
                            </div>

                            {/* Notes */}
                            <div>
                                <label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px', display: 'block', marginBottom: '8px' }}>
                                    Note (optionnel)
                                </label>
                                <textarea
                                    value={data.notes}
                                    onChange={e => setData('notes', e.target.value)}
                                    rows={2}
                                    placeholder="Ex: paiement pour le 1er trimestre..."
                                    style={{
                                        width: '100%', boxSizing: 'border-box',
                                        padding: '12px', borderRadius: '10px',
                                        background: 'rgba(255,255,255,0.06)',
                                        border: '1px solid rgba(255,255,255,0.15)',
                                        color: 'white', fontSize: '13px',
                                        resize: 'none', outline: 'none',
                                    }}
                                />
                            </div>

                            {/* Submit */}
                            <button
                                type="submit"
                                disabled={processing}
                                style={{
                                    padding: '16px',
                                    background: processing ? 'rgba(99,102,241,0.3)' : 'linear-gradient(135deg,#6366f1,#8b5cf6)',
                                    border: 'none', borderRadius: '12px',
                                    color: 'white', fontSize: '15px', fontWeight: 900,
                                    cursor: processing ? 'not-allowed' : 'pointer',
                                    boxShadow: processing ? 'none' : '0 6px 24px rgba(99,102,241,0.4)',
                                    transition: 'all 0.3s',
                                }}>
                                {processing ? '⏳ Traitement en cours...' : '✅ Soumettre le Paiement'}
                            </button>

                            <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: '11px', textAlign: 'center', margin: 0 }}>
                                Après soumission, la direction validera votre paiement. Vous recevrez une notification et pourrez télécharger votre reçu.
                            </p>
                        </form>
                    </div>

                    {/* Payment History */}
                    {financial.payments?.length > 0 && (
                        <div style={{
                            background: 'rgba(255,255,255,0.07)',
                            border: '1px solid rgba(255,255,255,0.12)',
                            borderRadius: '16px', padding: '24px',
                        }}>
                            <h3 style={{ color: 'white', fontWeight: 900, fontSize: '14px', margin: '0 0 16px', textTransform: 'uppercase', letterSpacing: '1px' }}>
                                📋 Historique des Paiements
                            </h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                {financial.payments.map(p => (
                                    <div key={p.id} style={{
                                        background: 'rgba(255,255,255,0.04)',
                                        border: '1px solid rgba(255,255,255,0.08)',
                                        borderRadius: '10px',
                                        padding: '12px 16px',
                                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                        flexWrap: 'wrap', gap: '8px',
                                    }}>
                                        <div>
                                            <p style={{ color: 'white', fontWeight: 800, fontSize: '14px', margin: '0 0 2px' }}>
                                                {fmt(p.amount_paid)}
                                            </p>
                                            <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '11px', margin: 0 }}>
                                                {p.payment_type === 'inscription' ? '📝 Inscription' : '🎓 Scolarité'} ·
                                                {p.payment_mode === 'tranche' ? ' Tranche' : ' Total'} ·
                                                Réf: {p.reference}
                                            </p>
                                            <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: '10px', margin: '2px 0 0' }}>
                                                {new Date(p.payment_date).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })}
                                            </p>
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <StatusBadge status={p.status} />
                                            {p.status === 'validated' && (
                                                <a
                                                    href={route('portal.payment.receipt', p.id)}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    style={{
                                                        background: 'rgba(16,185,129,0.2)',
                                                        color: '#6ee7b7',
                                                        border: '1px solid #6ee7b7',
                                                        borderRadius: '8px',
                                                        padding: '4px 12px',
                                                        fontSize: '11px', fontWeight: 800,
                                                        textDecoration: 'none',
                                                    }}>
                                                    🖨️ Reçu PDF
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
