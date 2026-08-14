import Phaser from 'phaser';

import type { Point } from '../../domain/types';
import { MOTION, reducedMotion } from './motion';
import { COLORS } from '../theme/tokens';

export class EffectsLayer extends Phaser.GameObjects.Container {
  public constructor(scene: Phaser.Scene) {
    super(scene, 0, 0);
    scene.add.existing(this);
    this.setDepth(80);
  }

  public sparkBurst(_point: Point, x: number, y: number, color: number, count = 8): void {
    if (reducedMotion()) {
      return;
    }
    for (let index = 0; index < count; index += 1) {
      const spark = this.scene.add.container(x, y).setDepth(85);
      const core = this.scene.add.circle(0, 0, Phaser.Math.Between(2, 4), color, 1);
      const ray = this.scene.add.rectangle(0, 0, Phaser.Math.Between(8, 15), 2, color, 0.84);
      spark.add([ray, core]);
      this.add(spark);
      const angle = (Math.PI * 2 * index) / count + Phaser.Math.FloatBetween(-0.18, 0.18);
      const distance = Phaser.Math.Between(25, 58);
      spark.setRotation(angle);
      this.scene.tweens.add({
        targets: spark,
        x: x + Math.cos(angle) * distance,
        y: y + Math.sin(angle) * distance,
        alpha: 0,
        scaleX: { from: 0.35, to: 1.25 },
        scaleY: { from: 1, to: 0.2 },
        duration: MOTION.clearPop + 160,
        ease: 'Quad.Out',
        onComplete: () => spark.destroy(),
      });
    }
  }

  public stageFlash(): void {
    const flash = this.scene.add.rectangle(195, 422, 390, 844, COLORS.yellow, 0).setDepth(120);
    this.scene.tweens.add({
      targets: flash,
      alpha: { from: 0, to: 0.2 },
      duration: 110,
      yoyo: true,
      onComplete: () => flash.destroy(),
    });
  }

  public impactBurst(x: number, y: number, color: number = COLORS.yellow): void {
    if (reducedMotion()) {
      return;
    }
    const burst = this.scene.add.container(x, y).setDepth(84);
    const graphics = this.scene.add.graphics();
    graphics.lineStyle(4, color, 0.95);
    graphics.strokeCircle(0, 0, 12);
    graphics.lineStyle(2, 0xffffff, 0.72);
    graphics.strokeCircle(0, 0, 7);
    for (let index = 0; index < 10; index += 1) {
      const angle = (Math.PI * 2 * index) / 10;
      const inner = index % 2 === 0 ? 15 : 12;
      const outer = index % 2 === 0 ? 29 : 23;
      graphics.lineBetween(
        Math.cos(angle) * inner,
        Math.sin(angle) * inner,
        Math.cos(angle) * outer,
        Math.sin(angle) * outer,
      );
    }
    const flash = this.scene.add.circle(0, 0, 9, 0xffffff, 0.8);
    burst.add([graphics, flash]);
    this.add(burst);
    this.scene.tweens.add({
      targets: burst,
      scale: { from: 0.35, to: 1.45 },
      alpha: 0,
      angle: 18,
      duration: 240,
      ease: 'Quad.Out',
      onComplete: () => burst.destroy(),
    });
  }

  public specialDetonation(
    kind: 'blast' | 'super',
    x: number,
    y: number,
    affected: readonly Phaser.Math.Vector2[],
  ): void {
    if (reducedMotion()) {
      return;
    }
    const color = kind === 'super' ? COLORS.yellow : COLORS.sky;
    this.impactBurst(x, y, color);
    affected.slice(0, 18).forEach((target, index) => {
      const beam = this.scene.add.graphics().setDepth(83).setAlpha(0);
      beam.lineStyle(index % 3 === 0 ? 3 : 2, color, 0.66);
      beam.lineBetween(x, y, target.x, target.y);
      this.add(beam);
      this.scene.tweens.add({
        targets: beam,
        alpha: { from: 0, to: 0.85 },
        duration: 90,
        delay: index * 8,
        yoyo: true,
        hold: 45,
        onComplete: () => beam.destroy(),
      });
    });
    this.sparkBurst({ row: 0, col: 0 }, x, y, color, kind === 'super' ? 16 : 12);
  }
}
