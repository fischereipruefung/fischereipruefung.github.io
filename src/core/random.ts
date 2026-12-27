export type Random = () => number;

/** Neue, gemischte Liste (Fisher-Yates). */
export function shuffle<T>(items: readonly T[], random: Random = Math.random) {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export const pick = <T>(items: readonly T[], random: Random = Math.random) =>
  items[Math.floor(random() * items.length)];
