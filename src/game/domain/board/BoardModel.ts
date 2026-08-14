import { BOARD_SIZE } from '../../config/gameBalance';
import { MathRandomSource, randomItem, shuffled, type RandomSource } from '../../shared/random';
import {
  PIECE_KINDS,
  type ClearedPiece,
  type MatchGroup,
  type MoveResolution,
  type Piece,
  type PieceKind,
  type PieceRank,
  type PieceUpgrade,
  type Point,
  type ResolutionLayer,
  type SpecialCreation,
  type SpecialKind,
} from '../types';
import { allBoardPoints, emptyGrid, isInsideBoard, pointsInRadius, type Grid } from './boardGeometry';
import { collapseAndRefill } from './gravity';
import { findMatchesInGrid } from './matchFinder';
import { areAdjacent, pointKey } from './point';
import { comboName, expandSpecialPoints, planMatches, specialComboPoints } from './specialRules';

export interface BoardHooks {
  readonly blastRadius?: (piece: Piece) => number;
  readonly afterClear?: (
    board: BoardModel,
    cleared: readonly ClearedPiece[],
    depth: number,
  ) => readonly PieceUpgrade[];
}

export class BoardModel {
  private grid: Grid;
  private nextPieceId = 1;

  public constructor(
    private readonly size = BOARD_SIZE,
    private readonly random: RandomSource = new MathRandomSource(),
  ) {
    this.grid = emptyGrid(size);
  }

  public initialize(): void {
    for (let attempt = 0; attempt < 250; attempt += 1) {
      this.grid = emptyGrid(this.size);
      for (const point of this.points()) {
        this.grid[point.row]![point.col] = this.createPiece(this.safeKindFor(point.row, point.col));
      }
      if (this.findMatches().length === 0 && this.hasAvailableMove()) {
        return;
      }
    }
    throw new Error('Unable to generate a playable board.');
  }

  public static fromKinds(
    rows: readonly (readonly PieceKind[])[],
    random: RandomSource = new MathRandomSource(),
  ): BoardModel {
    const board = new BoardModel(rows.length, random);
    board.grid = rows.map((row) => row.map((kind) => board.createPiece(kind)));
    return board;
  }

  public getSize(): number {
    return this.size;
  }

  public get(point: Point): Piece | null {
    return this.grid[point.row]?.[point.col] ?? null;
  }

  public getPieces(): ReadonlyArray<ReadonlyArray<Piece | null>> {
    return this.grid.map((row) => row.map((piece) => (piece ? { ...piece } : null)));
  }

  public setSpecial(point: Point, special: SpecialKind): void {
    const piece = this.get(point);
    if (piece) piece.special = special;
  }

  public setRank(point: Point, rank: PieceRank): void {
    const piece = this.get(point);
    if (piece) piece.rank = rank;
  }

  public upgradeRandom(kind: PieceKind | undefined, count: number): PieceUpgrade[] {
    const candidates = this.points().filter((point) => {
      const piece = this.get(point);
      return piece !== null && piece.rank < 3 && (kind === undefined || piece.kind === kind);
    });
    return shuffled(candidates, this.random).slice(0, count).flatMap((point) => {
      const piece = this.get(point);
      if (!piece) return [];
      const from = piece.rank;
      piece.rank = Math.min(3, piece.rank + 1) as PieceRank;
      return [{ pieceId: piece.id, point, from, to: piece.rank }];
    });
  }

  public findMatches(): MatchGroup[] {
    return findMatchesInGrid(this.grid, this.size);
  }

  public hasAvailableMove(): boolean {
    for (const origin of this.points()) {
      for (const target of [
        { row: origin.row, col: origin.col + 1 },
        { row: origin.row + 1, col: origin.col },
      ]) {
        if (!isInsideBoard(this.size, target)) continue;
        const left = this.get(origin);
        const right = this.get(target);
        if (left?.special && right?.special) return true;
        this.swap(origin, target);
        const makesMatch = this.findMatches().length > 0;
        this.swap(origin, target);
        if (makesMatch) return true;
      }
    }
    return false;
  }

  public playMove(from: Point, to: Point, hooks: BoardHooks = {}): MoveResolution {
    if (!areAdjacent(from, to)) return this.rejectedMove(from, to, 'not-adjacent');
    if (!this.get(from) || !this.get(to)) return this.rejectedMove(from, to, 'empty-cell');

    this.swap(from, to);
    const movedSource = this.get(to);
    const movedTarget = this.get(from);
    const specialCombo = movedSource?.special && movedTarget?.special
      ? comboName(movedSource.special, movedTarget.special)
      : undefined;
    const firstMatches = this.findMatches();
    if (!specialCombo && firstMatches.length === 0) {
      this.swap(from, to);
      return this.rejectedMove(from, to, 'no-match');
    }

    const layers: ResolutionLayer[] = [];
    let depth = 1;
    if (specialCombo) {
      const points = specialComboPoints(specialCombo, from, to, this.points(), this.radiusPoints.bind(this));
      layers.push(this.clearAndCollapse(points, new Set(), depth, hooks));
      depth += 1;
    } else {
      const plan = planMatches(firstMatches, this.get.bind(this), {
        draggedPieceId: movedSource?.id,
      });
      layers.push(this.clearAndCollapse(plan.points, plan.basePoints, depth, hooks, plan.specialCreation));
      depth += 1;
    }

    while (depth <= 20) {
      const matches = this.findMatches();
      if (matches.length === 0) break;
      const plan = planMatches(matches, this.get.bind(this));
      layers.push(this.clearAndCollapse(plan.points, plan.basePoints, depth, hooks, plan.specialCreation));
      depth += 1;
    }

    const reshuffled = !this.hasAvailableMove();
    if (reshuffled) this.shuffleUntilPlayable();
    return { accepted: true, from, to, layers, specialCombo, reshuffled };
  }

  private clearAndCollapse(
    requestedPoints: ReadonlySet<string>,
    basePoints: ReadonlySet<string>,
    depth: number,
    hooks: BoardHooks,
    specialCreation?: SpecialCreation,
  ): ResolutionLayer {
    const expanded = expandSpecialPoints(
      requestedPoints,
      this.get.bind(this),
      this.points(),
      this.radiusPoints.bind(this),
      (piece) => hooks.blastRadius?.(piece) ?? 1,
    );
    if (specialCreation) expanded.delete(pointKey(specialCreation.point));

    const cleared = this.points().flatMap<ClearedPiece>((point) => {
      const key = pointKey(point);
      const piece = this.get(point);
      if (!expanded.has(key) || !piece) return [];
      this.grid[point.row]![point.col] = null;
      return [{
        piece: { ...piece },
        point,
        cause: basePoints.has(key) ? 'match' : basePoints.size === 0 ? 'special-combo' : 'special',
      }];
    });
    if (specialCreation) {
      const piece = this.get(specialCreation.point);
      if (piece) piece.special = specialCreation.special;
    }
    const upgrades = [...(hooks.afterClear?.(this, cleared, depth) ?? [])];
    const falls = collapseAndRefill(this.grid, this.size, () =>
      this.createPiece(randomItem(PIECE_KINDS, this.random)),
    );
    return { depth, cleared, falls, upgrades, specialCreation };
  }

  private rejectedMove(from: Point, to: Point, reason: MoveResolution['reason']): MoveResolution {
    return { accepted: false, reason, from, to, layers: [], reshuffled: false };
  }

  private safeKindFor(row: number, col: number): PieceKind {
    const forbidden = new Set<PieceKind>();
    const left = col >= 2 ? this.grid[row]![col - 1]?.kind : undefined;
    if (left && left === this.grid[row]![col - 2]?.kind) forbidden.add(left);
    const above = row >= 2 ? this.grid[row - 1]![col]?.kind : undefined;
    if (above && above === this.grid[row - 2]![col]?.kind) forbidden.add(above);
    return randomItem(PIECE_KINDS.filter((kind) => !forbidden.has(kind)), this.random);
  }

  private createPiece(kind: PieceKind): Piece {
    return { id: `piece-${this.nextPieceId++}`, kind, rank: 0 };
  }

  private swap(left: Point, right: Point): void {
    const leftPiece = this.grid[left.row]![left.col];
    this.grid[left.row]![left.col] = this.grid[right.row]![right.col] ?? null;
    this.grid[right.row]![right.col] = leftPiece ?? null;
  }

  private shuffleUntilPlayable(): void {
    const pieces = this.points().map((point) => this.get(point)).filter((piece): piece is Piece => piece !== null);
    for (let attempt = 0; attempt < 100; attempt += 1) {
      const mixed = shuffled(pieces, this.random);
      this.points().forEach((point, index) => {
        this.grid[point.row]![point.col] = mixed[index] ?? null;
      });
      if (this.findMatches().length === 0 && this.hasAvailableMove()) return;
    }
    this.initialize();
  }

  private points(): Point[] {
    return allBoardPoints(this.size);
  }

  private radiusPoints(center: Point, radius: number): Point[] {
    return pointsInRadius(this.size, center, radius);
  }
}
