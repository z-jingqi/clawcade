import Phaser from 'phaser';

import { samePoint } from '../../domain/board/point';
import type { Point } from '../../domain/types';
import { MOTION } from '../animation/motion';
import { BoardGestureModel, type GestureRelease } from '../input/BoardGestureModel';
import { worldToBoardPoint } from '../input/boardInputGeometry';
import type { PieceView } from './PieceView';

export class BoardInputController {
  private selected?: Point;
  private previewTarget?: Point;
  private readonly gesture = new BoardGestureModel();
  private inputHandler?: (from: Point, to: Point) => void;
  private locked = false;

  public constructor(
    private readonly board: Phaser.GameObjects.Container,
    private readonly viewAt: (point: Point) => PieceView | undefined,
  ) {
    board.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.locked) {
        return;
      }
      const start = this.pointerToPoint(pointer);
      if (!start) {
        return;
      }
      this.gesture.press(start, pointer.id, this.pointerWorld(pointer));
    });
    board.scene.input.on('pointermove', this.handlePointerMove, this);
    board.scene.input.on('pointerup', this.handlePointerUp, this);
    board.scene.input.on('gameout', this.handleGameOut, this);
    board.once(Phaser.GameObjects.Events.DESTROY, this.destroy, this);
  }

  public onMove(handler: (from: Point, to: Point) => void): void {
    this.inputHandler = handler;
  }

  public setLocked(locked: boolean): void {
    this.locked = locked;
    if (locked) {
      this.cancelGesture(false);
      this.clearSelection();
    }
  }

  private handlePointerMove(pointer: Phaser.Input.Pointer): void {
    if (this.locked) {
      return;
    }
    const update = this.gesture.move(pointer.id, this.pointerWorld(pointer));
    if (!update) {
      return;
    }
    if (update.dragStarted) {
      this.clearSelection();
    }
    this.viewAt(update.start)?.setDragPreview(update.offset.x, update.offset.y);
    this.updateSwapPreview(update.swapReady ? update.target : undefined, update.counterOffset);
  }

  private handlePointerUp(pointer: Phaser.Input.Pointer): void {
    if (this.locked) return;
    const release = this.gesture.release(pointer.id, this.pointerWorld(pointer));
    if (!release) {
      return;
    }
    const committing = release.kind === 'drag' && Boolean(release.to);
    this.clearDragPreview(
      release.from,
      true,
      committing ? MOTION.swap : undefined,
      committing ? 'Sine.InOut' : undefined,
    );
    this.handleRelease(release);
  }

  private handleGameOut(): void {
    const cancellation = this.cancelGesture();
    if (cancellation?.wasDragging) {
      this.clearSelection();
    }
  }

  private handleRelease(release: GestureRelease): void {
    if (release.kind === 'tap') {
      this.handleTap(release.point);
      return;
    }
    this.clearSelection();
    if (release.to) {
      this.inputHandler?.(release.from, release.to);
    }
  }

  private handleTap(point: Point): void {
    if (!this.selected) {
      this.selected = point;
      this.viewAt(point)?.setSelected(true);
      return;
    }
    if (samePoint(this.selected, point)) {
      this.clearSelection();
      return;
    }
    if (this.areAdjacent(this.selected, point)) {
      const from = this.selected;
      this.clearSelection();
      this.inputHandler?.(from, point);
      return;
    }
    this.clearSelection();
    this.selected = point;
    this.viewAt(point)?.setSelected(true);
  }

  private clearSelection(): void {
    if (this.selected) this.viewAt(this.selected)?.setSelected(false);
    this.selected = undefined;
  }

  private cancelGesture(animate = true) {
    const cancellation = this.gesture.cancel();
    if (cancellation) {
      this.clearDragPreview(cancellation.from, animate);
    }
    return cancellation;
  }

  private destroy(): void {
    this.cancelGesture(false);
    this.board.scene.input.off('pointermove', this.handlePointerMove, this);
    this.board.scene.input.off('pointerup', this.handlePointerUp, this);
    this.board.scene.input.off('gameout', this.handleGameOut, this);
  }

  private pointerToPoint(pointer: Phaser.Input.Pointer): Point | undefined {
    return worldToBoardPoint(
      { x: pointer.worldX, y: pointer.worldY },
      { x: this.board.x, y: this.board.y },
    );
  }

  private pointerWorld(pointer: Phaser.Input.Pointer): { x: number; y: number } {
    return { x: pointer.worldX, y: pointer.worldY };
  }

  private updateSwapPreview(
    target: Point | undefined,
    counterOffset: Readonly<{ x: number; y: number }>,
  ): void {
    if (this.previewTarget && (!target || !samePoint(this.previewTarget, target))) {
      this.viewAt(this.previewTarget)?.resetDragPreview();
      this.previewTarget = undefined;
    }
    if (target && !this.previewTarget) {
      this.previewTarget = target;
      this.viewAt(target)?.setSwapPreview(counterOffset.x, counterOffset.y);
    }
  }

  private clearDragPreview(
    from: Point,
    animate = true,
    duration?: number,
    ease?: string,
  ): void {
    this.viewAt(from)?.resetDragPreview(animate, duration, ease);
    if (this.previewTarget) {
      this.viewAt(this.previewTarget)?.resetDragPreview(animate, duration, ease);
      this.previewTarget = undefined;
    }
  }

  private areAdjacent(left: Point, right: Point): boolean {
    return Math.abs(left.row - right.row) + Math.abs(left.col - right.col) === 1;
  }
}
