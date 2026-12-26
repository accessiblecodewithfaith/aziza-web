import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/mona-sans/wdth.css';
import '@fontsource-variable/outfit';
import '@fontsource-variable/archivo/wdth.css';
import '@fontsource-variable/lexend';
import './globals.css';

export const metadata: Metadata = { title: 'AZIZA: sell gift cards for naira', description: 'Sell your unused gift card and get paid to your own Nigerian bank account. No sign-up.' };
export const viewport: Viewport = { themeColor: '#04331c' };
export default function Layout({ children }: { children: React.ReactNode }) { return <html lang="en"><body>{children}</body></html>; }
