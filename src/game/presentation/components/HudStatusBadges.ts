import Phaser from 'phaser';

import { STARTING_MOVES } from '../../config/gameBalance';
import { COLORS, TYPOGRAPHY } from '../theme/tokens';

export class StageBadge extends Phaser.GameObjects.Container {
  private readonly stageNumber: Phaser.GameObjects.Text;
  private readonly progress: Phaser.GameObjects.Graphics;

  public constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);
    const surface = scene.add.graphics();
    surface.fillStyle(COLORS.deepNavy, 0.76);
    surface.fillRoundedRect(0, 0, 108, 58, 18);
    surface.lineStyle(1, COLORS.sky, 0.24);
    surface.strokeRoundedRect(0.5, 0.5, 107, 57, 18);
    surface.fillStyle(COLORS.sky, 0.92);
    surface.fillRoundedRect(0, 13, 4, 32, 2);

    this.stageNumber = scene.add
      .text(88, 23, '', {
        fontFamily: TYPOGRAPHY.family,
        fontSize: '29px',
        fontStyle: 'bold',
        color: '#fff8e8',
      })
      .setOrigin(1, 0.5);
    this.progress = scene.add.graphics();
    this.add([surface, this.stageNumber, this.progress]);
    scene.add.existing(this);
  }

  public updateStage(stage: number): void {
    this.stageNumber.setText(`${stage}`);
    this.progress.clear();
    const active = (Math.max(1, stage) - 1) % 5;
    for (let index = 0; index < 5; index += 1) {
      this.progress.fillStyle(index <= active ? COLORS.yellow : 0x60789d, index <= active ? 1 : 0.42);
      this.progress.fillCircle(16 + index * 12, 45, index === active ? 3.2 : 2.4);
    }
  }
}

export class MovesBadge extends Phaser.GameObjects.Container {
  private readonly surface: Phaser.GameObjects.Graphics;
  private readonly movesText: Phaser.GameObjects.Text;

  public constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);
    this.surface = scene.add.graphics();
    this.movesText = scene.add
      .text(33, 33, '', {
        fontFamily: TYPOGRAPHY.family,
        fontSize: '29px',
        fontStyle: 'bold',
        color: '#fff8eb',
      })
      .setOrigin(0.5);
    this.add([this.surface, this.movesText]);
    scene.add.existing(this);
  }

  public updateMoves(moves: number): void {
    const danger = moves <= 2;
    const accent = danger ? COLORS.danger : COLORS.sky;
    this.surface.clear();
    this.surface.fillStyle(danger ? 0x54253e : COLORS.deepNavy, 0.82);
    this.surface.fillRoundedRect(0, 0, 66, 66, 22);
    this.surface.lineStyle(1, accent, 0.28);
    this.surface.strokeRoundedRect(0.5, 0.5, 65, 65, 22);
    this.surface.lineStyle(4, 0x375477, 0.72);
    this.surface.beginPath();
    this.surface.arc(33, 33, 23, -Math.PI / 2, Math.PI * 1.5, false);
    this.surface.strokePath();
    this.surface.lineStyle(4, accent, 1);
    this.surface.beginPath();
    this.surface.arc(
      33,
      33,
      23,
      -Math.PI / 2,
      -Math.PI / 2 + Math.PI * 2 * Math.min(1, moves / STARTING_MOVES),
      false,
    );
    this.surface.strokePath();
    this.movesText
      .setText(`${moves}`)
      .setFontSize(moves <= 5 ? 27 : 29)
      .setColor(danger ? '#ff8a91' : '#fff8eb');
  }
}
