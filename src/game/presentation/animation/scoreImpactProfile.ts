import { COLORS } from '../theme/tokens';

export type ScoreImpactLevel = 'soft' | 'charged' | 'hot' | 'inferno';

export interface ScoreImpactProfile {
  readonly level: ScoreImpactLevel;
  readonly ratio: number;
  readonly color: number;
  readonly flameCount: number;
  readonly scale: number;
  readonly shake: number;
}

export function scoreImpactProfile(score: number, target: number): ScoreImpactProfile {
  const ratio = Math.max(0, score) / Math.max(1, target);
  if (ratio >= 0.28) {
    return { level: 'inferno', ratio, color: COLORS.coral, flameCount: 18, scale: 1.42, shake: 0.0042 };
  }
  if (ratio >= 0.16) {
    return { level: 'hot', ratio, color: 0xffa33b, flameCount: 11, scale: 1.27, shake: 0.0027 };
  }
  if (ratio >= 0.08) {
    return { level: 'charged', ratio, color: COLORS.yellow, flameCount: 5, scale: 1.14, shake: 0.0015 };
  }
  return { level: 'soft', ratio, color: COLORS.sky, flameCount: 0, scale: 1.06, shake: 0 };
}
