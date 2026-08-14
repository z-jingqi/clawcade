import Phaser from 'phaser';

import type { LayerScore, TurnScore } from '../../domain/scoring/ScoreCalculator';
import { ScoreFlightEffects, type ScoreCollectible } from '../animation/ScoreFlightEffects';
import { MOTION, reducedMotion } from '../animation/motion';
import { ScoreImpactEffect } from '../animation/scoreImpact';
import { scoreImpactProfile, type ScoreImpactProfile } from '../animation/scoreImpactProfile';
import { delay, tweenPromise } from '../animation/tweenPromise';
import { COLORS } from '../theme/tokens';
import { ScoreMachineView } from './ScoreMachineView';

const MACHINE_CENTER = new Phaser.Math.Vector2(195, 620);
const BASE_TARGET = new Phaser.Math.Vector2(195, 614);
const MULTIPLIER_TARGET = new Phaser.Math.Vector2(195, 655);
const HUD_FISH_TARGET = new Phaser.Math.Vector2(35, 165);

export class ScoreSequenceView extends Phaser.GameObjects.Container {
  private readonly machine: ScoreMachineView;
  private readonly impact: ScoreImpactEffect;
  private readonly flights: ScoreFlightEffects;
  private currentBase = 0;
  private profile: ScoreImpactProfile = scoreImpactProfile(0, 1);

  public constructor(scene: Phaser.Scene) {
    super(scene, 0, 0);
    this.machine = new ScoreMachineView(scene, MACHINE_CENTER.x, MACHINE_CENTER.y);
    this.add(this.machine);
    this.impact = new ScoreImpactEffect(scene, this);
    this.flights = new ScoreFlightEffects(scene, this);
    this.setDepth(91).setVisible(false);
    scene.add.existing(this);
  }

  public async beginTurn(turnScore: TurnScore, stageTarget: number): Promise<void> {
    this.currentBase = 0;
    this.profile = scoreImpactProfile(turnScore.total, stageTarget);
    this.machine.reset(turnScore.baseValue);
    this.setVisible(true).setAlpha(0).setY(5);
    this.machine.setScale(0.86);
    await Promise.all([
      tweenPromise(this.scene, {
        targets: this,
        alpha: 1,
        y: 0,
        duration: reducedMotion() ? 1 : MOTION.scorePanelEnter,
        ease: 'Cubic.Out',
      }),
      tweenPromise(this.scene, {
        targets: this.machine,
        scale: 1,
        duration: reducedMotion() ? 1 : MOTION.scorePanelEnter + 45,
        ease: 'Back.Out',
      }),
    ]);
  }

  public async collect(collectibles: readonly ScoreCollectible[]): Promise<void> {
    if (reducedMotion()) {
      this.currentBase += collectibles.reduce((sum, collectible) => sum + collectible.value, 0);
      this.machine.setBase(this.currentBase, false);
      return;
    }
    await this.flights.collect(collectibles, BASE_TARGET, (value) => {
      this.currentBase += value;
      this.machine.setBase(this.currentBase);
      this.flights.sparkAt(BASE_TARGET, COLORS.sky, 3);
    });
  }

  public async applyMultiplier(score: LayerScore, origin: Phaser.Math.Vector2): Promise<void> {
    if (score.depth < 2 && score.comboMultiplier === 1) {
      await delay(this.scene, reducedMotion() ? 1 : 55);
      return;
    }
    if (reducedMotion()) {
      this.machine.setMultiplier(score.comboMultiplier, score.depth, false);
      return;
    }

    await this.flights.flyCombo(score.depth, origin, MULTIPLIER_TARGET);
    this.machine.setMultiplier(score.comboMultiplier, score.depth);
    this.flights.sparkAt(
      MULTIPLIER_TARGET,
      score.depth >= 3 ? COLORS.yellow : COLORS.lavender,
      7 + score.depth,
    );
  }

  public async commitTurn(
    turnScore: TurnScore,
    onCommit: () => Promise<void> | void,
  ): Promise<void> {
    if (reducedMotion()) {
      await onCommit();
      this.setVisible(false);
      return;
    }

    await this.machine.charge(this.profile);
    this.flights.sparkAt(MACHINE_CENTER, this.machine.accentColor(this.profile), 8 + this.profile.flameCount);
    await Promise.all([
      this.impact.play(MACHINE_CENTER.x, MACHINE_CENTER.y, this.profile),
      this.machine.releaseEnergy(this.profile),
    ]);

    const scoreFlight = this.flights.commitScore(
      turnScore.total,
      this.profile,
      MACHINE_CENTER,
      HUD_FISH_TARGET,
    );
    await delay(this.scene, 225);
    await Promise.all([
      scoreFlight,
      onCommit(),
    ]);
    await tweenPromise(this.scene, {
      targets: this,
      alpha: 0,
      y: -4,
      duration: 120,
      ease: 'Quad.In',
    });
    this.setVisible(false).setAlpha(1).setY(0);
  }
}
