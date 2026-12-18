import type { Level, Question } from '../types.ts';
import { genId, pick, randInt, shuffle, type Rng } from './util.ts';

const fmt = (n: number) => n.toLocaleString('tr-TR');

// ---------- 4. sınıf: Çarpma (2x1'den 3x2 ve çok adımlı problemlere) ----------

export function genMul4(level: Level, rng: Rng): Question {
  const base = { id: genId('m4mul'), skill: 'm4.mul', grade: 4, difficulty: level, source: 'generator' as const };
  switch (level) {
    case 1: {
      const a = randInt(rng, 12, 39);
      const b = randInt(rng, 3, 9);
      const t = Math.floor(a / 10) * 10, o = a % 10;
      return {
        ...base, type: 'number_input', prompt: 'Çarpımı bul.', display: `${a} × ${b} = ?`, answer: a * b,
        explanation: `${t} × ${b} = ${t * b}, ${o} × ${b} = ${o * b}. Toplam: ${fmt(a * b)}.`,
      };
    }
    case 2: {
      const a = randInt(rng, 42, 99);
      const b = randInt(rng, 4, 9);
      const t = Math.floor(a / 10) * 10, o = a % 10;
      return {
        ...base, type: 'number_input', prompt: 'Çarpımı bul.', display: `${a} × ${b} = ?`, answer: a * b,
        explanation: `${t} × ${b} = ${t * b}, ${o} × ${b} = ${o * b}. Toplam: ${fmt(a * b)}.`,
      };
    }
    case 3: {
      const a = randInt(rng, 124, 987);
      const b = randInt(rng, 3, 9);
      const h = Math.floor(a / 100) * 100, t = Math.floor((a % 100) / 10) * 10, o = a % 10;
      return {
        ...base, type: 'number_input', prompt: 'Çarpımı bul.', display: `${a} × ${b} = ?`, answer: a * b,
        explanation: `${h}×${b}=${fmt(h * b)}, ${t}×${b}=${t * b}, ${o}×${b}=${o * b}. Toplam: ${fmt(a * b)}.`,
      };
    }
    case 4: {
      const a = randInt(rng, 16, 78);
      const b = randInt(rng, 12, 39);
      const bt = Math.floor(b / 10) * 10, bo = b % 10;
      return {
        ...base, type: 'number_input', prompt: 'Çarpımı bul.', display: `${a} × ${b} = ?`, answer: a * b,
        explanation: `${a} × ${bo} = ${fmt(a * bo)}, ${a} × ${bt} = ${fmt(a * bt)}. Toplam: ${fmt(a * b)}.`,
      };
    }
    default: {
      if (rng() < 0.5) {
        const a = randInt(rng, 125, 540);
        const b = randInt(rng, 13, 49);
        const bt = Math.floor(b / 10) * 10, bo = b % 10;
        return {
          ...base, type: 'number_input', prompt: 'Çarpımı bul.', display: `${a} × ${b} = ?`, answer: a * b,
          explanation: `${a} × ${bo} = ${fmt(a * bo)}, ${a} × ${bt} = ${fmt(a * bt)}. Toplam: ${fmt(a * b)}.`,
        };
      }
      const t = randInt(rng, 0, 2);
      if (t === 0) {
        const boxes = randInt(rng, 14, 36), per = randInt(rng, 12, 24), extra = randInt(rng, 15, 60);
        const ans = boxes * per + extra;
        return {
          ...base, type: 'number_input', emoji: '📦',
          prompt: `Bir depoda her birinde ${per} şişe su olan ${boxes} koli ve açıkta ${extra} şişe su vardır. Depoda toplam kaç şişe su vardır?`,
          answer: ans, explanation: `${boxes} × ${per} = ${fmt(boxes * per)} şişe. + ${extra} = ${fmt(ans)} şişe.`,
        };
      }
      if (t === 1) {
        const rows = randInt(rng, 15, 32), seats = randInt(rng, 14, 28), empty = randInt(rng, 12, 45);
        const ans = rows * seats - empty;
        return {
          ...base, type: 'number_input', emoji: '🎭',
          prompt: `Bir salonda ${rows} sıra ve her sırada ${seats} koltuk vardır. Gösteride ${empty} koltuk boş kaldığına göre kaç kişi izlemiştir?`,
          answer: ans, explanation: `Toplam koltuk: ${rows} × ${seats} = ${fmt(rows * seats)}. İzleyici: ${fmt(rows * seats)} - ${empty} = ${fmt(ans)}.`,
        };
      }
      const p1 = randInt(rng, 25, 65), c1 = randInt(rng, 12, 25), p2 = randInt(rng, 15, 40), c2 = randInt(rng, 8, 18);
      const ans = p1 * c1 + p2 * c2;
      return {
        ...base, type: 'number_input', emoji: '📚',
        prompt: `Tanesi ${p1} TL olan kitaplardan ${c1} tane ve tanesi ${p2} TL olan defterlerden ${c2} tane alındı. Toplam kaç TL ödenir?`,
        answer: ans, explanation: `Kitaplar: ${p1}×${c1}=${fmt(p1 * c1)} TL, defterler: ${p2}×${c2}=${fmt(p2 * c2)} TL. Toplam: ${fmt(ans)} TL.`,
      };
    }
  }
}

// ---------- 4. sınıf: Bölme ----------

export function genDiv4(level: Level, rng: Rng): Question {
  const base = { id: genId('m4div'), skill: 'm4.div', grade: 4, difficulty: level, source: 'generator' as const };
  switch (level) {
    case 1: {
      const b = randInt(rng, 3, 8);
      const q = randInt(rng, 12, Math.floor(99 / b));
      return {
        ...base, type: 'number_input', prompt: 'Bölümü bul.', display: `${b * q} ÷ ${b} = ?`, answer: q,
        explanation: `${b} × ${q} = ${b * q} olduğu için ${b * q} ÷ ${b} = ${q}.`,
      };
    }
    case 2: {
      const b = randInt(rng, 4, 9);
      const q = randInt(rng, 11, Math.floor(95 / b));
      const r = randInt(rng, 1, b - 1);
      const a = b * q + r;
      const opts = new Set<string>([`${q} kalan ${r}`]);
      const candidates = [
        `${q} kalan ${r === 1 ? 2 : r - 1}`,
        `${q + 1} kalan ${r}`,
        `${q > 1 ? q - 1 : q + 2} kalan ${r}`,
        `${q - 1} kalan ${r + 1 < b ? r + 1 : 1}`,
      ];
      for (const c of shuffle(rng, candidates)) { if (opts.size >= 3) break; opts.add(c); }
      const choices = shuffle(rng, [...opts]);
      return {
        ...base, type: 'multiple_choice', prompt: 'Bölüm ve kalan nedir?', display: `${a} ÷ ${b} = ?`,
        choices, answer: choices.indexOf(`${q} kalan ${r}`),
        explanation: `${b} × ${q} = ${b * q}. ${a} - ${b * q} = ${r}. Bölüm ${q}, kalan ${r}.`,
      };
    }
    case 3: {
      const b = randInt(rng, 3, 9);
      const q = randInt(rng, Math.ceil(120 / b), Math.floor(980 / b));
      return {
        ...base, type: 'number_input', prompt: 'Bölümü bul.', display: `${b * q} ÷ ${b} = ?`, answer: q,
        explanation: `${b} × ${q} = ${fmt(b * q)}. Yani ${fmt(b * q)} ÷ ${b} = ${q}.`,
      };
    }
    case 4: {
      if (rng() < 0.5) {
        const b = randInt(rng, 4, 9);
        const q = randInt(rng, Math.ceil(120 / b), Math.floor(950 / b));
        const r = randInt(rng, 1, b - 1);
        const a = b * q + r;
        const opts = new Set<string>([`${q} kalan ${r}`]);
        const candidates = [
          `${q} kalan ${r === 1 ? 2 : r - 1}`,
          `${q + 1} kalan ${r}`,
          `${q - 1} kalan ${r}`,
        ];
        for (const c of candidates) { if (opts.size >= 3) break; opts.add(c); }
        const choices = shuffle(rng, [...opts]);
        return {
          ...base, type: 'multiple_choice', prompt: 'Bölüm ve kalan nedir?', display: `${a} ÷ ${b} = ?`,
          choices, answer: choices.indexOf(`${q} kalan ${r}`),
          explanation: `${b} × ${q} = ${fmt(b * q)}. ${a} - ${fmt(b * q)} = ${r}. Bölüm ${q}, kalan ${r}.`,
        };
      }
      const b = randInt(rng, 6, 14);
      const q = randInt(rng, 18, 45);
      const r = randInt(rng, 2, b - 1);
      const a = b * q + r;
      return {
        ...base, type: 'number_input',
        prompt: `Bir bölme işleminde bölen ${b}, bölüm ${q} ve kalan ${r}'dir. Bölünen sayı kaçtır?`,
        display: `☐ ÷ ${b} = ${q} (kalan ${r})`,
        answer: a,
        explanation: `Bölünen = (Bölen × Bölüm) + Kalan = (${b} × ${q}) + ${r} = ${fmt(b * q)} + ${r} = ${fmt(a)}.`,
      };
    }
    default: {
      if (rng() < 0.5) {
        const b = randInt(rng, 12, 28);
        const q = randInt(rng, 14, 48);
        return {
          ...base, type: 'number_input', prompt: 'Bölümü bul.', display: `${fmt(b * q)} ÷ ${b} = ?`, answer: q,
          explanation: `${b} × ${q} = ${fmt(b * q)}. Yani ${fmt(b * q)} ÷ ${b} = ${q}.`,
        };
      }
      const t = pick(rng, [0, 1]);
      if (t === 0) {
        const per = randInt(rng, 12, 24), boxes = randInt(rng, 15, 38), rem = randInt(rng, 3, per - 1);
        const total = per * boxes + rem;
        return {
          ...base, type: 'number_input', emoji: '🥚',
          prompt: `${fmt(total)} yumurta ${per}'şerli kolilere dolduruluyor. Tam dolan kaç koli olur? (Artanlar hariç)`,
          answer: boxes,
          explanation: `${fmt(total)} ÷ ${per} = ${boxes} koli (kalan ${rem} yumurta).`,
        };
      }
      const kids = randInt(rng, 6, 12), each = randInt(rng, 24, 65), extra = randInt(rng, 18, 60);
      const total = kids * each - extra;
      return {
        ...base, type: 'number_input', emoji: '🍬',
        prompt: `${fmt(total + extra)} şekerden ${extra} tanesi yeniyor. Kalan şekerler ${kids} çocuğa eşit paylaştırılırsa her çocuk kaç şeker alır?`,
        answer: each,
        explanation: `Kalan: ${fmt(total + extra)} - ${extra} = ${fmt(total)}. Paylaşım: ${fmt(total)} ÷ ${kids} = ${each}.`,
      };
    }
  }
}
