import Phaser from 'phaser';

import type { GameSession } from '../../application/GameSession';
import type { Point } from '../../domain/types';
import { EffectsLayer } from '../animation/EffectsLayer';
import { delay } from '../animation/tweenPromise';
import { ScoreSequenceView } from '../components/ScoreSequenceView';
import { TYPOGRAPHY } from '../theme/tokens';
import { drawSceneBackground } from '../theme/sceneBackground';
import { BoardView } from '../views/BoardView';
import { HudView } from '../views/HudView';
import { SkillSlotRail } from '../views/SkillSlotRail';

interface GameSceneData {
  readonly session: GameSession;
}

export class GameScene extends Phaser.Scene {
  private session!: GameSession;
  private boardView!: BoardView;
  private hud!: HudView;
  private effects!: EffectsLayer;
  private scoreSequence!: ScoreSequenceView;
  private resolving = false;

  public constructor() {
    super('GameScene');
  }

  public init(data: GameSceneData): void {
    this.session = data.session ?? this.registry.get('session');
  }

  public create(): void {
    drawSceneBackground(this);
    const snapshot = this.session.snapshot();
    this.hud = new HudView(this, snapshot).setDepth(10);
    this.effects = new EffectsLayer(this);
    this.scoreSequence = new ScoreSequenceView(this);
    this.boardView = new BoardView(
      this,
      this.session.board.getPieces(),
      this.effects,
      this.scoreSequence,
    ).setDepth(20);
    new SkillSlotRail(this, snapshot).setDepth(10);
    this.boardView.onMove((from, to) => void this.handleMove(from, to));

    this.cameras.main.fadeIn(220, 7, 26, 56);
  }

  private async handleMove(from: Point, to: Point): Promise<void> {
    if (this.resolving) {
      return;
    }
    this.resolving = true;
    this.boardView.setLocked(true);
    try {
      const outcome = this.session.playMove(from, to);
      await this.boardView.animateMove(outcome.resolution, outcome.scores, outcome.turnScore, {
        stageTarget: outcome.snapshot.target,
        onTurnCommitted: (score) => this.hud.addScore(score),
      });

      if (!outcome.resolution.accepted) {
        return;
      }

      if (outcome.resolution.reshuffled) {
        this.boardView.refreshFromSnapshot(this.session.board.getPieces());
        const shuffleText = this.add
          .text(195, 590, '猫爪搅乱了棋盘！', {
            fontFamily: TYPOGRAPHY.family,
            fontSize: '18px',
            fontStyle: 'bold',
            color: '#ffe37a',
            stroke: '#071a38',
            strokeThickness: 5,
          })
          .setOrigin(0.5)
          .setDepth(100);
        this.tweens.add({
          targets: shuffleText,
          y: 575,
          alpha: 0,
          duration: 720,
          onComplete: () => shuffleText.destroy(),
        });
      }

      const maxDepth = Math.max(1, ...outcome.scores.map(({ depth }) => depth));
      this.hud.update(outcome.snapshot, false);
      this.hud.react(maxDepth);

      if (outcome.stageComplete) {
        this.effects.stageFlash();
        await delay(this, 430);
        const summary = this.session.settleStage();
        this.scene.launch('SettlementScene', { session: this.session, summary });
        this.scene.pause();
        return;
      }

      if (outcome.runOver) {
        await delay(this, 350);
        this.scene.start('GameOverScene', { session: this.session });
      }
    } finally {
      this.boardView.setLocked(false);
      this.resolving = false;
    }
  }
}
