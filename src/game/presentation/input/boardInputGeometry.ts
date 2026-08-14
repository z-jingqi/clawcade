import { BOARD_SIZE } from '../../config/gameBalance';
import type { Point } from '../../domain/types';
import { LAYOUT } from '../theme/tokens';

const GRID_INPUT_OFFSET = 4;

export interface RectangleBounds {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export const DRAG_INTENT_THRESHOLD = LAYOUT.cellSize * 0.18;
export const DRAG_SWAP_THRESHOLD = LAYOUT.cellSize * 0.42;
export const DRAG_AXIS_RELEASE_THRESHOLD = DRAG_INTENT_THRESHOLD;

export type DragAxis = 'horizontal' | 'vertical';

export interface BoardDragPreview {
  readonly axis: DragAxis;
  readonly offset: Readonly<{ x: number; y: number }>;
  readonly counterOffset: Readonly<{ x: number; y: number }>;
  readonly swapReady: boolean;
  readonly target?: Point;
}

/**
 * Phaser Containers always expose a centered display origin to the input
 * system, even when their children are laid out from local (0, 0).
 */
export function boardContainerHitArea(size = LAYOUT.boardSize): RectangleBounds {
  const displayOrigin = size / 2;
  return {
    x: displayOrigin,
    y: displayOrigin,
    width: size,
    height: size,
  };
}

export function worldToBoardPoint(
  world: Readonly<{ x: number; y: number }>,
  boardOrigin: Readonly<{ x: number; y: number }>,
): Point | undefined {
  const col = Math.floor((world.x - boardOrigin.x - GRID_INPUT_OFFSET) / LAYOUT.cellSize);
  const row = Math.floor((world.y - boardOrigin.y - GRID_INPUT_OFFSET) / LAYOUT.cellSize);

  return row >= 0 && row < BOARD_SIZE && col >= 0 && col < BOARD_SIZE ? { row, col } : undefined;
}

export function dragTargetFromDelta(
  start: Point,
  delta: Readonly<{ x: number; y: number }>,
  threshold = DRAG_SWAP_THRESHOLD,
): Point | undefined {
  const preview = boardDragPreview(start, delta, dominantDragAxis(delta), threshold);
  return preview.swapReady ? preview.target : undefined;
}

export function hasDragIntent(
  delta: Readonly<{ x: number; y: number }>,
  threshold = DRAG_INTENT_THRESHOLD,
): boolean {
  return Math.max(Math.abs(delta.x), Math.abs(delta.y)) >= threshold;
}

export function dominantDragAxis(delta: Readonly<{ x: number; y: number }>): DragAxis {
  return Math.abs(delta.x) >= Math.abs(delta.y) ? 'horizontal' : 'vertical';
}

export function hasReturnedToAxisNeutralZone(
  delta: Readonly<{ x: number; y: number }>,
  axis: DragAxis,
  threshold = DRAG_AXIS_RELEASE_THRESHOLD,
): boolean {
  const activeComponent = axis === 'horizontal' ? delta.x : delta.y;
  return Math.abs(activeComponent) <= threshold;
}

export function boardDragPreview(
  start: Point,
  delta: Readonly<{ x: number; y: number }>,
  axis: DragAxis,
  swapThreshold = DRAG_SWAP_THRESHOLD,
): BoardDragPreview {
  const component = axis === 'horizontal' ? delta.x : delta.y;
  const direction = Math.sign(component);
  const target = axis === 'horizontal'
    ? { row: start.row, col: start.col + direction }
    : { row: start.row + direction, col: start.col };
  const targetIsValid = direction !== 0
    && target.row >= 0
    && target.row < BOARD_SIZE
    && target.col >= 0
    && target.col < BOARD_SIZE;

  if (!targetIsValid) {
    return {
      axis,
      offset: { x: 0, y: 0 },
      counterOffset: { x: 0, y: 0 },
      swapReady: false,
    };
  }

  const constrained = clamp(component, -LAYOUT.cellSize, LAYOUT.cellSize);
  const offset = axis === 'horizontal'
    ? { x: constrained, y: 0 }
    : { x: 0, y: constrained };
  const counterOffset = axis === 'horizontal'
    ? { x: -direction * LAYOUT.cellSize, y: 0 }
    : { x: 0, y: -direction * LAYOUT.cellSize };

  return {
    axis,
    offset,
    counterOffset,
    swapReady: Math.abs(constrained) >= swapThreshold,
    target,
  };
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
