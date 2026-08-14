import { describe, expect, it } from 'vitest';

import { BoardGestureModel } from '../src/game/presentation/input/BoardGestureModel';

describe('BoardGestureModel', () => {
  it('keeps a drag pending until release', () => {
    const gesture = new BoardGestureModel();
    expect(gesture.press({ row: 3, col: 3 }, 1, { x: 100, y: 100 })).toBe(true);

    expect(gesture.move(1, { x: 126, y: 104 })).toMatchObject({
      start: { row: 3, col: 3 },
      delta: { x: 26, y: 4 },
      dragging: true,
      dragStarted: true,
      offset: { x: 26, y: 0 },
      counterOffset: { x: -48, y: 0 },
      swapReady: true,
      target: { row: 3, col: 4 },
    });
    expect(gesture.move(1, { x: 140, y: 105 })?.dragStarted).toBe(false);
    expect(gesture.release(1, { x: 140, y: 105 })).toEqual({
      kind: 'drag',
      from: { row: 3, col: 3 },
      to: { row: 3, col: 4 },
    });
  });

  it('cancels instead of tapping when a drag returns to its origin', () => {
    const gesture = new BoardGestureModel();
    gesture.press({ row: 2, col: 2 }, 4, { x: 80, y: 80 });
    expect(gesture.move(4, { x: 110, y: 80 })?.dragging).toBe(true);
    expect(gesture.move(4, { x: 82, y: 81 })?.dragging).toBe(true);

    expect(gesture.release(4, { x: 82, y: 81 })).toEqual({
      kind: 'drag',
      from: { row: 2, col: 2 },
    });
  });

  it('treats small pointer movement as a tap on the pressed item', () => {
    const gesture = new BoardGestureModel();
    gesture.press({ row: 1, col: 5 }, 7, { x: 50, y: 50 });
    expect(gesture.move(7, { x: 55, y: 53 })?.dragging).toBe(false);

    expect(gesture.release(7, { x: 55, y: 53 })).toEqual({
      kind: 'tap',
      from: { row: 1, col: 5 },
      point: { row: 1, col: 5 },
    });
  });

  it('ignores other pointers while a gesture is active', () => {
    const gesture = new BoardGestureModel();
    gesture.press({ row: 0, col: 0 }, 2, { x: 10, y: 10 });

    expect(gesture.press({ row: 0, col: 1 }, 3, { x: 20, y: 10 })).toBe(false);
    expect(gesture.move(3, { x: 40, y: 10 })).toBeUndefined();
    expect(gesture.release(3, { x: 40, y: 10 })).toBeUndefined();
    expect(gesture.release(2, { x: 10, y: 10 })?.kind).toBe('tap');
  });

  it('keeps the piece on its locked cross axis and caps it at the adjacent cell', () => {
    const gesture = new BoardGestureModel();
    gesture.press({ row: 3, col: 3 }, 9, { x: 100, y: 100 });

    expect(gesture.move(9, { x: 128, y: 106 })).toMatchObject({
      offset: { x: 28, y: 0 },
      swapReady: true,
      target: { row: 3, col: 4 },
    });
    expect(gesture.move(9, { x: 190, y: 170 })).toMatchObject({
      offset: { x: 48, y: 0 },
      target: { row: 3, col: 4 },
    });
    expect(gesture.move(9, { x: 70, y: 180 })).toMatchObject({
      offset: { x: -30, y: 0 },
      target: { row: 3, col: 2 },
      swapReady: true,
    });
  });

  it('lets the dominant axis change before a neighboring swap is engaged', () => {
    const gesture = new BoardGestureModel();
    gesture.press({ row: 3, col: 3 }, 11, { x: 100, y: 100 });

    expect(gesture.move(11, { x: 112, y: 106 })).toMatchObject({
      offset: { x: 12, y: 0 },
      swapReady: false,
    });
    expect(gesture.move(11, { x: 108, y: 118 })).toMatchObject({
      offset: { x: 0, y: 18 },
      swapReady: false,
    });
  });

  it('returns a dragged piece when it is released before the swap threshold', () => {
    const gesture = new BoardGestureModel();
    gesture.press({ row: 4, col: 4 }, 13, { x: 100, y: 100 });
    expect(gesture.move(13, { x: 114, y: 102 })).toMatchObject({
      dragging: true,
      swapReady: false,
      offset: { x: 14, y: 0 },
    });

    expect(gesture.release(13, { x: 114, y: 102 })).toEqual({
      kind: 'drag',
      from: { row: 4, col: 4 },
    });
  });

  it('can drag vertically after a horizontal swap preview returns to center', () => {
    const gesture = new BoardGestureModel();
    gesture.press({ row: 3, col: 3 }, 15, { x: 100, y: 100 });

    expect(gesture.move(15, { x: 130, y: 103 })).toMatchObject({
      offset: { x: 30, y: 0 },
      swapReady: true,
      target: { row: 3, col: 4 },
    });
    expect(gesture.move(15, { x: 104, y: 102 })).toMatchObject({
      offset: { x: 4, y: 0 },
      swapReady: false,
    });
    expect(gesture.move(15, { x: 104, y: 132 })).toMatchObject({
      offset: { x: 0, y: 32 },
      counterOffset: { x: 0, y: -48 },
      swapReady: true,
      target: { row: 4, col: 3 },
    });
    expect(gesture.release(15, { x: 104, y: 132 })).toEqual({
      kind: 'drag',
      from: { row: 3, col: 3 },
      to: { row: 4, col: 3 },
    });
  });
});
