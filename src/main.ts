import Phaser from 'phaser';

import './styles.css';
import { createGameConfig } from './game/config/createGameConfig';

const parent = document.querySelector<HTMLElement>('#app');

if (!parent) {
  throw new Error('Game mount element #app was not found.');
}

const game = new Phaser.Game(createGameConfig(parent));

if (import.meta.hot) {
  import.meta.hot.dispose(() => game.destroy(true));
}
