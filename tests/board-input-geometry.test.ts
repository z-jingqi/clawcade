import { describe, expect, it } from 'vitest';

import { BOARD_SIZE } from '../src/game/config/gameBalance';
import {
  boardDragPreview,
  boardContainerHitArea,
  dragTargetFromDelta,
  hasDragIntent,
  hasReturnedToAxisNeutralZone,
  worldToBoardPoint,
} from '../src/game/presentation/input/boardInputGeometry';
import { LAYOUT } from '../src/game/presentation/theme/tokens';

describe('board input geometry', () => {
  it('aligns a centered Phaser Container hit area with its top-left visual layout', () => {
    const hitArea = boardContainerHitArea();
    const displayOrigin = LAYOUT.boardSize / 2;

    const normalizeForHitTest = (local: number) => local + displayOrigin;
    const contains = (localX: number, localY: number) => {
      const x = normalizeForHitTest(localX);
      const y = normalizeForHitTest(localY);
      return (
        x >= hitArea.x &&
        x <= hitArea.x + hitArea.width &&
        y >= hitArea.y &&
        y <= hitArea.y + hitArea.height
      );
    };

    expect(contains(0, 0)).toBe(true);
    expect(contains(LAYOUT.boardSize, LAYOUT.boardSize)).toBe(true);
    expect(contains(-1, 0)).toBe(false);
    expect(contains(0, LAYOUT.boardSize + 1)).toBe(false);
  });

  it('maps every visible cell center to its board point', () => {
    const origin = { x: LAYOUT.boardX, y: LAYOUT.boardY };

    for (let row = 0; row < BOARD_SIZE; row += 1) {
      for (let col = 0; col < BOARD_SIZE; col += 1) {
        const world = {
          x: origin.x + 28 + col * LAYOUT.cellSize,
          y: origin.y + 28 + row * LAYOUT.cellSize,
        };
        expect(worldToBoardPoint(world, origin)).toEqual({ row, col });
      }
    }
  });

  it('rejects points outside the playable grid', () => {
    const origin = { x: LAYOUT.boardX, y: LAYOUT.boardY };

    expect(worldToBoardPoint({ x: origin.x, y: origin.y }, origin)).toBeUndefined();
    expect(
      worldToBoardPoint(
        {
          x: origin.x + 28 + BOARD_SIZE * LAYOUT.cellSize,
          y: origin.y + 28,
        },
        origin,
      ),
    ).toBeUndefined();
  });

  it('recognizes drag intent only after the movement threshold', () => {
    expect(hasDragIntent({ x: 8, y: 2 }, 10)).toBe(false);
    expect(hasDragIntent({ x: 10, y: 2 }, 10)).toBe(true);
  });

  it('releases only the currently locked axis inside its neutral zone', () => {
    expect(hasReturnedToAxisNeutralZone({ x: 8, y: 40 }, 'horizontal', 10)).toBe(true);
    expect(hasReturnedToAxisNeutralZone({ x: 18, y: 4 }, 'horizontal', 10)).toBe(false);
    expect(hasReturnedToAxisNeutralZone({ x: 40, y: 8 }, 'vertical', 10)).toBe(true);
  });

  it('chooses the adjacent target from the final drag direction', () => {
    const start = { row: 3, col: 3 };

    expect(dragTargetFromDelta(start, { x: 8, y: 2 }, 10)).toBeUndefined();
    expect(dragTargetFromDelta(start, { x: 11, y: 4 }, 10)).toEqual({ row: 3, col: 4 });
    expect(dragTargetFromDelta(start, { x: -12, y: 5 }, 10)).toEqual({ row: 3, col: 2 });
    expect(dragTargetFromDelta(start, { x: 3, y: -12 }, 10)).toEqual({ row: 2, col: 3 });
  });

  it('does not create a drag target beyond the board edge', () => {
    expect(dragTargetFromDelta({ row: 0, col: 0 }, { x: -14, y: 0 }, 10)).toBeUndefined();
    expect(
      dragTargetFromDelta(
        { row: BOARD_SIZE - 1, col: BOARD_SIZE - 1 },
        { x: 0, y: 14 },
        10,
      ),
    ).toBeUndefined();
  });

  it('constrains a diagonal drag to one cross axis and one cell', () => {
    const horizontal = boardDragPreview({ row: 3, col: 3 }, { x: 120, y: 70 }, 'horizontal');
    expect(horizontal.offset).toEqual({ x: LAYOUT.cellSize, y: 0 });
    expect(horizontal.counterOffset).toEqual({ x: -LAYOUT.cellSize, y: 0 });
    expect(horizontal.target).toEqual({ row: 3, col: 4 });
    expect(horizontal.swapReady).toBe(true);

    const vertical = boardDragPreview({ row: 3, col: 3 }, { x: 70, y: -120 }, 'vertical');
    expect(vertical.offset).toEqual({ x: 0, y: -LAYOUT.cellSize });
    expect(vertical.counterOffset).toEqual({ x: 0, y: LAYOUT.cellSize });
    expect(vertical.target).toEqual({ row: 2, col: 3 });
  });

  it('does not move a corner piece beyond the board cross', () => {
    expect(boardDragPreview({ row: 0, col: 0 }, { x: -60, y: 12 }, 'horizontal')).toEqual({
      axis: 'horizontal',
      offset: { x: 0, y: 0 },
      counterOffset: { x: 0, y: 0 },
      swapReady: false,
    });
  });
});
