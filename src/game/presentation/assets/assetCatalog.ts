import type { CatId, PieceKind, SkillId, SpecialKind } from '../../domain/types';

import backgroundUrl from '../../../assets/generated/backgrounds/scene-background.webp';
import catCalicoUrl from '../../../assets/generated/cats/cat-calico.webp';
import catOrangeUrl from '../../../assets/generated/cats/cat-orange.webp';
import catTuxedoUrl from '../../../assets/generated/cats/cat-tuxedo.webp';
import fxTrailUrl from '../../../assets/generated/fx/fx-trail.webp';
import pieceBellUrl from '../../../assets/generated/pieces/piece-bell.webp';
import pieceFeatherUrl from '../../../assets/generated/pieces/piece-feather.webp';
import pieceMouseUrl from '../../../assets/generated/pieces/piece-mouse.webp';
import piecePawUrl from '../../../assets/generated/pieces/piece-paw.webp';
import pieceYarnUrl from '../../../assets/generated/pieces/piece-yarn.webp';
import specialBlastUrl from '../../../assets/generated/pieces/special-blast.webp';
import specialSuperUrl from '../../../assets/generated/pieces/special-super.webp';
import skillCatFireworksUrl from '../../../assets/generated/skills/skill-cat-fireworks.webp';
import skillCatnipUrl from '../../../assets/generated/skills/skill-catnip.webp';
import skillEchoBellUrl from '../../../assets/generated/skills/skill-echo-bell.webp';
import skillGoldenBellsUrl from '../../../assets/generated/skills/skill-golden-bells.webp';
import skillHuntingTrainingUrl from '../../../assets/generated/skills/skill-hunting-training.webp';
import skillPreciousToyUrl from '../../../assets/generated/skills/skill-precious-toy.webp';
import skillSoftFeathersUrl from '../../../assets/generated/skills/skill-soft-feathers.webp';
import skillWildPlayUrl from '../../../assets/generated/skills/skill-wild-play.webp';
import skillYarnFuseUrl from '../../../assets/generated/skills/skill-yarn-fuse.webp';
import coinUrl from '../../../assets/generated/ui/ui-coin.webp';
import scoreCoreUrl from '../../../assets/generated/ui/ui-score-core.webp';
import scoreFishUrl from '../../../assets/generated/ui/ui-score-fish.webp';
import scoreRingUrl from '../../../assets/generated/ui/ui-score-ring.webp';

export const ASSET_KEYS = {
  background: 'art-background',
  coin: 'art-coin',
  fx: {
    trail: 'fx-trail',
  },
  score: {
    core: 'ui-score-core',
    fish: 'ui-score-fish',
    ring: 'ui-score-ring',
  },
} as const;

export const CAT_TEXTURES: Readonly<Record<CatId, string>> = {
  orange: 'cat-orange',
  tuxedo: 'cat-tuxedo',
  calico: 'cat-calico',
};

export const PIECE_TEXTURES: Readonly<Record<PieceKind, string>> = {
  feather: 'piece-feather',
  bell: 'piece-bell',
  yarn: 'piece-yarn',
  paw: 'piece-paw',
  mouse: 'piece-mouse',
};

export const SPECIAL_TEXTURES: Readonly<Record<SpecialKind, string>> = {
  blast: 'special-blast',
  super: 'special-super',
};

export const SKILL_TEXTURES: Readonly<Record<SkillId, string>> = {
  'soft-feathers': 'skill-soft-feathers',
  'golden-bells': 'skill-golden-bells',
  'hunting-training': 'skill-hunting-training',
  'echo-bell': 'skill-echo-bell',
  catnip: 'skill-catnip',
  'wild-play': 'skill-wild-play',
  'precious-toy': 'skill-precious-toy',
  'yarn-fuse': 'skill-yarn-fuse',
  'cat-fireworks': 'skill-cat-fireworks',
};

const IMAGE_ASSETS: readonly (readonly [string, string])[] = [
  [ASSET_KEYS.background, backgroundUrl],
  [ASSET_KEYS.coin, coinUrl],
  [ASSET_KEYS.fx.trail, fxTrailUrl],
  [ASSET_KEYS.score.core, scoreCoreUrl],
  [ASSET_KEYS.score.fish, scoreFishUrl],
  [ASSET_KEYS.score.ring, scoreRingUrl],
  [CAT_TEXTURES.orange, catOrangeUrl],
  [CAT_TEXTURES.tuxedo, catTuxedoUrl],
  [CAT_TEXTURES.calico, catCalicoUrl],
  [PIECE_TEXTURES.feather, pieceFeatherUrl],
  [PIECE_TEXTURES.bell, pieceBellUrl],
  [PIECE_TEXTURES.yarn, pieceYarnUrl],
  [PIECE_TEXTURES.paw, piecePawUrl],
  [PIECE_TEXTURES.mouse, pieceMouseUrl],
  [SPECIAL_TEXTURES.blast, specialBlastUrl],
  [SPECIAL_TEXTURES.super, specialSuperUrl],
  [SKILL_TEXTURES['soft-feathers'], skillSoftFeathersUrl],
  [SKILL_TEXTURES['golden-bells'], skillGoldenBellsUrl],
  [SKILL_TEXTURES['hunting-training'], skillHuntingTrainingUrl],
  [SKILL_TEXTURES['echo-bell'], skillEchoBellUrl],
  [SKILL_TEXTURES.catnip, skillCatnipUrl],
  [SKILL_TEXTURES['wild-play'], skillWildPlayUrl],
  [SKILL_TEXTURES['precious-toy'], skillPreciousToyUrl],
  [SKILL_TEXTURES['yarn-fuse'], skillYarnFuseUrl],
  [SKILL_TEXTURES['cat-fireworks'], skillCatFireworksUrl],
];

export function preloadArtAssets(scene: Phaser.Scene): void {
  IMAGE_ASSETS.forEach(([key, url]) => scene.load.image(key, url));
}
