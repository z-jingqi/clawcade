import Phaser from 'phaser';

import type { RunSnapshot } from '../../domain/run/RunState';
import { reducedMotion } from '../animation/motion';
import { ASSET_KEYS } from '../assets/assetCatalog';
import { CatAvatar } from '../components/CatAvatar';
import { MovesBadge, StageBadge } from '../components/HudStatusBadges';
import { COLORS, TYPOGRAPHY } from '../theme/tokens';

export class HudView extends Phaser.GameObjects.Container {
  private readonly fishText: Phaser.GameObjects.Text;
  private readonly fishIcon: Phaser.GameObjects.Image;
  private readonly coinsText: Phaser.GameObjects.Text;
  private readonly coinIcon: Phaser.GameObjects.Image;
  private readonly progressFill: Phaser.GameObjects.Graphics;
  private readonly modifierText: Phaser.GameObjects.Text;
  private readonly stageBadge: StageBadge;
  private readonly movesBadge: MovesBadge;
  private readonly cat: CatAvatar;
  private lastSnapshot: RunSnapshot;
  private shownScore = 0;

  public constructor(scene: Phaser.Scene, snapshot: RunSnapshot) {
    super(scene, 0, 0);
    this.lastSnapshot = snapshot;
    this.shownScore = snapshot.stageScore;
    const ambient = scene.add.graphics();
    ambient.fillStyle(COLORS.sky, 0.08);
    ambient.fillCircle(195, 90, 122);
    ambient.fillStyle(COLORS.lavender, 0.05);
    ambient.fillCircle(250, 85, 84);

    this.stageBadge = new StageBadge(scene, 16, 16);
    const fishSurface = scene.add.graphics();
    fishSurface.fillStyle(COLORS.sky, 0.14);
    fishSurface.fillCircle(35, 165, 17);
    fishSurface.lineStyle(1, COLORS.sky, 0.3);
    fishSurface.strokeCircle(35, 165, 15.5);
    this.fishIcon = scene.add
      .image(35, 165, ASSET_KEYS.score.fish)
      .setDisplaySize(31, 21);
    this.fishText = scene.add.text(55, 157, '', {
      fontFamily: TYPOGRAPHY.family,
      fontSize: '17px',
      fontStyle: 'bold',
      color: '#fff8df',
    });
    this.movesBadge = new MovesBadge(scene, 308, 14);
    this.coinsText = scene.add
      .text(368, 127, '', {
        fontFamily: TYPOGRAPHY.family,
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#fff4cf',
      })
      .setOrigin(1, 0.5);
    this.coinIcon = scene.add.image(325, 127, ASSET_KEYS.coin).setDisplaySize(16, 16);
    this.progressFill = scene.add.graphics();
    this.modifierText = scene.add
      .text(195, 202, '', {
        fontFamily: TYPOGRAPHY.family,
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#ffe77f',
        backgroundColor: '#173463',
        padding: { x: 9, y: 4 },
      })
      .setOrigin(0.5)
      .setVisible(false);
    this.cat = new CatAvatar(scene, 195, 104, snapshot.catId, 1.08);
    this.add([
      ambient,
      this.cat,
      this.stageBadge,
      this.progressFill,
      fishSurface,
      this.fishIcon,
      this.fishText,
      this.movesBadge,
      this.coinIcon,
      this.coinsText,
      this.modifierText,
    ]);
    this.redraw(snapshot);
    scene.add.existing(this);
  }

  public update(snapshot: RunSnapshot, animate = true): void {
    this.lastSnapshot = snapshot;
    if (!animate) {
      this.shownScore = snapshot.stageScore;
      this.redraw(snapshot);
      return;
    }
    const counter = { value: this.shownScore };
    this.scene.tweens.addCounter({
      from: this.shownScore,
      to: snapshot.stageScore,
      duration: Math.min(700, 240 + Math.abs(snapshot.stageScore - this.shownScore) * 0.55),
      ease: 'Cubic.Out',
      onUpdate: (tween) => {
        counter.value = tween.getValue() ?? snapshot.stageScore;
        this.shownScore = Math.round(counter.value);
        this.redraw({ ...snapshot, stageScore: this.shownScore });
      },
      onComplete: () => {
        this.shownScore = snapshot.stageScore;
        this.redraw(snapshot);
      },
    });
  }

  public async addScore(amount: number): Promise<void> {
    const destination = this.shownScore + amount;
    if (amount <= 0 || reducedMotion()) {
      this.shownScore = destination;
      this.redrawScore(this.shownScore, this.lastSnapshot.target, this.lastSnapshot.movesRemaining);
      return;
    }
    await new Promise<void>((resolve) => {
      this.scene.tweens.addCounter({
        from: this.shownScore,
        to: destination,
        duration: Math.min(420, 210 + amount * 0.34),
        ease: 'Cubic.Out',
        onUpdate: (tween) => {
          this.shownScore = Math.round(tween.getValue() ?? destination);
          this.redrawScore(this.shownScore, this.lastSnapshot.target, this.lastSnapshot.movesRemaining);
        },
        onComplete: () => {
          this.shownScore = destination;
          this.redrawScore(this.shownScore, this.lastSnapshot.target, this.lastSnapshot.movesRemaining);
          this.pulseScore();
          resolve();
        },
      });
    });
  }

  public react(comboDepth: number): void {
    this.cat.react(Math.min(1.55, 0.9 + comboDepth * 0.12));
  }

  private redraw(snapshot: RunSnapshot): void {
    this.stageBadge.updateStage(snapshot.stage);
    this.movesBadge.updateMoves(snapshot.movesRemaining);
    this.coinsText.setText(`${snapshot.coins}`);
    this.modifierText
      .setText(snapshot.modifier?.name ?? '')
      .setVisible(Boolean(snapshot.modifier));

    this.redrawScore(snapshot.stageScore, snapshot.target, snapshot.movesRemaining);
  }

  private redrawScore(score: number, target: number, movesRemaining: number): void {
    this.fishText.setText(`${score.toLocaleString()} / ${target.toLocaleString()}`);
    this.progressFill.clear();
    this.progressFill.fillStyle(0x395278, 0.62);
    this.progressFill.fillRoundedRect(20, 188, 350, 7, 4);
    this.progressFill.fillStyle(movesRemaining <= 2 ? COLORS.coral : COLORS.sky, 1);
    this.progressFill.fillRoundedRect(
      20,
      188,
      Math.max(5, 350 * Math.min(1, score / target)),
      7,
      4,
    );
  }

  private pulseScore(): void {
    this.scene.tweens.killTweensOf([this.fishIcon, this.fishText]);
    const iconScaleX = this.fishIcon.scaleX;
    const iconScaleY = this.fishIcon.scaleY;
    this.fishIcon.setScale(iconScaleX * 1.14, iconScaleY * 1.14);
    this.fishText.setScale(1.1);
    this.scene.tweens.add({
      targets: this.fishIcon,
      scaleX: iconScaleX,
      scaleY: iconScaleY,
      duration: 170,
      ease: 'Back.Out',
    });
    this.scene.tweens.add({
      targets: this.fishText,
      scale: 1,
      duration: 170,
      ease: 'Back.Out',
    });
  }
}
