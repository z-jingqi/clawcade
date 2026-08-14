import { RANK_VALUES } from '../../config/gameBalance';
import type { ClearedPiece, SkillId, StageModifier } from '../types';

export interface PieceScore {
  readonly pieceId: string;
  readonly value: number;
}

export interface LayerScore {
  readonly depth: number;
  readonly baseValue: number;
  readonly comboMultiplier: number;
  readonly pieces: readonly PieceScore[];
}

export interface TurnScore {
  readonly baseValue: number;
  readonly comboMultiplier: number;
  readonly total: number;
}

export class ScoreCalculator {
  public scoreLayer(
    cleared: readonly ClearedPiece[],
    depth: number,
    skills: readonly SkillId[],
    modifier?: StageModifier,
  ): LayerScore {
    const pieces = cleared.map(({ piece, cause }) => {
      let value = RANK_VALUES[piece.rank];
      if (piece.kind === 'feather' && skills.includes('soft-feathers')) {
        value += 5;
      }
      if (piece.kind === 'bell' && skills.includes('golden-bells')) {
        value += 8;
      }
      if (skills.includes('precious-toy') && piece.rank >= 2 && cause !== 'match') {
        value *= 2;
      }
      if (modifier?.id === 'high-value-only') {
        value *= piece.rank === 0 ? 0.7 : 1.5;
      }
      return { pieceId: piece.id, value: Math.round(value) };
    });
    const baseValue = pieces.reduce((total, piece) => total + piece.value, 0);
    const comboMultiplier = modifier?.id === 'combo-fever' && depth >= 2 ? depth + 1 : depth;

    return {
      depth,
      baseValue,
      comboMultiplier,
      pieces,
    };
  }

  public scoreTurn(layers: readonly LayerScore[]): TurnScore {
    const baseValue = layers.reduce((total, layer) => total + layer.baseValue, 0);
    const comboMultiplier = Math.max(1, ...layers.map((layer) => layer.comboMultiplier));
    return {
      baseValue,
      comboMultiplier,
      total: baseValue * comboMultiplier,
    };
  }
}
