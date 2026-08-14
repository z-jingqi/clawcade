import { BoardModel } from '../domain/board/BoardModel';
import {
  RunState,
  type RunSnapshot,
  type SettlementSummary,
  type SkillPurchaseAvailability,
} from '../domain/run/RunState';
import {
  ScoreCalculator,
  type LayerScore,
  type TurnScore,
} from '../domain/scoring/ScoreCalculator';
import { ShopService } from '../domain/shop/ShopService';
import type { SkillDefinition } from '../domain/shop/skillCatalog';
import type { CatId, ClearedPiece, MoveResolution, PieceUpgrade, Point, SkillId } from '../domain/types';
import { MathRandomSource, type RandomSource } from '../shared/random';

export interface TurnOutcome {
  readonly resolution: MoveResolution;
  readonly scores: readonly LayerScore[];
  readonly turnScore: TurnScore;
  readonly gainedScore: number;
  readonly snapshot: RunSnapshot;
  readonly stageComplete: boolean;
  readonly runOver: boolean;
}

export type ShopPurchaseAvailability =
  | SkillPurchaseAvailability
  | { readonly canBuy: false; readonly reason: 'not-offered' };

export class GameSession {
  public readonly board: BoardModel;
  private readonly run: RunState;
  private readonly scoring = new ScoreCalculator();
  private readonly shop: ShopService;
  private readonly counters = { feather: 0, bell: 0 };
  private shopOffers: SkillDefinition[] = [];
  private rerollCount = 0;

  public constructor(
    catId: CatId,
    random: RandomSource = new MathRandomSource(),
    board?: BoardModel,
  ) {
    this.board = board ?? new BoardModel(undefined, random);
    if (!board) {
      this.board.initialize();
    }
    this.run = new RunState(catId);
    this.shop = new ShopService(random);
  }

  public snapshot(): RunSnapshot {
    return this.run.snapshot();
  }

  public playMove(from: Point, to: Point): TurnOutcome {
    const before = this.run.snapshot();
    const skills = before.skills;
    const resolution = this.board.playMove(from, to, {
      blastRadius: (piece) => {
        if (before.modifier?.id === 'demolition-time') {
          return 2;
        }
        return skills.includes('yarn-fuse') && piece.kind === 'yarn' ? 2 : 1;
      },
      afterClear: (board, cleared, depth) => this.applyBoardEffects(board, cleared, depth, skills),
    });

    if (!resolution.accepted) {
      return {
        resolution,
        scores: [],
        turnScore: { baseValue: 0, comboMultiplier: 1, total: 0 },
        gainedScore: 0,
        snapshot: before,
        stageComplete: false,
        runOver: false,
      };
    }

    const scores = resolution.layers.map((layer) =>
      this.scoring.scoreLayer(layer.cleared, layer.depth, skills, before.modifier),
    );
    const turnScore = this.scoring.scoreTurn(scores);
    const gainedScore = turnScore.total;
    this.run.recordTurn(gainedScore);
    const snapshot = this.run.snapshot();

    return {
      resolution,
      scores,
      turnScore,
      gainedScore,
      snapshot,
      stageComplete: this.run.isStageComplete(),
      runOver: this.run.isRunOver(),
    };
  }

  public settleStage(): SettlementSummary {
    return this.run.settleStage();
  }

  public openShop(): readonly SkillDefinition[] {
    this.rerollCount = 0;
    const snapshot = this.run.snapshot();
    this.shopOffers = this.shop.createOffers(snapshot.skills, 3, snapshot.coins);
    return this.shopOffers;
  }

  public getShopOffers(): readonly SkillDefinition[] {
    return this.shopOffers;
  }

  public rerollCost(): number {
    return Math.min(3, this.rerollCount + 1);
  }

  public rerollShop(): boolean {
    if (!this.run.spendCoins(this.rerollCost())) {
      return false;
    }
    this.rerollCount += 1;
    const snapshot = this.run.snapshot();
    this.shopOffers = this.shop.createOffers(snapshot.skills, 3, snapshot.coins);
    return true;
  }

  public skillPurchaseAvailability(skillId: SkillId): ShopPurchaseAvailability {
    const offer = this.shopOffers.find(({ id }) => id === skillId);
    return offer
      ? this.run.skillPurchaseAvailability(offer.cost, offer.id)
      : { canBuy: false, reason: 'not-offered' };
  }

  public buySkill(skillId: SkillId): boolean {
    const offer = this.shopOffers.find(({ id }) => id === skillId);
    return offer ? this.run.buySkill(offer.cost, offer.id) : false;
  }

  public beginNextStage(): void {
    this.run.beginNextStage();
  }

  private applyBoardEffects(
    board: BoardModel,
    cleared: readonly ClearedPiece[],
    depth: number,
    skills: readonly SkillId[],
  ): readonly PieceUpgrade[] {
    const upgrades: PieceUpgrade[] = [];
    const countKind = (kind: ClearedPiece['piece']['kind']) =>
      cleared.filter(({ piece }) => piece.kind === kind).length;

    const featherCount = countKind('feather');
    const bellCount = countKind('bell');
    this.counters.feather += featherCount;
    this.counters.bell += bellCount;

    if (skills.includes('hunting-training') && featherCount >= 4) {
      upgrades.push(...board.upgradeRandom('feather', 2));
    }
    if (skills.includes('echo-bell') && depth >= 2 && bellCount > 0) {
      upgrades.push(...board.upgradeRandom('bell', 2));
    }
    if (skills.includes('catnip') && countKind('paw') > 0 && countKind('yarn') > 0) {
      upgrades.push(...board.upgradeRandom(undefined, 3));
    }
    if (skills.includes('wild-play') && depth >= 2) {
      upgrades.push(...board.upgradeRandom(undefined, 2));
    }
    if (
      skills.includes('cat-fireworks') &&
      cleared.some(({ piece, cause }) => piece.rank >= 2 && cause !== 'match')
    ) {
      upgrades.push(...board.upgradeRandom(undefined, 2));
    }

    const catId = this.run.snapshot().catId;
    if (catId === 'orange' && this.counters.feather >= 12) {
      this.counters.feather %= 12;
      upgrades.push(...board.upgradeRandom('feather', 1));
    }
    if (catId === 'tuxedo' && this.counters.bell >= 9) {
      this.counters.bell %= 9;
      upgrades.push(...board.upgradeRandom('bell', 2));
    }
    if (catId === 'calico' && depth >= 2) {
      upgrades.push(...board.upgradeRandom(undefined, 1));
    }

    return upgrades;
  }
}
