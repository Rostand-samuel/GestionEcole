import React, { useState } from 'react';
import { Head, useForm, Link } from '@inertiajs/react';

export default function PaymentInitiate({ unreadMessagesCount = 0, errors = {} }) {
    const { data, setData, post, processing } = useForm({ matricule: '' });
    const [focused, setFocused] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('portal.payment-initiate.store'));
    };

    return (
        <>
            <Head title="Initier un Paiement — Portail Parent" />
            <div style={{
                minHeight: '100vh',
                background: 'linear-gradient(135deg, #0f0c29 0%, #1a1a4e 50%, #24243e 100%)',
                display: 'flex',
                flexDirection: 'column',
                fontFamily: "'Inter', 'Segoe UI', sans-serif",
            }}>
                {/* Nav */}
                <nav style={{
                    background: 'rgba(255,255,255,0.06)',
                    backdropFilter: 'blur(20px)',
                    borderBottom: '1px solid rgba(255,255,255,0.1)',
                    padding: '14px 32px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                }}>
                    <Link href={route('portal.dashboard')} style={{
                        color: 'rgba(255,255,255,0.7)',
                        textDecoration: 'none',
                        fontSize: '13px',
                        fontWeight: 600,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                    }}>
                        ← Retour au Portail
                    </Link>
                    <span style={{ color: 'white', fontWeight: 800, fontSize: '15px', letterSpacing: '0.5px' }}>
                        💳 Paiement / Inscription
                    </span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <Link href={route('portal.dashboard')} style={{ position: 'relative', textDecoration: 'none' }}>
                            <span style={{ fontSize: '18px' }}>🔔</span>
                            {unreadMessagesCount > 0 && (
                                <span style={{
                                    position: 'absolute', top: '-6px', right: '-6px',
                                    background: '#ef4444', color: 'white', borderRadius: '50%',
                                    fontSize: '9px', fontWeight: 900,
                                    width: '16px', height: '16px',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                }}>{unreadMessagesCount}</span>
                            )}
                        </Link>
                    </div>
                </nav>

                {/* Main */}
                <div style={{
                    flex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '40px 16px',
                }}>
                    <div style={{ width: '100%', maxWidth: '480px' }}>
                        {/* Icon Header */}
                        <div style={{ textAlign: 'center', marginBottom: '36px' }}>
                            <div style={{
                                width: '80px', height: '80px',
                                borderRadius: '50%',
                                background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                fontSize: '36px', margin: '0 auto 16px',
                                boxShadow: '0 8px 32px rgba(99,102,241,0.4)',
                            }}>🎓</div>
                            <h1 style={{ color: 'white', fontSize: '26px', fontWeight: 900, margin: '0 0 8px' }}>
                                Identifier votre Enfant
                            </h1>
                            <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: '14px', margin: 0 }}>
                                Entrez le matricule de votre enfant pour accéder au portail de paiement.
                                Ce numéro est fourni par l'établissement lors de l'inscription.
                            </p>
                        </div>

                        {/* Card */}
                        <div style={{
                            background: 'rgba(255,255,255,0.07)',
                            backdropFilter: 'blur(20px)',
                            border: '1px solid rgba(255,255,255,0.12)',
                            borderRadius: '20px',
                            padding: '36px',
                        }}>
                            <form onSubmit={handleSubmit}>
                                <div style={{ marginBottom: '24px' }}>
                                    <label style={{
                                        display: 'block',
                                        color: 'rgba(255,255,255,0.7)',
                                        fontSize: '11px',
                                        fontWeight: 800,
                                        textTransform: 'uppercase',
                                        letterSpacing: '1.5px',
                                        marginBottom: '10px',
                                    }}>
                                        Matricule de l'élève
                                    </label>
                                    <div style={{ position: 'relative' }}>
                                        <span style={{
                                            position: 'absolute',
                                            left: '14px',
                                            top: '50%',
                                            transform: 'translateY(-50%)',
                                            fontSize: '18px',
                                            opacity: 0.6,
                                        }}>🔍</span>
                                        <input
                                            type="text"
                                            value={data.matricule}
                                            onChange={e => setData('matricule', e.target.value.toUpperCase())}
                                            onFocus={() => setFocused(true)}
                                            onBlur={() => setFocused(false)}
                                            placeholder="ex: MAT-2025-001"
                                            autoFocus
                                            style={{
                                                width: '100%',
                                                padding: '14px 14px 14px 46px',
                                                background: focused
                                                    ? 'rgba(99,102,241,0.15)'
                                                    : 'rgba(255,255,255,0.06)',
                                                border: `2px solid ${errors.matricule
                                                    ? '#ef4444'
                                                    : focused ? '#6366f1' : 'rgba(255,255,255,0.12)'}`,
                                                borderRadius: '12px',
                                                color: 'white',
                                                fontSize: '16px',
                                                fontWeight: 700,
                                                letterSpacing: '2px',
                                                outline: 'none',
                                                transition: 'all 0.2s',
                                                boxSizing: 'border-box',
                                            }}
                                        />
                                    </div>
                                    {errors.matricule && (
                                        <p style={{
                                            color: '#f87171', fontSize: '12px', fontWeight: 600,
                                            marginTop: '8px', display: 'flex', alignItems: 'center', gap: '4px',
                                        }}>
                                            ⚠️ {errors.matricule}
                                        </p>
                                    )}
                                </div>

                                <button
                                    type="submit"
                                    disabled={processing || !data.matricule.trim()}
                                    style={{
                                        width: '100%',
                                        padding: '15px',
                                        background: processing || !data.matricule.trim()
                                            ? 'rgba(99,102,241,0.3)'
                                            : 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                                        border: 'none',
                                        borderRadius: '12px',
                                        color: 'white',
                                        fontSize: '15px',
                                        fontWeight: 800,
                                        cursor: processing || !data.matricule.trim() ? 'not-allowed' : 'pointer',
                                        transition: 'all 0.3s',
                                        boxShadow: processing || !data.matricule.trim()
                                            ? 'none'
                                            : '0 6px 24px rgba(99,102,241,0.4)',
                                    }}
                                >
                                    {processing ? '⏳ Recherche en cours...' : '🔎 Accéder au Paiement'}
                                </button>
                            </form>

                            {/* Info callout */}
                            <div style={{
                                marginTop: '24px',
                                padding: '14px 16px',
                                background: 'rgba(99,102,241,0.1)',
                                border: '1px solid rgba(99,102,241,0.25)',
                                borderRadius: '10px',
                            }}>
                                <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: '12px', margin: 0, lineHeight: '1.6' }}>
                                    <strong style={{ color: '#a5b4fc' }}>ℹ️ Comment trouver le matricule ?</strong><br />
                                    Le matricule de votre enfant se trouve sur sa carte d'élève, sur le bulletin scolaire,
                                    ou peut être demandé directement au secrétariat de l'établissement.
                                </p>
                            </div>
                        </div>

                        {/* Steps indicator */}
                        <div style={{
                            display: 'flex',
                            justifyContent: 'center',
                            gap: '8px',
                            marginTop: '28px',
                        }}>
                            {['Identifier', 'Payer', 'Valider', 'Reçu'].map((step, i) => (
                                <div key={step} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <div style={{ textAlign: 'center' }}>
                                        <div style={{
                                            width: '28px', height: '28px',
                                            borderRadius: '50%',
                                            background: i === 0 ? '#6366f1' : 'rgba(255,255,255,0.1)',
                                            border: `2px solid ${i === 0 ? '#6366f1' : 'rgba(255,255,255,0.2)'}`,
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            color: 'white',
                                            fontSize: '11px',
                                            fontWeight: 900,
                                            margin: '0 auto 4px',
                                        }}>{i + 1}</div>
                                        <span style={{
                                            fontSize: '9px',
                                            color: i === 0 ? '#a5b4fc' : 'rgba(255,255,255,0.3)',
                                            fontWeight: 700,
                                            textTransform: 'uppercase',
                                            letterSpacing: '0.5px',
                                        }}>{step}</span>
                                    </div>
                                    {i < 3 && (
                                        <div style={{
                                            width: '20px', height: '2px', marginBottom: '16px',
                                            background: 'rgba(255,255,255,0.1)',
                                        }} />
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
