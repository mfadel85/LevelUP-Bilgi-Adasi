import type { BilsemGridData, Choice, Level, Question } from '../types.ts';
import { genId, numberChoices, pick, randInt, shuffle, type Rng } from './util.ts';

const PALETTE = ['#fbbf24', '#38bdf8', '#a855f7', '#34d399', '#fb7185'];
const SHAPES: ('circle' | 'square' | 'triangle' | 'diamond' | 'star' | 'hex')[] = [
  'circle', 'square', 'triangle', 'diamond', 'star', 'hex',
];

function gridKey(g: BilsemGridData): string {
  return `${g.size}|${g.cells.map((c) => c ?? '_').join(',')}|${g.dot ?? ''}`;
}

function makeUniqueGridChoices(rng: Rng, correct: BilsemGridData, mutate: () => BilsemGridData): { choices: Choice[]; answer: number } {
  const seen = new Set<string>([gridKey(correct)]);
  const list: BilsemGridData[] = [correct];
  let guard = 0;
  while (list.length < 3 && guard++ < 80) {
    const d = mutate();
    const k = gridKey(d);
    if (!seen.has(k)) {
      seen.add(k);
      list.push(d);
    }
  }
  // fallback flip if needed
  while (list.length < 3) {
    const cells = [...correct.cells];
    const idx = list.length % cells.length;
    cells[idx] = cells[idx] ? null : PALETTE[0];
    list.push({ ...correct, cells });
  }
  const shuffled = shuffle(rng, list);
  const answer = shuffled.findIndex((g) => gridKey(g) === gridKey(correct));
  return {
    choices: shuffled.map((grid) => ({ visual: { kind: 'b_grid', grid } })),
    answer,
  };
}

// =====================================================================
// 1. b1.pattern: Sayı dizisi, 3x3 Matris, Kelime Şifresi
// =====================================================================

export function genBilsemPattern(level: Level, rng: Rng): Question {
  const base = { id: genId('b1pat'), skill: 'b1.pattern', grade: 1, difficulty: level, source: 'generator' as const };
  const kind = randInt(rng, 0, 2);

  if (kind === 0) {
    // Number sequence
    let seq: number[] = [];
    let exp = '';
    if (level <= 2) {
      const step = pick(rng, [2, 3, 4, 5, 10]);
      const start = randInt(rng, 1, 20);
      seq = Array.from({ length: 6 }, (_, i) => start + i * step);
      exp = `Sayılar her adımda ${step} artıyor: ${seq[4]} + ${step} = ${seq[5]}.`;
    } else if (level <= 4) {
      const step = pick(rng, [3, 4, 6, 7, 8, -2, -3]);
      const start = step < 0 ? randInt(rng, 30, 50) : randInt(rng, 2, 15);
      seq = Array.from({ length: 6 }, (_, i) => start + i * step);
      exp = step > 0
        ? `Sayılar ${step}'er artıyor: ${seq[4]} + ${step} = ${seq[5]}.`
        : `Sayılar ${-step}'er azalıyor: ${seq[4]} - ${-step} = ${seq[5]}.`;
    } else {
      // +1, +2, +3, +4, +5
      const start = randInt(rng, 1, 10);
      seq = [start];
      for (let i = 1; i <= 5; i++) seq.push(seq[i - 1] + i);
      exp = `Artış miktarı her adımda 1 artıyor (+1, +2, +3, +4, +5): ${seq[4]} + 5 = ${seq[5]}.`;
    }
    const ans = seq[5];
    const { choices, answer } = numberChoices(rng, ans, 3, 4, 1);
    return {
      ...base, type: 'multiple_choice',
      prompt: 'Sayıların dizilişine göre ? yerine hangi sayı gelmelidir?',
      display: `${seq.slice(0, 5).join('  ')}  ?`,
      choices, answer, explanation: exp,
    };
  }

  if (kind === 1) {
    // 3x3 Shape & Color Matrix
    const shapes = shuffle(rng, [...SHAPES]).slice(0, 3);
    const colors = shuffle(rng, [...PALETTE]).slice(0, 3);
    const rows = shapes.map((shape) => colors.map((color) => ({ shape, color })));
    const target = rows[2][2];
    const dist1 = { shape: rows[1][2].shape, color: target.color };
    const dist2 = { shape: target.shape, color: rows[2][1].color };
    const opts = shuffle(rng, [target, dist1, dist2]);
    const answer = opts.findIndex((o) => o.shape === target.shape && o.color === target.color);
    return {
      ...base, type: 'multiple_choice',
      prompt: 'Tabloda ? yerine hangi şekil gelmelidir?',
      visual: { kind: 'b_matrix', rows },
      choices: opts.map((o) => ({ visual: { kind: 'b_matrix', rows: [[o]] } })),
      answer,
      explanation: `3. satırın şekli ve 3. sütunun rengi birleşir.`,
    };
  }

  // Letter -> digit cipher
  const pairs: [string, string][] = [
    ['İPEK', 'KEPEK'],
    ['ABLA', 'BABA'],
    ['KARE', 'KEK'],
    ['EŞEK', 'KEK'],
    ['PARA', 'ARA'],
    ['MASA', 'ASMA'],
    ['ELMA', 'LALE'],
    ['OKUL', 'KOLU'],
  ];
  const [sampleWord, targetWord] = pick(rng, pairs);
  const digits = shuffle(rng, ['1', '2', '3', '4', '5', '6', '7', '8', '9']);
  const map = new Map<string, string>();
  let dIdx = 0;
  for (const ch of sampleWord + targetWord) {
    if (!map.has(ch)) map.set(ch, digits[dIdx++]);
  }
  const codeOf = (w: string) => [...w].map((c) => map.get(c)!).join('');
  const sampleCode = codeOf(sampleWord);
  const targetCode = codeOf(targetWord);

  const opts = new Set<string>([targetCode]);
  while (opts.size < 3) {
    const arr = [...targetCode];
    const i = randInt(rng, 0, arr.length - 1);
    arr[i] = pick(rng, digits);
    opts.add(arr.join(''));
  }
  const choices = shuffle(rng, [...opts]);
  return {
    ...base, type: 'multiple_choice',
    prompt: `Şifreleme kuralına göre "${targetWord}" kelimesinin şifresi hangisidir?`,
    visual: { kind: 'b_cipher', sampleWord, sampleCode, targetWord },
    choices, answer: choices.indexOf(targetCode),
    explanation: `Her harf aynı rakamı gösterir. "${targetWord}" için doğru şifre: ${targetCode}.`,
  };
}

// =====================================================================
// 2. b1.visual: Kare Birleştirme, Negatif, Ayna, Döndürme
// =====================================================================

export function genBilsemVisual(level: Level, rng: Rng): Question {
  const base = { id: genId('b1vis'), skill: 'b1.visual', grade: 1, difficulty: level, source: 'generator' as const };
  const kind = level === 1 ? pick(rng, [1, 2]) : randInt(rng, 0, 3);

  if (kind === 0) {
    // Grid overlay (1 + 2 = ?)
    const c1 = PALETTE[0], c2 = PALETTE[1];
    const aCells: (string | null)[] = Array.from({ length: 9 }, () => (rng() < 0.35 ? c1 : null));
    const bCells: (string | null)[] = Array.from({ length: 9 }, (_, i) => (!aCells[i] && rng() < 0.4 ? c2 : null));
    // ensure at least 2 colored in each
    aCells[0] = c1; bCells[4] = bCells[4] ?? (aCells[4] ? null : c2);
    const resCells = aCells.map((v, i) => v ?? bCells[i]);
    const correct: BilsemGridData = { size: 3, cells: resCells };
    const { choices, answer } = makeUniqueGridChoices(rng, correct, () => {
      const cells = [...resCells];
      const i = randInt(rng, 0, 8);
      cells[i] = cells[i] ? null : pick(rng, [c1, c2]);
      return { size: 3, cells };
    });
    return {
      ...base, type: 'multiple_choice',
      prompt: '1 numaralı şekil, 2 numaralı şeklin üzerine konulursa hangi görüntü oluşur?',
      visual: { kind: 'b_overlay', a: { size: 3, cells: aCells }, b: { size: 3, cells: bCells } },
      choices, answer,
      explanation: 'İki şekildeki dolu kareler birleşir, beyaz kareler boş kalır.',
    };
  }

  if (kind === 1) {
    // Negative (black <-> white)
    const cells: (string | null)[] = Array.from({ length: 9 }, () => (rng() < 0.45 ? '#1e293b' : null));
    cells[0] = '#1e293b'; cells[8] = null;
    const negCells = cells.map((c) => (c ? null : '#1e293b'));
    const correct: BilsemGridData = { size: 3, cells: negCells };
    const { choices, answer } = makeUniqueGridChoices(rng, correct, () => {
      const c = [...negCells];
      const i = randInt(rng, 0, 8);
      c[i] = c[i] ? null : '#1e293b';
      return { size: 3, cells: c };
    });
    return {
      ...base, type: 'multiple_choice',
      prompt: 'Şeklin negatifi (siyahlar beyaz, beyazlar siyah) hangisidir?',
      visual: { kind: 'b_grid', grid: { size: 3, cells } },
      choices, answer,
      explanation: 'Siyah kareler beyaz, beyaz kareler siyah olur.',
    };
  }

  if (kind === 2) {
    // Vertical mirror of 2x2 grid
    const cols = shuffle(rng, [...PALETTE]);
    const cells = [cols[0], cols[1], cols[2], null];
    const dot = randInt(rng, 0, 3);
    const mirrorMap = [1, 0, 3, 2];
    const resCells = mirrorMap.map((i) => cells[i]);
    const resDot = mirrorMap.indexOf(dot);
    const correct: BilsemGridData = { size: 2, cells: resCells, dot: resDot };
    const { choices, answer } = makeUniqueGridChoices(rng, correct, () => {
      const perm = shuffle(rng, [0, 1, 2, 3]);
      return { size: 2, cells: perm.map((i) => cells[i]), dot: randInt(rng, 0, 3) };
    });
    return {
      ...base, type: 'multiple_choice',
      prompt: 'Şeklin aynadaki görüntüsü hangisidir?',
      visual: { kind: 'b_mirror', grid: { size: 2, cells, dot } },
      choices, answer,
      explanation: 'Aynada sağdaki kareler sola, soldaki kareler sağa geçer.',
    };
  }

  // Rotation 90 or 180 clockwise of 2x2 grid
  const deg: 90 | 180 = level <= 2 ? 180 : pick(rng, [90, 180]);
  const cols = shuffle(rng, [...PALETTE]);
  const cells = [cols[0], cols[1], cols[2], cols[3]];
  const dot = randInt(rng, 0, 3);
  const rot90 = [2, 0, 3, 1];
  const rot180 = [3, 2, 1, 0];
  const map = deg === 90 ? rot90 : rot180;
  const resCells = map.map((i) => cells[i]);
  const resDot = map.indexOf(dot);
  const correct: BilsemGridData = { size: 2, cells: resCells, dot: resDot };
  const { choices, answer } = makeUniqueGridChoices(rng, correct, () => {
    const perm = shuffle(rng, [0, 1, 2, 3]);
    return { size: 2, cells: perm.map((i) => cells[i]), dot: randInt(rng, 0, 3) };
  });
  return {
    ...base, type: 'multiple_choice',
    prompt: `Şekil saat yönünde ${deg}° döndürülürse hangi görüntü elde edilir?`,
    visual: { kind: 'b_rotate', grid: { size: 2, cells, dot }, deg },
    choices, answer,
    explanation: `Saat yönünde ${deg}° döndürüldüğünde her kare yeni yerine geçer.`,
  };
}

// =====================================================================
// 3. b1.logic: Birim Küpler, Şekil Sayma, Kelime Avı
// =====================================================================

export function genBilsemLogic(level: Level, rng: Rng): Question {
  const base = { id: genId('b1log'), skill: 'b1.logic', grade: 1, difficulty: level, source: 'generator' as const };
  const kind = randInt(rng, 0, 2);

  if (kind === 0) {
    // Unit cubes counting (2x2 or 2x3 base)
    const rows = level <= 2 ? 2 : 2;
    const colsCount = level <= 2 ? 2 : 3;
    const maxH = level <= 2 ? 2 : 3;
    const cols: number[][] = [];
    let total = 0;
    for (let r = 0; r < rows; r++) {
      const row: number[] = [];
      for (let c = 0; c < colsCount; c++) {
        const h = r === 0 && c === 0 ? randInt(rng, 2, maxH) : randInt(rng, 1, maxH);
        row.push(h);
        total += h;
      }
      cols.push(row);
    }
    const { choices, answer } = numberChoices(rng, total, 3, 2, 3);
    return {
      ...base, type: 'multiple_choice',
      prompt: 'Şekil kaç birim küpten oluşmaktadır?',
      visual: { kind: 'b_cubes', cols },
      choices, answer,
      explanation: `Üst üste duran küpleri sütun sütun sayarsak toplam ${total} birim küp vardır.`,
    };
  }

  if (kind === 1) {
    // Count triangles or rectangles
    const shape = rng() < 0.5 ? 'tri' : 'rect';
    const parts = randInt(rng, 2, level >= 4 ? 4 : 3);
    // n adjacent parts -> n*(n+1)/2 shapes
    const total = (parts * (parts + 1)) / 2;
    const { choices, answer } = numberChoices(rng, total, 3, 2, 2);
    const label = shape === 'tri' ? 'üçgen' : 'dikdörtgen';
    return {
      ...base, type: 'multiple_choice',
      prompt: `Şekilde toplam kaç tane ${label} vardır?`,
      visual: { kind: 'b_shapes', shape, parts },
      choices, answer,
      explanation: `Tekli ${parts} tane + ikili/üçlü birleşimler ile toplam ${total} ${label} vardır.`,
    };
  }

  // Word hunt
  const words = [
    { target: 'DENİZ', fakes: ['DNEİZ', 'DENİA', 'DENZİ'] },
    { target: 'BALIK', fakes: ['BAILK', 'BALİK', 'BAKIL'] },
    { target: 'KALEM', fakes: ['KELEM', 'KALEN', 'KLAEM'] },
    { target: 'SİMİT', fakes: ['SİNİT', 'SİMİİ', 'SİMTİ'] },
    { target: 'ÇİÇEK', fakes: ['CİÇEK', 'ÇİCEK', 'ÇİKİK'] },
  ];
  const w = pick(rng, words);
  let targetCount = 0;
  const lines: string[] = [];
  for (let r = 0; r < 3; r++) {
    let line = '';
    for (let c = 0; c < 3; c++) {
      if (rng() < 0.55) {
        line += w.target;
        targetCount++;
      } else {
        line += pick(rng, w.fakes);
      }
    }
    lines.push(line);
  }
  if (targetCount === 0) {
    lines[0] = w.target + lines[0].slice(w.target.length);
    targetCount = 1;
  }
  const { choices, answer } = numberChoices(rng, targetCount, 3, 2, 1);
  return {
    ...base, type: 'multiple_choice',
    prompt: `Aşağıda kaç tane "${w.target}" kelimesi vardır?`,
    visual: { kind: 'b_words', lines },
    choices, answer,
    explanation: `Satır satır dikkatle saydığımızda ${targetCount} tane "${w.target}" kelimesi vardır.`,
  };
}
