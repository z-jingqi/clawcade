import Phaser from 'phaser';

import { GameSession } from '../../application/GameSession';
import type { CatId } from '../../domain/types';
import { ActionButton } from '../components/ActionButton';
import { CatAvatar } from '../components/CatAvatar';
import { COLORS, TYPOGRAPHY } from '../theme/tokens';
import { drawSceneBackground } from '../theme/sceneBackground';

interface CatChoice {
  readonly id: CatId;
  readonly name: string;
  readonly role: string;
  readonly description: string;
}

const CATS: readonly CatChoice[] = [
  { id: 'orange', name: '橘猫', role: '养成', description: '不断养贵羽毛，擅长长期投资。' },
  { id: 'tuxedo', name: '黑猫', role: '爆发', description: '围绕铃铛和特殊棋制造高额收割。' },
  { id: 'calico', name: '三花', role: '连锁', description: '追逐 Combo，让棋盘越玩越热闹。' },
];

export class MenuScene extends Phaser.Scene {
  private selectedCat: CatId = 'orange';
  private selection?: Phaser.GameObjects.Graphics;
  private description?: Phaser.GameObjects.Text;

  public constructor() {
    super('MenuScene');
  }

  public create(): void {
    drawSceneBackground(this);
    this.add
      .text(195, 72, 'Clawcade', {
        fontFamily: TYPOGRAPHY.family,
        fontSize: '42px',
        fontStyle: 'bold',
        color: '#fff7df',
      })
      .setOrigin(0.5);
    this.add
      .text(195, 120, '把这一局的棋盘，养成独一无二的机器。', {
        fontFamily: TYPOGRAPHY.family,
        fontSize: '14px',
        color: '#9eb6d7',
      })
      .setOrigin(0.5);

    this.selection = this.add.graphics().setDepth(0);
    CATS.forEach((cat, index) => this.createCatChoice(cat, 78 + index * 117, 265));
    this.description = this.add
      .text(195, 395, '', {
        fontFamily: TYPOGRAPHY.family,
        fontSize: '16px',
        fontStyle: 'bold',
        align: 'center',
        color: '#f4f8ff',
        wordWrap: { width: 310 },
      })
      .setOrigin(0.5);
    this.drawSelection();

    const featureSurface = this.add.graphics();
    featureSurface.fillStyle(COLORS.deepNavy, 0.56);
    featureSurface.fillRoundedRect(28, 455, 334, 112, 24);
    const features = [
      ['20', '每阶段步数'],
      ['5', '商店商品'],
      ['∞', '挑战阶段'],
    ];
    features.forEach(([value, label], index) => {
      const x = 83 + index * 112;
      this.add
        .text(x, 490, value ?? '', {
          fontFamily: TYPOGRAPHY.family,
          fontSize: '25px',
          fontStyle: 'bold',
          color: index === 1 ? '#ffcf4d' : '#72d5ff',
        })
        .setOrigin(0.5);
      this.add
        .text(x, 533, label ?? '', {
          fontFamily: TYPOGRAPHY.family,
          fontSize: '11px',
          color: '#9db2d2',
        })
        .setOrigin(0.5);
    });

    new ActionButton(this, 195, 660, {
      width: 286,
      height: 62,
      label: '开始养猫',
      color: COLORS.yellow,
      fontSize: 21,
      onPress: () => this.startRun(),
    });
  }

  private createCatChoice(cat: CatChoice, x: number, y: number): void {
    const avatar = new CatAvatar(this, x, y - 4, cat.id, 0.64);
    const hit = this.add.zone(x, y, 104, 150).setInteractive({ useHandCursor: true });
    const label = this.add
      .text(x, y + 72, `${cat.name}\n${cat.role}`, {
        fontFamily: TYPOGRAPHY.family,
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#dce9fa',
        align: 'center',
      })
      .setOrigin(0.5);
    hit.on('pointerup', () => {
      this.selectedCat = cat.id;
      this.drawSelection();
      avatar.react(0.8);
    });
    label.setDepth(2);
    avatar.setDepth(2);
  }

  private drawSelection(): void {
    const index = CATS.findIndex(({ id }) => id === this.selectedCat);
    const cat = CATS[index] ?? CATS[0];
    const x = 78 + Math.max(0, index) * 117;
    this.selection?.clear();
    this.selection?.fillStyle(COLORS.sky, 0.16);
    this.selection?.fillCircle(x, 261, 54);
    this.description?.setText(`${cat?.name} · ${cat?.role}\n${cat?.description}`);
  }

  private startRun(): void {
    const session = new GameSession(this.selectedCat);
    this.registry.set('session', session);
    this.scene.start('GameScene', { session });
  }
}
