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
  while (list.length < 3 && guard++ < 100) {
    const d = mutate();
    const k = gridKey(d);
    if (!seen.has(k)) {
      seen.add(k);
      list.push(d);
    }
  }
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

function mirrorCells(cells: (string | null)[], size: 2 | 3): (string | null)[] {
  const out = [...cells];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      out[r * size + (size - 1 - c)] = cells[r * size + c];
    }
  }
  return out;
}

function rotateCells90(cells: (string | null)[], size: 2 | 3): (string | null)[] {
  const out = [...cells];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      out[c * size + (size - 1 - r)] = cells[r * size + c];
    }
  }
  return out;
}

function rotateIdx90(idx: number, size: 2 | 3): number {
  const r = Math.floor(idx / size);
  const c = idx % size;
  return c * size + (size - 1 - r);
}

// =====================================================================
// 1. b1.pattern: Zor Sayı Dizileri, 3x3 Matris, Kelime Şifresi
// =====================================================================

export function genBilsemPattern(level: Level, rng: Rng): Question {
  const base = { id: genId('b1pat'), skill: 'b1.pattern', grade: 1, difficulty: level, source: 'generator' as const };
  const kind = randInt(rng, 0, 2);

  if (kind === 0) {
    let seq: number[] = [];
    let exp = '';
    if (level === 1) {
      const step = pick(rng, [4, 6, 7, 8, 9]);
      const start = randInt(rng, 5, 25);
      seq = Array.from({ length: 6 }, (_, i) => start + i * step);
      exp = `Sayılar her adımda ${step} artıyor: ${seq[4]} + ${step} = ${seq[5]}.`;
    } else if (level === 2) {
      // Alternating +a, -b
      const a = randInt(rng, 5, 9);
      const b = randInt(rng, 2, a - 2);
      const start = randInt(rng, 8, 20);
      seq = [start];
      for (let i = 1; i < 6; i++) seq.push(seq[i - 1] + (i % 2 === 1 ? a : -b));
      exp = `Kural dönüşümlü (+${a}, -${b}): ${seq[4]} + ${a} = ${seq[5]}.`;
    } else if (level === 3) {
      // Growing step: +2, +4, +6, +8, +10
      const start = randInt(rng, 2, 12);
      const mult = pick(rng, [1, 2]);
      seq = [start];
      for (let i = 1; i < 6; i++) seq.push(seq[i - 1] + i * mult);
      exp = `Artış her adımda ${mult} büyüyor (+${mult}, +${2 * mult}, ...): ${seq[4]} + ${5 * mult} = ${seq[5]}.`;
    } else if (level === 4) {
      // x2 + k or x2 - k
      const start = randInt(rng, 2, 5);
      const k = pick(rng, [1, 2, -1]);
      seq = [start];
      for (let i = 1; i < 6; i++) seq.push(seq[i - 1] * 2 + k);
      exp = `Kural: Her sayı 2 ile çarpılıp ${k >= 0 ? `${k} ekleniyor` : `${-k} çıkarılıyor`}: (${seq[4]} × 2) ${k >= 0 ? `+ ${k}` : `- ${-k}`} = ${seq[5]}.`;
    } else {
      // Fibonacci-like: next = sum of previous two
      const a = randInt(rng, 2, 6);
      const b = randInt(rng, 3, 9);
      seq = [a, b];
      for (let i = 2; i < 6; i++) seq.push(seq[i - 1] + seq[i - 2]);
      exp = `Her sayı kendinden önceki iki sayının toplamıdır: ${seq[3]} + ${seq[4]} = ${seq[5]}.`;
    }
    const ans = seq[5];
    const { choices, answer } = numberChoices(rng, ans, 3, Math.max(4, Math.round(ans * 0.15)), 1);
    return {
      ...base, type: 'multiple_choice',
      prompt: 'Sayıların dizilişine göre ? yerine hangi sayı gelmelidir?',
      display: `${seq.slice(0, 5).join('  ')}  ?`,
      choices, answer, explanation: exp,
    };
  }

  if (kind === 1) {
    const shapes = shuffle(rng, [...SHAPES]).slice(0, 3);
    const colors = shuffle(rng, [...PALETTE]).slice(0, 3);
    // Shift colors per row (Latin square) for level >= 3 so both shape & color vary across rows!
    const rows = shapes.map((shape, rIdx) =>
      [0, 1, 2].map((cIdx) => ({
        shape,
        color: level >= 3 ? colors[(cIdx + rIdx) % 3] : colors[cIdx],
      })),
    );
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
      explanation: level >= 3
        ? `Her satırda aynı şekil var ve her renk bir kez kullanılıyor.`
        : `3. satırın şekli ve 3. sütunun rengi birleşir.`,
    };
  }

  const pairs: [string, string][] = [
    ['KARTAL', 'TARAK'],
    ['KALEMLİK', 'KELİME'],
    ['PAPATYA', 'YAPAY'],
    ['MERDİVEN', 'DERİN'],
    ['PORTAKAL', 'KARTOP'],
    ['KELEBEK', 'BEKLE'],
    ['KARANFİL', 'FİNAL'],
  ];
  const [sampleWord, targetWord] = pick(rng, pairs);
  const digits = shuffle(rng, ['1', '2', '3', '4', '5', '6', '7', '8', '9']);
  const map = new Map<string, string>();
  let dIdx = 0;
  for (const ch of sampleWord + targetWord) {
    if (!map.has(ch)) map.set(ch, digits[dIdx++ % digits.length]);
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
// 2. b1.visual: 3x3 Birleştirme, Negatif, Ayna, Döndürme
// =====================================================================

export function genBilsemVisual(level: Level, rng: Rng): Question {
  const base = { id: genId('b1vis'), skill: 'b1.visual', grade: 1, difficulty: level, source: 'generator' as const };
  const kind = randInt(rng, 0, 3);

  if (kind === 0) {
    const c1 = PALETTE[0], c2 = PALETTE[1];
    const aCells: (string | null)[] = Array.from({ length: 9 }, () => (rng() < 0.4 ? c1 : null));
    const bCells: (string | null)[] = Array.from({ length: 9 }, (_, i) => (!aCells[i] && rng() < 0.45 ? c2 : null));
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
    // 3x3 Mirror reflection!
    const size: 2 | 3 = level === 1 ? 2 : 3;
    const len = size * size;
    const cols = shuffle(rng, [...PALETTE]);
    const cells: (string | null)[] = Array.from({ length: len }, () => (rng() < 0.6 ? pick(rng, cols.slice(0, 3)) : null));
    const dot = randInt(rng, 0, len - 1);
    const resCells = mirrorCells(cells, size);
    const r = Math.floor(dot / size), c = dot % size;
    const resDot = r * size + (size - 1 - c);
    const correct: BilsemGridData = { size, cells: resCells, dot: resDot };
    const { choices, answer } = makeUniqueGridChoices(rng, correct, () => {
      const mutated = [...resCells];
      const i = randInt(rng, 0, len - 1);
      const j = randInt(rng, 0, len - 1);
      [mutated[i], mutated[j]] = [mutated[j], mutated[i]];
      return { size, cells: mutated, dot: rng() < 0.5 ? resDot : randInt(rng, 0, len - 1) };
    });
    return {
      ...base, type: 'multiple_choice',
      prompt: 'Şeklin aynadaki görüntüsü hangisidir?',
      visual: { kind: 'b_mirror', grid: { size, cells, dot } },
      choices, answer,
      explanation: 'Aynada sağdaki kareler sola, soldaki kareler sağa geçer.',
    };
  }

  // 3x3 Rotation (90° or 180° clockwise)
  const size: 2 | 3 = level <= 2 ? 2 : 3;
  const len = size * size;
  const deg: 90 | 180 = pick(rng, [90, 180]);
  const cols = shuffle(rng, [...PALETTE]);
  const cells: (string | null)[] = Array.from({ length: len }, () => (rng() < 0.65 ? pick(rng, cols.slice(0, 3)) : null));
  const dot = randInt(rng, 0, len - 1);

  let resCells = rotateCells90(cells, size);
  let resDot = rotateIdx90(dot, size);
  if (deg === 180) {
    resCells = rotateCells90(resCells, size);
    resDot = rotateIdx90(resDot, size);
  }

  const correct: BilsemGridData = { size, cells: resCells, dot: resDot };
  const { choices, answer } = makeUniqueGridChoices(rng, correct, () => {
    const mutated = [...resCells];
    const i = randInt(rng, 0, len - 1);
    const j = randInt(rng, 0, len - 1);
    [mutated[i], mutated[j]] = [mutated[j], mutated[i]];
    return { size, cells: mutated, dot: rng() < 0.5 ? resDot : randInt(rng, 0, len - 1) };
  });
  return {
    ...base, type: 'multiple_choice',
    prompt: `Şekil saat yönünde ${deg}° döndürülürse hangi görüntü elde edilir?`,
    visual: { kind: 'b_rotate', grid: { size, cells, dot }, deg },
    choices, answer,
    explanation: `Saat yönünde ${deg}° döndürüldüğünde her kare yeni yerine geçer.`,
  };
}

// =====================================================================
// 3. b1.logic: Çok Katlı Küpler, Şekil Sayma, Kelime Avı
// =====================================================================

export function genBilsemLogic(level: Level, rng: Rng): Question {
  const base = { id: genId('b1log'), skill: 'b1.logic', grade: 1, difficulty: level, source: 'generator' as const };
  const kind = randInt(rng, 0, 2);

  if (kind === 0) {
    const rows = level >= 3 ? 3 : 2;
    const colsCount = level >= 2 ? 3 : 2;
    const maxH = level >= 4 ? 4 : 3;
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
    const { choices, answer } = numberChoices(rng, total, 3, 2, 4);
    return {
      ...base, type: 'multiple_choice',
      prompt: 'Şekil kaç birim küpten oluşmaktadır? (Görünmeyen alt küpleri unutma!)',
      visual: { kind: 'b_cubes', cols },
      choices, answer,
      explanation: `Üstteki küplerin altında gizli küpler vardır. Sütun sütun sayarsak toplam ${total} birim küp vardır.`,
    };
  }

  if (kind === 1) {
    const shape = rng() < 0.5 ? 'tri' : 'rect';
    const parts = randInt(rng, level >= 3 ? 4 : 3, level >= 4 ? 6 : 5);
    const total = (parts * (parts + 1)) / 2;
    const { choices, answer } = numberChoices(rng, total, 3, 3, 3);
    const label = shape === 'tri' ? 'üçgen' : 'dikdörtgen';
    return {
      ...base, type: 'multiple_choice',
      prompt: `Şekilde toplam kaç tane ${label} vardır?`,
      visual: { kind: 'b_shapes', shape, parts },
      choices, answer,
      explanation: `Tekli ${parts} tane + ikili, üçlü birleşimler ile toplam ${total} ${label} vardır (${parts}×${parts + 1}÷2 = ${total}).`,
    };
  }

  const words = [
    { target: 'DENİZ', fakes: ['DNEİZ', 'DENİA', 'DENZİ', 'BENİZ'] },
    { target: 'BALIK', fakes: ['BAILK', 'BALİK', 'BAKIL', 'DALIK'] },
    { target: 'KALEM', fakes: ['KELEM', 'KALEN', 'KLAEM', 'KALME'] },
    { target: 'SİMİT', fakes: ['SİNİT', 'SİMİİ', 'SİMTİ', 'ŞİMİT'] },
    { target: 'ÇİÇEK', fakes: ['CİÇEK', 'ÇİCEK', 'ÇİKİK', 'ÇİÇKE'] },
  ];
  const w = pick(rng, words);
  const rowCount = level >= 3 ? 4 : 3;
  let targetCount = 0;
  const lines: string[] = [];
  for (let r = 0; r < rowCount; r++) {
    let line = '';
    for (let c = 0; c < 3; c++) {
      if (rng() < 0.5) {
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
