import type { Point } from '../../domain/types';
import {
  boardDragPreview,
  dominantDragAxis,
  hasDragIntent,
  hasReturnedToAxisNeutralZone,
  type DragAxis,
} from './boardInputGeometry';

interface WorldPoint {
  readonly x: number;
  readonly y: number;
}

interface ActivePress {
  readonly point: Point;
  readonly pointerId: number;
  readonly world: WorldPoint;
}

export interface GestureUpdate {
  readonly start: Point;
  readonly delta: WorldPoint;
  readonly dragging: boolean;
  readonly dragStarted: boolean;
  readonly offset: WorldPoint;
  readonly counterOffset: WorldPoint;
  readonly swapReady: boolean;
  readonly target?: Point;
}

export type GestureRelease =
  | { readonly kind: 'tap'; readonly from: Point; readonly point: Point }
  | { readonly kind: 'drag'; readonly from: Point; readonly to?: Point };

export interface GestureCancellation {
  readonly from: Point;
  readonly wasDragging: boolean;
}

export class BoardGestureModel {
  private activePress?: ActivePress;
  private dragging = false;
  private lockedAxis?: DragAxis;

  public press(point: Point, pointerId: number, world: WorldPoint): boolean {
    if (this.activePress) {
      return false;
    }
    this.activePress = { point, pointerId, world };
    this.dragging = false;
    return true;
  }

  public move(pointerId: number, world: WorldPoint): GestureUpdate | undefined {
    if (!this.activePress || this.activePress.pointerId !== pointerId) {
      return undefined;
    }
    const delta = this.deltaFromPress(world);
    const dragStarted = !this.dragging && hasDragIntent(delta);
    if (dragStarted) {
      this.dragging = true;
    }
    if (this.lockedAxis && hasReturnedToAxisNeutralZone(delta, this.lockedAxis)) {
      this.lockedAxis = undefined;
    }
    const axis = this.lockedAxis ?? dominantDragAxis(delta);
    const preview = boardDragPreview(this.activePress.point, delta, axis);
    if (!this.lockedAxis && preview.swapReady) {
      this.lockedAxis = axis;
    }
    return {
      start: this.activePress.point,
      delta,
      dragging: this.dragging,
      dragStarted,
      offset: preview.offset,
      counterOffset: preview.counterOffset,
      swapReady: preview.swapReady,
      target: preview.target,
    };
  }

  public release(pointerId: number, world: WorldPoint): GestureRelease | undefined {
    if (!this.activePress || this.activePress.pointerId !== pointerId) {
      return undefined;
    }
    const from = this.activePress.point;
    const delta = this.deltaFromPress(world);
    const wasDragging = this.dragging || hasDragIntent(delta);
    const preview = boardDragPreview(
      this.activePress.point,
      delta,
      this.lockedAxis ?? dominantDragAxis(delta),
    );
    this.reset();

    if (!wasDragging) {
      return { kind: 'tap', from, point: from };
    }
    return preview.swapReady && preview.target
      ? { kind: 'drag', from, to: preview.target }
      : { kind: 'drag', from };
  }

  public cancel(): GestureCancellation | undefined {
    if (!this.activePress) {
      return undefined;
    }
    const cancellation = {
      from: this.activePress.point,
      wasDragging: this.dragging,
    };
    this.reset();
    return cancellation;
  }

  private deltaFromPress(world: WorldPoint): WorldPoint {
    return {
      x: world.x - (this.activePress?.world.x ?? world.x),
      y: world.y - (this.activePress?.world.y ?? world.y),
    };
  }

  private reset(): void {
    this.activePress = undefined;
    this.dragging = false;
    this.lockedAxis = undefined;
  }
}
