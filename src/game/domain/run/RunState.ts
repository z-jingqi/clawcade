import {
  STARTING_COINS,
  STARTING_SKILL_SLOTS,
  stageMoves,
  stageTarget,
} from '../../config/gameBalance';
import type { CatId, SkillId, StageModifier } from '../types';
import { modifierForStage } from './stageModifiers';

export interface RunSnapshot {
  readonly catId: CatId;
  readonly stage: number;
  readonly target: number;
  readonly stageScore: number;
  readonly totalScore: number;
  readonly movesRemaining: number;
  readonly coins: number;
  readonly skillSlots: number;
  readonly skills: readonly SkillId[];
  readonly modifier?: StageModifier;
}

export interface SettlementSummary {
  readonly stage: number;
  readonly score: number;
  readonly target: number;
  readonly remainingMoves: number;
  readonly baseReward: number;
  readonly efficiencyReward: number;
  readonly overkillReward: number;
  readonly totalReward: number;
}

export type SkillPurchaseBlockReason =
  | 'already-owned'
  | 'skill-slots-full'
  | 'insufficient-coins';

export interface SkillPurchaseAvailability {
  readonly canBuy: boolean;
  readonly reason?: SkillPurchaseBlockReason;
  readonly missingCoins?: number;
}

export class RunState {
  private stage = 1;
  private target = stageTarget(1);
  private stageScore = 0;
  private totalScore = 0;
  private movesRemaining = stageMoves(1);
  private coins = STARTING_COINS;
  private skillSlots = STARTING_SKILL_SLOTS;
  private readonly skills: SkillId[] = [];
  private modifier = modifierForStage(1);

  public constructor(private readonly catId: CatId) {}

  public snapshot(): RunSnapshot {
    return {
      catId: this.catId,
      stage: this.stage,
      target: this.target,
      stageScore: this.stageScore,
      totalScore: this.totalScore,
      movesRemaining: this.movesRemaining,
      coins: this.coins,
      skillSlots: this.skillSlots,
      skills: [...this.skills],
      modifier: this.modifier,
    };
  }

  public recordTurn(score: number): void {
    this.movesRemaining = Math.max(0, this.movesRemaining - 1);
    this.stageScore += score;
    this.totalScore += score;
  }

  public isStageComplete(): boolean {
    return this.stageScore >= this.target;
  }

  public isRunOver(): boolean {
    return this.movesRemaining === 0 && !this.isStageComplete();
  }

  public settleStage(): SettlementSummary {
    const baseReward = 3;
    const efficiencyReward = Math.min(4, Math.floor(this.movesRemaining / 4));
    const overkillRatio = Math.max(0, (this.stageScore - this.target) / this.target);
    const overkillReward = Math.min(3, Math.floor(overkillRatio / 0.2));
    const totalReward = baseReward + efficiencyReward + overkillReward;
    this.coins += totalReward;

    return {
      stage: this.stage,
      score: this.stageScore,
      target: this.target,
      remainingMoves: this.movesRemaining,
      baseReward,
      efficiencyReward,
      overkillReward,
      totalReward,
    };
  }

  public beginNextStage(): void {
    this.stage += 1;
    this.target = stageTarget(this.stage);
    this.stageScore = 0;
    this.movesRemaining = stageMoves(this.stage);
    this.modifier = modifierForStage(this.stage);
  }

  public canBuySkill(cost: number, skillId: SkillId): boolean {
    return this.skillPurchaseAvailability(cost, skillId).canBuy;
  }

  public skillPurchaseAvailability(cost: number, skillId: SkillId): SkillPurchaseAvailability {
    if (this.skills.includes(skillId)) {
      return { canBuy: false, reason: 'already-owned' };
    }
    if (this.skills.length >= this.skillSlots) {
      return { canBuy: false, reason: 'skill-slots-full' };
    }
    if (this.coins < cost) {
      return {
        canBuy: false,
        reason: 'insufficient-coins',
        missingCoins: cost - this.coins,
      };
    }
    return { canBuy: true };
  }

  public buySkill(cost: number, skillId: SkillId): boolean {
    if (!this.canBuySkill(cost, skillId)) {
      return false;
    }
    this.coins -= cost;
    this.skills.push(skillId);
    return true;
  }

  public spendCoins(amount: number): boolean {
    if (amount < 0 || this.coins < amount) {
      return false;
    }
    this.coins -= amount;
    return true;
  }
}
