import type { Metadata } from 'next';
import './globals.css';
import { Providers } from '@/components/Providers';
import UserNav from '@/components/UserNav';

export const metadata: Metadata = {
    title: 'CS2 Stats Platform | Track Your Match Statistics',
    description: 'Detailed Counter-Strike 2 statistics, match history, and performance analysis.',
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="pt-BR">
            <body>
                <Providers>
                    <nav className="glass" style={{ margin: '1rem', padding: '1rem' }}>
                        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--primary)' }}>CS2.STATS</h1>
                            <UserNav />
                        </div>
                    </nav>
                    <main>{children}</main>
                    <footer style={{ textAlign: 'center', padding: '2rem', color: '#666' }}>
                        &copy; 2026 CS2 Stats Platform. Todos os direitos reservados.
                    </footer>
                </Providers>
            </body>
        </html>
    );
}
