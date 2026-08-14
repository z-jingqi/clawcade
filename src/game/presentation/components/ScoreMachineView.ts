import Phaser from 'phaser';

import { reducedMotion } from '../animation/motion';
import type { ScoreImpactProfile } from '../animation/scoreImpactProfile';
import { delay, tweenPromise } from '../animation/tweenPromise';
import { scoreMultiplierStyle } from '../animation/scoreMultiplierStyle';
import { ASSET_KEYS } from '../assets/assetCatalog';
import { COLORS, TYPOGRAPHY } from '../theme/tokens';

const CORE_Y = -4;
const CORE_HEIGHT = 79;
const MULTIPLIER_Y = 35;

export class ScoreMachineView extends Phaser.GameObjects.Container {
  private readonly shadow: Phaser.GameObjects.Ellipse;
  private readonly core: Phaser.GameObjects.Container;
  private readonly liquid: Phaser.GameObjects.Image;
  private readonly liquidSurface: Phaser.GameObjects.Ellipse;
  private readonly ring: Phaser.GameObjects.Container;
  private readonly ringArt: Phaser.GameObjects.Image;
  private readonly baseText: Phaser.GameObjects.Text;
  private readonly multiplierHalo: Phaser.GameObjects.Ellipse;
  private readonly multiplierText: Phaser.GameObjects.Text;
  private readonly fillState = { value: 0 };
  private baseTarget = 1;

  public constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);
    this.shadow = scene.add.ellipse(0, 38, 132, 20, 0x020914, 0.38);
    this.liquid = scene.add.image(0, 0, ASSET_KEYS.score.core).setDisplaySize(106, CORE_HEIGHT);
    this.liquidSurface = scene.add
      .ellipse(0, 27, 54, 7, COLORS.sky, 0.45)
      .setBlendMode(Phaser.BlendModes.ADD);
    this.core = scene.add.container(0, CORE_Y, [this.liquid, this.liquidSurface]);
    this.ringArt = scene.add.image(0, 0, ASSET_KEYS.score.ring).setDisplaySize(158, 106);
    this.ring = scene.add.container(0, 0, [this.ringArt]);
    this.baseText = scene.add
      .text(0, CORE_Y - 2, '0', {
        fontFamily: TYPOGRAPHY.family,
        fontSize: '24px',
        fontStyle: 'bold',
        color: '#f5fdff',
        stroke: '#07548a',
        strokeThickness: 4,
      })
      .setOrigin(0.5);
    this.multiplierHalo = scene.add.ellipse(0, MULTIPLIER_Y, 48, 19, COLORS.lavender, 0.18);
    this.multiplierText = scene.add
      .text(0, MULTIPLIER_Y, '×1', {
        fontFamily: TYPOGRAPHY.family,
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#fff7ff',
        stroke: '#2b0b5d',
        strokeThickness: 4,
      })
      .setOrigin(0.5);
    this.add([
      this.shadow,
      this.core,
      this.ring,
      this.baseText,
      this.multiplierHalo,
      this.multiplierText,
    ]);
    this.updateFillVisual(0);
    scene.add.existing(this);
  }

  public reset(baseTarget: number): void {
    this.scene.tweens.killTweensOf([
      this,
      this.core,
      this.ring,
      this.baseText,
      this.multiplierHalo,
      this.multiplierText,
      this.fillState,
    ]);
    this.baseTarget = Math.max(1, baseTarget);
    this.fillState.value = 0;
    this.setScale(1).setAlpha(1);
    this.core.setScale(1).setPosition(0, CORE_Y);
    this.ring.setScale(1).setPosition(0, 0).setAngle(0);
    this.liquidSurface.setScale(1).setAlpha(0.45);
    this.baseText.setText('0').setScale(1).setAlpha(1);
    this.multiplierText.setText('×1').setScale(1).setAlpha(1);
    this.applyMultiplierStyle(1);
    this.updateFillVisual(0);
  }

  public setBase(value: number, animated = true): void {
    this.baseText.setText(value.toLocaleString());
    const targetFill = Phaser.Math.Clamp(value / this.baseTarget, 0, 1);
    this.scene.tweens.killTweensOf(this.fillState);
    if (!animated || reducedMotion()) {
      this.fillState.value = targetFill;
      this.updateFillVisual(targetFill);
      return;
    }

    this.scene.tweens.add({
      targets: this.fillState,
      value: targetFill,
      duration: 190,
      ease: 'Cubic.Out',
      onUpdate: () => this.updateFillVisual(this.fillState.value),
    });
    this.pulseLiquid();
  }

  public setMultiplier(value: number, intensity: number, animated = true): void {
    this.multiplierText.setText(`×${value.toLocaleString()}`);
    this.applyMultiplierStyle(value);
    if (!animated || reducedMotion()) {
      return;
    }
    this.scene.tweens.killTweensOf([this.ring, this.multiplierHalo, this.multiplierText]);
    this.ring
      .setScale(1.035 + Math.min(0.035, intensity * 0.006))
      .setAngle(intensity % 2 === 0 ? -2 : 2);
    this.multiplierHalo.setScale(1.1).setAlpha(0.38);
    this.multiplierText.setScale(1.1 + Math.min(0.04, intensity * 0.008));
    this.scene.tweens.add({
      targets: this.ring,
      scale: 1,
      angle: 0,
      duration: 225,
      ease: 'Back.Out',
    });
    this.scene.tweens.add({
      targets: [this.multiplierHalo, this.multiplierText],
      scale: 1,
      alpha: 1,
      duration: 190,
      ease: 'Back.Out',
    });
  }

  public async charge(profile: ScoreImpactProfile): Promise<void> {
    if (reducedMotion()) {
      return;
    }
    const lift = profile.level === 'inferno' ? 1.12 : profile.level === 'hot' ? 1.09 : 1.06;
    await Promise.all([
      tweenPromise(this.scene, {
        targets: this.core,
        scaleX: 1.04,
        scaleY: lift,
        y: CORE_Y - 4,
        duration: 155,
        ease: 'Sine.Out',
      }),
      tweenPromise(this.scene, {
        targets: this.ring,
        scaleX: 1.025,
        scaleY: 1.045,
        duration: 155,
        ease: 'Sine.Out',
      }),
      tweenPromise(this.scene, {
        targets: this.liquidSurface,
        scaleX: 1.16,
        alpha: 0.92,
        duration: 155,
        ease: 'Sine.Out',
      }),
    ]);
  }

  public async releaseEnergy(profile: ScoreImpactProfile): Promise<void> {
    if (reducedMotion()) {
      return;
    }
    await delay(this.scene, profile.level === 'soft' ? 35 : 55);
    await Promise.all([
      tweenPromise(this.scene, {
        targets: this.core,
        scaleX: 1,
        scaleY: 1,
        y: CORE_Y,
        duration: 235,
        ease: 'Elastic.Out',
      }),
      tweenPromise(this.scene, {
        targets: this.ring,
        scaleX: 1,
        scaleY: 1,
        angle: 0,
        duration: 220,
        ease: 'Back.Out',
      }),
      tweenPromise(this.scene, {
        targets: this.liquidSurface,
        scaleX: 1,
        alpha: 0.58,
        duration: 210,
        ease: 'Cubic.Out',
      }),
    ]);
  }

  public accentColor(profile: ScoreImpactProfile): number {
    return profile.level === 'soft' ? COLORS.sky : profile.color;
  }

  private updateFillVisual(progress: number): void {
    const normalized = Phaser.Math.Clamp(progress, 0, 1);
    const visibleRatio = 0.16 + normalized * 0.76;
    const frame = this.liquid.frame;
    const cropHeight = Math.max(1, Math.round(frame.realHeight * visibleRatio));
    this.liquid.setCrop(0, frame.realHeight - cropHeight, frame.realWidth, cropHeight);
    this.liquid.setTint(normalized < 0.34 ? 0x9ddcff : normalized < 0.72 ? 0xa7f3ff : 0xd5ffff);
    this.liquidSurface
      .setPosition(0, 27 - normalized * 50)
      .setSize(54 + normalized * 38, 7 + normalized * 2)
      .setFillStyle(normalized < 0.72 ? COLORS.sky : COLORS.mint, 0.45 + normalized * 0.24);
  }

  private pulseLiquid(): void {
    this.scene.tweens.killTweensOf([this.core, this.baseText]);
    this.core.setScale(1.045, 0.96);
    this.baseText.setScale(1.12, 0.96);
    this.scene.tweens.add({ targets: this.core, scaleX: 1, scaleY: 1, duration: 165, ease: 'Back.Out' });
    this.scene.tweens.add({ targets: this.baseText, scaleX: 1, scaleY: 1, duration: 150, ease: 'Back.Out' });

    const ripple = this.scene.add
      .ellipse(0, this.liquidSurface.y, this.liquidSurface.width, 7)
      .setStrokeStyle(1.5, COLORS.white, 0.72);
    this.core.add(ripple);
    this.scene.tweens.add({
      targets: ripple,
      scaleX: 1.28,
      scaleY: 0.55,
      alpha: 0,
      duration: 230,
      ease: 'Cubic.Out',
      onComplete: () => ripple.destroy(),
    });
  }

  private applyMultiplierStyle(value: number): void {
    const style = scoreMultiplierStyle(value);
    this.multiplierText
      .setFontSize(style.fontSize)
      .setColor(style.color)
      .setStroke(style.stroke, 4);
    this.multiplierHalo.setFillStyle(style.halo, 0.22).setAlpha(1);
    this.ringArt.setTint(style.ringTint);
  }
}
