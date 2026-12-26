import Admin from '@/components/Admin';
export default async function Page({ params }: { params: Promise<{ id: string }> }) { return <Admin page="trade" id={(await params).id} />; }
