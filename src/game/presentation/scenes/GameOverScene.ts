import Phaser from 'phaser';

import type { GameSession } from '../../application/GameSession';
import { ActionButton } from '../components/ActionButton';
import { CatAvatar } from '../components/CatAvatar';
import { COLORS, TYPOGRAPHY } from '../theme/tokens';
import { drawSceneBackground } from '../theme/sceneBackground';

interface GameOverSceneData {
  readonly session: GameSession;
}

export class GameOverScene extends Phaser.Scene {
  private session!: GameSession;

  public constructor() {
    super('GameOverScene');
  }

  public init(data: GameOverSceneData): void {
    this.session = data.session;
  }

  public create(): void {
    drawSceneBackground(this);
    const snapshot = this.session.snapshot();
    new CatAvatar(this, 195, 210, snapshot.catId, 1.75);
    this.add
      .text(195, 355, '猫咪还没吃饱', {
        fontFamily: TYPOGRAPHY.family,
        fontSize: '32px',
        fontStyle: 'bold',
        color: '#fff4dc',
      })
      .setOrigin(0.5);
    this.add
      .text(195, 425, `坚持到阶段 ${snapshot.stage}\n本局总分  ${snapshot.totalScore.toLocaleString()}`, {
        fontFamily: TYPOGRAPHY.family,
        fontSize: '19px',
        fontStyle: 'bold',
        color: '#afc5e2',
        align: 'center',
        lineSpacing: 12,
      })
      .setOrigin(0.5);
    new ActionButton(this, 195, 610, {
      width: 270,
      height: 58,
      label: '换只猫再来一局',
      color: COLORS.yellow,
      fontSize: 18,
      onPress: () => this.scene.start('MenuScene'),
    });
  }
}
