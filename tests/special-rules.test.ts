import { describe, expect, it } from 'vitest';

import { planMatches } from '../src/game/domain/board/specialRules';
import type { MatchGroup, Piece, Point } from '../src/game/domain/types';

function piecesAt(points: readonly Point[]): (point: Point) => Piece | null {
  const pieces = new Map(points.map((point, index) => [
    `${point.row}:${point.col}`,
    { id: `piece-${index + 1}`, kind: 'feather' as const, rank: 0 as const },
  ]));
  return (point) => pieces.get(`${point.row}:${point.col}`) ?? null;
}

describe('special match anchors', () => {
  it('uses the dragged piece identity for a player-created horizontal special', () => {
    const points = [
      { row: 2, col: 1 },
      { row: 2, col: 2 },
      { row: 2, col: 3 },
      { row: 2, col: 4 },
    ];
    const getPiece = piecesAt(points);
    const matches: MatchGroup[] = [{ kind: 'feather', orientation: 'horizontal', points }];

    expect(planMatches(matches, getPiece, { draggedPieceId: 'piece-2' }).specialCreation).toEqual({
      pieceId: 'piece-2',
      point: { row: 2, col: 2 },
      special: 'blast',
    });
  });

  it('uses the leftmost piece for an automatic horizontal four-match', () => {
    const points = [
      { row: 4, col: 4 },
      { row: 4, col: 1 },
      { row: 4, col: 3 },
      { row: 4, col: 2 },
    ];
    const getPiece = piecesAt(points);
    const matches: MatchGroup[] = [{ kind: 'feather', orientation: 'horizontal', points }];

    expect(planMatches(matches, getPiece).specialCreation?.point).toEqual({ row: 4, col: 1 });
  });

  it('uses the topmost piece for an automatic vertical five-match', () => {
    const points = [
      { row: 5, col: 3 },
      { row: 3, col: 3 },
      { row: 1, col: 3 },
      { row: 4, col: 3 },
      { row: 2, col: 3 },
    ];
    const getPiece = piecesAt(points);
    const matches: MatchGroup[] = [{ kind: 'feather', orientation: 'vertical', points }];

    expect(planMatches(matches, getPiece).specialCreation).toMatchObject({
      point: { row: 1, col: 3 },
      special: 'super',
    });
  });

  it('chooses simultaneous automatic groups deterministically', () => {
    const lower = [
      { row: 5, col: 0 }, { row: 5, col: 1 }, { row: 5, col: 2 }, { row: 5, col: 3 },
    ];
    const upper = [
      { row: 1, col: 2 }, { row: 2, col: 2 }, { row: 3, col: 2 }, { row: 4, col: 2 },
    ];
    const getPiece = piecesAt([...lower, ...upper]);
    const matches: MatchGroup[] = [
      { kind: 'feather', orientation: 'horizontal', points: lower },
      { kind: 'feather', orientation: 'vertical', points: upper },
    ];

    expect(planMatches(matches, getPiece).specialCreation?.point).toEqual({ row: 1, col: 2 });
  });
});
