import type { MatchGroup } from '../types';
import type { Grid } from './boardGeometry';

export function findMatchesInGrid(grid: Grid, size: number): MatchGroup[] {
  const groups: MatchGroup[] = [];

  for (let row = 0; row < size; row += 1) {
    let start = 0;
    while (start < size) {
      const piece = grid[row]![start];
      let end = start + 1;
      while (piece && end < size && grid[row]![end]?.kind === piece.kind) {
        end += 1;
      }
      if (piece && end - start >= 3) {
        groups.push({
          kind: piece.kind,
          orientation: 'horizontal',
          points: Array.from({ length: end - start }, (_, offset) => ({ row, col: start + offset })),
        });
      }
      start = end;
    }
  }

  for (let col = 0; col < size; col += 1) {
    let start = 0;
    while (start < size) {
      const piece = grid[start]![col];
      let end = start + 1;
      while (piece && end < size && grid[end]![col]?.kind === piece.kind) {
        end += 1;
      }
      if (piece && end - start >= 3) {
        groups.push({
          kind: piece.kind,
          orientation: 'vertical',
          points: Array.from({ length: end - start }, (_, offset) => ({ row: start + offset, col })),
        });
      }
      start = end;
    }
  }

  return groups;
}
