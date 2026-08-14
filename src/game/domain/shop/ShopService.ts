import { MathRandomSource, shuffled, type RandomSource } from '../../shared/random';
import type { SkillId } from '../types';
import { SKILL_CATALOG, type SkillDefinition } from './skillCatalog';

export class ShopService {
  private readonly random: RandomSource;

  public constructor(random: RandomSource = new MathRandomSource()) {
    this.random = random;
  }

  public createOffers(
    ownedSkills: readonly SkillId[],
    count = 3,
    affordableBudget?: number,
  ): SkillDefinition[] {
    const available = SKILL_CATALOG.filter(({ id }) => !ownedSkills.includes(id));
    const offers = shuffled(available, this.random).slice(0, count);
    if (affordableBudget === undefined || offers.some(({ cost }) => cost <= affordableBudget)) {
      return offers;
    }

    const affordable = shuffled(
      available.filter(({ cost }) => cost <= affordableBudget),
      this.random,
    )[0];
    if (!affordable || offers.length === 0) {
      return offers;
    }
    return [...offers.slice(0, -1), affordable];
  }
}
