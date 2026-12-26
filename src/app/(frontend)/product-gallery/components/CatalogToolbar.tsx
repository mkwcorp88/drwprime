'use client';

import Image from 'next/image';
import { CLASSIFICATION_LIST, CLASSIFICATION_LABELS } from '@/features/product-commerce/types';
import type { CatalogCategory } from '@/features/product-commerce/types';

const CLASS_ICONS: Record<string, string> = {
  acne: '/product-classifications/acne.webp',
  brightening: '/product-classifications/brightening.webp',
  antiaging: '/product-classifications/antiaging.webp',
};

const CLASS_ORDER: (string | null)[] = [null, 'acne', 'brightening', 'antiaging'];

interface CatalogToolbarProps {
  activeCategory: string;
  onCategoryChange: (id: string) => void;
  activeClassification: string;
  onClassificationChange: (id: string) => void;
  categories: CatalogCategory[];
}

export default function CatalogToolbar({
  activeCategory,
  onCategoryChange,
  activeClassification,
  onClassificationChange,
  categories,
}: CatalogToolbarProps) {
  const displayCategories = [{ id: 'all', name: 'Semua Tipe' }, ...categories.map(c => ({ id: c.id, name: c.name }))];

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div>
        <p className="text-[11px] font-semibold text-white/55 uppercase tracking-wider mb-3 text-center">Kebutuhan Kulit</p>
        <div className="flex gap-4 justify-start sm:justify-center overflow-x-auto pt-3 pb-4 scrollbar-hide px-2 -mt-3" style={{ WebkitOverflowScrolling: 'touch' }}>
          {CLASS_ORDER.map((c) => {
            const isAll = c === null;
            const active = isAll ? activeClassification === 'all' : activeClassification === c;
            const color = '#D4AF37';
            return (
              <button
                key={isAll ? 'all' : c}
                onClick={() => onClassificationChange(isAll ? 'all' : c!)}
                className={`shrink-0 flex flex-col items-center gap-2 transition-all ${active ? '-translate-y-1' : 'opacity-80 hover:opacity-100 hover:-translate-y-0.5'}`}
                aria-pressed={active}
              >
                <div
                  className="w-16 h-16 lg:w-20 lg:h-20 rounded-[1.25rem] flex items-center justify-center overflow-hidden transition-all shadow-sm"
                  style={{
                    background: isAll ? (active ? `${color}15` : 'rgba(255,255,255,0.06)') : 'transparent',
                    boxShadow: active ? `0 0 0 2px ${color}, 0 4px 12px ${color}25` : '0 2px 8px rgba(0,0,0,0.04)',
                  }}
                >
                  {isAll ? (
                    <svg className="w-8 h-8 lg:w-10 lg:h-10" style={{ color: active ? color : 'rgba(255,255,255,0.6)' }} fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                    </svg>
                  ) : (
                    <Image src={CLASS_ICONS[c]} alt={CLASSIFICATION_LABELS[c as keyof typeof CLASSIFICATION_LABELS]} width={80} height={80} className="w-full h-full object-cover" />
                  )}
                </div>
                <span className={`text-[11px] lg:text-xs font-semibold whitespace-nowrap ${active ? 'text-white' : 'text-white/65'}`}>
                  {isAll ? 'Semua' : CLASSIFICATION_LABELS[c as keyof typeof CLASSIFICATION_LABELS]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="pt-2">
        <p className="text-[11px] font-semibold text-white/55 uppercase tracking-wider mb-3 text-center">Tipe Produk</p>
        <div className="flex gap-2 justify-start sm:justify-center overflow-x-auto pt-2 pb-3 scrollbar-hide px-2 -mt-2" style={{ WebkitOverflowScrolling: 'touch' }}>
          {displayCategories.map(c => {
            const active = activeCategory === c.id;
            return (
              <button
                key={c.id}
                onClick={() => onCategoryChange(c.id)}
                className="shrink-0 px-3 py-1.5 rounded-full font-medium text-[11px] sm:text-xs transition-all whitespace-nowrap"
                style={{
                  background: active ? '#D4AF37' : 'rgba(255,255,255,0.05)',
                  color: active ? '#0a0a0a' : 'rgba(255,255,255,0.75)',
                  border: active ? '1px solid #D4AF37' : '1px solid rgba(255,255,255,0.14)',
                }}
              >
                {c.name}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
