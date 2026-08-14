import type { Piece, PieceFall } from '../types';
import type { Grid } from './boardGeometry';

export function collapseAndRefill(
  grid: Grid,
  size: number,
  createPiece: () => Piece,
): PieceFall[] {
  const falls: PieceFall[] = [];

  for (let col = 0; col < size; col += 1) {
    const survivors: Array<{ piece: Piece; fromRow: number }> = [];
    for (let row = size - 1; row >= 0; row -= 1) {
      const piece = grid[row]![col];
      if (piece) {
        survivors.push({ piece, fromRow: row });
      }
    }
    for (let row = 0; row < size; row += 1) {
      grid[row]![col] = null;
    }

    let targetRow = size - 1;
    for (const survivor of survivors) {
      grid[targetRow]![col] = survivor.piece;
      if (survivor.fromRow !== targetRow) {
        falls.push({
          pieceId: survivor.piece.id,
          piece: { ...survivor.piece },
          from: { row: survivor.fromRow, col },
          to: { row: targetRow, col },
          spawned: false,
        });
      }
      targetRow -= 1;
    }

    let spawnOffset = 1;
    while (targetRow >= 0) {
      const piece = createPiece();
      grid[targetRow]![col] = piece;
      falls.push({
        pieceId: piece.id,
        piece: { ...piece },
        from: { row: -spawnOffset, col },
        to: { row: targetRow, col },
        spawned: true,
      });
      targetRow -= 1;
      spawnOffset += 1;
    }
  }

  return falls;
}
