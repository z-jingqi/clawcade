import { describe, expect, it } from 'vitest';

import { BoardModel } from '../src/game/domain/board/BoardModel';
import type { PieceKind } from '../src/game/domain/types';
import { SeededRandomSource } from '../src/game/shared/random';

const F = 'feather';
const B = 'bell';
const Y = 'yarn';
const P = 'paw';
const M = 'mouse';

describe('BoardModel', () => {
  it('generates stable, playable 7x7 boards', () => {
    for (let seed = 1; seed <= 80; seed += 1) {
      const board = new BoardModel(7, new SeededRandomSource(seed));
      board.initialize();
      expect(board.findMatches()).toHaveLength(0);
      expect(board.hasAvailableMove()).toBe(true);
      expect(board.getPieces().flat()).toHaveLength(49);
    }
  });

  it('finds straight matches without merging unrelated groups', () => {
    const board = BoardModel.fromKinds([
      [F, F, F, B, Y],
      [B, Y, P, M, F],
      [Y, P, M, F, B],
      [P, M, F, B, Y],
      [M, F, B, Y, P],
    ] satisfies PieceKind[][]);

    const matches = board.findMatches();
    expect(matches).toHaveLength(1);
    expect(matches[0]?.points).toHaveLength(3);
    expect(matches[0]?.orientation).toBe('horizontal');
  });

  it('rejects a swap that does not make a match and restores the board', () => {
    const board = BoardModel.fromKinds([
      [F, B, Y],
      [P, M, F],
      [B, Y, P],
    ] satisfies PieceKind[][]);
    const before = board.getPieces().map((row) => row.map((piece) => piece?.kind));
    const result = board.playMove({ row: 0, col: 0 }, { row: 0, col: 1 });

    expect(result.accepted).toBe(false);
    expect(result.reason).toBe('no-match');
    expect(board.getPieces().map((row) => row.map((piece) => piece?.kind))).toEqual(before);
  });

  it('accepts a productive swap and resolves the cascade', () => {
    const board = BoardModel.fromKinds([
      [F, B, F],
      [Y, F, P],
      [M, Y, B],
    ] satisfies PieceKind[][]);
    const result = board.playMove({ row: 0, col: 1 }, { row: 1, col: 1 });

    expect(result.accepted).toBe(true);
    expect(result.layers[0]?.cleared).toHaveLength(3);
    expect(result.layers[0]?.depth).toBe(1);
  });

  it('allows adjacent special pieces to combine without a normal match', () => {
    const board = BoardModel.fromKinds([
      [F, B, Y],
      [P, M, F],
      [B, Y, P],
    ] satisfies PieceKind[][]);
    board.setSpecial({ row: 0, col: 0 }, 'blast');
    board.setSpecial({ row: 0, col: 1 }, 'super');
    const result = board.playMove({ row: 0, col: 0 }, { row: 0, col: 1 });

    expect(result.accepted).toBe(true);
    expect(result.specialCombo).toBe('blast-super');
    expect(result.layers[0]?.cleared.length).toBeGreaterThan(3);
  });

  it('turns the dragged piece into the special piece after a four-match', () => {
    const board = BoardModel.fromKinds([
      [F, F, F, B],
      [B, Y, P, F],
      [Y, P, M, B],
      [P, M, B, Y],
    ] satisfies PieceKind[][]);
    const from = { row: 1, col: 3 };
    const to = { row: 0, col: 3 };
    const draggedPieceId = board.get(from)?.id;

    const result = board.playMove(from, to);

    expect(result.accepted).toBe(true);
    expect(result.layers[0]?.specialCreation).toEqual({
      pieceId: draggedPieceId,
      point: to,
      special: 'blast',
    });
  });

  it('keeps the identity of a piece dragged downward into a horizontal four-match', () => {
    const board = BoardModel.fromKinds([
      [B, F, Y, P],
      [F, B, F, F],
      [Y, P, M, B],
      [P, M, B, Y],
    ] satisfies PieceKind[][]);
    const from = { row: 0, col: 1 };
    const to = { row: 1, col: 1 };
    const draggedPieceId = board.get(from)?.id;

    const result = board.playMove(from, to);

    expect(result.accepted).toBe(true);
    expect(result.layers[0]?.specialCreation).toEqual({
      pieceId: draggedPieceId,
      point: to,
      special: 'blast',
    });
    expect(
      board.getPieces().flat().find((piece) => piece?.id === draggedPieceId),
    ).toMatchObject({ id: draggedPieceId, special: 'blast' });
  });

  it('places a downward-dragged piece at its exact slot in a horizontal four-match', () => {
    const board = BoardModel.fromKinds([
      [F, B, Y, P, M, F, B],
      [B, Y, P, M, F, B, Y],
      [Y, P, F, F, B, Y, P],
      [P, F, B, F, F, P, M],
      [M, F, B, Y, P, M, F],
      [F, B, Y, P, M, F, B],
      [B, Y, P, M, F, B, Y],
    ] satisfies PieceKind[][], new SeededRandomSource(5));
    const from = { row: 2, col: 2 };
    const to = { row: 3, col: 2 };
    const draggedPieceId = board.get(from)?.id;

    const result = board.playMove(from, to);

    expect(result.layers[0]?.specialCreation).toEqual({
      pieceId: draggedPieceId,
      point: to,
      special: 'blast',
    });
    expect(board.get(to)).toMatchObject({ id: draggedPieceId, special: 'blast' });
  });
});
