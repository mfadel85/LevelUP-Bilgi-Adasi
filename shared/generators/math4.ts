import type { Level, Question } from '../types.ts';
import { genId, pick, randInt, shuffle, type Rng } from './util.ts';

const fmt = (n: number) => n.toLocaleString('tr-TR');

// ---------- 4. sınıf: Çarpma ----------

export function genMul4(level: Level, rng: Rng): Question {
  const base = { id: genId('m4mul'), skill: 'm4.mul', grade: 4, difficulty: level, source: 'generator' as const };
  switch (level) {
    case 1:
    case 2: {
      const a = level === 1 ? randInt(rng, 1, 5) : randInt(rng, 6, 10);
      const b = randInt(rng, 1, 10);
      const [x, y] = rng() < 0.5 ? [a, b] : [b, a];
      return {
        ...base, type: 'number_input', prompt: 'Çarpımı bul.', display: `${x} × ${y} = ?`, answer: a * b,
        explanation: `${a} tane ${b} = ${a * b}. (${a} × ${b} = ${a * b})`,
      };
    }
    case 3: {
      const a = randInt(rng, 12, 99);
      const b = randInt(rng, 2, 9);
      const t = Math.floor(a / 10) * 10, o = a % 10;
      return {
        ...base, type: 'number_input', prompt: 'Çarpımı bul.', display: `${a} × ${b} = ?`, answer: a * b,
        explanation: `${a} = ${t} + ${o}. ${t} × ${b} = ${t * b}, ${o} × ${b} = ${o * b}. Toplam: ${fmt(a * b)}.`,
      };
    }
    case 4: {
      if (rng() < 0.5) {
        const a = randInt(rng, 101, 999);
        const b = randInt(rng, 2, 9);
        const h = Math.floor(a / 100) * 100, t = Math.floor((a % 100) / 10) * 10, o = a % 10;
        return {
          ...base, type: 'number_input', prompt: 'Çarpımı bul.', display: `${a} × ${b} = ?`, answer: a * b,
          explanation: `${h}×${b}=${fmt(h * b)}, ${t}×${b}=${t * b}, ${o}×${b}=${o * b}. Toplam: ${fmt(a * b)}.`,
        };
      }
      const a = randInt(rng, 11, 40);
      const b = randInt(rng, 11, 25);
      const bt = Math.floor(b / 10) * 10, bo = b % 10;
      return {
        ...base, type: 'number_input', prompt: 'Çarpımı bul.', display: `${a} × ${b} = ?`, answer: a * b,
        explanation: `${a} × ${bo} = ${a * bo}, ${a} × ${bt} = ${a * bt}. Toplam: ${fmt(a * b)}.`,
      };
    }
    default: {
      if (rng() < 0.6) {
        const a = randInt(rng, 101, 499);
        const b = randInt(rng, 11, 49);
        const bt = Math.floor(b / 10) * 10, bo = b % 10;
        return {
          ...base, type: 'number_input', prompt: 'Çarpımı bul.', display: `${a} × ${b} = ?`, answer: a * b,
          explanation: `${a} × ${bo} = ${fmt(a * bo)}, ${a} × ${bt} = ${fmt(a * bt)}. Toplam: ${fmt(a * b)}.`,
        };
      }
      const t = randInt(rng, 0, 2);
      if (t === 0) {
        const boxes = randInt(rng, 12, 48), per = randInt(rng, 6, 24);
        return {
          ...base, type: 'number_input', emoji: '📦',
          prompt: `Bir markette ${boxes} koli var. Her kolide ${per} şişe su bulunuyor. Markette toplam kaç şişe su vardır?`,
          answer: boxes * per, explanation: `${boxes} × ${per} = ${fmt(boxes * per)} şişe.`,
        };
      }
      if (t === 1) {
        const rows = randInt(rng, 12, 35), seats = randInt(rng, 12, 30);
        return {
          ...base, type: 'number_input', emoji: '🎭',
          prompt: `Bir tiyatro salonunda ${rows} sıra var. Her sırada ${seats} koltuk bulunuyor. Salonda toplam kaç koltuk vardır?`,
          answer: rows * seats, explanation: `${rows} × ${seats} = ${fmt(rows * seats)} koltuk.`,
        };
      }
      const price = randInt(rng, 15, 95), count = randInt(rng, 12, 40);
      return {
        ...base, type: 'number_input', emoji: '📚',
        prompt: `Tanesi ${price} TL olan kitaplardan ${count} tane alındı. Kaç TL ödenir?`,
        answer: price * count, explanation: `${price} × ${count} = ${fmt(price * count)} TL.`,
      };
    }
  }
}

// ---------- 4. sınıf: Bölme ----------

export function genDiv4(level: Level, rng: Rng): Question {
  const base = { id: genId('m4div'), skill: 'm4.div', grade: 4, difficulty: level, source: 'generator' as const };
  switch (level) {
    case 1:
    case 2: {
      const b = level === 1 ? randInt(rng, 2, 5) : randInt(rng, 6, 10);
      const q = randInt(rng, 1, 10);
      return {
        ...base, type: 'number_input', prompt: 'Bölümü bul.', display: `${b * q} ÷ ${b} = ?`, answer: q,
        explanation: `${b} × ${q} = ${b * q} olduğu için ${b * q} ÷ ${b} = ${q}.`,
      };
    }
    case 3: {
      const b = randInt(rng, 2, 9);
      const q = randInt(rng, 11, Math.floor(99 / b));
      return {
        ...base, type: 'number_input', prompt: 'Bölümü bul.', display: `${b * q} ÷ ${b} = ?`, answer: q,
        explanation: `${b} × ${q} = ${b * q}. Yani ${b * q} ÷ ${b} = ${q}.`,
      };
    }
    case 4: {
      const b = randInt(rng, 3, 9);
      const q = randInt(rng, 3, Math.floor(95 / b));
      const r = randInt(rng, 1, b - 1);
      const a = b * q + r;
      // multiple choice "q kalan r"
      const opts = new Set<string>([`${q} kalan ${r}`]);
      const candidates = [
        `${q} kalan ${r === 1 ? 2 : r - 1}`,
        `${q + 1} kalan ${r}`,
        `${q > 1 ? q - 1 : q + 2} kalan ${r}`,
        `${q} kalan 0`,
      ];
      for (const c of shuffle(rng, candidates)) { if (opts.size >= 3) break; opts.add(c); }
      const choices = shuffle(rng, [...opts]);
      return {
        ...base, type: 'multiple_choice', prompt: 'Bölüm ve kalan nedir?', display: `${a} ÷ ${b} = ?`,
        choices, answer: choices.indexOf(`${q} kalan ${r}`),
        explanation: `${b} × ${q} = ${b * q}. ${a} - ${b * q} = ${r}. Bölüm ${q}, kalan ${r}.`,
      };
    }
    default: {
      if (rng() < 0.6) {
        const b = randInt(rng, 2, 9);
        const q = randInt(rng, Math.ceil(100 / b), Math.floor(999 / b));
        return {
          ...base, type: 'number_input', prompt: 'Bölümü bul.', display: `${b * q} ÷ ${b} = ?`, answer: q,
          explanation: `${b} × ${q} = ${b * q}. Yani ${b * q} ÷ ${b} = ${q}.`,
        };
      }
      const t = pick(rng, [0, 1, 2]);
      if (t === 0) {
        const kids = randInt(rng, 3, 9), each = randInt(rng, 12, 60);
        return {
          ...base, type: 'number_input', emoji: '🍬',
          prompt: `${kids * each} şeker ${kids} çocuğa eşit olarak paylaştırılıyor. Her çocuk kaç şeker alır?`,
          answer: each, explanation: `${kids * each} ÷ ${kids} = ${each}.`,
        };
      }
      if (t === 1) {
        const per = randInt(rng, 4, 9), boxes = randInt(rng, 15, 80);
        return {
          ...base, type: 'number_input', emoji: '🥚',
          prompt: `${per * boxes} yumurta, her kutuya ${per} tane olacak şekilde kutulara konuyor. Kaç kutu gerekir?`,
          answer: boxes, explanation: `${per * boxes} ÷ ${per} = ${boxes} kutu.`,
        };
      }
      const pages = randInt(rng, 6, 9), days = randInt(rng, 12, 40);
      return {
        ...base, type: 'number_input', emoji: '📖',
        prompt: `${pages * days} sayfalık bir kitabı her gün ${pages} sayfa okuyarak kaç günde bitiririz?`,
        answer: days, explanation: `${pages * days} ÷ ${pages} = ${days} gün.`,
      };
    }
  }
}
