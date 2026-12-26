import { notFound } from 'next/navigation';
// The staff screens have no login yet, so they stay closed in production until you add one.
// Replace this check with your real staff session before launch.
export const metadata = { title: 'AZIZA admin', robots: { index: false } };
export default function Layout({ children }: { children: React.ReactNode }) {
  if (process.env.NODE_ENV === 'production' && process.env.ADMIN_DEMO !== 'on') notFound();
  return children;
}
