import { describe, expect, it } from 'vitest';
import { discountPercentFromPrice, isValidDiscountPercent, priceFromDiscountPercent } from './pricing';

describe('discount percent helpers', () => {
  it('converts percent to promo price, rounded to rupiah', () => {
    expect(priceFromDiscountPercent(95000, 20)).toBe(76000);
    expect(priceFromDiscountPercent(149900, 15)).toBe(127415);
    expect(priceFromDiscountPercent(99999, 33.33)).toBe(66669);
  });

  it('converts promo price back to percent', () => {
    expect(discountPercentFromPrice(95000, 76000)).toBe(20);
    expect(discountPercentFromPrice(0, 0)).toBe(0);
  });

  it('only accepts 0 < percent < 100', () => {
    expect(isValidDiscountPercent(0)).toBe(false);
    expect(isValidDiscountPercent(100)).toBe(false);
    expect(isValidDiscountPercent(NaN)).toBe(false);
    expect(isValidDiscountPercent(25)).toBe(true);
  });
});
