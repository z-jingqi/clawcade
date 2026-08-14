import Phaser from 'phaser';

import { COLORS, LAYOUT } from '../theme/tokens';

export function createBoardSurface(scene: Phaser.Scene): Phaser.GameObjects.Graphics {
  const surface = scene.add.graphics();
  surface.fillStyle(COLORS.shadow, 0.26);
  surface.fillRoundedRect(0, 5, LAYOUT.boardSize, LAYOUT.boardSize, 18);
  surface.fillStyle(COLORS.boardWell, 1);
  surface.fillRoundedRect(0, 0, LAYOUT.boardSize, LAYOUT.boardSize, 18);

  for (let row = 0; row < 7; row += 1) {
    for (let col = 0; col < 7; col += 1) {
      const x = 28 + col * LAYOUT.cellSize;
      const y = 28 + row * LAYOUT.cellSize;
      surface.fillStyle(COLORS.cellWell, 0.72);
      surface.fillRoundedRect(x - 22, y - 22, 44, 44, 10);
    }
  }
  return surface;
}
