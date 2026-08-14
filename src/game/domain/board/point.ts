import type { Point } from '../types';

export function pointKey(point: Point): string {
  return `${point.row}:${point.col}`;
}

export function samePoint(left: Point, right: Point): boolean {
  return left.row === right.row && left.col === right.col;
}

export function areAdjacent(left: Point, right: Point): boolean {
  return Math.abs(left.row - right.row) + Math.abs(left.col - right.col) === 1;
}
