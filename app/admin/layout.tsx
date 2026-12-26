import { notFound } from 'next/navigation';
// The staff screens have no login yet, so they close when demo mode is turned off.
// Replace this check with your real staff session before launch.
export const metadata = { title: 'AZIZA admin', robots: { index: false } };
export default function Layout({ children }: { children: React.ReactNode }) {
  if (process.env.NEXT_PUBLIC_DEMO === 'off') notFound();
  return children;
}
