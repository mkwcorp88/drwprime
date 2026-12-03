import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin, handleAuthError } from '@/lib/auth';
import { isValidDiscountPercent, priceFromDiscountPercent } from '@/lib/products/pricing';

export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(req.url);
    const productId = searchParams.get('product_id');
    const active = searchParams.get('active');

    const where: Record<string, unknown> = {};
    if (productId) where.productId = productId;
    if (active === 'true') {
      const now = new Date();
      where.isActive = true;
      where.startsAt = { lte: now };
      where.endsAt = { gt: now };
    } else if (active === 'false') {
      where.isActive = false;
    }

    const promotions = await prisma.productPromotion.findMany({
      where,
      include: { product: { select: { id: true, name: true, slug: true, price: true, imageUrl: true } } },
      orderBy: { startsAt: 'desc' },
    });

    return NextResponse.json({ promotions });
  } catch (error) {
    if (error instanceof Error && error.name === 'AuthError') {
      return handleAuthError(error);
    }
    console.error('[FO PROMOTIONS] GET error:', error);
    return NextResponse.json({ error: 'Gagal mengambil data promo' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();
    const { productId, productIds, title, badgeText, finalPrice, discountPercent, startsAt, endsAt } = body;

    const ids: string[] = Array.isArray(productIds)
      ? [...new Set(productIds.filter((id: unknown): id is string => typeof id === 'string' && id.length > 0))]
      : typeof productId === 'string' && productId ? [productId] : [];

    if (ids.length === 0 || typeof title !== 'string' || !title.trim()) {
      return NextResponse.json({ error: 'Produk dan judul promo wajib diisi' }, { status: 400 });
    }

    const usePercent = discountPercent !== undefined && discountPercent !== null && discountPercent !== '';
    const percent = usePercent ? Number(discountPercent) : NaN;
    if (usePercent && !isValidDiscountPercent(percent)) {
      return NextResponse.json({ error: 'Diskon harus di antara 0% dan 100%' }, { status: 400 });
    }
    if (!usePercent) {
      if (ids.length > 1) {
        return NextResponse.json({ error: 'Promo untuk banyak paket wajib memakai diskon persen' }, { status: 400 });
      }
      if (finalPrice === undefined || finalPrice === null || finalPrice === '') {
        return NextResponse.json({ error: 'Harga promo atau diskon persen wajib diisi' }, { status: 400 });
      }
    }

    const startDate = new Date(startsAt);
    const endDate = new Date(endsAt);
    if (!startsAt || !endsAt || Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
      return NextResponse.json({ error: 'Tanggal mulai dan selesai wajib diisi' }, { status: 400 });
    }
    if (endDate <= startDate) {
      return NextResponse.json({ error: 'Tanggal selesai harus setelah tanggal mulai' }, { status: 400 });
    }

    const products = await prisma.product.findMany({ where: { id: { in: ids } } });
    if (products.length !== ids.length) {
      return NextResponse.json({ error: 'Produk tidak ditemukan' }, { status: 404 });
    }

    const rows: { productId: string; finalPrice: number }[] = [];
    for (const product of products) {
      const listPrice = Number(product.price);
      const price = usePercent ? priceFromDiscountPercent(listPrice, percent) : Number(finalPrice);
      if (Number.isNaN(price) || price <= 0) {
        return NextResponse.json({ error: `Harga promo ${product.name} tidak valid` }, { status: 400 });
      }
      if (price >= listPrice) {
        return NextResponse.json({ error: `Harga promo ${product.name} harus lebih rendah dari harga normal` }, { status: 400 });
      }
      rows.push({ productId: product.id, finalPrice: price });
    }

    const overlaps = await prisma.productPromotion.findMany({
      where: {
        productId: { in: ids },
        isActive: true,
        startsAt: { lt: endDate },
        endsAt: { gt: startDate },
      },
      include: { product: { select: { name: true } } },
    });
    if (overlaps.length > 0) {
      const names = [...new Set(overlaps.map(o => o.product.name))].join(', ');
      return NextResponse.json({ error: `Promo lain sudah aktif pada periode tersebut: ${names}` }, { status: 409 });
    }

    const promotions = await prisma.$transaction(
      rows.map(row =>
        prisma.productPromotion.create({
          data: {
            productId: row.productId,
            title: title.trim(),
            badgeText: typeof badgeText === 'string' && badgeText.trim() ? badgeText.trim() : null,
            finalPrice: row.finalPrice,
            startsAt: startDate,
            endsAt: endDate,
            isActive: true,
          },
          include: { product: { select: { id: true, name: true, slug: true, price: true, imageUrl: true } } },
        }),
      ),
    );

    const message = promotions.length > 1
      ? `${promotions.length} promo berhasil dibuat`
      : 'Promo berhasil dibuat';
    return NextResponse.json({ promotion: promotions[0], promotions, message }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.name === 'AuthError') {
      return handleAuthError(error);
    }
    console.error('[FO PROMOTIONS] POST error:', error);
    const message = error instanceof Error ? error.message : 'Gagal membuat promo';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
