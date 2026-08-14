export const COLORS = {
  midnight: 0x071a38,
  deepNavy: 0x0b2550,
  boardWell: 0x0d2e62,
  cellWell: 0x09244d,
  white: 0xfff9e9,
  muted: 0x9bb2d4,
  sky: 0x6bc8ff,
  coral: 0xff6258,
  coralDark: 0xd94248,
  mint: 0x73dbb4,
  yellow: 0xffcd45,
  lavender: 0x9e86ff,
  pink: 0xff789d,
  shadow: 0x020914,
  success: 0x58d391,
  danger: 0xff5263,
} as const;

export const TYPOGRAPHY = {
  family: 'Nunito, PingFang SC, Microsoft YaHei, sans-serif',
  display: '900',
  strong: '800',
  regular: '600',
} as const;

export const GAME_WIDTH = 390;
export const GAME_HEIGHT = 844;

export const LAYOUT = {
  boardX: 19,
  boardY: 230,
  boardSize: 352,
  cellSize: 48,
  cellGap: 2,
} as const;
