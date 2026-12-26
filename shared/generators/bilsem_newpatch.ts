import type { BilsemGridData, Choice, Level, Question } from '../types.ts';
import { pick, randInt, shuffle, type Rng } from './util.ts';

type BaseQ = { id: string; skill: string; grade: number; difficulty: Level; source: 'generator' };
type Tier = 'Kolay' | 'Orta' | 'Zor';

const MIRROR_PALETTE = ['#fbbf24', '#38bdf8', '#a855f7', '#34d399', '#fb7185', '#f97316'];

function gKey(g: BilsemGridData): string {
  return `${g.size}|${g.cells.map((c) => c ?? '_').join(',')}|${g.dot ?? ''}`;
}

function makeChoices(
  rng: Rng,
  correct: BilsemGridData,
  mutate: () => BilsemGridData,
  count: number,
): { choices: Choice[]; answer: number } {
  const seen = new Set<string>([gKey(correct)]);
  const list: BilsemGridData[] = [correct];
  let guard = 0;
  while (list.length < count && guard++ < 180) {
    const cand = mutate();
    const k = gKey(cand);
    if (!seen.has(k)) {
      seen.add(k);
      list.push(cand);
    }
  }
  while (list.length < count) {
    const cells = [...correct.cells];
    const idx = list.length % cells.length;
    cells[idx] = cells[idx] ? null : MIRROR_PALETTE[list.length % MIRROR_PALETTE.length];
    list.push({ ...correct, cells });
  }
  const shuffled = shuffle(rng, list);
  return {
    choices: shuffled.map((grid) => ({ visual: { kind: 'b_grid', grid } })),
    answer: shuffled.findIndex((g) => gKey(g) === gKey(correct)),
  };
}

function reflectHorizontal(grid: BilsemGridData): BilsemGridData {
  const n = grid.size;
  const cells = [...grid.cells];
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      cells[r * n + (n - 1 - c)] = grid.cells[r * n + c];
    }
  }
  const dot =
    grid.dot !== undefined
      ? Math.floor(grid.dot / n) * n + (n - 1 - (grid.dot % n))
      : undefined;
  return { size: n, cells, dot };
}

function reflectVertical(grid: BilsemGridData): BilsemGridData {
  const n = grid.size;
  const cells = [...grid.cells];
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      cells[(n - 1 - r) * n + c] = grid.cells[r * n + c];
    }
  }
  const dot =
    grid.dot !== undefined
      ? (n - 1 - Math.floor(grid.dot / n)) * n + (grid.dot % n)
      : undefined;
  return { size: n, cells, dot };
}

// 1. Çok yönlü ayna / su yansıması (NewPatch BİLSEM 50 Soruluk Deneme)
export function genMirrorDir(base: BaseQ, tier: Tier, choiceCount: number, rng: Rng): Question {
  const dirs: ('right' | 'left' | 'bottom' | 'top')[] =
    tier === 'Kolay' ? ['right', 'left'] : ['right', 'left', 'bottom', 'top'];
  const dir = pick(rng, dirs);
  const colors = shuffle(rng, MIRROR_PALETTE).slice(0, tier === 'Zor' ? 3 : 2);
  const cells: (string | null)[] = Array.from({ length: 9 }, () => (rng() < 0.55 ? pick(rng, colors) : null));
  // Ensure at least 3 colored cells so reflection is clearly asymmetrical
  let guard = 0;
  while (cells.filter(Boolean).length < 3 && guard++ < 20) {
    cells[randInt(rng, 0, 8)] = pick(rng, colors);
  }
  const grid: BilsemGridData = { size: 3, cells, dot: randInt(rng, 0, 8) };
  const isHoriz = dir === 'right' || dir === 'left';
  const correct = isHoriz ? reflectHorizontal(grid) : reflectVertical(grid);

  const { choices, answer } = makeChoices(rng, correct, () => {
    const mode = randInt(rng, 0, 3);
    if (mode === 0) return grid; // original unreflected trap
    if (mode === 1) return isHoriz ? reflectVertical(grid) : reflectHorizontal(grid); // wrong axis trap
    const mutated = [...correct.cells];
    const i = randInt(rng, 0, 8);
    const j = randInt(rng, 0, 8);
    [mutated[i], mutated[j]] = [mutated[j], mutated[i]];
    return { size: 3, cells: mutated, dot: rng() < 0.5 ? correct.dot : randInt(rng, 0, 8) };
  }, choiceCount);

  const prompts: Record<'right' | 'left' | 'bottom' | 'top', string> = {
    right: 'Soldaki şeklin sağ tarafa (aynaya) yansıması hangisidir?',
    left: 'Ayna solda: şeklin yansıması hangisidir?',
    bottom: 'Göl altta: şeklin sudaki yansıması hangisidir?',
    top: 'Ayna yukarıda: şeklin yansıması hangisidir?',
  };
  const explanations: Record<'right' | 'left' | 'bottom' | 'top', string> = {
    right: 'Sağdaki aynada sağ sütun sola, sol sütun sağa geçer.',
    left: 'Soldaki aynada sol sütun sağa, sağ sütun sola geçer.',
    bottom: 'Sudaki yansımada üst satır alta, alt satır üste geçer.',
    top: 'Yukarıdaki aynada üst satır alta, alt satır üste geçer.',
  };

  return {
    ...base,
    type: 'multiple_choice',
    prompt: prompts[dir],
    visual: { kind: 'b_mirror_dir', grid, dir },
    choices,
    answer,
    explanation: explanations[dir],
    tags: [tier, 'exam'],
  };
}

// 2. Şeklin negatifi (renk/siyah-beyaz tersleme — NewPatch)
export function genGridNegative(base: BaseQ, tier: Tier, choiceCount: number, rng: Rng): Question {
  const darkColor = tier === 'Zor' ? pick(rng, ['#1e293b', '#7c3aed', '#0f766e']) : '#1e293b';
  const filledCount = randInt(rng, 3, 6);
  const idxs = shuffle(rng, [0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, filledCount);
  const cells: (string | null)[] = Array.from({ length: 9 }, (_, i) => (idxs.includes(i) ? darkColor : null));
  const grid: BilsemGridData = { size: 3, cells };
  const correct: BilsemGridData = { size: 3, cells: cells.map((c) => (c ? null : darkColor)) };

  const { choices, answer } = makeChoices(rng, correct, () => {
    const mutated = [...correct.cells];
    const flips = randInt(rng, 1, 2);
    for (let f = 0; f < flips; f++) {
      const i = randInt(rng, 0, 8);
      mutated[i] = mutated[i] ? null : darkColor;
    }
    return { size: 3, cells: mutated };
  }, choiceCount);

  return {
    ...base,
    type: 'multiple_choice',
    prompt: 'Aşağıdaki şeklin negatifi (tersi) hangisidir?',
    visual: { kind: 'b_grid_negative', grid },
    choices,
    answer,
    explanation: 'Negatifte dolu kareler boşalır, boş (beyaz) kareler dolar!',
    tags: [tier, 'exam'],
  };
}

// 3. Kağıt katlama ve delik açma (NewPatch BİLSEM)
function unfoldHoles(fold: 'v' | 'h' | 'vh', holes: [number, number][]): Set<string> {
  const out = new Set<string>();
  const add = (r: number, c: number) => out.add(`${r},${c}`);
  for (const [r, c] of holes) {
    add(r, c);
    if (fold === 'v' || fold === 'vh') add(r, 3 - c);
    if (fold === 'h' || fold === 'vh') add(3 - r, c);
    if (fold === 'vh') add(3 - r, 3 - c);
  }
  return out;
}

function holeGrid(set: Set<string>): BilsemGridData {
  const cells: (string | null)[] = Array.from({ length: 16 }, (_, i) => {
    const r = Math.floor(i / 4);
    const c = i % 4;
    return set.has(`${r},${c}`) ? '#0f172a' : null;
  });
  return { size: 4, cells };
}

export function genPaperPunch(base: BaseQ, tier: Tier, choiceCount: number, rng: Rng): Question {
  const fold: 'v' | 'h' | 'vh' =
    tier === 'Kolay' ? pick(rng, ['v', 'h']) : tier === 'Orta' ? pick(rng, ['v', 'h', 'vh']) : 'vh';

  const validCoords: [number, number][] = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (fold === 'v' && c < 2) continue;
      if (fold === 'h' && r < 2) continue;
      if (fold === 'vh' && (r < 2 || c < 2)) continue;
      validCoords.push([r, c]);
    }
  }
  const holeCount = fold === 'vh' ? 1 : randInt(rng, 1, 2);
  const holes = shuffle(rng, validCoords).slice(0, holeCount);
  const correctSet = unfoldHoles(fold, holes);
  const correct = holeGrid(correctSet);

  const { choices, answer } = makeChoices(rng, correct, () => {
    const wrongSet = new Set<string>(correctSet);
    const mode = randInt(rng, 0, 2);
    if (mode === 0) {
      // Drop one hole
      const arr = [...wrongSet];
      if (arr.length > 1) wrongSet.delete(pick(rng, arr));
    } else if (mode === 1) {
      // Add an extra hole in a blank cell
      const r = randInt(rng, 0, 3);
      const c = randInt(rng, 0, 3);
      wrongSet.add(`${r},${c}`);
    } else {
      // Shift one hole horizontally/vertically
      const arr = [...wrongSet];
      const rem = pick(rng, arr);
      wrongSet.delete(rem);
      const [rr, cc] = rem.split(',').map(Number);
      const nr = (rr + randInt(rng, 1, 2)) % 4;
      const nc = (cc + randInt(rng, 1, 2)) % 4;
      wrongSet.add(`${nr},${nc}`);
    }
    return holeGrid(wrongSet);
  }, choiceCount);

  return {
    ...base,
    type: 'multiple_choice',
    prompt: 'Kağıt kesik çizgiden katlanıp delindi. Tamamen açılınca nasıl görünür?',
    visual: { kind: 'b_paper_punch', fold, holes },
    choices,
    answer,
    explanation:
      fold === 'vh'
        ? 'Kağıt iki kez katlandığı için her delik açılınca ayna gibi 4 köşede görünür!'
        : 'Kat çizgisine göre deliğin tam karşı simetriğinde de bir delik oluşur!',
    tags: [tier, 'exam'],
  };
}

// 4. Üstten görünüm (3D küp yapısının kuş bakışı — NewPatch)
export function genTopView(base: BaseQ, tier: Tier, choiceCount: number, rng: Rng): Question {
  const maxH = tier === 'Zor' ? 3 : 2;
  const cols: number[][] = Array.from({ length: 3 }, () => [0, 0, 0]);
  const targetFilled = randInt(rng, 4, 6);
  const picked = shuffle(rng, [0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, targetFilled);
  for (const idx of picked) {
    cols[Math.floor(idx / 3)][idx % 3] = randInt(rng, 1, maxH);
  }
  const color = '#38bdf8';
  const correctCells: (string | null)[] = cols.flat().map((h) => (h > 0 ? color : null));
  const correct: BilsemGridData = { size: 3, cells: correctCells };

  const { choices, answer } = makeChoices(rng, correct, () => {
    const mutated = [...correctCells];
    const mode = randInt(rng, 0, 2);
    if (mode === 0) {
      // swap two cells
      const i = randInt(rng, 0, 8);
      const j = randInt(rng, 0, 8);
      [mutated[i], mutated[j]] = [mutated[j], mutated[i]];
    } else if (mode === 1) {
      // toggle one cell
      const i = randInt(rng, 0, 8);
      mutated[i] = mutated[i] ? null : color;
    } else {
      // mirror trap
      return reflectHorizontal(correct);
    }
    return { size: 3, cells: mutated };
  }, choiceCount);

  return {
    ...base,
    type: 'multiple_choice',
    prompt: 'Bu küp yapısına ÜSTTEN bakınca hangisi görünür?',
    visual: { kind: 'b_top_view', cols },
    choices,
    answer,
    explanation: 'Üstten bakıldığında içinde en az 1 küp olan kareler dolu, boş olanlar beyaz görünür.',
    tags: [tier, 'exam'],
  };
}

// 5. Gölge eşleştirme (NewPatch Hayatımız Matematik Deneme 02)
export function genShadowMatch(base: BaseQ, tier: Tier, choiceCount: number, rng: Rng): Question {
  const figures = ['rocket', 'castle', 'robot', 'fish', 'boat'] as const;
  const figure = pick(rng, figures);
  const variant = randInt(rng, 0, 2);
  const flaws = shuffle(rng, ['fin', 'top', 'flag', 'mirror'] as const);
  const optFlaws = ['none' as const, ...flaws.slice(0, Math.min(4, choiceCount - 1))];
  const shuffled = shuffle(rng, optFlaws);
  const figNames = {
    rocket: 'roketin',
    castle: 'kalenin',
    robot: 'robotun',
    fish: 'balığın',
    boat: 'geminin',
  };

  return {
    ...base,
    type: 'multiple_choice',
    prompt: `Aşağıdaki ${figNames[figure]} tam gölgesi hangisidir?`,
    visual: { kind: 'b_shadow', figure, variant, shadow: false, flaw: 'none' },
    choices: shuffled.map((flaw) => ({
      visual: { kind: 'b_shadow', figure, variant, shadow: true, flaw },
    })),
    answer: shuffled.indexOf('none'),
    explanation: 'Doğru gölge, şeklin tüm kanat, bayrak, kule ve yön ayrıntılarını birebir korur!',
    tags: [tier, 'exam'],
  };
}

