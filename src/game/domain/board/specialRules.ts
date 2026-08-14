import type { MatchGroup, MoveResolution, Piece, Point, SpecialCreation, SpecialKind } from '../types';
import { pointKey } from './point';
import { pointFromKey } from './boardGeometry';

type PieceAt = (point: Point) => Piece | null;

export interface ClearPlan {
  readonly points: ReadonlySet<string>;
  readonly basePoints: ReadonlySet<string>;
  readonly specialCreation?: SpecialCreation;
}

export interface MatchPlanContext {
  readonly draggedPieceId?: string;
}

export function planMatches(
  matches: readonly MatchGroup[],
  getPiece: PieceAt,
  context: MatchPlanContext = {},
): ClearPlan {
  const basePoints = new Set(matches.flatMap((group) => group.points.map(pointKey)));
  const specialGroups = [...matches]
    .filter((group) => group.points.length >= 4)
    .sort(compareSpecialGroups);
  const preferredGroup = context.draggedPieceId
    ? specialGroups.find((group) =>
        group.points.some((point) => getPiece(point)?.id === context.draggedPieceId),
      )
    : undefined;
  const specialGroup = preferredGroup ?? specialGroups[0];
  if (!specialGroup) {
    return { points: basePoints, basePoints };
  }

  const candidates = [...specialGroup.points]
    .filter((point) => !getPiece(point)?.special)
    .sort(comparePoints);
  const identityAnchor = context.draggedPieceId
    ? candidates.find((point) => getPiece(point)?.id === context.draggedPieceId)
    : undefined;
  const anchor = identityAnchor ?? candidates[0];
  const piece = anchor ? getPiece(anchor) : null;
  const specialCreation = anchor && piece
    ? {
        pieceId: piece.id,
        point: anchor,
        special: specialGroup.points.length >= 5 ? ('super' as const) : ('blast' as const),
      }
    : undefined;

  return { points: basePoints, basePoints, specialCreation };
}

function compareSpecialGroups(left: MatchGroup, right: MatchGroup): number {
  const sizeDifference = right.points.length - left.points.length;
  if (sizeDifference !== 0) {
    return sizeDifference;
  }
  return comparePoints(firstPoint(left), firstPoint(right));
}

function firstPoint(group: MatchGroup): Point {
  return [...group.points].sort(comparePoints)[0] ?? { row: 0, col: 0 };
}

function comparePoints(left: Point, right: Point): number {
  return left.row - right.row || left.col - right.col;
}

export function expandSpecialPoints(
  initial: ReadonlySet<string>,
  getPiece: PieceAt,
  allPoints: readonly Point[],
  radiusPoints: (center: Point, radius: number) => readonly Point[],
  blastRadius: (piece: Piece) => number,
): Set<string> {
  const expanded = new Set(initial);
  const queue = [...initial];
  const visited = new Set<string>();

  while (queue.length > 0) {
    const key = queue.shift();
    if (!key || visited.has(key)) {
      continue;
    }
    visited.add(key);
    const point = pointFromKey(key);
    const piece = getPiece(point);
    if (!piece?.special) {
      continue;
    }
    const extra = piece.special === 'blast'
      ? radiusPoints(point, blastRadius(piece))
      : allPoints.filter((candidate) => getPiece(candidate)?.kind === piece.kind);
    for (const candidate of extra) {
      const candidateKey = pointKey(candidate);
      if (!expanded.has(candidateKey)) {
        expanded.add(candidateKey);
        queue.push(candidateKey);
      }
    }
  }
  return expanded;
}

export function comboName(
  left: SpecialKind,
  right: SpecialKind,
): NonNullable<MoveResolution['specialCombo']> {
  if (left === 'super' && right === 'super') {
    return 'super-super';
  }
  return left !== right ? 'blast-super' : 'blast-blast';
}

export function specialComboPoints(
  combo: NonNullable<MoveResolution['specialCombo']>,
  from: Point,
  to: Point,
  allPoints: readonly Point[],
  radiusPoints: (center: Point, radius: number) => readonly Point[],
): Set<string> {
  if (combo === 'super-super') {
    return new Set(allPoints.map(pointKey));
  }
  if (combo === 'blast-super') {
    return new Set(
      allPoints
        .filter((point) => Math.abs(point.row - to.row) <= 1 || Math.abs(point.col - to.col) <= 1)
        .map(pointKey),
    );
  }
  return new Set([...radiusPoints(from, 2), ...radiusPoints(to, 2)].map(pointKey));
}
