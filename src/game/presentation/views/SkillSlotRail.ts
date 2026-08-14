import Phaser from 'phaser';

import type { RunSnapshot } from '../../domain/run/RunState';
import { skillById } from '../../domain/shop/skillCatalog';
import type { SkillId } from '../../domain/types';
import { SKILL_TEXTURES } from '../assets/assetCatalog';
import { SkillEffectPopover } from '../components/SkillEffectPopover';
import { COLORS } from '../theme/tokens';

const SLOT_Y = 731;

export class SkillSlotRail extends Phaser.GameObjects.Container {
  private readonly slots: Array<{
    readonly surface: Phaser.GameObjects.Graphics;
    readonly x: number;
    readonly skillId?: SkillId;
  }> = [];
  private selectedSkillId?: SkillId;
  private popover?: SkillEffectPopover;

  public constructor(scene: Phaser.Scene, snapshot: RunSnapshot) {
    super(scene, 0, 0);
    this.rebuild(snapshot);
    scene.add.existing(this);
  }

  public rebuild(snapshot: RunSnapshot): void {
    this.removeAll(true);
    this.slots.splice(0);
    this.selectedSkillId = undefined;
    const slotCount = Math.max(1, snapshot.skillSlots);
    const spacing = Math.min(94, 338 / slotCount);
    const startX = 195 - ((slotCount - 1) * spacing) / 2;

    for (let index = 0; index < slotCount; index += 1) {
      const x = startX + index * spacing;
      const skillId = snapshot.skills[index];
      const surface = this.scene.add.graphics();
      this.drawSlot(surface, x, skillId, false);
      this.add(surface);
      this.slots.push({ surface, x, skillId });

      if (skillId) {
        const skill = skillById(skillId);
        const icon = this.scene.add.image(x, SLOT_Y, SKILL_TEXTURES[skill.id]).setDisplaySize(48, 48);
        this.add(icon);
      }

      const hit = this.scene.add
        .zone(x, SLOT_Y, 66, 66)
        .setInteractive({ useHandCursor: Boolean(skillId) })
        .on('pointerup', () => this.toggleSkill(skillId));
      this.add(hit);
    }

    this.popover = new SkillEffectPopover(this.scene);
    this.add(this.popover);
  }

  private toggleSkill(skillId?: SkillId): void {
    this.selectedSkillId = skillId && skillId !== this.selectedSkillId ? skillId : undefined;
    this.slots.forEach(({ surface, x, skillId: slotSkillId }) => {
      this.drawSlot(
        surface,
        x,
        slotSkillId,
        Boolean(slotSkillId && slotSkillId === this.selectedSkillId),
      );
    });
    if (!this.selectedSkillId) {
      this.popover?.hide();
      return;
    }
    this.popover?.showSkill(skillById(this.selectedSkillId));
  }

  private drawSlot(
    surface: Phaser.GameObjects.Graphics,
    x: number,
    skillId: SkillId | undefined,
    selected: boolean,
  ): void {
    const skill = skillId ? skillById(skillId) : undefined;
    surface.clear();
    surface.fillStyle(COLORS.deepNavy, skill ? 0.76 : 0.48);
    surface.fillCircle(x, SLOT_Y, 33);
    surface.lineStyle(selected ? 3 : 2, selected ? skill?.color ?? COLORS.sky : 0x6882a7, selected ? 1 : 0.3);
    surface.strokeCircle(x, SLOT_Y, 31);
    surface.fillStyle(0x071a38, 0.52);
    surface.fillCircle(x, SLOT_Y, 25);

    if (skill) {
      surface.lineStyle(selected ? 4 : 3, skill.color, selected ? 1 : 0.84);
      surface.strokeCircle(x, SLOT_Y, 28);
      if (selected) {
        surface.fillStyle(skill.color, 0.88);
        surface.fillCircle(x + 23, SLOT_Y - 22, 4);
      }
      return;
    }

    surface.lineStyle(2, 0x7992b5, 0.34);
    surface.beginPath();
    surface.moveTo(x - 6, SLOT_Y);
    surface.lineTo(x + 6, SLOT_Y);
    surface.moveTo(x, SLOT_Y - 6);
    surface.lineTo(x, SLOT_Y + 6);
    surface.strokePath();
  }
}
