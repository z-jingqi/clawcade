import Phaser from 'phaser';

import { COLORS } from '../theme/tokens';
import { reducedMotion } from './motion';
import { delay } from './tweenPromise';
import type { ScoreImpactProfile } from './scoreImpactProfile';

export class ScoreImpactEffect {
  public constructor(
    private readonly scene: Phaser.Scene,
    private readonly host: Phaser.GameObjects.Container,
  ) {}

  public async play(x: number, y: number, profile: ScoreImpactProfile): Promise<void> {
    if (reducedMotion()) {
      return;
    }
    const ring = this.scene.add.circle(x, y, 20, profile.color, 0.08).setDepth(92);
    ring.setStrokeStyle(profile.level === 'soft' ? 2 : 3, profile.color, 0.88);
    this.host.add(ring);
    this.scene.tweens.add({
      targets: ring,
      scale: profile.scale,
      alpha: 0,
      duration: profile.level === 'inferno' ? 420 : 300,
      ease: 'Cubic.Out',
      onComplete: () => ring.destroy(),
    });

    if (profile.shake > 0) {
      this.scene.cameras.main.shake(profile.level === 'inferno' ? 170 : 105, profile.shake);
    }
    if (profile.level === 'inferno') {
      this.scene.cameras.main.flash(95, 255, 118, 42, false, undefined, this.scene);
    }

    for (let index = 0; index < profile.flameCount; index += 1) {
      this.spawnFlame(x, y, index, profile);
    }
    await delay(this.scene, profile.level === 'soft' ? 105 : 190);
  }

  private spawnFlame(
    x: number,
    y: number,
    index: number,
    profile: ScoreImpactProfile,
  ): void {
    const pairCount = Math.max(1, Math.ceil(profile.flameCount / 2));
    const pairIndex = Math.floor(index / 2);
    const progress = pairCount <= 1 ? 0 : pairIndex / (pairCount - 1);
    const direction = index % 2 === 0 ? -1 : 1;
    const spread = profile.level === 'inferno' ? 46 : profile.level === 'hot' ? 35 : 24;
    const offsetX = direction * (13 + progress * (spread - 13));
    const color = index % 3 === 0 ? 0xfff1a0 : index % 2 === 0 ? COLORS.yellow : profile.color;
    const flame = this.scene.add
      .ellipse(
        x + offsetX + Phaser.Math.Between(-3, 3),
        y + Phaser.Math.Between(10, 15),
        Phaser.Math.Between(4, 8),
        Phaser.Math.Between(13, 23),
        color,
        0.9,
      )
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(91)
      .setAngle(Phaser.Math.Between(-18, 18));
    this.host.add(flame);
    this.scene.tweens.add({
      targets: flame,
      x: flame.x + Phaser.Math.Between(-8, 8),
      y: flame.y - Phaser.Math.Between(22, profile.level === 'inferno' ? 50 : 37),
      scaleX: { from: 1, to: 0.28 },
      scaleY: { from: 1, to: 0.12 },
      alpha: 0,
      duration: Phaser.Math.Between(320, profile.level === 'inferno' ? 610 : 480),
      delay: (index % 5) * 24,
      ease: 'Cubic.Out',
      onComplete: () => flame.destroy(),
    });
  }
}
