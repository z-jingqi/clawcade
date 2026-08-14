import { COLORS } from '../theme/tokens';

export interface ScoreMultiplierStyle {
  readonly color: string;
  readonly fontSize: number;
  readonly halo: number;
  readonly ringTint: number;
  readonly stroke: string;
}

export function scoreMultiplierStyle(value: number): ScoreMultiplierStyle {
  if (value >= 4) {
    return { color: '#ffad91', fontSize: 21, halo: 0xff6f76, ringTint: 0xffb5c1, stroke: '#6e1b2c' };
  }
  if (value === 3) {
    return { color: '#ffe37a', fontSize: 20, halo: COLORS.yellow, ringTint: 0xffe3a0, stroke: '#6d3c0d' };
  }
  if (value === 2) {
    return { color: '#a6eaff', fontSize: 19, halo: COLORS.sky, ringTint: 0xbceaff, stroke: '#123f70' };
  }
  return { color: '#fff7ff', fontSize: 18, halo: COLORS.lavender, ringTint: 0xffffff, stroke: '#2b0b5d' };
}
