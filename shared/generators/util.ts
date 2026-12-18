import type { Choice, Level } from '../types.ts';

export type Rng = () => number;

export const defaultRng: Rng = Math.random;

export function randInt(rng: Rng, min: number, max: number): number {
  return Math.floor(rng() * (max - min + 1)) + min;
}

export function pick<T>(rng: Rng, arr: readonly T[]): T {
  return arr[Math.floor(rng() * arr.length)];
}

export function shuffle<T>(rng: Rng, arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function clampLevel(n: number): Level {
  return Math.max(1, Math.min(5, Math.round(n))) as Level;
}

/** Build 3 (or n) numeric choices around the correct answer. Returns choices + correct index. */
export function numberChoices(rng: Rng, correct: number, n = 3, spread = 3, min = 0): { choices: Choice[]; answer: number } {
  const set = new Set<number>([correct]);
  let guard = 0;
  while (set.size < n && guard++ < 100) {
    const d = randInt(rng, 1, spread) * (rng() < 0.5 ? -1 : 1);
    const v = correct + d;
    if (v >= min) set.add(v);
  }
  let k = 1;
  while (set.size < n) set.add(correct + spread + k++);
  const choices = shuffle(rng, [...set]);
  return { choices: choices.map(String), answer: choices.indexOf(correct) };
}

let counter = 0;
export function genId(prefix: string): string {
  counter = (counter + 1) % 1_000_000;
  return `${prefix}-${Date.now().toString(36)}-${counter.toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;
}

export const COUNT_EMOJIS = ['🍎', '🍓', '⭐', '🎈', '🐟', '🌸', '🍪', '🦋', '🐥', '🍊', '🧁', '⚽'];

/** Turkish count-noun pairs that read naturally after a number ("7 elma"). */
export const COUNT_NOUNS = [
  { noun: 'elma', emoji: '🍎' },
  { noun: 'çilek', emoji: '🍓' },
  { noun: 'balon', emoji: '🎈' },
  { noun: 'kalem', emoji: '✏️' },
  { noun: 'kurabiye', emoji: '🍪' },
  { noun: 'çiçek', emoji: '🌸' },
  { noun: 'balık', emoji: '🐟' },
  { noun: 'yıldız', emoji: '⭐' },
  { noun: 'şeker', emoji: '🍬' },
  { noun: 'misket', emoji: '🔵' },
];

export const KID_NAMES = ['Ela', 'Ali', 'Zeynep', 'Can', 'Defne', 'Mert', 'Elif', 'Ege', 'Asya', 'Kerem', 'Ada', 'Deniz'];

/** Turkish possessive + "var/vardı" phrasing is tricky; we use templates that avoid suffixes on names. */
