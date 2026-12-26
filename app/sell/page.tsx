import Sell from '@/components/Sell';
export default async function Page({ searchParams }: { searchParams: Promise<{ card?: string; value?: string }> }) { const q = await searchParams; return <Sell card={q.card} value={q.value} />; }
