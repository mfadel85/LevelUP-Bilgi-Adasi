import type { Level, Question } from '../types.ts';
import { COUNT_EMOJIS, COUNT_NOUNS, genId, numberChoices, pick, randInt, type Rng } from './util.ts';

// ---------- 1. sınıf: Toplama (1-20) ----------

export function genAdd1(level: Level, rng: Rng): Question {
  const base = { id: genId('m1add'), skill: 'm1.add', grade: 1, difficulty: level, source: 'generator' as const };
  switch (level) {
    case 1: {
      const s = randInt(rng, 10, 14);
      const a = randInt(rng, 2, s - 2);
      const b = s - a;
      const emoji = pick(rng, COUNT_EMOJIS);
      const { choices, answer } = numberChoices(rng, s, 3, 2, 1);
      return {
        ...base, type: 'multiple_choice', prompt: 'Hepsi kaç tane?', display: `${a} + ${b} = ?`,
        visual: { kind: 'count', emoji, a, b, op: '+' }, choices, answer,
        explanation: `${a} tane ile ${b} tane birlikte ${s} tane eder.`,
      };
    }
    case 2: {
      const s = randInt(rng, 10, 16);
      const a = randInt(rng, 2, s - 2);
      const b = s - a;
      return {
        ...base, type: 'number_input', prompt: 'Toplamı bul.', display: `${a} + ${b} = ?`, answer: s,
        explanation: `${a}'den başlayıp ${b} ileri say: ${a + b}.`,
      };
    }
    case 3: {
      // 10..19 + b without crossing 20, or 10+b
      const a = randInt(rng, 10, 18);
      const maxB = 9 - (a % 10);
      const b = randInt(rng, 1, Math.max(1, maxB));
      const [x, y] = rng() < 0.3 ? [b, a] : [a, b];
      return {
        ...base, type: 'number_input', prompt: 'Toplamı bul.', display: `${x} + ${y} = ?`, answer: a + b,
        explanation: `Birlikleri topla: ${a % 10} + ${b} = ${(a % 10) + b}. Onluk aynı kalır: ${a + b}.`,
      };
    }
    case 4: {
      // crossing 10: a,b in 2..9, sum 11..18
      let a = 0, b = 0;
      do { a = randInt(rng, 2, 9); b = randInt(rng, 2, 9); } while (a + b <= 10);
      const need = 10 - a;
      return {
        ...base, type: 'number_input', prompt: 'Toplamı bul.', display: `${a} + ${b} = ?`, answer: a + b,
        explanation: `Önce 10'a tamamla: ${a} + ${need} = 10. Kalan ${b - need}: 10 + ${b - need} = ${a + b}.`,
      };
    }
    default: {
      const kind = randInt(rng, 0, 2);
      if (kind === 0) {
        const s = randInt(rng, 10, 20);
        const a = randInt(rng, 1, s - 1);
        const b = s - a;
        return {
          ...base, type: 'number_input', prompt: 'Kutudaki sayı kaç olmalı?', display: `${a} + ☐ = ${s}`, answer: b,
          explanation: `${s} - ${a} = ${b}. Kontrol: ${a} + ${b} = ${s}.`,
        };
      }
      if (kind === 1) {
        let a = 0, b = 0, c = 0;
        do { a = randInt(rng, 1, 9); b = randInt(rng, 1, 9); c = randInt(rng, 1, 9); } while (a + b + c < 10 || a + b + c > 20);
        return {
          ...base, type: 'number_input', prompt: 'Üç sayıyı topla.', display: `${a} + ${b} + ${c} = ?`, answer: a + b + c,
          explanation: `${a} + ${b} = ${a + b}, sonra ${a + b} + ${c} = ${a + b + c}.`,
        };
      }
      const { noun, emoji } = pick(rng, COUNT_NOUNS);
      const a = randInt(rng, 5, 12);
      const b = randInt(rng, Math.max(2, 10 - a), 20 - a);
      const tpl = pick(rng, [
        `Sepette ${a} ${noun} var. ${b} ${noun} daha ekledik. Şimdi sepette kaç ${noun} var?`,
        `Masada ${a} ${noun} vardı. Annem ${b} ${noun} daha koydu. Masada kaç ${noun} oldu?`,
        `Kutuda ${a} ${noun} var. Arkadaşım ${b} ${noun} getirdi. Toplam kaç ${noun} oldu?`,
      ]);
      return {
        ...base, type: 'number_input', prompt: tpl, emoji, answer: a + b,
        explanation: `${a} + ${b} = ${a + b}.`,
      };
    }
  }
}

// ---------- 1. sınıf: Çıkarma (1-20) ----------

export function genSub1(level: Level, rng: Rng): Question {
  const base = { id: genId('m1sub'), skill: 'm1.sub', grade: 1, difficulty: level, source: 'generator' as const };
  switch (level) {
    case 1: {
      const a = randInt(rng, 10, 14);
      const b = randInt(rng, 1, a - 1);
      const emoji = pick(rng, COUNT_EMOJIS);
      const { choices, answer } = numberChoices(rng, a - b, 3, 2, 0);
      return {
        ...base, type: 'multiple_choice', prompt: 'Kaç tane kaldı?', display: `${a} - ${b} = ?`,
        visual: { kind: 'count', emoji, a, b, op: '-' }, choices, answer,
        explanation: `${a} taneden ${b} tanesi gidince ${a - b} tane kalır.`,
      };
    }
    case 2: {
      const a = randInt(rng, 10, 16);
      const b = randInt(rng, 1, a - 1);
      return {
        ...base, type: 'number_input', prompt: 'Farkı bul.', display: `${a} - ${b} = ?`, answer: a - b,
        explanation: `${a}'den ${b} geri say: ${a - b}.`,
      };
    }
    case 3: {
      const a = randInt(rng, 11, 19);
      const b = randInt(rng, 1, a % 10 || 1);
      return {
        ...base, type: 'number_input', prompt: 'Farkı bul.', display: `${a} - ${b} = ?`, answer: a - b,
        explanation: `Birliklerden çıkar: ${a % 10} - ${b} = ${(a % 10) - b}. Onluk aynı kalır: ${a - b}.`,
      };
    }
    case 4: {
      let a = 0, b = 0;
      do { a = randInt(rng, 11, 18); b = randInt(rng, 2, 9); } while (b <= a % 10 || a - b < 1);
      const toTen = a - 10;
      return {
        ...base, type: 'number_input', prompt: 'Farkı bul.', display: `${a} - ${b} = ?`, answer: a - b,
        explanation: `Önce 10'a in: ${a} - ${toTen} = 10. Sonra kalan ${b - toTen}: 10 - ${b - toTen} = ${a - b}.`,
      };
    }
    default: {
      const kind = randInt(rng, 0, 2);
      if (kind === 0) {
        const a = randInt(rng, 10, 20);
        const c = randInt(rng, 1, a - 1);
        const b = a - c;
        return {
          ...base, type: 'number_input', prompt: 'Kutudaki sayı kaç olmalı?', display: `${a} - ☐ = ${c}`, answer: b,
          explanation: `${a} - ${c} = ${b}. Kontrol: ${a} - ${b} = ${c}.`,
        };
      }
      if (kind === 1) {
        const c = randInt(rng, 3, 12);
        const b = randInt(rng, Math.max(2, 10 - c), 20 - c);
        return {
          ...base, type: 'number_input', prompt: 'Kutudaki sayı kaç olmalı?', display: `☐ - ${b} = ${c}`, answer: b + c,
          explanation: `${c} + ${b} = ${b + c}. Kontrol: ${b + c} - ${b} = ${c}.`,
        };
      }
      const a = randInt(rng, 10, 20);
      const b = randInt(rng, 2, a - 1);
      const t = randInt(rng, 0, 2);
      let tpl: string;
      let emoji: string;
      if (t === 0) {
        emoji = '🐦';
        tpl = `Ağaçta ${a} kuş vardı. ${b} tanesi uçup gitti. Ağaçta kaç kuş kaldı?`;
      } else if (t === 1) {
        const n = pick(rng, COUNT_NOUNS);
        emoji = n.emoji;
        tpl = `Kutuda ${a} ${n.noun} var. ${b} tanesini kardeşime verdim. Kutuda kaç ${n.noun} kaldı?`;
      } else {
        const n = pick(rng, COUNT_NOUNS.filter((x) => ['elma', 'çilek', 'kurabiye', 'şeker'].includes(x.noun)));
        emoji = n.emoji;
        tpl = `Tabakta ${a} ${n.noun} vardı. ${b} tanesini yedik. Tabakta kaç ${n.noun} kaldı?`;
      }
      return {
        ...base, type: 'number_input', prompt: tpl, emoji, answer: a - b,
        explanation: `${a} - ${b} = ${a - b}.`,
      };
    }
  }
}
