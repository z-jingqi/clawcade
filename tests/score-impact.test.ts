import { describe, expect, it } from 'vitest';

import { scoreImpactProfile } from '../src/game/presentation/animation/scoreImpactProfile';

describe('score impact profile', () => {
  it('scales feedback by the share of the current stage target', () => {
    expect(scoreImpactProfile(39, 500).level).toBe('soft');
    expect(scoreImpactProfile(40, 500).level).toBe('charged');
    expect(scoreImpactProfile(80, 500).level).toBe('hot');
    expect(scoreImpactProfile(140, 500).level).toBe('inferno');
  });

  it('remains safe before a target has been initialized', () => {
    const profile = scoreImpactProfile(1, 0);

    expect(profile.level).toBe('inferno');
    expect(profile.ratio).toBe(1);
  });
});
