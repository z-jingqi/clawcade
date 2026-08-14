import type { Piece, Point } from '../types';

export type Grid = Array<Array<Piece | null>>;

export function allBoardPoints(size: number): Point[] {
  return Array.from({ length: size * size }, (_, index) => ({
    row: Math.floor(index / size),
    col: index % size,
  }));
}

export function pointsInRadius(size: number, center: Point, radius: number): Point[] {
  return allBoardPoints(size).filter(
    (point) => Math.abs(point.row - center.row) <= radius && Math.abs(point.col - center.col) <= radius,
  );
}

export function pointFromKey(key: string): Point {
  const [row, col] = key.split(':').map(Number);
  return { row: row ?? 0, col: col ?? 0 };
}

export function isInsideBoard(size: number, point: Point): boolean {
  return point.row >= 0 && point.row < size && point.col >= 0 && point.col < size;
}

export function emptyGrid(size: number): Grid {
  return Array.from({ length: size }, () => Array<Piece | null>(size).fill(null));
}
