import { describe, expect, it } from 'vitest';

import { stageTarget } from '../src/game/config/gameBalance';
import { RunState } from '../src/game/domain/run/RunState';

describe('RunState', () => {
  it('advances stages with escalating targets and refreshed moves', () => {
    const run = new RunState('orange');
    const first = run.snapshot();
    run.recordTurn(first.target + 200);
    expect(run.isStageComplete()).toBe(true);
    const settlement = run.settleStage();
    expect(settlement.totalReward).toBeGreaterThanOrEqual(3);

    run.beginNextStage();
    const second = run.snapshot();
    expect(second.stage).toBe(2);
    expect(second.target).toBe(stageTarget(2));
    expect(second.target).toBeGreaterThan(first.target);
    expect(second.stageScore).toBe(0);
    expect(second.movesRemaining).toBe(20);
  });

  it('ends a run only when moves are exhausted below target', () => {
    const run = new RunState('calico');
    for (let move = 0; move < 20; move += 1) {
      run.recordTurn(1);
    }
    expect(run.isRunOver()).toBe(true);
    expect(run.isStageComplete()).toBe(false);
  });

  it('explains why a skill purchase is unavailable', () => {
    const run = new RunState('tuxedo');

    expect(run.skillPurchaseAvailability(7, 'wild-play')).toEqual({
      canBuy: false,
      reason: 'insufficient-coins',
      missingCoins: 2,
    });

    expect(run.buySkill(0, 'soft-feathers')).toBe(true);
    expect(run.skillPurchaseAvailability(0, 'soft-feathers')).toEqual({
      canBuy: false,
      reason: 'already-owned',
    });

    expect(run.buySkill(0, 'golden-bells')).toBe(true);
    expect(run.buySkill(0, 'hunting-training')).toBe(true);
    expect(run.buySkill(0, 'echo-bell')).toBe(true);
    expect(run.skillPurchaseAvailability(0, 'catnip')).toEqual({
      canBuy: false,
      reason: 'skill-slots-full',
    });
  });
});
