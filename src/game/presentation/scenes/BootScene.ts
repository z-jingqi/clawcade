import Phaser from 'phaser';

import { GameSession } from '../../application/GameSession';
import { BoardModel } from '../../domain/board/BoardModel';
import type { SettlementSummary } from '../../domain/run/RunState';
import type { PieceKind } from '../../domain/types';
import { SeededRandomSource } from '../../shared/random';
import { preloadArtAssets } from '../assets/assetCatalog';

export class BootScene extends Phaser.Scene {
  public constructor() {
    super('BootScene');
  }

  public preload(): void {
    preloadArtAssets(this);
  }

  public create(): void {
    if (!import.meta.env.DEV) {
      this.scene.start('MenuScene');
      return;
    }

    const preview = new URLSearchParams(globalThis.location.search).get('preview');
    if (!preview) {
      this.scene.start('MenuScene');
      return;
    }

    const session = preview === 'special-anchor'
      ? this.createSpecialAnchorSession()
      : new GameSession('orange');
    this.registry.set('session', session);

    if (preview === 'game' || preview === 'special-combo' || preview === 'special-anchor') {
      if (preview === 'special-combo') {
        session.board.setSpecial({ row: 3, col: 3 }, 'blast');
        session.board.setSpecial({ row: 3, col: 4 }, 'blast');
      }
      this.scene.start('GameScene', { session });
      return;
    }

    if (preview === 'shop') {
      this.scene.start('ShopScene', { session });
      return;
    }

    if (preview === 'settlement') {
      const summary: SettlementSummary = {
        stage: 3,
        score: 2480,
        target: 2300,
        remainingMoves: 8,
        baseReward: 3,
        efficiencyReward: 2,
        overkillReward: 1,
        totalReward: 6,
      };
      this.scene.start('SettlementScene', { session, summary });
      return;
    }

    this.scene.start('MenuScene');
  }

  private createSpecialAnchorSession(): GameSession {
    const random = new SeededRandomSource(5);
    const board = BoardModel.fromKinds([
      ['feather', 'bell', 'yarn', 'paw', 'mouse', 'feather', 'bell'],
      ['bell', 'yarn', 'paw', 'mouse', 'feather', 'bell', 'yarn'],
      ['yarn', 'paw', 'feather', 'feather', 'bell', 'yarn', 'paw'],
      ['paw', 'feather', 'bell', 'feather', 'feather', 'paw', 'mouse'],
      ['mouse', 'feather', 'bell', 'yarn', 'paw', 'mouse', 'feather'],
      ['feather', 'bell', 'yarn', 'paw', 'mouse', 'feather', 'bell'],
      ['bell', 'yarn', 'paw', 'mouse', 'feather', 'bell', 'yarn'],
    ] satisfies PieceKind[][], random);
    return new GameSession('orange', random, board);
  }
}
