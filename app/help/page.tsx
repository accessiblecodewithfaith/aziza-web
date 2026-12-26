import { Help } from '@/components/Track';
export default async function Page({ searchParams }: { searchParams: Promise<{ trade?: string }> }) { return <Help trade={(await searchParams).trade} />; }
