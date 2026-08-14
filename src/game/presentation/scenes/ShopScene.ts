import Phaser from 'phaser';

import type { GameSession } from '../../application/GameSession';
import { modifierForStage, nextModifierStage } from '../../domain/run/stageModifiers';
import type { SkillDefinition } from '../../domain/shop/skillCatalog';
import { ASSET_KEYS, SKILL_TEXTURES } from '../assets/assetCatalog';
import { ActionButton } from '../components/ActionButton';
import { ShopOfferRow } from '../components/ShopOfferRow';
import { COLORS, TYPOGRAPHY } from '../theme/tokens';
import { drawSceneBackground } from '../theme/sceneBackground';

interface ShopSceneData {
  readonly session: GameSession;
}

export class ShopScene extends Phaser.Scene {
  private session!: GameSession;
  private readonly rows: ShopOfferRow[] = [];
  private coinsText!: Phaser.GameObjects.Text;
  private capacityText!: Phaser.GameObjects.Text;
  private rerollButton!: ActionButton;

  public constructor() {
    super('ShopScene');
  }

  public init(data: ShopSceneData): void {
    this.session = data.session;
  }

  public create(): void {
    drawSceneBackground(this);
    this.add
      .text(24, 42, '猫猫商店', {
        fontFamily: TYPOGRAPHY.family,
        fontSize: '30px',
        fontStyle: 'bold',
        color: '#fff7dd',
      })
      .setOrigin(0, 0.5);
    this.coinsText = this.add
      .text(366, 34, '', {
        fontFamily: TYPOGRAPHY.family,
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#ffe483',
      })
      .setOrigin(1, 0.5);
    this.add.image(315, 34, ASSET_KEYS.coin).setDisplaySize(19, 19);
    this.capacityText = this.add
      .text(366, 65, '', {
        fontFamily: TYPOGRAPHY.family,
        fontSize: '12px',
        color: '#adc1de',
      })
      .setOrigin(1, 0.5);
    this.session.openShop();
    this.rebuildOffers();
    this.rerollButton = new ActionButton(this, 97, 726, {
      width: 150,
      height: 50,
      label: `刷新 · ${this.session.rerollCost()}`,
      color: COLORS.lavender,
      textColor: '#ffffff',
      fontSize: 15,
      onPress: () => this.reroll(),
    });
    new ActionButton(this, 287, 726, {
      width: 168,
      height: 50,
      label: '跳过商店  ›',
      color: COLORS.yellow,
      fontSize: 16,
      onPress: () => this.continueRun(),
    });
    this.drawNextStagePreview();
    this.updateHeader();
    this.cameras.main.fadeIn(180, 7, 26, 56);
  }

  private rebuildOffers(): void {
    this.rows.splice(0).forEach((row) => row.destroy());
    this.session.getShopOffers().forEach((skill, index) => {
      const row = new ShopOfferRow(this, 160 + index * 142, skill, index, (offer) => this.buy(offer));
      row.setAlpha(0).setY(row.y + 18);
      this.tweens.add({
        targets: row,
        alpha: 1,
        y: row.y - 18,
        duration: 300,
        delay: index * 55,
        ease: 'Cubic.Out',
      });
      this.rows.push(row);
    });
    this.updateAffordability();
  }

  private buy(skill: SkillDefinition): boolean {
    const bought = this.session.buySkill(skill.id);
    if (bought) {
      this.updateHeader();
      this.updateAffordability();
    }
    return bought;
  }

  private reroll(): void {
    if (!this.session.rerollShop()) {
      this.cameras.main.shake(90, 0.003);
      return;
    }
    this.rebuildOffers();
    this.updateHeader();
  }

  private continueRun(): void {
    this.session.beginNextStage();
    const next = this.session.snapshot();
    if (next.modifier) {
      this.scene.start('SpecialRuleScene', { session: this.session });
    } else {
      this.scene.start('GameScene', { session: this.session });
    }
  }

  private updateHeader(): void {
    const snapshot = this.session.snapshot();
    this.coinsText.setText(`${snapshot.coins}`);
    this.capacityText.setText(`技能容量  ${snapshot.skills.length}/${snapshot.skillSlots}`);
    this.rerollButton
      .setLabel(`刷新 · ${this.session.rerollCost()}`)
      .setEnabled(snapshot.coins >= this.session.rerollCost());
  }

  private updateAffordability(): void {
    this.rows.forEach((row, index) => {
      const offer = this.session.getShopOffers()[index];
      if (offer) {
        row.updateAvailability(this.session.skillPurchaseAvailability(offer.id));
      }
    });
  }

  private drawNextStagePreview(): void {
    const stage = nextModifierStage(this.session.snapshot().stage);
    const modifier = modifierForStage(stage);
    const surface = this.add.graphics();
    surface.fillStyle(COLORS.deepNavy, 0.68);
    surface.fillRoundedRect(18, 776, 354, 50, 16);
    const modifierTexture = modifier?.id === 'demolition-time'
      ? 'special-blast'
      : modifier?.id === 'combo-fever'
        ? SKILL_TEXTURES['wild-play']
        : 'special-super';
    this.add.image(39, 800, modifierTexture).setDisplaySize(30, 30);
    this.add.text(59, 790, `下一特殊阶段：${modifier?.name ?? ''}`, {
      fontFamily: TYPOGRAPHY.family,
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#e8f1ff',
    });
    this.add.text(59, 809, `阶段 ${stage} · ${modifier?.description ?? ''}`, {
      fontFamily: TYPOGRAPHY.family,
      fontSize: '10px',
      color: '#8fa8ca',
    });
  }
}
