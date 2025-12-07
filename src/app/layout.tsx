import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Toaster } from 'react-hot-toast';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
    title: 'Real-Time Dashboard | Analytics Platform',
    description: 'Production-grade interactive real-time data visualization dashboard with advanced analytics',
    keywords: 'dashboard, analytics, real-time, data visualization, charts, metrics',
    authors: [{ name: 'Dashboard Team' }],
    viewport: 'width=device-width, initial-scale=1',
    themeColor: '#0f172a',
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en" className="dark">
            <body className={inter.className}>
                {children}
                <Toaster
                    position="top-right"
                    toastOptions={{
                        duration: 4000,
                        style: {
                            background: 'rgba(15, 23, 42, 0.95)',
                            color: '#fff',
                            border: '1px rgba(255, 255, 255, 0.1)',
                            backdropFilter: 'blur(12px)',
                        },
                        success: {
                            iconTheme: {
                                primary: '#10b981',
                                secondary: '#fff',
                            },
                        },
                        error: {
                            iconTheme: {
                                primary: '#ef4444',
                                secondary: '#fff',
                            },
                        },
                    }}
                />
            </body>
        </html>
    );
}
