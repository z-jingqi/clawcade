import Phaser from 'phaser';

import type { SkillDefinition } from '../../domain/shop/skillCatalog';
import { SKILL_TEXTURES } from '../assets/assetCatalog';
import { COLORS, TYPOGRAPHY } from '../theme/tokens';

export class SkillEffectPopover extends Phaser.GameObjects.Container {
  private readonly surface: Phaser.GameObjects.Graphics;
  private readonly icon: Phaser.GameObjects.Image;
  private readonly nameText: Phaser.GameObjects.Text;
  private readonly effectText: Phaser.GameObjects.Text;

  public constructor(scene: Phaser.Scene) {
    super(scene, 0, 0);
    this.surface = scene.add.graphics();
    this.icon = scene.add.image(45, 668, SKILL_TEXTURES['soft-feathers']).setDisplaySize(34, 34);
    this.nameText = scene.add.text(71, 654, '', {
      fontFamily: TYPOGRAPHY.family,
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#fff8e8',
    });
    this.effectText = scene.add.text(71, 673, '', {
      fontFamily: TYPOGRAPHY.family,
      fontSize: '11px',
      fontStyle: 'bold',
      color: '#a9c0df',
      wordWrap: { width: 278, useAdvancedWrap: true },
    });
    this.add([this.surface, this.icon, this.nameText, this.effectText]);
    this.setVisible(false);
    scene.add.existing(this);
  }

  public showSkill(skill: SkillDefinition): void {
    this.surface.clear();
    this.surface.fillStyle(COLORS.deepNavy, 0.9);
    this.surface.fillRoundedRect(18, 642, 354, 54, 17);
    this.surface.lineStyle(1, skill.color, 0.34);
    this.surface.strokeRoundedRect(18.5, 642.5, 353, 53, 17);
    this.surface.fillStyle(skill.color, 0.9);
    this.surface.fillRoundedRect(18, 654, 4, 30, 2);
    this.surface.fillStyle(skill.color, 0.14);
    this.surface.fillCircle(45, 668, 21);
    this.icon.setTexture(SKILL_TEXTURES[skill.id]);
    this.nameText.setText(skill.name);
    this.effectText.setText(skill.description);
    this.setVisible(true).setAlpha(0).setY(5);
    this.scene.tweens.killTweensOf(this);
    this.scene.tweens.add({
      targets: this,
      alpha: 1,
      y: 0,
      duration: 140,
      ease: 'Cubic.Out',
    });
  }

  public hide(): void {
    this.scene.tweens.killTweensOf(this);
    this.setVisible(false).setAlpha(1).setY(0);
  }
}
