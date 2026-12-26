import { NextResponse } from 'next/server';
import { requireAdmin, handleAuthError } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { pushPath } from '@/lib/push/policy';
import { deliverPush, pushPublicKey } from '@/lib/push/service';

export async function GET() {
  try {
    await requireAdmin();
    const recipients = await prisma.memberPushSubscription.count({ where: { promo: true } });
    return NextResponse.json({ configured: Boolean(pushPublicKey()), recipients });
  } catch (error) { return handleAuthError(error); }
}

export async function POST(request: Request) {
  try {
    const staff = await requireAdmin();
    if (!pushPublicKey()) return NextResponse.json({ error: 'Notifikasi belum dikonfigurasi di server.' }, { status: 503 });
    const body = await request.json().catch(() => null);
    const title = typeof body?.title === 'string' ? body.title.trim() : '';
    const text = typeof body?.body === 'string' ? body.body.trim() : '';
    const url = pushPath(body?.url || '/best-deal');
    if (!title || title.length > 60) return NextResponse.json({ error: 'Judul wajib diisi, maksimal 60 karakter.' }, { status: 400 });
    if (!text || text.length > 160) return NextResponse.json({ error: 'Isi pesan wajib diisi, maksimal 160 karakter.' }, { status: 400 });
    if (!url) return NextResponse.json({ error: 'Tujuan harus halaman di website ini, diawali "/".' }, { status: 400 });

    const targets = await prisma.memberPushSubscription.findMany({ where: { promo: true } });
    const result = await deliverPush(targets, { title, body: text, url, tag: 'promo' });
    console.log(`[PUSH] Broadcast by ${staff.staffId}: ${result.sent} sent, ${result.failed} failed`);
    return NextResponse.json(result);
  } catch (error) { return handleAuthError(error); }
}
