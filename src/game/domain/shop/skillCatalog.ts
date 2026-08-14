import type { PieceKind, SkillId } from '../types';

export interface SkillDefinition {
  readonly id: SkillId;
  readonly name: string;
  readonly description: string;
  readonly color: number;
  readonly cost: number;
  readonly preview: string;
  readonly affinity?: PieceKind;
}

export const SKILL_CATALOG: readonly SkillDefinition[] = [
  {
    id: 'soft-feathers',
    name: '轻盈之羽',
    description: '所有羽毛的价值 +5。',
    color: 0x68c9ff,
    cost: 4,
    preview: '羽毛价值 10 → 15',
    affinity: 'feather',
  },
  {
    id: 'golden-bells',
    name: '共鸣铃铛',
    description: '所有铃铛的价值 +8。',
    color: 0xffca47,
    cost: 5,
    preview: '铃铛价值 10 → 18',
    affinity: 'bell',
  },
  {
    id: 'hunting-training',
    name: '捕猎训练',
    description: '一层消除4+羽毛，升级2个羽毛。',
    color: 0x72d6c3,
    cost: 5,
    preview: '消除 4+ 羽毛 → 升级×2',
    affinity: 'feather',
  },
  {
    id: 'echo-bell',
    name: '回声铃',
    description: 'Combo 2+消到铃铛，升级2个铃铛。',
    color: 0xffd865,
    cost: 5,
    preview: 'COMBO 2+ → 铃铛升级×2',
    affinity: 'bell',
  },
  {
    id: 'catnip',
    name: '猫薄荷',
    description: '同层消到猫爪和毛线，升级3个棋。',
    color: 0x64d69a,
    cost: 6,
    preview: '猫爪 + 毛线 → 升级×3',
  },
  {
    id: 'wild-play',
    name: '越玩越疯',
    description: '每层额外 Combo，随机升级2个棋。',
    color: 0x9a85ff,
    cost: 7,
    preview: 'COMBO 2+ → 随机升级×2',
  },
  {
    id: 'precious-toy',
    name: '贵重玩具',
    description: '★★以上棋被特殊棋清除时价值翻倍。',
    color: 0x66dbff,
    cost: 7,
    preview: '高星特殊清除 → 分数×2',
  },
  {
    id: 'yarn-fuse',
    name: '毛线涟漪',
    description: '毛线爆炸棋的范围扩大至5×5。',
    color: 0xff7d9f,
    cost: 7,
    preview: '爆炸范围 3×3 → 5×5',
    affinity: 'yarn',
  },
  {
    id: 'cat-fireworks',
    name: '猫咪烟花',
    description: '高级棋被特殊棋清除后，升级2个棋。',
    color: 0xff806d,
    cost: 8,
    preview: '高星爆炸 → 随机升级×2',
  },
];

export function skillById(skillId: SkillId): SkillDefinition {
  const skill = SKILL_CATALOG.find(({ id }) => id === skillId);
  if (!skill) {
    throw new Error(`Unknown skill: ${skillId}`);
  }
  return skill;
}
