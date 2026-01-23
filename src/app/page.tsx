'use client';

import React, { useEffect } from 'react';
import SteamLoginButton from '@/components/SteamLoginButton';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';

export default function Home() {
    const { data: session, status } = useSession();
    const router = useRouter();

    useEffect(() => {
        if (status === 'authenticated') {
            router.push('/dashboard');
        }
    }, [status, router]);

    if (status === 'loading') {
        return (
            <div className="container" style={{ display: 'flex', justifyContent: 'center', padding: '100px 0' }}>
                <p>Verificando sua conexão com a Steam...</p>
            </div>
        );
    }

    return (
        <div className="container">
            <section style={{
                padding: '100px 0',
                textAlign: 'center',
                background: 'radial-gradient(circle at center, rgba(59, 130, 246, 0.1) 0%, transparent 70%)'
            }}>
                <h2 style={{ fontSize: '3.5rem', marginBottom: '1.5rem', fontWeight: '800' }}>
                    Domine suas estatísticas de <span style={{ color: 'var(--primary)' }}>CS2</span>
                </h2>
                <p style={{ fontSize: '1.25rem', color: '#94a3b8', maxWidth: '600px', margin: '0 auto 2rem' }}>
                    Importe suas partidas automaticamente, analise seu % de HS e descubra quais armas te levam à vitória.
                </p>

                <div style={{ display: 'flex', justifyContent: 'center' }}>
                    {status === 'authenticated' ? (
                        <button
                            className="glass"
                            onClick={() => router.push('/dashboard')}
                            style={{
                                padding: '12px 32px',
                                fontSize: '1.1rem',
                                fontWeight: '700',
                                color: 'white',
                                cursor: 'pointer',
                                border: '1px solid var(--primary)',
                                background: 'rgba(59, 130, 246, 0.1)',
                                borderRadius: '8px',
                                transition: 'all 0.3s ease'
                            }}
                            onMouseOver={(e) => {
                                e.currentTarget.style.background = 'rgba(59, 130, 246, 0.2)';
                                e.currentTarget.style.transform = 'translateY(-2px)';
                                e.currentTarget.style.boxShadow = '0 10px 15px -3px rgba(59, 130, 246, 0.3)';
                            }}
                            onMouseOut={(e) => {
                                e.currentTarget.style.background = 'rgba(59, 130, 246, 0.1)';
                                e.currentTarget.style.transform = 'translateY(0)';
                                e.currentTarget.style.boxShadow = 'none';
                            }}
                        >
                            Ir para o Dashboard
                        </button>
                    ) : (
                        <SteamLoginButton />
                    )}
                </div>
            </section>

            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                gap: '2rem',
                marginTop: '4rem'
            }}>
                <div className="glass" style={{ padding: '2rem' }}>
                    <h3 style={{ color: 'var(--primary)', marginBottom: '1rem' }}>Sincronização Automática</h3>
                    <p>Basta logar com sua Steam e nós buscamos suas últimas partidas públicas automaticamente.</p>
                </div>
                <div className="glass" style={{ padding: '2rem' }}>
                    <h3 style={{ color: 'var(--primary)', marginBottom: '1rem' }}>Análise de awpy</h3>
                    <p>Processamos seus arquivos de demo com precisão profissional para extrair cada kill e headshot.</p>
                </div>
                <div className="glass" style={{ padding: '2rem' }}>
                    <h3 style={{ color: 'var(--primary)', marginBottom: '1rem' }}>Histórico de Armas</h3>
                    <p>Veja seu desempenho detalhado com cada arma e melhore sua economia no jogo.</p>
                </div>
            </div>
        </div>
    );
}
