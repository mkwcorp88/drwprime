import { notFound } from 'next/navigation';

// Every section has its own root layout, so unmatched URLs need this catch-all to
// reach a branded 404. It must stay outside (frontend): the loading.tsx there
// starts streaming first, which would turn the 404 status into a 200.
export const dynamic = 'force-dynamic';
export default function UnknownPage() { notFound(); }
