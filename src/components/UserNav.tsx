'use client';

import { useSession, signOut } from 'next-auth/react';
import Link from 'next/link';

export default function UserNav() {
    const { data: session, status } = useSession();

    if (status === 'loading') return null;

    return (
        <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
            <Link href="/">Home</Link>
            {session ? (
                <>
                    <Link href="/dashboard">Dashboard</Link>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginLeft: '1rem', borderLeft: '1px solid #333', paddingLeft: '1rem' }}>
                        <span style={{ fontSize: '0.9rem', color: '#94a3b8' }}>{session.user?.name}</span>
                        <button
                            onClick={() => signOut({ callbackUrl: '/' })}
                            style={{
                                background: 'rgba(239, 68, 68, 0.1)',
                                color: 'var(--danger)',
                                border: '1px solid rgba(239, 68, 68, 0.2)',
                                padding: '0.4rem 0.8rem',
                                borderRadius: '6px',
                                cursor: 'pointer',
                                fontSize: '0.8rem'
                            }}
                        >
                            Sair
                        </button>
                    </div>
                </>
            ) : (
                <Link href="/" style={{ color: 'var(--primary)' }}>Entrar</Link>
            )}
        </div>
    );
}
