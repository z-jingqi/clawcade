export const MOTION = {
  swap: 155,
  invalidOut: 90,
  invalidBack: 120,
  anticipation: 90,
  clearPop: 195,
  clearStagger: 14,
  fallBase: 165,
  fallPerRow: 29,
  upgrade: 320,
  panelEnter: 420,
  shopStagger: 55,
  scorePanelEnter: 105,
  scoreCollect: 350,
  scoreCollectStagger: 42,
  comboReveal: 175,
  comboFlight: 310,
  scoreResolve: 220,
  scoreCommit: 275,
} as const;

export function reducedMotion(): boolean {
  return globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}
