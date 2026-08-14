import Phaser from 'phaser';

import type { ShopPurchaseAvailability } from '../../application/GameSession';
import type { SkillDefinition } from '../../domain/shop/skillCatalog';
import { ASSET_KEYS, SKILL_TEXTURES } from '../assets/assetCatalog';
import { ActionButton } from './ActionButton';
import { COLORS, TYPOGRAPHY } from '../theme/tokens';

export class ShopOfferRow extends Phaser.GameObjects.Container {
  private readonly action: ActionButton;
  private readonly coin: Phaser.GameObjects.Image;
  private readonly offerCost: number;
  private purchased = false;

  public constructor(
    scene: Phaser.Scene,
    y: number,
    skill: SkillDefinition,
    index: number,
    onBuy: (skill: SkillDefinition) => boolean,
  ) {
    super(scene, 0, y);
    this.offerCost = skill.cost;
    const surface = scene.add.graphics();
    surface.fillStyle(index % 2 === 0 ? 0x102f61 : 0x173566, 0.8);
    surface.fillRoundedRect(18, -56, 354, 112, 20);
    surface.fillStyle(skill.color, 0.78);
    surface.fillRoundedRect(18, -56, 5, 112, 3);
    surface.fillStyle(skill.color, 0.16);
    surface.fillCircle(61, 0, 35);
    const icon = scene.add.image(61, -2, SKILL_TEXTURES[skill.id]).setDisplaySize(62, 62);
    const name = scene.add.text(105, -27, skill.name, {
      fontFamily: TYPOGRAPHY.family,
      fontSize: '17px',
      fontStyle: 'bold',
      color: '#fff7e4',
    });
    const effect = scene.add
      .text(105, 10, skill.preview, {
        fontFamily: TYPOGRAPHY.family,
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#b9d0ec',
        wordWrap: { width: 166, useAdvancedWrap: true },
      })
      .setOrigin(0, 0.5);
    this.action = new ActionButton(scene, 322, 4, {
      width: 92,
      height: 36,
      label: `  ${skill.cost}`,
      color: COLORS.success,
      fontSize: 13,
      onPress: () => {
        if (this.purchased || !onBuy(skill)) {
          this.scene.tweens.add({ targets: this, x: { from: -3, to: 3 }, yoyo: true, repeat: 2, duration: 45 });
          return;
        }
        this.purchased = true;
        this.action.setLabel('已购买').setEnabled(false);
        this.scene.tweens.add({ targets: this, scale: { from: 1.02, to: 1 }, duration: 180, ease: 'Back.Out' });
      },
    });
    this.coin = scene.add.image(294, 4, ASSET_KEYS.coin).setDisplaySize(17, 17).setDepth(4);
    this.add([surface, icon, name, effect, this.action, this.coin]);
    scene.add.existing(this);
  }

  public updateAvailability(availability: ShopPurchaseAvailability): void {
    if (this.purchased) {
      return;
    }
    if (availability.canBuy) {
      this.coin.setVisible(true);
      this.action.setLabel(`  ${this.offerCost}`).setEnabled(true);
      return;
    }

    const label = availability.reason === 'insufficient-coins'
      ? `差 ${availability.missingCoins ?? 0}`
      : availability.reason === 'skill-slots-full'
        ? '槽位已满'
        : availability.reason === 'already-owned'
          ? '已拥有'
          : '不可购买';
    this.coin.setVisible(availability.reason === 'insufficient-coins');
    this.action.setLabel(label).setEnabled(false);
  }
}
