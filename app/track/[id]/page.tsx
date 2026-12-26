import Track from '@/components/Track';
export default async function Page({ params }: { params: Promise<{ id: string }> }) { return <Track id={(await params).id} />; }
