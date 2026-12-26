import { describe, expect, it } from 'vitest';
import { formatVisit, isPushEndpoint, parsePushSubscription, pushPath, tomorrowInJakarta } from './policy';
import { DEFAULT_RUNNING_TEXT, activeRunningText, runningTextExpiry } from '../running-text';

describe('push policy', () => {
  it('only accepts browser push services as endpoints', () => {
    expect(isPushEndpoint('https://fcm.googleapis.com/fcm/send/abc')).toBe(true);
    expect(isPushEndpoint('https://web.push.apple.com/abc')).toBe(true);
    for (const bad of ['http://fcm.googleapis.com/x', 'https://127.0.0.1/x', 'https://fcm.googleapis.com.evil.test/x', 'https://evilpush.apple.com/x', 'https://fcm.googleapis.com:8443/x', null]) {
      expect(isPushEndpoint(bad)).toBe(false);
    }
  });

  it('requires valid keys and an explicit promo opt-in', () => {
    const input = { endpoint: 'https://fcm.googleapis.com/x', keys: { p256dh: 'A'.repeat(87), auth: 'B'.repeat(22) } };
    expect(parsePushSubscription(input).promo).toBe(false);
    expect(parsePushSubscription({ ...input, promo: true }).promo).toBe(true);
    expect(() => parsePushSubscription({ ...input, keys: null })).toThrow();
  });

  it('keeps notification links on this site', () => {
    expect(pushPath('/best-deal?x=1')).toBe('/best-deal?x=1');
    for (const bad of ['//evil.test', 'https://evil.test', '/\\evil.test', 'best-deal', '/a b']) expect(pushPath(bad)).toBeNull();
  });

  it('uses the Jakarta calendar for tomorrow', () => {
    expect(tomorrowInJakarta(new Date('2026-12-26T16:59:00Z')).toISOString()).toBe('2026-12-27T00:00:00.000Z');
    expect(tomorrowInJakarta(new Date('2026-12-26T17:00:00Z')).toISOString()).toBe('2026-12-28T00:00:00.000Z');
    expect(formatVisit(new Date('2026-12-27T00:00:00Z'), '10:00')).toBe('Minggu, 27 Desember pukul 10:00');
  });
});

describe('running text expiry', () => {
  it('shows the text through its last day in Jakarta, then the neutral default', () => {
    const expiresAt = runningTextExpiry('2026-11-11')!;
    expect(activeRunningText({ text: 'Promo', expiresAt }, new Date('2026-11-11T16:59:00Z'))).toBe('Promo');
    expect(activeRunningText({ text: 'Promo', expiresAt }, new Date('2026-11-11T17:00:00Z'))).toBe(DEFAULT_RUNNING_TEXT);
    expect(activeRunningText({ text: 'Promo', expiresAt: null })).toBe('Promo');
    expect(runningTextExpiry('')).toBeNull();
    expect(runningTextExpiry('besok')).toBeUndefined();
  });
});
