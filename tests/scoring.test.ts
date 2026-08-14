import { describe, expect, it } from 'vitest';

import { ScoreCalculator } from '../src/game/domain/scoring/ScoreCalculator';
import type { ClearedPiece, Piece } from '../src/game/domain/types';

function cleared(piece: Piece, cause: ClearedPiece['cause'] = 'match'): ClearedPiece {
  return { piece, point: { row: 0, col: 0 }, cause };
}

describe('ScoreCalculator', () => {
  const scoring = new ScoreCalculator();

  it('sums the visible values for one clear layer', () => {
    const result = scoring.scoreLayer(
      [
        cleared({ id: 'a', kind: 'bell', rank: 0 }),
        cleared({ id: 'b', kind: 'bell', rank: 1 }),
        cleared({ id: 'c', kind: 'bell', rank: 2 }),
      ],
      2,
      [],
    );

    expect(result.baseValue).toBe(50);
    expect(result.comboMultiplier).toBe(2);
  });

  it('applies board-facing value skills and special-clear bonuses', () => {
    const result = scoring.scoreLayer(
      [cleared({ id: 'a', kind: 'bell', rank: 2 }, 'special')],
      1,
      ['golden-bells', 'precious-toy'],
    );

    expect(result.baseValue).toBe(66);
  });

  it('accumulates every clear into one base and applies the final combo once', () => {
    const first = scoring.scoreLayer(
      [
        cleared({ id: 'a', kind: 'bell', rank: 0 }),
        cleared({ id: 'b', kind: 'bell', rank: 0 }),
        cleared({ id: 'c', kind: 'bell', rank: 0 }),
      ],
      1,
      [],
    );
    const cascade = scoring.scoreLayer(
      [
        cleared({ id: 'd', kind: 'feather', rank: 0 }),
        cleared({ id: 'e', kind: 'feather', rank: 0 }),
        cleared({ id: 'f', kind: 'feather', rank: 0 }),
      ],
      2,
      [],
    );

    expect(scoring.scoreTurn([first, cascade])).toEqual({
      baseValue: 60,
      comboMultiplier: 2,
      total: 120,
    });
  });
});
