'use client';

import { signIn } from 'next-auth/react';

export default function SteamLoginButton() {
    return (
        <button
            className="glass"
            onClick={() => signIn('steam')}
            style={{
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '12px 24px',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '8px',
                background: 'rgba(255,255,255,0.05)',
                color: 'white',
                fontSize: '1rem',
                fontWeight: '600',
                transition: 'all 0.3s ease',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
            }}
            onMouseOver={(e) => {
                e.currentTarget.style.background = 'rgba(255,255,255,0.1)';
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.borderColor = 'var(--primary)';
            }}
            onMouseOut={(e) => {
                e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)';
            }}
        >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 0C5.372 0 0 5.372 0 12s5.372 12 12 12 12-5.372 12-12S18.628 0 12 0zm.014 18.064l-2.022-2.88c-.015 0-.03 0-.045.015-1.42 1.012-3.376.71-4.425-.68s-.758-3.328.663-4.34c1.173-.836 2.723-.836 3.896 0l2.793-1.897c.105-1.464 1.34-2.61 2.805-2.553 1.464.057 2.61 1.293 2.553 2.757-.057 1.464-1.292 2.61-2.757 2.553-.88-.034-1.684-.505-2.16-1.258l-2.836 1.927c.015.067.015.135.015.203.012 1.706-1.077 3.235-2.684 3.766l2.007 2.85c.66.45 1.396.795 2.188 1.02a11.97 11.97 0 01-.013-1.5zM15.42 8.798c.535 0 .969.434.969.969 0 .535-.434.969-.969.969-.535 0-.969-.434-.969-.969 0-.535.434-.969.969-.969zM8.077 12.163c.85 0 1.542.69 1.542 1.542 0 .85-.69 1.542-1.542 1.542s-1.542-.69-1.542-1.542c0-.85.69-1.542 1.542-1.542z" />
            </svg>
            Entrar com Steam
        </button>
    );
}
