export const PIECE_KINDS = ['feather', 'bell', 'yarn', 'paw', 'mouse'] as const;

export type PieceKind = (typeof PIECE_KINDS)[number];
export type PieceRank = 0 | 1 | 2 | 3;
export type SpecialKind = 'blast' | 'super';
export type CatId = 'orange' | 'tuxedo' | 'calico';
export type SkillId =
  | 'soft-feathers'
  | 'golden-bells'
  | 'hunting-training'
  | 'echo-bell'
  | 'catnip'
  | 'wild-play'
  | 'precious-toy'
  | 'yarn-fuse'
  | 'cat-fireworks';

export interface Point {
  readonly row: number;
  readonly col: number;
}

export interface Piece {
  readonly id: string;
  readonly kind: PieceKind;
  rank: PieceRank;
  special?: SpecialKind;
}

export type ClearCause = 'match' | 'special' | 'special-combo';

export interface ClearedPiece {
  readonly piece: Piece;
  readonly point: Point;
  readonly cause: ClearCause;
}

export interface MatchGroup {
  readonly kind: PieceKind;
  readonly orientation: 'horizontal' | 'vertical';
  readonly points: readonly Point[];
}

export interface PieceFall {
  readonly pieceId: string;
  readonly piece: Piece;
  readonly from: Point;
  readonly to: Point;
  readonly spawned: boolean;
}

export interface PieceUpgrade {
  readonly pieceId: string;
  readonly point: Point;
  readonly from: PieceRank;
  readonly to: PieceRank;
}

export interface SpecialCreation {
  readonly pieceId: string;
  readonly point: Point;
  readonly special: SpecialKind;
}

export interface ResolutionLayer {
  readonly depth: number;
  readonly cleared: readonly ClearedPiece[];
  readonly falls: readonly PieceFall[];
  readonly upgrades: readonly PieceUpgrade[];
  readonly specialCreation?: SpecialCreation;
}

export interface MoveResolution {
  readonly accepted: boolean;
  readonly reason?: 'not-adjacent' | 'no-match' | 'empty-cell';
  readonly from: Point;
  readonly to: Point;
  readonly layers: readonly ResolutionLayer[];
  readonly specialCombo?: 'blast-blast' | 'blast-super' | 'super-super';
  readonly reshuffled: boolean;
}

export interface StageModifier {
  readonly id: 'high-value-only' | 'combo-fever' | 'demolition-time';
  readonly name: string;
  readonly description: string;
}
