import type { AnswerResult, AnsweredQuestion, Level, Question } from './types.ts';

// =====================================================================
// Answer checking
// =====================================================================

const FOLD: Record<string, string> = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' };

export function normalizeTr(s: string): string {
  return s.trim().toLocaleLowerCase('tr-TR').replace(/[.,!?;:'"’]/g, '').replace(/\s+/g, ' ');
}

export function foldTr(s: string): string {
  return normalizeTr(s).replace(/[çğıöşüâîû]/g, (c) => FOLD[c] ?? c).replace(/ /g, '');
}

function levenshtein(a: string, b: string): number {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
  }
  return dp[a.length][b.length];
}

/** Lenient Turkish text check: exact (ignoring case/spaces) = correct; Turkish-letter slip or 1 typo in long words = almost. */
export function checkText(given: string, accepted: string[]): AnswerResult {
  const g = normalizeTr(given).replace(/ /g, '');
  if (!g) return 'wrong';
  for (const a of accepted) if (normalizeTr(a).replace(/ /g, '') === g) return 'correct';
  const gf = foldTr(given);
  for (const a of accepted) {
    const af = foldTr(a);
    if (af === gf) return 'almost';
    if (af.length >= 5 && levenshtein(af, gf) === 1) return 'almost';
  }
  return 'wrong';
}

export function checkAnswer(q: Question, given: string | number | null): AnswerResult {
  if (given === null || given === '') return 'skipped';
  switch (q.type) {
    case 'multiple_choice':
      return Number(given) === q.answer ? 'correct' : 'wrong';
    case 'number_input': {
      const n = Number(String(given).replace(/[.\s]/g, '').replace(',', '.'));
      return n === q.answer ? 'correct' : 'wrong';
    }
    case 'text_input':
      return checkText(String(given), Array.isArray(q.answer) ? q.answer : []);
    case 'read_aloud':
      return given === 'ok' ? 'correct' : 'wrong';
  }
}

export function correctAnswerText(q: Question): string {
  if (q.type === 'multiple_choice' && typeof q.answer === 'number' && q.choices) {
    const c = q.choices[q.answer];
    return typeof c === 'string' ? c : c?.text ?? '';
  }
  if (q.type === 'number_input') return String(q.answer);
  if (q.type === 'text_input' && Array.isArray(q.answer)) return q.answer[0] ?? '';
  return '';
}

// =====================================================================
// Adaptive staircase: 2 correct in a row -> level up, 1 wrong -> level down
// =====================================================================

export interface Staircase {
  level: Level;
  streak: number;
}

export function stepStaircase(s: Staircase, result: AnswerResult): Staircase {
  if (result === 'correct') {
    const streak = s.streak + 1;
    if (streak >= 2 && s.level < 5) return { level: (s.level + 1) as Level, streak: 0 };
    return { level: s.level, streak };
  }
  if (result === 'wrong' || result === 'skipped') {
    return { level: Math.max(1, s.level - 1) as Level, streak: 0 };
  }
  return { level: s.level, streak: 0 }; // almost
}

export function startLevel(mastery: number | undefined, override: number | null | undefined): Level {
  const m = override ?? mastery ?? 1;
  return Math.max(1, Math.min(5, Math.floor(m + 0.25))) as Level;
}

/** New mastery after an exam: halfway towards where the staircase ended. */
export function updateMastery(before: number, endLevel: number, accuracy: number): number {
  let target = endLevel;
  if (accuracy >= 0.9) target = Math.min(5, endLevel + 0.5);
  const next = before * 0.5 + target * 0.5;
  return Math.round(Math.max(1, Math.min(5, next)) * 100) / 100;
}

// =====================================================================
// Puan / XP
// =====================================================================

export const REWARDS = {
  perCorrect: 10,
  levelMultiplierStep: 0.25, // L1 x1.0 ... L5 x2.0
  comboFrom: 3,
  comboBonus: 5,
  examFinished: 20,
  perfect: 50,
  timedMaxBonus: 30,
};

export function answerPuan(level: Level, result: AnswerResult, combo: number): number {
  const mult = 1 + (level - 1) * REWARDS.levelMultiplierStep;
  let p = 0;
  if (result === 'correct') p = Math.round(REWARDS.perCorrect * mult);
  else if (result === 'almost') p = Math.round((REWARDS.perCorrect * mult) / 2);
  if (result === 'correct' && combo >= REWARDS.comboFrom) p += REWARDS.comboBonus;
  return p;
}

export interface ExamScore {
  correct: number;
  almost: number;
  wrong: number;
  total: number;
  accuracy: number;
  stars: 0 | 1 | 2 | 3;
  lines: { label: string; puan: number }[];
  puan: number;
}

export function scoreExam(answers: AnsweredQuestion[], questionCount: number, timed: boolean, timeLimitSec: number | null, timeUsedSec: number): ExamScore {
  let correct = 0, almost = 0, wrong = 0, answerP = 0, comboP = 0, maxCombo = 0;
  for (const a of answers) {
    if (a.result === 'correct') correct++;
    else if (a.result === 'almost') almost++;
    else wrong++;
    const p = answerPuan(a.level, a.result, a.combo);
    const c = a.result === 'correct' && a.combo >= REWARDS.comboFrom ? REWARDS.comboBonus : 0;
    answerP += p - c;
    comboP += c;
    maxCombo = Math.max(maxCombo, a.combo);
  }
  const total = Math.max(questionCount, answers.length);
  const accuracy = total ? (correct + almost * 0.5) / total : 0;
  const lines: { label: string; puan: number }[] = [];
  if (answerP) lines.push({ label: 'Doğru cevaplar', puan: answerP });
  if (comboP) lines.push({ label: `Seri bonusu 🔥 (en uzun: ${maxCombo})`, puan: comboP });
  if (answers.length > 0) lines.push({ label: 'Sınavı bitirdin', puan: REWARDS.examFinished });
  const perfect = correct === total && total > 0;
  if (perfect) lines.push({ label: 'Mükemmel sınav! 🌟', puan: REWARDS.perfect });
  if (timed && timeLimitSec && answers.length >= total && accuracy >= 0.5) {
    const left = Math.max(0, timeLimitSec - timeUsedSec);
    const bonus = Math.round((REWARDS.timedMaxBonus * left) / timeLimitSec);
    if (bonus > 0) lines.push({ label: 'Hız bonusu ⏱️', puan: bonus });
  }
  const stars: 0 | 1 | 2 | 3 = answers.length === 0 ? 0 : accuracy >= 0.9 ? 3 : accuracy >= 0.7 ? 2 : 1;
  return { correct, almost, wrong, total, accuracy, stars, lines, puan: lines.reduce((s, l) => s + l.puan, 0) };
}

/** Total XP needed to reach a given level (level 1 = 0). 100, 250, 450, 700, 1000 ... */
export function xpForLevel(level: number): number {
  return 25 * (level - 1) * (level + 2);
}

export function levelForXp(xp: number): number {
  let l = 1;
  while (xpForLevel(l + 1) <= xp) l++;
  return l;
}

export function levelProgress(xp: number): { level: number; current: number; needed: number; ratio: number } {
  const level = levelForXp(xp);
  const lo = xpForLevel(level), hi = xpForLevel(level + 1);
  return { level, current: xp - lo, needed: hi - lo, ratio: (xp - lo) / (hi - lo) };
}
