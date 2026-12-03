import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin, handleAuthError } from '@/lib/auth';
import { isValidDiscountPercent, priceFromDiscountPercent } from '@/lib/products/pricing';

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await params;
    const promotion = await prisma.productPromotion.findUnique({
      where: { id },
      include: { product: { select: { id: true, name: true, slug: true, price: true, imageUrl: true } } },
    });

    if (!promotion) return NextResponse.json({ error: 'Promo tidak ditemukan' }, { status: 404 });
    return NextResponse.json({ promotion });
  } catch (error) {
    if (error instanceof Error && error.name === 'AuthError') {
      return handleAuthError(error);
    }
    console.error('[FO PROMOTIONS GET] error:', error);
    return NextResponse.json({ error: 'Gagal mengambil promo' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await params;
    const body = await req.json();

    const existing = await prisma.productPromotion.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ error: 'Promo tidak ditemukan' }, { status: 404 });

    const { productId, title, badgeText, finalPrice, discountPercent, startsAt, endsAt, isActive } = body;
    const updateData: Record<string, unknown> = {};

    if (productId !== undefined && productId !== existing.productId) {
      return NextResponse.json({ error: 'Produk promo tidak bisa diganti. Buat promo baru untuk produk lain.' }, { status: 400 });
    }

    if (title !== undefined) {
      if (typeof title !== 'string' || !title.trim()) {
        return NextResponse.json({ error: 'Judul promo wajib diisi' }, { status: 400 });
      }
      updateData.title = title.trim();
    }
    if (badgeText !== undefined) updateData.badgeText = typeof badgeText === 'string' && badgeText.trim() ? badgeText.trim() : null;

    const hasPercent = discountPercent !== undefined && discountPercent !== null && discountPercent !== '';
    if (hasPercent || finalPrice !== undefined) {
      const product = await prisma.product.findUnique({ where: { id: existing.productId } });
      if (!product) return NextResponse.json({ error: 'Produk tidak ditemukan' }, { status: 404 });
      const listPrice = Number(product.price);
      let p: number;
      if (hasPercent) {
        const percent = Number(discountPercent);
        if (!isValidDiscountPercent(percent)) {
          return NextResponse.json({ error: 'Diskon harus di antara 0% dan 100%' }, { status: 400 });
        }
        p = priceFromDiscountPercent(listPrice, percent);
      } else {
        p = finalPrice === null || finalPrice === '' ? NaN : Number(finalPrice);
      }
      if (Number.isNaN(p) || p <= 0) return NextResponse.json({ error: 'Harga promo tidak valid' }, { status: 400 });
      if (p >= listPrice) {
        return NextResponse.json({ error: 'Harga promo harus lebih rendah dari harga normal' }, { status: 400 });
      }
      updateData.finalPrice = p;
    }
    if (startsAt !== undefined) {
      const d = new Date(startsAt);
      if (!startsAt || Number.isNaN(d.getTime())) return NextResponse.json({ error: 'Tanggal mulai wajib diisi' }, { status: 400 });
      updateData.startsAt = d;
    }
    if (endsAt !== undefined) {
      const d = new Date(endsAt);
      if (!endsAt || Number.isNaN(d.getTime())) return NextResponse.json({ error: 'Tanggal selesai wajib diisi' }, { status: 400 });
      updateData.endsAt = d;
    }

    const checkStart = startsAt !== undefined ? new Date(startsAt) : existing.startsAt;
    const checkEnd = endsAt !== undefined ? new Date(endsAt) : existing.endsAt;
    if (checkEnd <= checkStart) {
      return NextResponse.json({ error: 'Tanggal selesai harus setelah tanggal mulai' }, { status: 400 });
    }

    const overlap = await prisma.productPromotion.findFirst({
      where: {
        id: { not: id },
        productId: existing.productId,
        isActive: true,
        startsAt: { lt: checkEnd },
        endsAt: { gt: checkStart },
      },
    });
    if (overlap) {
      return NextResponse.json({ error: 'Promo lain sudah aktif pada periode tersebut' }, { status: 409 });
    }

    if (isActive !== undefined) updateData.isActive = isActive;

    const promotion = await prisma.productPromotion.update({
      where: { id },
      data: updateData,
      include: { product: { select: { id: true, name: true, slug: true, price: true, imageUrl: true } } },
    });

    return NextResponse.json({ promotion, message: 'Promo berhasil diupdate' });
  } catch (error) {
    if (error instanceof Error && error.name === 'AuthError') {
      return handleAuthError(error);
    }
    console.error('[FO PROMOTIONS PATCH] error:', error);
    const message = error instanceof Error ? error.message : 'Gagal mengupdate promo';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await params;
    const existing = await prisma.productPromotion.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ error: 'Promo tidak ditemukan' }, { status: 404 });

    const hasOrders = await prisma.productOrderItem.findFirst({ where: { appliedPromotionId: id } });
    if (hasOrders) {
      await prisma.productPromotion.update({ where: { id }, data: { isActive: false } });
      return NextResponse.json({ message: 'Promo memiliki riwayat transaksi. Dinonaktifkan saja.' });
    }

    await prisma.productPromotion.delete({ where: { id } });
    return NextResponse.json({ message: 'Promo berhasil dihapus' });
  } catch (error) {
    if (error instanceof Error && error.name === 'AuthError') {
      return handleAuthError(error);
    }
    console.error('[FO PROMOTIONS DELETE] error:', error);
    return NextResponse.json({ error: 'Gagal menghapus promo' }, { status: 500 });
  }
}
