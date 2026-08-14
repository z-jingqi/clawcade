import Phaser from 'phaser';

import { BootScene } from '../presentation/scenes/BootScene';
import { GameOverScene } from '../presentation/scenes/GameOverScene';
import { GameScene } from '../presentation/scenes/GameScene';
import { MenuScene } from '../presentation/scenes/MenuScene';
import { SettlementScene } from '../presentation/scenes/SettlementScene';
import { ShopScene } from '../presentation/scenes/ShopScene';
import { SpecialRuleScene } from '../presentation/scenes/SpecialRuleScene';
import { GAME_HEIGHT, GAME_WIDTH } from '../presentation/theme/tokens';

export function createGameConfig(parent: HTMLElement): Phaser.Types.Core.GameConfig {
  return {
    type: Phaser.AUTO,
    parent,
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
    backgroundColor: '#071a38',
    transparent: false,
    antialias: true,
    roundPixels: false,
    render: {
      powerPreference: 'high-performance',
      antialias: true,
      pixelArt: false,
    },
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.NO_CENTER,
      width: GAME_WIDTH,
      height: GAME_HEIGHT,
    },
    input: {
      activePointers: 2,
      touch: { capture: true },
    },
    scene: [BootScene, MenuScene, GameScene, SettlementScene, ShopScene, SpecialRuleScene, GameOverScene],
  };
}
