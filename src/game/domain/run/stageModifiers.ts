import type { StageModifier } from '../types';

const MODIFIERS: Readonly<Record<number, StageModifier>> = {
  0: {
    id: 'high-value-only',
    name: '只爱高级玩具',
    description: '升星棋价值提高，普通棋价值降低。',
  },
  3: {
    id: 'combo-fever',
    name: '连锁上头',
    description: 'Combo 2 以上的倍率额外提高。',
  },
  6: {
    id: 'demolition-time',
    name: '拆家时间',
    description: '爆炸棋范围扩大一格。',
  },
};

export function modifierForStage(stage: number): StageModifier | undefined {
  if (stage % 3 !== 0) {
    return undefined;
  }

  return MODIFIERS[(stage - 3) % 9];
}

export function nextModifierStage(stage: number): number {
  return Math.ceil((stage + 1) / 3) * 3;
}
