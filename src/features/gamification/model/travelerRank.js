/**
 * Canonical XP rank ladder for TravelerProgress.
 *
 * Extracted verbatim from `ui/TravelerProgress.jsx` so that file exports
 * components only (react-refresh/only-export-components). Thresholds, labels,
 * keys, icons and the `resolveXpRank` logic are unchanged from the original.
 */

export const XP_LEVEL_RANKS = [
  { level: 1, minXP: 0, icon: '🧭', titleKey: 'ranks.level1', defaultTitle: 'Explorador Inicial' },
  { level: 2, minXP: 1001, icon: '🎒', titleKey: 'ranks.level2', defaultTitle: 'Viajero Frecuente' },
  { level: 3, minXP: 3001, icon: '🌍', titleKey: 'ranks.level3', defaultTitle: 'Trotamundos' },
  { level: 4, minXP: 7001, icon: '✈️', titleKey: 'ranks.level4', defaultTitle: 'Explorador Global' },
  { level: 5, minXP: 15001, icon: '👑', titleKey: 'ranks.level5', defaultTitle: 'Leyenda del Camino' },
];

/** Resolves the canonical XP rank, next rank, progress % and remaining XP. */
export function resolveXpRank(totalXP = 0) {
  const xp = Math.max(0, Number(totalXP) || 0);
  let current = XP_LEVEL_RANKS[0];
  let next = XP_LEVEL_RANKS[1];
  for (let i = 0; i < XP_LEVEL_RANKS.length; i += 1) {
    if (xp >= XP_LEVEL_RANKS[i].minXP) {
      current = XP_LEVEL_RANKS[i];
      next = XP_LEVEL_RANKS[i + 1] || null;
    }
  }
  const progressPct = next
    ? Math.min(
        100,
        Math.max(
          4,
          Math.round(((xp - current.minXP) / Math.max(1, next.minXP - current.minXP)) * 100)
        )
      )
    : 100;
  const remainingXP = next ? Math.max(0, next.minXP - xp) : 0;
  return { current, next, progressPct, remainingXP };
}
