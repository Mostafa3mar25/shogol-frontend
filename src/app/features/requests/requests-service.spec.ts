import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RequestsService } from './requests-service';

/**
 * The service fakes network latency with setTimeout, so tests advance
 * the fake clock instead of waiting.
 */
async function settle<T>(p: Promise<T>): Promise<T> {
  p.catch(() => undefined); // mark a rejection as handled until the test awaits it
  await vi.runAllTimersAsync();
  return p;
}

describe('RequestsService', () => {
  let service: RequestsService;

  beforeEach(() => {
    vi.useFakeTimers();
    service = new RequestsService(); // fresh state for every test
  });
  afterEach(() => vi.useRealTimers());

  describe('accepting an offer', () => {
    it('accepts the chosen offer, rejects the other pending ones, and starts the work', async () => {
      const before = await settle(service.getById(9)); // demo data: 3 pending offers
      expect(before?.status).toBe('open');
      expect(before?.offers).toHaveLength(3);

      await settle(service.setOfferStatus(9, before!.offers[1].id, 'accepted'));

      const after = await settle(service.getById(9));
      expect(after?.status).toBe('in_progress');
      expect(after?.offers.map((o) => o.status)).toEqual(['rejected', 'accepted', 'rejected']);
    });

    it('ignores a second accept once the request is in progress', async () => {
      const detail = await settle(service.getById(9));
      const [first, , third] = detail!.offers.map((o) => o.id);

      await settle(service.setOfferStatus(9, first, 'accepted'));
      await settle(service.setOfferStatus(9, third, 'accepted')); // too late: it was rejected

      const after = await settle(service.getById(9));
      expect(after?.offers.filter((o) => o.status === 'accepted')).toHaveLength(1);
      expect(after?.offers.find((o) => o.id === third)?.status).toBe('rejected');
    });
  });

  describe('adding offers', () => {
    const input = { price: 900, durationDays: 7, message: 'I can start immediately.' };
    const me = { id: 1, name: 'Adnan' };

    it('puts the new offer first, owned by its author', async () => {
      await settle(service.addOffer(6, input, me));

      const d = await settle(service.getById(6));
      expect(d?.offers[0]).toMatchObject({ freelancerId: 1, price: 900, status: 'pending' });
    });

    it('rejects a second offer from the same freelancer', async () => {
      await settle(service.addOffer(6, input, me));

      await expect(settle(service.addOffer(6, input, me))).rejects.toThrow('duplicate_offer');
    });
  });

  describe('public listing', () => {
    const all = { q: '', skills: [], city: '', page: 1 };

    it('hides stopped requests', async () => {
      const before = await settle(service.search(all));
      expect(before.items.some((r) => r.id === 1)).toBe(true);

      await settle(service.setStatus(1, 'stopped'));
      const after = await settle(service.search(all));

      expect(after.total).toBe(before.total - 1);
      expect(after.items.some((r) => r.id === 1)).toBe(false);
    });

    it('does not list requests that are in progress or completed', async () => {
      const { items } = await settle(service.search(all));
      const ids = items.map((r) => r.id);

      // demo data: 2 and 3 are in progress, 4 and 5 are completed
      for (const id of [2, 3, 4, 5]) expect(ids).not.toContain(id);
    });
  });

  describe('my requests', () => {
    it('returns only my requests, with the accepted offer for in-progress ones', async () => {
      const mine = await settle(service.mine(1));
      const inProgress = mine.find((r) => r.id === 3);

      expect(inProgress?.status).toBe('in_progress');
      expect(inProgress?.accepted).not.toBeNull();
      expect(mine.every((r) => r.id % 2 === 1)).toBe(true); // demo data: user 1 owns the odd ids
    });

    it('moves a request to completed when I confirm completion', async () => {
      await settle(service.setStatus(3, 'completed'));

      const mine = await settle(service.mine(1));
      expect(mine.find((r) => r.id === 3)?.status).toBe('completed');
    });
  });
});
