import type { PieceKind, PieceRank } from '../domain/types';

export const BOARD_SIZE = 7;
export const STARTING_MOVES = 20;
export const STARTING_COINS = 5;
export const STARTING_SKILL_SLOTS = 4;

export const RANK_VALUES: Readonly<Record<PieceRank, number>> = {
  0: 10,
  1: 15,
  2: 25,
  3: 40,
};

export const KIND_LABELS: Readonly<Record<PieceKind, string>> = {
  feather: '羽毛',
  bell: '铃铛',
  yarn: '毛线',
  paw: '猫爪',
  mouse: '玩具鼠',
};

export function stageTarget(stage: number): number {
  const safeStage = Math.max(1, Math.floor(stage));
  return Math.round((520 * Math.pow(1.58, safeStage - 1)) / 10) * 10;
}

export function stageMoves(_stage: number, bonusMoves = 0): number {
  return STARTING_MOVES + bonusMoves;
}
