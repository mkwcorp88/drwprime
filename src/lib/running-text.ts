import { unstable_cache } from 'next/cache';
import { prisma } from '@/lib/prisma';

export const RUNNING_TEXT_ID = 'global';
export const RUNNING_TEXT_CACHE_TAG = 'running-text';
export const MAX_RUNNING_TEXT_LENGTH = 500;
// Shown when no text is set or the current one has expired, so it must never name a promo.
export const DEFAULT_RUNNING_TEXT =
  'DRW Prime \u2022 Klinik kecantikan premium \u2022 Buka setiap hari 09.00\u201320.00 WIB \u2022 Reservasi lewat aplikasi atau WhatsApp 0811-3880-0071';

export function activeRunningText(setting: { text: string; expiresAt: Date | string | null } | null, now = new Date()): string {
  if (!setting?.text || (setting.expiresAt && new Date(setting.expiresAt) <= now)) return DEFAULT_RUNNING_TEXT;
  return setting.text;
}

/** Tanggal terakhir tampil (YYYY-MM-DD, WIB) menjadi batas akhir hari itu. */
export function runningTextExpiry(lastDay: unknown): Date | null | undefined {
  if (lastDay === null || lastDay === undefined || lastDay === '') return null;
  if (typeof lastDay !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(lastDay)) return undefined;
  const start = new Date(`${lastDay}T00:00:00+07:00`);
  return Number.isNaN(start.getTime()) ? undefined : new Date(start.getTime() + 86_400_000);
}

const getCachedRunningText = unstable_cache(
  async () => {
    const setting = await prisma.runningTextSetting.findUnique({
      where: { id: RUNNING_TEXT_ID },
      select: { text: true, expiresAt: true },
    });

    return setting;
  },
  [RUNNING_TEXT_ID, 'with-expiry'],
  { tags: [RUNNING_TEXT_CACHE_TAG], revalidate: 3600 },
);

export async function getRunningText() {
  try {
    return activeRunningText(await getCachedRunningText());
  } catch (error) {
    console.error('[RUNNING TEXT] Failed to load setting:', error);
    return DEFAULT_RUNNING_TEXT;
  }
}
