import type { Metadata } from 'next';
import '../(frontend)/globals.css';

export const metadata: Metadata = { title: 'Halaman tidak ditemukan | DRW Prime', robots: { index: false } };

export default function UnknownLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="id"><body className="antialiased">{children}</body></html>;
}
