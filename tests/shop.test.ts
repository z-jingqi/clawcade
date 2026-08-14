import { describe, expect, it } from 'vitest';

import { GameSession } from '../src/game/application/GameSession';
import { ShopService } from '../src/game/domain/shop/ShopService';
import { SKILL_CATALOG } from '../src/game/domain/shop/skillCatalog';
import { SeededRandomSource } from '../src/game/shared/random';

describe('Shop', () => {
  it('offers three unowned skills by default', () => {
    const owned = [SKILL_CATALOG[0]!.id, SKILL_CATALOG[1]!.id];
    const offers = new ShopService(new SeededRandomSource(7)).createOffers(owned);

    expect(offers).toHaveLength(3);
    expect(offers.every(({ id }) => !owned.includes(id))).toBe(true);
  });

  it('does not reintroduce owned skills when fewer than three remain', () => {
    const owned = SKILL_CATALOG.slice(0, -1).map(({ id }) => id);
    const offers = new ShopService(new SeededRandomSource(4)).createOffers(owned);

    expect(offers.map(({ id }) => id)).toEqual([SKILL_CATALOG.at(-1)!.id]);
  });

  it('guarantees an affordable option when an unowned one exists', () => {
    const offers = new ShopService(new SeededRandomSource(3)).createOffers([], 3, 5);

    expect(offers).toHaveLength(3);
    expect(offers.some(({ cost }) => cost <= 5)).toBe(true);
  });

  it('charges an escalating reroll price and never rerolls for free', () => {
    const session = new GameSession('orange', new SeededRandomSource(12));
    session.openShop();

    expect(session.rerollCost()).toBe(1);
    expect(session.rerollShop()).toBe(true);
    expect(session.snapshot().coins).toBe(4);
    expect(session.rerollCost()).toBe(2);
    expect(session.rerollShop()).toBe(true);
    expect(session.snapshot().coins).toBe(2);
    expect(session.rerollCost()).toBe(3);
    expect(session.rerollShop()).toBe(false);
    expect(session.snapshot().coins).toBe(2);
  });
});
