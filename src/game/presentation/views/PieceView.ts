import Phaser from 'phaser';

import type { Piece } from '../../domain/types';
import { PIECE_TEXTURES, SPECIAL_TEXTURES } from '../assets/assetCatalog';
import { COLORS, TYPOGRAPHY } from '../theme/tokens';

export class PieceView extends Phaser.GameObjects.Container {
  public readonly pieceId: string;
  private piece: Piece;
  private readonly selectionGlow: Phaser.GameObjects.Graphics;
  private readonly content: Phaser.GameObjects.Container;
  private readonly art: Phaser.GameObjects.Image;
  private readonly specialMotion: Phaser.GameObjects.Container;
  private readonly specialArt: Phaser.GameObjects.Image;
  private readonly specialAura: Phaser.GameObjects.Graphics;
  private readonly stars: Phaser.GameObjects.Text;
  private specialTween?: Phaser.Tweens.Tween;

  public constructor(scene: Phaser.Scene, piece: Piece, x: number, y: number) {
    super(scene, x, y);
    this.pieceId = piece.id;
    this.piece = { ...piece };
    this.selectionGlow = scene.add.graphics();
    this.content = scene.add.container(0, 0);
    this.art = scene.add.image(0, 0, PIECE_TEXTURES[piece.kind]).setDisplaySize(42, 42);
    this.specialMotion = scene.add.container(0, 0).setVisible(false);
    this.specialAura = scene.add.graphics();
    this.specialArt = scene.add.image(0, 0, SPECIAL_TEXTURES.blast).setDisplaySize(42, 42).setVisible(false);
    this.specialMotion.add([this.specialAura, this.specialArt]);
    this.stars = scene.add
      .text(0, 15, '', {
        fontFamily: TYPOGRAPHY.family,
        fontSize: '9px',
        fontStyle: 'bold',
        color: '#fff4a8',
        stroke: '#513900',
        strokeThickness: 2,
      })
      .setOrigin(0.5);
    this.content.add([this.art, this.specialMotion, this.stars]);
    this.add([this.selectionGlow, this.content]);
    this.setSize(44, 44);
    this.redraw();
    scene.add.existing(this);
  }

  public updatePiece(piece: Piece): void {
    this.piece = { ...piece };
    this.redraw();
  }

  public setSelected(selected: boolean): void {
    this.selectionGlow.clear();
    if (selected) {
      this.selectionGlow.fillStyle(COLORS.sky, 0.24);
      this.selectionGlow.fillCircle(0, 0, 23);
      this.selectionGlow.lineStyle(2, COLORS.sky, 0.92);
      this.selectionGlow.strokeCircle(0, 0, 22);
    }
    this.scene.tweens.add({
      targets: this,
      scale: selected ? 1.1 : 1,
      duration: 90,
      ease: 'Sine.Out',
    });
  }

  public setDragPreview(deltaX: number, deltaY: number): void {
    this.scene.tweens.killTweensOf(this.content);
    this.parentContainer?.bringToTop(this);
    this.setDepth(50);
    this.content.setPosition(deltaX, deltaY).setScale(1.04);
  }

  public setSwapPreview(deltaX: number, deltaY: number): void {
    this.scene.tweens.killTweensOf(this.content);
    this.setDepth(40);
    this.scene.tweens.add({
      targets: this.content,
      x: deltaX,
      y: deltaY,
      scale: 0.96,
      duration: 90,
      ease: 'Sine.Out',
    });
  }

  public resetDragPreview(animate = true, duration = 80, ease = 'Quad.Out'): void {
    this.scene.tweens.killTweensOf(this.content);
    this.setDepth(1);
    if (!animate) {
      this.content.setPosition(0, 0).setScale(1);
      return;
    }
    this.scene.tweens.add({
      targets: this.content,
      x: 0,
      y: 0,
      scale: 1,
      duration,
      ease,
    });
  }

  public setPairGlow(enabled: boolean): void {
    if (!this.piece.special) {
      return;
    }
    this.specialMotion.setAlpha(enabled ? 1 : 0.86);
  }

  public snapshot(): Piece {
    return { ...this.piece };
  }

  public override destroy(fromScene?: boolean): void {
    this.scene.tweens.killTweensOf(this.content);
    this.specialTween?.stop();
    this.specialTween = undefined;
    super.destroy(fromScene);
  }

  private redraw(): void {
    this.art.setTexture(PIECE_TEXTURES[this.piece.kind]).setVisible(!this.piece.special);
    this.specialMotion.setVisible(Boolean(this.piece.special));
    this.specialArt.setVisible(Boolean(this.piece.special));

    this.specialTween?.stop();
    this.specialTween = undefined;
    this.specialMotion.setScale(1).setAngle(0).setAlpha(1);
    this.specialAura.clear();
    if (this.piece.special) {
      this.specialArt.setTexture(SPECIAL_TEXTURES[this.piece.special]).setAlpha(0.9);
      this.specialAura.lineStyle(
        this.piece.special === 'super' ? 2 : 1.5,
        this.piece.special === 'super' ? COLORS.yellow : COLORS.sky,
        0.72,
      );
      this.specialAura.strokeCircle(0, 0, 20);
      this.specialTween = this.scene.tweens.add({
        targets: this.specialMotion,
        scale: { from: 0.92, to: 1.08 },
        alpha: { from: 0.78, to: 1 },
        angle: this.piece.special === 'super' ? { from: -2, to: 2 } : 0,
        duration: 900,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.InOut',
      });
    } else {
      this.specialMotion.setVisible(false);
    }

    this.stars.setText(this.piece.rank > 0 ? '★'.repeat(this.piece.rank) : '');
    this.stars.setVisible(this.piece.rank > 0).setDepth(10);
  }
}
