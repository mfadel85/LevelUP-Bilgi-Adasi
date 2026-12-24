import type {
  ArrowState,
  BilsemShapeFig,
  BilsemShapeKey,
  Choice,
  Level,
  MiniTile,
  Question,
  TriCell,
  TriGridData,
} from '../types.ts';
import { numberChoices, pick, randInt, shuffle, type Rng } from './util.ts';

type BaseQ = { id: string; skill: string; grade: number; difficulty: Level; source: 'generator' };
type Tier = 'Kolay' | 'Orta' | 'Zor';

const SHAPES: BilsemShapeKey[] = ['circle', 'square', 'triangle', 'diamond', 'star', 'hex'];
const BRIGHT_COLORS = ['#ef4444', '#3b82f6', '#22c55e', '#facc15', '#a855f7', '#f97316'];
const TRI_MODES: TriCell['mode'][] = ['empty', 'full', 'tl', 'tr', 'bl', 'br'];

// 1. Görselde gizlenmiş şifre (Screenshot 1)
export function genHiddenCode(base: BaseQ, tier: Tier, choiceCount: number, rng: Rng): Question {
  const letters = 'ABCDEFGHKLMNPRSTUVYZ';
  const lookalikes: Record<string, string[]> = {
    B: ['P', 'R', '8'], G: ['C', 'O', 'Q'], C: ['G', 'O'], O: ['Q', 'C', 'D'],
    E: ['F', 'B'], F: ['E', 'P'], M: ['N', 'W'], N: ['M', 'H'],
    P: ['R', 'B', 'F'], R: ['P', 'K', 'B'], K: ['R', 'X'], T: ['Y', 'I'],
    V: ['U', 'Y'], U: ['V', 'O'], S: ['Z', '5'], Z: ['S', '2'],
  };
  const len = tier === 'Zor' ? 4 : 3;
  const arr = shuffle(rng, [...letters]).slice(0, len);
  const code = arr.join('');

  const opts = new Set<string>([code]);
  let guard = 0;
  while (opts.size < choiceCount && guard++ < 80) {
    const mode = randInt(rng, 0, 2);
    const copy = [...arr];
    if (mode === 0) {
      // swap two letters
      const i = randInt(rng, 0, len - 2);
      [copy[i], copy[i + 1]] = [copy[i + 1], copy[i]];
    } else if (mode === 1) {
      // replace one with a lookalike
      const i = randInt(rng, 0, len - 1);
      const alts = lookalikes[copy[i]] ?? [...letters];
      copy[i] = pick(rng, alts.filter((x) => x !== copy[i]));
    } else {
      const i = randInt(rng, 0, len - 1);
      copy[i] = pick(rng, [...letters].filter((x) => !copy.includes(x)));
    }
    opts.add(copy.join(''));
  }
  const choices = shuffle(rng, [...opts]);
  return {
    ...base,
    type: 'multiple_choice',
    prompt: 'Görselde gizlenmiş şifre hangisidir?',
    visual: { kind: 'b_hidden_code', code, seed: randInt(rng, 1, 999) },
    choices,
    answer: choices.indexOf(code),
    explanation: `Çizgilerin arkasındaki harfleri soldan sağa okuyunca şifre: ${code}.`,
    tags: [tier, 'exam'],
  };
}

// 2. Şekil sayı / renk / boyut ilişkisi (Screenshots 1, 2, 7)
export function genShapeAnalogy(base: BaseQ, tier: Tier, choiceCount: number, rng: Rng): Question {
  const variant = pick(rng, ['double', 'colorDot', 'holeShrink', 'triple']);
  const [sh1, sh2] = shuffle(rng, SHAPES).slice(0, 2);
  const [c1, c2] = shuffle(rng, BRIGHT_COLORS).slice(0, 2);

  let a: BilsemShapeFig, b: BilsemShapeFig, c: BilsemShapeFig, correct: BilsemShapeFig, explanation: string;
  if (variant === 'double') {
    a = { shape: sh1, color: c1, count: 1, size: 'lg' };
    b = { shape: sh1, color: c1, count: 2, size: 'sm' };
    c = { shape: sh2, color: c2, count: 1, size: 'lg' };
    correct = { shape: sh2, color: c2, count: 2, size: 'sm' };
    explanation = 'İlk şekil küçülüp iki tane oldu. Aynı kuralı ikinci şekle uygularız!';
  } else if (variant === 'colorDot') {
    a = { shape: sh1, color: c1, count: 1, hollow: true, dot: true, size: 'md' };
    b = { shape: sh1, color: c2, count: 1, hollow: true, dot: true, size: 'md' };
    c = { shape: sh2, color: c1, count: 1, hollow: true, dot: true, size: 'md' };
    correct = { shape: sh2, color: c2, count: 1, hollow: true, dot: true, size: 'md' };
    explanation = 'İlk şeklin sadece rengi değişti. İkinci şeklin de rengi aynı şekilde değişir.';
  } else if (variant === 'holeShrink') {
    a = { shape: sh1, color: c1, count: 1, hole: true, size: 'lg' };
    b = { shape: sh1, color: c1, count: 2, hole: true, size: 'sm' };
    c = { shape: sh2, color: c2, count: 1, hole: true, size: 'lg' };
    correct = { shape: sh2, color: c2, count: 2, hole: true, size: 'sm' };
    explanation = 'Ortası delik büyük şekil, küçülüp iki tane oldu.';
  } else {
    a = { shape: sh1, color: c1, count: 1, size: 'lg' };
    b = { shape: sh1, color: c2, count: 2, size: 'sm' };
    c = { shape: sh2, color: c1, count: 1, size: 'lg' };
    correct = { shape: sh2, color: c2, count: 2, size: 'sm' };
    explanation = 'Şekil hem rengini değiştirdi hem de küçülerek 2 tane oldu.';
  }

  const figKey = (f: BilsemShapeFig) => `${f.shape}|${f.color}|${f.count}|${f.hollow ? 1 : 0}|${f.dot ? 1 : 0}|${f.hole ? 1 : 0}`;
  const seen = new Set<string>([figKey(correct)]);
  const list: BilsemShapeFig[] = [correct];
  let guard = 0;
  while (list.length < choiceCount && guard++ < 80) {
    const mutated: BilsemShapeFig = { ...correct };
    const m = randInt(rng, 0, 3);
    if (m === 0) mutated.count = pick(rng, ([1, 2, 3] as const).filter((x) => x !== correct.count));
    else if (m === 1) mutated.color = pick(rng, BRIGHT_COLORS.filter((x) => x !== correct.color));
    else if (m === 2) mutated.shape = pick(rng, SHAPES.filter((x) => x !== correct.shape));
    else mutated.hole = !correct.hole;
    const k = figKey(mutated);
    if (!seen.has(k)) { seen.add(k); list.push(mutated); }
  }
  const shuffled = shuffle(rng, list);
  return {
    ...base,
    type: 'multiple_choice',
    prompt: 'İlk iki şekil arasındaki ilişkiye göre soru işareti yerine hangisi gelmelidir?',
    visual: { kind: 'b_shape_analogy', a, b, c },
    choices: shuffled.map((fig) => ({ visual: { kind: 'b_shape_fig', fig } })),
    answer: shuffled.findIndex((f) => figKey(f) === figKey(correct)),
    explanation,
    tags: [tier, 'exam'],
  };
}

// 3. Kutulu sayı dizileri (Screenshots 2 & 12 — including interleaved dual sequence!)
export function genSeqBoxes(base: BaseQ, tier: Tier, choiceCount: number, rng: Rng): Question {
  let nums: number[] = [];
  let ans = 0;
  let explanation = '';

  if (tier === 'Kolay') {
    const step = pick(rng, [4, 5, 6, 7, 8, 10]);
    const start = pick(rng, [10, 12, 15, 20, 24, 30]);
    nums = Array.from({ length: 6 }, (_, i) => start + i * step);
    ans = start + 6 * step;
    explanation = `Her adımda +${step} artıyor: ${nums[5]} + ${step} = ${ans}.`;
  } else if (tier === 'Orta') {
    // Interleaved dual sequence like 15, 29, 17, 27, 19, 25, ? (Screenshot 12!)
    const aStart = randInt(rng, 10, 22);
    const bStart = randInt(rng, 24, 38);
    const aStep = pick(rng, [2, 3, 4]);
    const bStep = pick(rng, [2, 3, 4]);
    nums = [aStart, bStart, aStart + aStep, bStart - bStep, aStart + 2 * aStep, bStart - 2 * bStep];
    ans = aStart + 3 * aStep;
    explanation = `İki dizi iç içe! 1., 3., 5. sayılar +${aStep} artıyor (${aStart}, ${aStart + aStep}, ${aStart + 2 * aStep}, ${ans}). 2., 4., 6. sayılar -${bStep} azalıyor.`;
  } else {
    // Alternating +a, -b or interleaved
    if (rng() < 0.5) {
      const aStart = randInt(rng, 8, 18);
      const bStart = randInt(rng, 30, 50);
      const aStep = pick(rng, [3, 4, 5]);
      const bStep = pick(rng, [3, 4, 5]);
      nums = [aStart, bStart, aStart + aStep, bStart - bStep, aStart + 2 * aStep, bStart - 2 * bStep];
      ans = aStart + 3 * aStep;
      explanation = `İç içe iki kural var: tek sıradakiler +${aStep} artıyor → ${aStart + 2 * aStep} + ${aStep} = ${ans}.`;
    } else {
      const start = randInt(rng, 4, 15);
      const a = randInt(rng, 6, 12);
      const b = randInt(rng, 2, a - 2);
      let cur = start;
      for (let i = 0; i < 6; i++) { nums.push(cur); cur += i % 2 === 0 ? a : -b; }
      ans = cur;
      explanation = `Sırayla +${a} ve -${b} kuralı uygulanıyor. Sonuç: ${ans}.`;
    }
  }

  const { choices, answer } = numberChoices(rng, ans, choiceCount, 4, 1);
  return {
    ...base,
    type: 'multiple_choice',
    prompt: 'Sayıların dizilişine göre soru işareti yerine hangi sayı gelmelidir?',
    visual: { kind: 'b_seq_boxes', nums },
    choices,
    answer,
    explanation,
    tags: [tier, 'exam'],
  };
}

// 4. Kesişim tablosu (Screenshots 5 & 13: shape × color, and outer × inner nested shape!)
export function genCrossTable(base: BaseQ, tier: Tier, choiceCount: number, rng: Rng): Question {
  const variant: 'color' | 'nest' = tier === 'Kolay' ? 'color' : rng() < 0.5 ? 'color' : 'nest';
  const dim = variant === 'nest' && tier === 'Zor' ? 4 : 3;
  const rowShapes = shuffle(rng, SHAPES).slice(0, dim);
  const colsColors = shuffle(rng, BRIGHT_COLORS).slice(0, dim);
  const innerShapes = shuffle(rng, SHAPES).slice(0, dim);
  const colItems = colsColors.map((color, i) =>
    variant === 'nest' ? { color, shape: innerShapes[i] } : { color },
  );
  const target = { r: randInt(rng, 0, dim - 1), c: randInt(rng, 0, dim - 1) };
  // Pick 2 non-target clues so the rule is obvious
  const clueCandidates: { r: number; c: number }[] = [];
  for (let r = 0; r < dim; r++) {
    for (let c = 0; c < dim; c++) {
      if (r !== target.r || c !== target.c) clueCandidates.push({ r, c });
    }
  }
  const clues = shuffle(rng, clueCandidates).slice(0, 2);

  if (variant === 'color') {
    const correctShape = rowShapes[target.r];
    const correctColor = colItems[target.c].color;
    const opts: { shape: BilsemShapeKey; color: string }[] = [{ shape: correctShape, color: correctColor }];
    const seen = new Set([`${correctShape}|${correctColor}`]);
    while (opts.length < choiceCount) {
      const sh = pick(rng, rowShapes);
      const co = pick(rng, colItems).color;
      const k = `${sh}|${co}`;
      if (!seen.has(k)) { seen.add(k); opts.push({ shape: sh, color: co }); }
    }
    const shuffled = shuffle(rng, opts);
    return {
      ...base,
      type: 'multiple_choice',
      prompt: 'Tabloda soru işaretli kutuya hangi şekil gelmelidir?',
      visual: { kind: 'b_cross_table', variant: 'color', rowShapes, colItems, clues, target },
      choices: shuffled.map((o) => ({ visual: { kind: 'b_solid_icon', shape: o.shape, color: o.color } })),
      answer: shuffled.findIndex((o) => o.shape === correctShape && o.color === correctColor),
      explanation: 'Satırdaki şekil ile sütundaki renk birleşir!',
      tags: [tier, 'exam'],
    };
  }

  const outer = rowShapes[target.r];
  const inner = colItems[target.c].shape!;
  const innerColor = colItems[target.c].color;
  const opts: { outer: BilsemShapeKey; inner: BilsemShapeKey; innerColor: string }[] = [{ outer, inner, innerColor }];
  const seen = new Set([`${outer}|${inner}|${innerColor}`]);
  while (opts.length < choiceCount) {
    const o = pick(rng, rowShapes);
    const ci = pick(rng, colItems);
    const k = `${o}|${ci.shape}|${ci.color}`;
    if (!seen.has(k)) { seen.add(k); opts.push({ outer: o, inner: ci.shape!, innerColor: ci.color }); }
  }
  const shuffled = shuffle(rng, opts);
  return {
    ...base,
    type: 'multiple_choice',
    prompt: 'Tabloda soru işaretli kutuya hangi şekil gelmelidir?',
    visual: { kind: 'b_cross_table', variant: 'nest', rowShapes, colItems, clues, target },
    choices: shuffled.map((o) => ({ visual: { kind: 'b_nest_icon', outer: o.outer, inner: o.inner, innerColor: o.innerColor } })),
    answer: shuffled.findIndex((o) => o.outer === outer && o.inner === inner && o.innerColor === innerColor),
    explanation: 'Satırdaki büyük şeklin içine, sütundaki küçük renkli şekil yerleşir!',
    tags: [tier, 'exam'],
  };
}

// 5. Örnek şekilden tabloda kaç tane var? (Screenshots 6 & 12)
export function genCountTiles(base: BaseQ, tier: Tier, choiceCount: number, rng: Rng): Question {
  const palette = ['#ef4444', '#22c55e', '#3b82f6', '#ffffff'];
  const decoyColors = ['#facc15', '#9333ea', '#f97316'];
  const baseCols = shuffle(rng, palette);
  const sampleColors: [string, string, string, string] = [baseCols[0], baseCols[1], baseCols[2], baseCols[3]];
  const dotIdx = sampleColors.indexOf('#ffffff') as 0 | 1 | 2 | 3;
  const sample: MiniTile = { colors: sampleColors, dotIdx: dotIdx >= 0 ? dotIdx : 0 };

  const makeDecoy = (): MiniTile => {
    const copy = [...sampleColors] as [string, string, string, string];
    const kind = randInt(rng, 0, 2);
    if (kind === 0) {
      // swap two colors
      const i = randInt(rng, 0, 3);
      const j = (i + 1 + randInt(rng, 0, 2)) % 4;
      [copy[i], copy[j]] = [copy[j], copy[i]];
      return { colors: copy, dotIdx: sample.dotIdx };
    }
    if (kind === 1) {
      // move dot
      return { colors: copy, dotIdx: ((sample.dotIdx! + 1 + randInt(rng, 0, 2)) % 4) as 0 | 1 | 2 | 3 };
    }
    // replace one color with a decoy
    const i = pick(rng, [0, 1, 2, 3].filter((x) => x !== sample.dotIdx));
    copy[i] = pick(rng, decoyColors);
    return { colors: copy, dotIdx: sample.dotIdx };
  };

  const rows = tier === 'Kolay' ? 3 : 4;
  const cols = tier === 'Zor' ? 5 : 4;
  let matchCount = 0;
  const grid: MiniTile[][] = [];
  for (let r = 0; r < rows; r++) {
    const row: MiniTile[] = [];
    for (let c = 0; c < cols; c++) {
      if (rng() < 0.42) {
        row.push(sample);
        matchCount++;
      } else {
        row.push(makeDecoy());
      }
    }
    grid.push(row);
  }
  if (matchCount < 2) {
    grid[0][0] = sample;
    grid[rows - 1][cols - 1] = sample;
    matchCount = 2;
    // recount exact matches
    matchCount = 0;
    for (const row of grid) {
      for (const t of row) {
        if (t.dotIdx === sample.dotIdx && t.colors.every((col, idx) => col === sample.colors[idx])) matchCount++;
      }
    }
  } else {
    matchCount = 0;
    for (const row of grid) {
      for (const t of row) {
        if (t.dotIdx === sample.dotIdx && t.colors.every((col, idx) => col === sample.colors[idx])) matchCount++;
      }
    }
  }

  const { choices, answer } = numberChoices(rng, matchCount, choiceCount, 2, 1);
  return {
    ...base,
    type: 'multiple_choice',
    prompt: 'Örnek şekilden tabloda kaç tane vardır?',
    visual: { kind: 'b_count_tiles', sample, grid, cols },
    choices,
    answer,
    explanation: `Renklerin ve noktanın yeri birebir aynı olan toplam ${matchCount} şekil vardır.`,
    tags: [tier, 'exam'],
  };
}

// 6. Ok ve dönen nokta örüntüsü (Screenshot 6)
export function genArrowSeq(base: BaseQ, tier: Tier, choiceCount: number, rng: Rng): Question {
  const startCorner = randInt(rng, 0, 3) as 0 | 1 | 2 | 3;
  const startDeg = pick(rng, [0, 90, 180, 270] as const);
  const dotStep = rng() < 0.5 ? 1 : 3; // CW (+1) or CCW (-1 mod 4)
  const rotStep = tier === 'Kolay' ? 0 : pick(rng, [0, 90, 270] as const);

  const at = (i: number): ArrowState => ({
    deg: (((startDeg + i * rotStep) % 360 + 360) % 360) as 0 | 90 | 180 | 270,
    dotCorner: ((startCorner + i * dotStep) % 4) as 0 | 1 | 2 | 3,
  });

  const items = [at(0), at(1), at(2), at(3)];
  const correct = at(4);
  const aKey = (s: ArrowState) => `${s.deg}|${s.dotCorner}`;
  const seen = new Set([aKey(correct)]);
  const opts: ArrowState[] = [correct];
  let guard = 0;
  while (opts.length < choiceCount && guard++ < 60) {
    const cand: ArrowState = {
      deg: pick(rng, [0, 90, 180, 270] as const),
      dotCorner: pick(rng, [0, 1, 2, 3] as const),
    };
    if (!seen.has(aKey(cand))) { seen.add(aKey(cand)); opts.push(cand); }
  }
  const shuffled = shuffle(rng, opts);
  const dirLabel = dotStep === 1 ? 'saat yönünde' : 'saat yönünün tersine';
  return {
    ...base,
    type: 'multiple_choice',
    prompt: 'Örüntüde soru işareti yerine hangi şekil gelmelidir?',
    visual: { kind: 'b_arrow_seq', items },
    choices: shuffled.map((state) => ({ visual: { kind: 'b_arrow_box', state } })),
    answer: shuffled.findIndex((s) => aKey(s) === aKey(correct)),
    explanation: `Nokta her adımda köşelerde ${dirLabel} ilerliyor${rotStep ? ' ve ok 90° dönüyor' : ''}.`,
    tags: [tier, 'exam'],
  };
}

// 7. Büyük şeklin aynısı hangisidir? (Screenshot 7: 3x3 diagonal triangles)
function triKey(g: TriGridData): string {
  return g.cells.map((c) => `${c.mode}:${c.mode === 'empty' ? '_' : c.fill}`).join('|');
}

export function genTriGridMatch(base: BaseQ, tier: Tier, choiceCount: number, rng: Rng): Question {
  const [c1, c2] = shuffle(rng, ['#9333ea', '#f97316', '#3b82f6', '#22c55e', '#ef4444']).slice(0, 2);
  const cells: TriCell[] = Array.from({ length: 9 }, () => ({
    fill: rng() < 0.7 ? c1 : c2,
    mode: pick(rng, TRI_MODES),
  }));
  // Ensure at least 4 non-empty triangle/full cells
  for (let i = 0; i < 4; i++) {
    if (cells[i].mode === 'empty') cells[i].mode = pick(rng, ['tl', 'tr', 'bl', 'br', 'full']);
  }
  const correct: TriGridData = { size: 3, cells };
  const seen = new Set([triKey(correct)]);
  const opts: TriGridData[] = [correct];
  let guard = 0;
  while (opts.length < choiceCount && guard++ < 80) {
    const mutated = cells.map((x) => ({ ...x }));
    const i = randInt(rng, 0, 8);
    if (rng() < 0.65) {
      mutated[i].mode = pick(rng, TRI_MODES.filter((m) => m !== mutated[i].mode));
    } else {
      mutated[i].fill = mutated[i].fill === c1 ? c2 : c1;
    }
    const cand: TriGridData = { size: 3, cells: mutated };
    if (!seen.has(triKey(cand))) { seen.add(triKey(cand)); opts.push(cand); }
  }
  const shuffled = shuffle(rng, opts);
  return {
    ...base,
    type: 'multiple_choice',
    prompt: 'Büyük şeklin aynısı hangisidir?',
    visual: { kind: 'b_tri_grid', grid: correct, boxSize: 126 },
    choices: shuffled.map((grid) => ({ visual: { kind: 'b_tri_grid', grid, boxSize: 90 } as { kind: 'b_tri_grid'; grid: TriGridData; boxSize?: number } })),
    answer: shuffled.findIndex((g) => triKey(g) === triKey(correct)),
    explanation: 'Her karedeki üçgenlerin yönünü ve rengini tek tek kontrol ederek birebir aynısını buluruz.',
    tags: [tier, 'exam'],
  };
}

// 8. Parçaları karışmış görselin doğru sıralanışı (Screenshot 8)
export function genScrambledStrips(base: BaseQ, tier: Tier, choiceCount: number, rng: Rng): Question {
  const labels = ['E9', 'B4', 'K7', 'A5', 'T3', 'M8', 'S6', 'R2'];
  const label = pick(rng, labels);
  const perms = [[1, 2, 0], [2, 0, 1], [2, 1, 0], [0, 2, 1], [1, 0, 2]];
  const order = pick(rng, perms); // slot -> original slice index
  // Answer: for original slices 0, 1, 2, which slot (1-indexed) holds them?
  const correctArr = [order.indexOf(0) + 1, order.indexOf(1) + 1, order.indexOf(2) + 1];
  const fmt = (a: number[]) => `${a[0]}, ${a[1]} ve ${a[2]}`;
  const correctText = fmt(correctArr);

  const allPerms = [
    [1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1],
  ].map(fmt);
  const distractors = shuffle(rng, allPerms.filter((x) => x !== correctText)).slice(0, choiceCount - 1);
  const choices: Choice[] = shuffle(rng, [correctText, ...distractors]);
  return {
    ...base,
    type: 'multiple_choice',
    prompt: 'Parçaları karışmış görselin doğru sıralanışı hangisidir?',
    visual: { kind: 'b_strips', label, order },
    choices,
    answer: choices.indexOf(correctText),
    explanation: `Güneş, gökkuşağı ve "${label}" yazısı birleştirildiğinde doğru sıralama: ${correctText}.`,
    tags: [tier, 'exam'],
  };
}

// 9. Büyük desende hangi 2×2 parça vardır? (Screenshot 11)
export function genSubPatternMatch(base: BaseQ, tier: Tier, choiceCount: number, rng: Rng): Question {
  const pal = ['#22c55e', '#facc15', '#f97316', '#ef4444', '#ec4899'];
  const bigSize = 5;
  const bigCells: TriCell[] = Array.from({ length: bigSize * bigSize }, () => ({
    fill: pick(rng, pal),
    mode: pick(rng, ['full', 'tl', 'tr', 'bl', 'br']),
  }));
  const big: TriGridData = { size: bigSize, cells: bigCells };

  const extract2x2 = (r0: number, c0: number): TriGridData => ({
    size: 2,
    cells: [
      { ...bigCells[r0 * bigSize + c0] },
      { ...bigCells[r0 * bigSize + c0 + 1] },
      { ...bigCells[(r0 + 1) * bigSize + c0] },
      { ...bigCells[(r0 + 1) * bigSize + c0 + 1] },
    ],
  });

  const existingKeys = new Set<string>();
  for (let r = 0; r <= bigSize - 2; r++) {
    for (let c = 0; c <= bigSize - 2; c++) {
      existingKeys.add(triKey(extract2x2(r, c)));
    }
  }

  const tr0 = randInt(rng, 0, bigSize - 2);
  const tc0 = randInt(rng, 0, bigSize - 2);
  const correct = extract2x2(tr0, tc0);

  const opts: TriGridData[] = [correct];
  const seenOpts = new Set([triKey(correct)]);
  let guard = 0;
  while (opts.length < choiceCount && guard++ < 120) {
    const mutated = correct.cells.map((x) => ({ ...x }));
    const i = randInt(rng, 0, 3);
    if (rng() < 0.5) mutated[i].fill = pick(rng, pal.filter((x) => x !== mutated[i].fill));
    else mutated[i].mode = pick(rng, (['full', 'tl', 'tr', 'bl', 'br'] as const).filter((m) => m !== mutated[i].mode));
    const cand: TriGridData = { size: 2, cells: mutated };
    const k = triKey(cand);
    if (!existingKeys.has(k) && !seenOpts.has(k)) {
      seenOpts.add(k);
      opts.push(cand);
    }
  }

  const shuffled = shuffle(rng, opts);
  return {
    ...base,
    type: 'multiple_choice',
    prompt: 'Aşağıdaki 2×2 parçalardan hangisi büyük desende vardır?',
    visual: { kind: 'b_tri_grid', grid: big, boxSize: 150 },
    choices: shuffled.map((grid) => ({ visual: { kind: 'b_tri_grid', grid, boxSize: 78 } })),
    answer: shuffled.findIndex((g) => triKey(g) === triKey(correct)),
    explanation: `Doğru parça büyük desende ${tr0 + 1}. satır, ${tc0 + 1}. sütundan başlayan 2×2 bölümdür!`,
    tags: [tier, 'exam'],
  };
}

// 10. Şekilde kaç tane kare vardır? (Screenshot 13 — exact formula!)
export function genSquareGridCount(base: BaseQ, tier: Tier, choiceCount: number, rng: Rng): Question {
  const configs: [number, number][] =
    tier === 'Kolay'
      ? [[2, 2], [2, 3]]
      : tier === 'Orta'
        ? [[2, 3], [2, 4], [3, 3]]
        : [[3, 3], [3, 4], [4, 4]];
  const [rows, cols] = pick(rng, configs);
  const parts: string[] = [];
  let total = 0;
  for (let k = 1; k <= Math.min(rows, cols); k++) {
    const cnt = (rows - k + 1) * (cols - k + 1);
    total += cnt;
    parts.push(`${cnt} tane ${k}×${k}`);
  }
  const { choices, answer } = numberChoices(rng, total, choiceCount, 2, 1);
  return {
    ...base,
    type: 'multiple_choice',
    prompt: 'Şekilde toplam kaç tane kare vardır? (Büyük kareleri de saymayı unutma!)',
    visual: { kind: 'b_square_grid', rows, cols },
    choices,
    answer,
    explanation: `${parts.join(' + ')} = toplam ${total} kare vardır!`,
    tags: [tier, 'exam'],
  };
}
