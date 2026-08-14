import Phaser from 'phaser';

import type { GameSession } from '../../application/GameSession';
import type { SettlementSummary } from '../../domain/run/RunState';
import { ASSET_KEYS } from '../assets/assetCatalog';
import { ActionButton } from '../components/ActionButton';
import { CatAvatar } from '../components/CatAvatar';
import { COLORS, TYPOGRAPHY } from '../theme/tokens';
import { drawSceneBackground } from '../theme/sceneBackground';

interface SettlementSceneData {
  readonly session: GameSession;
  readonly summary: SettlementSummary;
}

export class SettlementScene extends Phaser.Scene {
  private session!: GameSession;
  private summary!: SettlementSummary;

  public constructor() {
    super('SettlementScene');
  }

  public init(data: SettlementSceneData): void {
    this.session = data.session;
    this.summary = data.summary;
  }

  public create(): void {
    if (!this.scene.isActive('GameScene')) {
      drawSceneBackground(this);
    }
    this.add.rectangle(195, 422, 390, 844, 0x020a18, 0.76);
    const modal = this.add.container(195, 438).setScale(0.84).setAlpha(0);
    const surface = this.add.graphics();
    surface.fillStyle(COLORS.coralDark, 0.38);
    surface.fillRoundedRect(-164, -252, 328, 520, 34);
    surface.fillStyle(COLORS.coral, 1);
    surface.fillRoundedRect(-164, -260, 328, 520, 34);
    surface.fillStyle(0xffffff, 0.08);
    surface.fillCircle(-80, -180, 90);

    const cat = new CatAvatar(this, 0, -188, this.session.snapshot().catId, 1.04);
    const title = this.add
      .text(0, -96, `阶段 ${this.summary.stage} 完成`, {
        fontFamily: TYPOGRAPHY.family,
        fontSize: '31px',
        fontStyle: 'bold',
        color: '#fff7dc',
      })
      .setOrigin(0.5);
    const rows = [
      ['本阶段得分', this.summary.score.toLocaleString()],
      ['剩余步数奖励', `+${this.summary.efficiencyReward}`],
      ['超额完成奖励', `+${this.summary.overkillReward}`],
    ];
    const rowObjects: Phaser.GameObjects.GameObject[] = [];
    rows.forEach(([label, value], index) => {
      const y = -30 + index * 55;
      const band = this.add.graphics();
      band.fillStyle(0xa82436, 0.36);
      band.fillRoundedRect(-138, y - 20, 276, 43, 13);
      const left = this.add
        .text(-118, y, label ?? '', {
          fontFamily: TYPOGRAPHY.family,
          fontSize: '14px',
          fontStyle: 'bold',
          color: '#ffe6d2',
        })
        .setOrigin(0, 0.5);
      const right = this.add
        .text(118, y, value ?? '', {
          fontFamily: TYPOGRAPHY.family,
          fontSize: '17px',
          fontStyle: 'bold',
          color: '#fff8dd',
        })
        .setOrigin(1, 0.5);
      rowObjects.push(band, left, right);
    });
    const reward = this.add
      .text(0, 151, `获得金币      ${this.summary.totalReward}`, {
        fontFamily: TYPOGRAPHY.family,
        fontSize: '24px',
        fontStyle: 'bold',
        color: '#fff1b8',
      })
      .setOrigin(0.5);
    const coin = this.add.image(19, 151, ASSET_KEYS.coin).setDisplaySize(25, 25);
    const button = new ActionButton(this, 0, 215, {
      width: 270,
      height: 58,
      label: '进入猫猫商店',
      color: COLORS.yellow,
      fontSize: 19,
      onPress: () => {
        this.scene.stop('GameScene');
        this.scene.start('ShopScene', { session: this.session });
      },
    });
    modal.add([surface, cat, title, ...rowObjects, reward, coin, button]);

    this.tweens.add({ targets: modal, scale: 1, alpha: 1, duration: 390, ease: 'Back.Out' });
    this.time.delayedCall(190, () => cat.react(1.4));
  }
}
