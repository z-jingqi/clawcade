import Phaser from 'phaser';

import type {
  MoveResolution,
  Piece,
  PieceFall,
  PieceUpgrade,
  Point,
  ResolutionLayer,
} from '../../domain/types';
import type { LayerScore, TurnScore } from '../../domain/scoring/ScoreCalculator';
import { pointKey } from '../../domain/board/point';
import { MOTION, reducedMotion } from '../animation/motion';
import type { ScoreCollectible } from '../animation/ScoreFlightEffects';
import { delay, tweenPromise } from '../animation/tweenPromise';
import { EffectsLayer } from '../animation/EffectsLayer';
import { boardContainerHitArea } from '../input/boardInputGeometry';
import { COLORS, LAYOUT } from '../theme/tokens';
import { BoardInputController } from './BoardInputController';
import { PieceView } from './PieceView';
import { createBoardSurface } from './boardSurface';
import { ScoreSequenceView } from '../components/ScoreSequenceView';

type BoardSnapshot = ReadonlyArray<ReadonlyArray<Piece | null>>;

export interface ScoreAnimationContext {
  readonly stageTarget: number;
  readonly onTurnCommitted: (score: number) => Promise<void> | void;
}

export class BoardView extends Phaser.GameObjects.Container {
  private readonly pieces = new Map<string, PieceView>();
  private readonly positions = new Map<string, Point>();
  private readonly effects: EffectsLayer;
  private readonly inputController: BoardInputController;
  private readonly scoreSequence: ScoreSequenceView;

  public constructor(
    scene: Phaser.Scene,
    snapshot: BoardSnapshot,
    effects: EffectsLayer,
    scoreSequence: ScoreSequenceView,
  ) {
    super(scene, LAYOUT.boardX, LAYOUT.boardY);
    this.effects = effects;
    this.scoreSequence = scoreSequence;
    this.add(createBoardSurface(scene));
    this.buildPieces(snapshot);
    this.setSize(LAYOUT.boardSize, LAYOUT.boardSize);
    const hitArea = boardContainerHitArea();
    this.setInteractive(
      new Phaser.Geom.Rectangle(hitArea.x, hitArea.y, hitArea.width, hitArea.height),
      Phaser.Geom.Rectangle.Contains,
    );
    this.inputController = new BoardInputController(this, this.viewAt.bind(this));
    scene.add.existing(this);
  }

  public onMove(handler: (from: Point, to: Point) => void): void {
    this.inputController.onMove(handler);
  }

  public setLocked(locked: boolean): void {
    this.inputController.setLocked(locked);
  }

  public async animateMove(
    resolution: MoveResolution,
    scores: readonly LayerScore[],
    turnScore: TurnScore,
    scoreContext: ScoreAnimationContext,
  ): Promise<void> {
    if (!resolution.accepted) {
      await this.animateRejectedSwap(resolution.from, resolution.to);
      return;
    }

    await this.animateSwap(resolution.from, resolution.to);
    await this.scoreSequence.beginTurn(turnScore, scoreContext.stageTarget);
    for (let index = 0; index < resolution.layers.length; index += 1) {
      const layer = resolution.layers[index];
      const score = scores[index];
      if (layer && score) {
        await this.animateLayer(layer, score);
      }
    }
    await this.scoreSequence.commitTurn(
      turnScore,
      () => scoreContext.onTurnCommitted(turnScore.total),
    );
    this.refreshPairGlow();
  }

  public refreshFromSnapshot(snapshot: BoardSnapshot): void {
    this.pieces.forEach((view) => view.destroy());
    this.pieces.clear();
    this.positions.clear();
    this.buildPieces(snapshot);
  }

  private buildPieces(snapshot: BoardSnapshot): void {
    snapshot.forEach((row, rowIndex) => {
      row.forEach((piece, colIndex) => {
        if (piece) {
          this.createPieceView(piece, { row: rowIndex, col: colIndex });
        }
      });
    });
    this.refreshPairGlow();
  }

  private createPieceView(piece: Piece, point: Point, spawnPoint = point): PieceView {
    const start = this.pointToLocal(spawnPoint);
    const view = new PieceView(this.scene, piece, start.x, start.y);
    this.add(view);
    this.pieces.set(piece.id, view);
    this.positions.set(piece.id, point);
    return view;
  }

  private async animateSwap(from: Point, to: Point): Promise<void> {
    const source = this.viewAt(from);
    const target = this.viewAt(to);
    if (!source || !target) {
      return;
    }
    source.setDepth(10);
    target.setDepth(9);
    const sourceTarget = this.pointToLocal(to);
    const targetTarget = this.pointToLocal(from);
    await Promise.all([
      tweenPromise(this.scene, {
        targets: source,
        x: sourceTarget.x,
        y: sourceTarget.y,
        scale: { from: 1.06, to: 1 },
        duration: reducedMotion() ? 1 : MOTION.swap,
        ease: 'Sine.InOut',
      }),
      tweenPromise(this.scene, {
        targets: target,
        x: targetTarget.x,
        y: targetTarget.y,
        duration: reducedMotion() ? 1 : MOTION.swap,
        ease: 'Sine.InOut',
      }),
    ]);
    this.positions.set(source.pieceId, to);
    this.positions.set(target.pieceId, from);
    source.setDepth(1);
    target.setDepth(1);
  }

  private async animateRejectedSwap(from: Point, to: Point): Promise<void> {
    await this.animateSwap(from, to);
    await delay(this.scene, reducedMotion() ? 1 : 35);
    await this.animateSwap(from, to);
    const source = this.viewAt(from);
    const target = this.viewAt(to);
    [source, target].forEach((view) => {
      if (view) {
        this.scene.tweens.add({ targets: view, angle: { from: -4, to: 4 }, yoyo: true, duration: 55 });
      }
    });
  }

  private async animateLayer(
    layer: ResolutionLayer,
    score: LayerScore,
  ): Promise<void> {
    const clearViews = layer.cleared
      .map(({ piece }) => this.pieces.get(piece.id))
      .filter((view): view is PieceView => Boolean(view));
    const pieceScores = new Map(score.pieces.map((pieceScore) => [pieceScore.pieceId, pieceScore.value]));
    const collectibles = layer.cleared.flatMap<ScoreCollectible>(({ piece }) => {
      const view = this.pieces.get(piece.id);
      const value = pieceScores.get(piece.id);
      return view && value !== undefined
        ? [{
            origin: new Phaser.Math.Vector2(this.x + view.x, this.y + view.y),
            kind: piece.kind,
            value,
          }]
        : [];
    });

    await Promise.all(
      clearViews.map((view, index) =>
        tweenPromise(this.scene, {
          targets: view,
          scaleX: { from: 1, to: 1.18 },
          scaleY: { from: 1, to: 0.82 },
          duration: reducedMotion() ? 1 : MOTION.anticipation,
          delay: reducedMotion() ? 0 : index * 4,
          yoyo: true,
          ease: 'Sine.InOut',
        }),
      ),
    );

    const center = this.layerCenter(layer);
    const triggeredSpecials = layer.cleared.filter(({ piece }) => Boolean(piece.special));
    if (triggeredSpecials.length > 0) {
      const affected = layer.cleared.map(({ point }) => {
        const local = this.pointToLocal(point);
        return new Phaser.Math.Vector2(this.x + local.x, this.y + local.y);
      });
      triggeredSpecials.forEach(({ piece, point }) => {
        const local = this.pointToLocal(point);
        this.effects.specialDetonation(
          piece.special ?? 'blast',
          this.x + local.x,
          this.y + local.y,
          affected,
        );
      });
    } else {
      this.effects.impactBurst(center.x, center.y, layer.depth >= 2 ? COLORS.yellow : COLORS.sky);
    }
    await Promise.all([
      this.scoreSequence.collect(collectibles),
      Promise.all(clearViews.map(async (view, index) => {
        this.effects.sparkBurst(
          { row: 0, col: 0 },
          this.x + view.x,
          this.y + view.y,
          layer.depth >= 2 ? COLORS.yellow : COLORS.sky,
          4,
        );
        await tweenPromise(this.scene, {
          targets: view,
          scale: 1.36,
          alpha: 0,
          angle: Phaser.Math.Between(-16, 16),
          duration: reducedMotion() ? 1 : MOTION.clearPop,
          delay: reducedMotion() ? 0 : index * MOTION.clearStagger,
          ease: 'Back.In',
        });
        this.pieces.delete(view.pieceId);
        this.positions.delete(view.pieceId);
        view.destroy();
      })),
    ]);

    if (layer.specialCreation) {
      const specialView = this.pieces.get(layer.specialCreation.pieceId);
      if (specialView) {
        specialView.updatePiece({ ...specialView.snapshot(), special: layer.specialCreation.special });
        this.scene.tweens.add({
          targets: specialView,
          scale: { from: 0.3, to: 1 },
          angle: { from: -45, to: 0 },
          duration: 310,
          ease: 'Back.Out',
        });
      }
    }

    await this.scoreSequence.applyMultiplier(score, center);
    await this.animateUpgrades(layer.upgrades);
    await this.animateFalls(layer.falls);
  }

  private async animateUpgrades(upgrades: readonly PieceUpgrade[]): Promise<void> {
    await Promise.all(
      upgrades.map(async (upgrade, index) => {
        const view = this.pieces.get(upgrade.pieceId);
        if (!view) {
          return;
        }
        await delay(this.scene, reducedMotion() ? 0 : index * 45);
        view.updatePiece({ ...view.snapshot(), rank: upgrade.to });
        this.effects.sparkBurst(upgrade.point, this.x + view.x, this.y + view.y, COLORS.yellow, 8);
        await tweenPromise(this.scene, {
          targets: view,
          scale: { from: 0.84, to: 1.18 },
          duration: reducedMotion() ? 1 : MOTION.upgrade / 2,
          yoyo: true,
          ease: 'Back.Out',
        });
      }),
    );
  }

  private async animateFalls(falls: readonly PieceFall[]): Promise<void> {
    const animations = falls.map(async (fall) => {
      let view = this.pieces.get(fall.pieceId);
      if (!view) {
        view = this.createPieceView(fall.piece, fall.to, fall.from);
        view.setAlpha(0.2).setScale(0.82, 1.18);
      } else {
        view.updatePiece(fall.piece);
      }
      const target = this.pointToLocal(fall.to);
      const distance = Math.max(1, fall.to.row - fall.from.row);
      await tweenPromise(this.scene, {
        targets: view,
        x: target.x,
        y: target.y,
        alpha: 1,
        scaleX: 1,
        scaleY: 1,
        duration: reducedMotion() ? 1 : MOTION.fallBase + distance * MOTION.fallPerRow,
        delay: reducedMotion() ? 0 : fall.to.col * 9,
        ease: 'Back.Out',
      });
      this.positions.set(fall.pieceId, fall.to);
    });
    await Promise.all(animations);
  }

  private refreshPairGlow(): void {
    this.pieces.forEach((view) => view.setPairGlow(false));
    for (const [pieceId, point] of this.positions) {
      const view = this.pieces.get(pieceId);
      if (!view?.snapshot().special) {
        continue;
      }
      for (const other of this.pieces.values()) {
        const otherPoint = this.positions.get(other.pieceId);
        if (!otherPoint || !other.snapshot().special) {
          continue;
        }
        if (Math.abs(point.row - otherPoint.row) + Math.abs(point.col - otherPoint.col) === 1) {
          view.setPairGlow(true);
          other.setPairGlow(true);
        }
      }
    }
  }

  private viewAt(point: Point): PieceView | undefined {
    for (const [pieceId, position] of this.positions) {
      if (pointKey(position) === pointKey(point)) {
        return this.pieces.get(pieceId);
      }
    }
    return undefined;
  }

  private pointToLocal(point: Point): Phaser.Math.Vector2 {
    return new Phaser.Math.Vector2(28 + point.col * LAYOUT.cellSize, 28 + point.row * LAYOUT.cellSize);
  }

  private layerCenter(layer: ResolutionLayer): Phaser.Math.Vector2 {
    if (layer.cleared.length === 0) {
      return new Phaser.Math.Vector2(this.x + LAYOUT.boardSize / 2, this.y + LAYOUT.boardSize / 2);
    }
    const total = layer.cleared.reduce(
      (result, cleared) => {
        const position = this.pointToLocal(cleared.point);
        return { x: result.x + position.x, y: result.y + position.y };
      },
      { x: 0, y: 0 },
    );
    return new Phaser.Math.Vector2(
      this.x + total.x / layer.cleared.length,
      this.y + total.y / layer.cleared.length,
    );
  }
}
