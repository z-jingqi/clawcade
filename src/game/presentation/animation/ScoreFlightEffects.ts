import Phaser from 'phaser';

import type { PieceKind } from '../../domain/types';
import { ASSET_KEYS, PIECE_TEXTURES } from '../assets/assetCatalog';
import { COLORS, TYPOGRAPHY } from '../theme/tokens';
import { MOTION, reducedMotion } from './motion';
import type { ScoreImpactProfile } from './scoreImpactProfile';
import { delay } from './tweenPromise';

export interface ScoreCollectible {
  readonly origin: Phaser.Math.Vector2;
  readonly kind: PieceKind;
  readonly value: number;
}

interface FlightTarget {
  setPosition(x: number, y: number): FlightTarget;
  setAlpha(alpha: number): FlightTarget;
  setScale(scale: number): FlightTarget;
}

export class ScoreFlightEffects {
  public constructor(
    private readonly scene: Phaser.Scene,
    private readonly host: Phaser.GameObjects.Container,
  ) {}

  public async collect(
    collectibles: readonly ScoreCollectible[],
    destination: Phaser.Math.Vector2,
    onArrival: (value: number) => void,
  ): Promise<void> {
    const stagger = collectibles.length <= 1
      ? 0
      : Math.min(MOTION.scoreCollectStagger, 150 / (collectibles.length - 1));
    const compact = collectibles.length > 8;
    await Promise.all(
      collectibles.map((collectible, index) =>
        this.flyPiece(collectible, destination, index * stagger, compact, onArrival)),
    );
  }

  public async flyCombo(
    depth: number,
    origin: Phaser.Math.Vector2,
    destination: Phaser.Math.Vector2,
  ): Promise<void> {
    const combo = this.scene.add
      .text(origin.x, origin.y, `COMBO ${depth}`, {
        fontFamily: TYPOGRAPHY.family,
        fontSize: `${Math.min(38, 24 + depth * 3)}px`,
        fontStyle: 'bold italic',
        color: depth >= 4 ? '#ffe066' : '#86dcff',
        stroke: '#071a38',
        strokeThickness: 7,
      })
      .setOrigin(0.5)
      .setDepth(94)
      .setScale(0.28);
    this.host.add(combo);
    await new Promise<void>((resolve) => {
      this.scene.tweens.add({
        targets: combo,
        scale: 1,
        duration: MOTION.comboReveal,
        ease: 'Back.Out',
        onComplete: () => resolve(),
      });
    });
    await delay(this.scene, 105);
    await this.flyTo(combo, origin, destination, MOTION.comboFlight);
    combo.destroy();
  }

  public async commitScore(
    score: number,
    profile: ScoreImpactProfile,
    origin: Phaser.Math.Vector2,
    destination: Phaser.Math.Vector2,
  ): Promise<void> {
    const badge = this.scene.add.container(origin.x, origin.y - 61).setDepth(95).setAlpha(0).setScale(0.45);
    const plate = this.scene.add.graphics();
    plate.fillStyle(0x071a38, 0.88);
    plate.fillRoundedRect(-61, -19, 122, 38, 19);
    plate.lineStyle(2, profile.color, 0.78);
    plate.strokeRoundedRect(-60, -18, 120, 36, 18);
    const token = this.scene.add
      .text(0, 0, `+${score.toLocaleString()}`, {
        fontFamily: TYPOGRAPHY.family,
        fontSize: profile.level === 'inferno' ? '25px' : '19px',
        fontStyle: 'bold',
        color: profile.level === 'soft' ? '#e9f8ff' : '#ffe06a',
        stroke: '#071a38',
        strokeThickness: 5,
      })
      .setOrigin(0.5);
    badge.add([plate, token]);
    this.host.add(badge);
    await new Promise<void>((resolve) => {
      this.scene.tweens.add({
        targets: badge,
        alpha: 1,
        scale: profile.level === 'inferno' ? 1.12 : 1,
        duration: 175,
        ease: 'Back.Out',
        onComplete: () => resolve(),
      });
    });

    const fishCount = profile.level === 'inferno'
      ? 9
      : profile.level === 'hot'
        ? 7
        : profile.level === 'charged'
          ? 5
          : 3;
    this.scene.tweens.add({
      targets: badge,
      y: badge.y - 12,
      alpha: 0,
      scale: 0.82,
      delay: 110,
      duration: 420,
      ease: 'Cubic.In',
      onComplete: () => badge.destroy(),
    });
    await Promise.all(
      Array.from({ length: fishCount }, (_, index) =>
        this.flyFish(origin, destination, index, fishCount)),
    );
    this.sparkAt(destination, profile.color, 7);
  }

  public sparkAt(point: Phaser.Math.Vector2, color: number, count: number): void {
    if (reducedMotion()) {
      return;
    }
    for (let index = 0; index < count; index += 1) {
      const angle = (Math.PI * 2 * index) / count + Phaser.Math.FloatBetween(-0.15, 0.15);
      const spark = this.scene.add.circle(point.x, point.y, index % 3 === 0 ? 2.5 : 1.5, color, 0.9);
      this.host.add(spark);
      this.scene.tweens.add({
        targets: spark,
        x: point.x + Math.cos(angle) * Phaser.Math.Between(12, 28),
        y: point.y + Math.sin(angle) * Phaser.Math.Between(10, 22),
        alpha: 0,
        scale: 0.2,
        duration: 250,
        ease: 'Quad.Out',
        onComplete: () => spark.destroy(),
      });
    }
  }

  private async flyPiece(
    collectible: ScoreCollectible,
    destination: Phaser.Math.Vector2,
    startDelay: number,
    compact: boolean,
    onArrival: (value: number) => void,
  ): Promise<void> {
    if (reducedMotion()) {
      onArrival(collectible.value);
      return;
    }
    if (startDelay > 0) {
      await delay(this.scene, startDelay);
    }
    const flyer = this.scene.add.container(collectible.origin.x, collectible.origin.y).setDepth(93);
    const glow = this.scene.add.circle(0, 0, compact ? 10 : 15, COLORS.sky, compact ? 0.1 : 0.16);
    const icon = this.scene.add
      .image(0, 0, PIECE_TEXTURES[collectible.kind])
      .setDisplaySize(compact ? 18 : 25, compact ? 18 : 25)
      .setAlpha(compact ? 0.82 : 1);
    const value = this.scene.add
      .text(13, -14, `+${collectible.value}`, {
        fontFamily: TYPOGRAPHY.family,
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#f4fbff',
        stroke: '#071a38',
        strokeThickness: 3,
      })
      .setOrigin(0, 0.5)
      .setVisible(!compact);
    flyer.add([glow, icon, value]);
    this.host.add(flyer);
    await this.flyTo(flyer, collectible.origin, destination, MOTION.scoreCollect);
    flyer.destroy();
    onArrival(collectible.value);
  }

  private async flyFish(
    origin: Phaser.Math.Vector2,
    destination: Phaser.Math.Vector2,
    index: number,
    total: number,
  ): Promise<void> {
    await delay(this.scene, 35 + index * 42);
    const spread = total <= 3 ? 20 : 32;
    const from = new Phaser.Math.Vector2(
      origin.x + Phaser.Math.Between(-spread, spread),
      origin.y + Phaser.Math.Between(-9, 14),
    );
    const controlA = new Phaser.Math.Vector2(
      Phaser.Math.Between(64, 133),
      origin.y - Phaser.Math.Between(28, 70),
    );
    const controlB = new Phaser.Math.Vector2(
      Phaser.Math.Between(14, 48),
      Phaser.Math.Between(275, 360),
    );
    const flyer = this.scene.add.container(from.x, from.y).setDepth(96).setAlpha(0).setScale(0.7);
    const glow = this.scene.add.ellipse(0, 0, 31, 18, COLORS.sky, 0.16);
    const fish = this.scene.add.image(0, 0, ASSET_KEYS.score.fish).setDisplaySize(29, 20);
    flyer.add([glow, fish]);
    this.host.add(flyer);

    await new Promise<void>((resolve) => {
      this.scene.tweens.addCounter({
        from: 0,
        to: 1,
        duration: MOTION.scoreCommit + 300 + index * 7,
        ease: 'Sine.InOut',
        onUpdate: (tween) => {
          const progress = tween.getValue() ?? 1;
          const inverse = 1 - progress;
          const x = inverse ** 3 * from.x
            + 3 * inverse ** 2 * progress * controlA.x
            + 3 * inverse * progress ** 2 * controlB.x
            + progress ** 3 * destination.x;
          const y = inverse ** 3 * from.y
            + 3 * inverse ** 2 * progress * controlA.y
            + 3 * inverse * progress ** 2 * controlB.y
            + progress ** 3 * destination.y;
          const dx = 3 * inverse ** 2 * (controlA.x - from.x)
            + 6 * inverse * progress * (controlB.x - controlA.x)
            + 3 * progress ** 2 * (destination.x - controlB.x);
          const dy = 3 * inverse ** 2 * (controlA.y - from.y)
            + 6 * inverse * progress * (controlB.y - controlA.y)
            + 3 * progress ** 2 * (destination.y - controlB.y);
          flyer
            .setPosition(x, y)
            .setRotation(Math.atan2(dy, dx))
            .setAlpha(progress < 0.08 ? progress / 0.08 : 1)
            .setScale(0.7 + Math.sin(progress * Math.PI) * 0.18);
        },
        onComplete: () => {
          flyer.destroy();
          resolve();
        },
      });
    });
  }

  private async flyTo(
    target: FlightTarget,
    from: Phaser.Math.Vector2,
    to: Phaser.Math.Vector2,
    duration: number,
  ): Promise<void> {
    const control = new Phaser.Math.Vector2((from.x + to.x) / 2 + 24, Math.min(from.y, to.y) - 48);
    await new Promise<void>((resolve) => {
      this.scene.tweens.addCounter({
        from: 0,
        to: 1,
        duration,
        ease: 'Cubic.InOut',
        onUpdate: (tween) => {
          const progress = tween.getValue() ?? 1;
          const inverse = 1 - progress;
          target.setPosition(
            inverse * inverse * from.x + 2 * inverse * progress * control.x + progress * progress * to.x,
            inverse * inverse * from.y + 2 * inverse * progress * control.y + progress * progress * to.y,
          );
          target.setAlpha(1 - progress * 0.18).setScale(1 - progress * 0.18);
        },
        onComplete: () => resolve(),
      });
    });
  }
}
