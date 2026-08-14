import Phaser from 'phaser';

import type { GameSession } from '../../application/GameSession';
import { SKILL_TEXTURES } from '../assets/assetCatalog';
import { ActionButton } from '../components/ActionButton';
import { CatAvatar } from '../components/CatAvatar';
import { COLORS, TYPOGRAPHY } from '../theme/tokens';
import { drawSceneBackground } from '../theme/sceneBackground';

interface SpecialRuleSceneData {
  readonly session: GameSession;
}

export class SpecialRuleScene extends Phaser.Scene {
  private session!: GameSession;

  public constructor() {
    super('SpecialRuleScene');
  }

  public init(data: SpecialRuleSceneData): void {
    this.session = data.session;
  }

  public create(): void {
    drawSceneBackground(this);
    const snapshot = this.session.snapshot();
    const modifier = snapshot.modifier;
    new CatAvatar(this, 195, 230, snapshot.catId, 1.7).react(1.2);
    this.add
      .text(195, 70, `阶段 ${snapshot.stage}`, {
        fontFamily: TYPOGRAPHY.family,
        fontSize: '17px',
        fontStyle: 'bold',
        color: '#91a9cc',
      })
      .setOrigin(0.5);
    const modifierTexture = modifier?.id === 'demolition-time'
      ? 'special-blast'
      : modifier?.id === 'combo-fever'
        ? SKILL_TEXTURES['wild-play']
        : 'special-super';
    this.add.image(195, 408, modifierTexture).setDisplaySize(92, 92);
    this.add
      .text(195, 485, modifier?.name ?? '特殊阶段', {
        fontFamily: TYPOGRAPHY.family,
        fontSize: '32px',
        fontStyle: 'bold',
        color: '#fff7df',
      })
      .setOrigin(0.5);
    this.add
      .text(195, 548, modifier?.description ?? '', {
        fontFamily: TYPOGRAPHY.family,
        fontSize: '16px',
        color: '#b7c9e2',
        align: 'center',
        wordWrap: { width: 310 },
      })
      .setOrigin(0.5);
    new ActionButton(this, 195, 690, {
      width: 270,
      height: 58,
      label: '接受猫咪脾气',
      color: COLORS.yellow,
      fontSize: 18,
      onPress: () => this.scene.start('GameScene', { session: this.session }),
    });
  }
}
