import { describe, expect, it } from 'vitest';

import { scoreMultiplierStyle } from '../src/game/presentation/animation/scoreMultiplierStyle';

describe('scoreMultiplierStyle', () => {
  it('keeps every multiplier readable with only a restrained size increase', () => {
    const sizes = [1, 2, 3, 4].map((value) => scoreMultiplierStyle(value).fontSize);

    expect(sizes[0]).toBeGreaterThanOrEqual(18);
    expect(Math.max(...sizes) - Math.min(...sizes)).toBeLessThanOrEqual(3);
  });

  it('uses a distinct color treatment for each multiplier phase', () => {
    const styles = [1, 2, 3, 4].map(scoreMultiplierStyle);

    expect(new Set(styles.map(({ color }) => color)).size).toBe(4);
    expect(new Set(styles.map(({ halo }) => halo)).size).toBe(4);
    expect(new Set(styles.map(({ ringTint }) => ringTint)).size).toBe(4);
  });
});
