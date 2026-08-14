import Phaser from 'phaser';

import { ASSET_KEYS } from '../assets/assetCatalog';
import { GAME_HEIGHT, GAME_WIDTH } from './tokens';

export function drawSceneBackground(scene: Phaser.Scene): Phaser.GameObjects.Image {
  return scene.add
    .image(GAME_WIDTH / 2, GAME_HEIGHT / 2, ASSET_KEYS.background)
    .setDisplaySize(GAME_WIDTH, GAME_HEIGHT)
    .setDepth(-100);
}
