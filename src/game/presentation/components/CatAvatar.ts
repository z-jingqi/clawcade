import Phaser from 'phaser';

import type { CatId } from '../../domain/types';
import { CAT_TEXTURES } from '../assets/assetCatalog';

export class CatAvatar extends Phaser.GameObjects.Container {
  private readonly sprite: Phaser.GameObjects.Image;
  private reactionTween?: Phaser.Tweens.Tween;

  public constructor(scene: Phaser.Scene, x: number, y: number, catId: CatId, scale = 1) {
    super(scene, x, y);
    this.sprite = scene.add.image(0, 0, CAT_TEXTURES[catId]).setDisplaySize(104, 104);
    this.add(this.sprite);
    this.setScale(scale);
    scene.add.existing(this);
  }

  public react(intensity = 1): void {
    this.reactionTween?.stop();
    const baseY = this.y;
    const baseScaleX = this.scaleX;
    const baseScaleY = this.scaleY;
    this.reactionTween = this.scene.tweens.add({
      targets: this,
      y: baseY - 8 * intensity,
      scaleX: baseScaleX * 1.055,
      scaleY: baseScaleY * 0.945,
      angle: { from: -1.5 * intensity, to: 1.5 * intensity },
      yoyo: true,
      duration: 135,
      ease: 'Back.Out',
      onComplete: () => this.setPosition(this.x, baseY).setScale(baseScaleX, baseScaleY).setAngle(0),
    });
  }
}
