import type { Level, Question } from '../types.ts';
import { genId, pick, randInt, shuffle, type Rng } from './util.ts';

const fmt = (n: number) => n.toLocaleString('tr-TR');

// Morpa KAMPÜS tarzı 4. sınıf çarpma problemleri
function genMulWordProblem(base: { id: string; skill: string; grade: number; difficulty: Level; source: 'generator' }, rng: Rng): Question {
  const t = randInt(rng, 0, 15);
  if (t === 14) {
    // İki ürün alışverişi ve para üstü (akıl yürütme)
    const c1 = randInt(rng, 2, 5), p1 = randInt(rng, 18, 35);
    const c2 = randInt(rng, 3, 6), p2 = randInt(rng, 12, 25);
    const total = c1 * p1 + c2 * p2;
    const paid = Math.ceil((total + 20) / 50) * 50;
    const change = paid - total;
    return {
      ...base, type: 'number_input', emoji: '🛒',
      prompt: `Tanesi ${p1} TL olan kitaplardan ${c1} tane ve tanesi ${p2} TL olan defterlerden ${c2} tane alan Zeynep, kasiyere ${fmt(paid)} TL veriyor. Kaç TL para üstü alır?`,
      answer: change,
      explanation: `Kitaplar: ${c1}×${p1}=${fmt(c1 * p1)} TL. Defterler: ${c2}×${p2}=${fmt(c2 * p2)} TL. Toplam: ${fmt(total)} TL. Para üstü: ${fmt(paid)} - ${fmt(total)} = ${fmt(change)} TL.`,
    };
  }
  if (t === 15) {
    // Tersten işlem bilmecesi
    const secret = randInt(rng, 12, 48), mult = randInt(rng, 3, 8), add = randInt(rng, 15, 45);
    const res = secret * mult + add;
    return {
      ...base, type: 'number_input', emoji: '🧠',
      prompt: `Aklından bir sayı tutan Ece, sayıyı ${mult} ile çarpıp sonuca ${add} eklediğinde ${fmt(res)} buluyor. Ece'nin tuttuğu sayı kaçtır?`,
      answer: secret,
      explanation: `Tersten işlem yap: ${fmt(res)} - ${add} = ${fmt(res - add)}. Sonra ${fmt(res - add)} ÷ ${mult} = ${secret}!`,
    };
  }
  if (t === 0) {
    // Kalem / silgi kat problemi
    const eraser = randInt(rng, 3, 9), mult = pick(rng, [2, 3, 4]), ec = randInt(rng, 4, 9), pc = randInt(rng, 2, 6);
    const pencil = eraser * mult;
    const ans = ec * eraser + pc * pencil;
    return {
      ...base, type: 'number_input', emoji: '✏️',
      prompt: `Bir kalemin fiyatı, silginin fiyatının ${mult} katı kadardır. Silgi ${eraser} TL olduğuna göre ${ec} silgi ile ${pc} kalem alan Defne kaç TL öder?`,
      answer: ans,
      explanation: `Kalem: ${eraser} × ${mult} = ${pencil} TL. Silgiler: ${ec}×${eraser}=${ec * eraser} TL, kalemler: ${pc}×${pencil}=${pc * pencil} TL. Toplam: ${fmt(ans)} TL.`,
    };
  }
  if (t === 1) {
    // İki kardeşin parası (k katından e fazla)
    const a = randInt(rng, 16, 48), k = pick(rng, [2, 3, 4]), extra = randInt(rng, 9, 35);
    const sister = a * k + extra;
    const ans = a + sister;
    return {
      ...base, type: 'number_input', emoji: '🪙',
      prompt: `Derya'nın ${a} TL'si vardır. Ablasının parası ise Derya'nın parasının ${k} katından ${extra} TL fazladır. İki kardeşin toplam kaç lirası vardır?`,
      answer: ans,
      explanation: `Ablası: (${a} × ${k}) + ${extra} = ${fmt(sister)} TL. Toplam: ${a} + ${fmt(sister)} = ${fmt(ans)} TL.`,
    };
  }
  if (t === 2) {
    // Bir sayının k1 katı ile k2 katının toplamı
    const a = randInt(rng, 15, 50), k1 = randInt(rng, 2, 5), k2 = k1 + randInt(rng, 1, 3);
    const ans = a * k1 + a * k2;
    return {
      ...base, type: 'number_input', emoji: '💰',
      prompt: `Dilara'nın ${a} TL'si vardır. Buna göre Dilara'nın parasının ${k1} katı ile ${k2} katının toplamı kaç lira eder?`,
      answer: ans,
      explanation: `${a}×${k1} = ${fmt(a * k1)}, ${a}×${k2} = ${fmt(a * k2)}. Toplam: ${fmt(ans)} TL (kısaca ${a} × ${k1 + k2} = ${fmt(ans)}).`,
    };
  }
  if (t === 3) {
    // Bina kat × daire × pencere
    const floors = randInt(rng, 6, 14), apts = randInt(rng, 2, 6), wins = randInt(rng, 4, 10);
    const ans = floors * apts * wins;
    return {
      ...base, type: 'number_input', emoji: '🏢',
      prompt: `${floors} katlı bir binanın her katında ${apts} daire vardır. Her dairede ${wins} pencere olduğuna göre bu binada toplam kaç pencere bulunmaktadır?`,
      answer: ans,
      explanation: `Toplam daire: ${floors} × ${apts} = ${floors * apts}. Toplam pencere: ${floors * apts} × ${wins} = ${fmt(ans)}.`,
    };
  }
  if (t === 4) {
    // Yarım saatte v km giden kamyonet
    const half = randInt(rng, 35, 65), hours = randInt(rng, 6, 14);
    const hourly = half * 2;
    const ans = hourly * hours;
    return {
      ...base, type: 'number_input', emoji: '🚚',
      prompt: `Yarım saatte ${half} km yol giden bir kamyonet ${hours} saatte kaç kilometre yol gider?`,
      answer: ans,
      explanation: `1 saatte: ${half} × 2 = ${hourly} km. ${hours} saatte: ${hourly} × ${hours} = ${fmt(ans)} km.`,
    };
  }
  if (t === 5) {
    // Günlük fabrika üretimi × 1 yıl (365 gün)
    const daily = randInt(rng, 12, 35);
    const ans = daily * 365;
    return {
      ...base, type: 'number_input', emoji: '🚗',
      prompt: `Bir otomobil fabrikasında günde ${daily} otomobil üretilmektedir. Bu fabrikada 1 yılda (365 gün) kaç otomobil üretilmektedir?`,
      answer: ans,
      explanation: `${daily} × 365 = ${fmt(ans)} otomobil.`,
    };
  }
  if (t === 6) {
    // Tavuk çiftliği
    const coops = randInt(rng, 12, 32), chickens = randInt(rng, 110, 180);
    const ans = coops * chickens;
    return {
      ...base, type: 'number_input', emoji: '🐔',
      prompt: `Bir tavuk çiftliğinde ${coops} kümes ve her kümeste ${chickens} tavuk olduğuna göre çiftlikte kaç tavuk vardır?`,
      answer: ans,
      explanation: `${coops} × ${chickens} = ${fmt(ans)} tavuk.`,
    };
  }
  if (t === 7) {
    // Koyun ve ördek ayak sayısı
    const sheep = randInt(rng, 24, 80), ducks = randInt(rng, 18, 60);
    const ans = sheep * 4 + ducks * 2;
    return {
      ...base, type: 'number_input', emoji: '🐑',
      prompt: `Bir çiftlikte ${sheep} koyun ve ${ducks} ördek vardır. Bu hayvanların toplam ayak sayısı kaçtır?`,
      answer: ans,
      explanation: `Koyunlar: ${sheep} × 4 = ${fmt(sheep * 4)}. Ördekler: ${ducks} × 2 = ${fmt(ducks * 2)}. Toplam: ${fmt(ans)} ayak.`,
    };
  }
  if (t === 8) {
    // Tavşan havuç (m dakikada n havuç -> 1 saatte)
    const mins = pick(rng, [2, 3, 4, 5, 6]);
    const carrots = randInt(rng, 2, 4);
    const groups = 60 / mins;
    const ans = groups * carrots;
    return {
      ...base, type: 'number_input', emoji: '🥕',
      prompt: `Bir tavşan ${mins} dakikada ${carrots} havuç yiyor. Bu tavşan aynı hızla 1 saatte (60 dk) kaç tane havuç yer?`,
      answer: ans,
      explanation: `60 ÷ ${mins} = ${groups} grup. ${groups} × ${carrots} = ${ans} havuç.`,
    };
  }
  if (t === 9) {
    // Aynı yöne yürüyen iki kişi arasındaki mesafe
    const v1 = randInt(rng, 60, 95), diff = pick(rng, [10, 15, 20, 25]), mins = randInt(rng, 4, 9);
    const v2 = v1 + diff;
    const ans = diff * mins;
    return {
      ...base, type: 'number_input', emoji: '🚶',
      prompt: `Aynı noktadan aynı anda ve aynı yöne yürümeye başlayan Fatih dakikada ${v1} metre, Şenol dakikada ${v2} metre yürümektedir. ${mins} dakika sonra aralarında kaç metre mesafe olur?`,
      answer: ans,
      explanation: `Her dakikada fark: ${v2} - ${v1} = ${diff} m. ${mins} dk sonra: ${diff} × ${mins} = ${ans} m.`,
    };
  }
  if (t === 10) {
    // Sütçü haftalık kazanç
    const liters = randInt(rng, 12, 28), price = randInt(rng, 6, 15);
    const ans = liters * price * 7;
    return {
      ...base, type: 'number_input', emoji: '🥛',
      prompt: `Sütçünün ineği günde ${liters} litre süt vermektedir. Sütün litresini ${price} TL'den satan sütçü bir haftada (7 gün) kaç lira kazanır?`,
      answer: ans,
      explanation: `Günlük: ${liters} × ${price} = ${fmt(liters * price)} TL. Haftalık: ${fmt(liters * price)} × 7 = ${fmt(ans)} TL.`,
    };
  }
  if (t === 11) {
    // Yumurta viyolü
    const per = pick(rng, [15, 20, 30]), trays = randInt(rng, 80, 160);
    const ans = per * trays;
    return {
      ...base, type: 'number_input', emoji: '🥚',
      prompt: `Her birinde ${per} adet yumurta bulunan ${trays} yumurta viyolünde toplam kaç tane yumurta vardır?`,
      answer: ans,
      explanation: `${trays} × ${per} = ${fmt(ans)} yumurta.`,
    };
  }
  if (t === 12) {
    // Sınıfta kız / erkek sayısı
    const girls = randInt(rng, 10, 22), less = randInt(rng, 3, 9);
    const boys = girls * 2 - less;
    const ans = girls + boys;
    return {
      ...base, type: 'number_input', emoji: '🏫',
      prompt: `Bir sınıfta ${girls} kız öğrenci vardır. Kız öğrenci sayısının 2 katından ${less} eksik erkek öğrenci olduğuna göre bu sınıfta toplam kaç öğrenci vardır?`,
      answer: ans,
      explanation: `Erkekler: (${girls} × 2) - ${less} = ${boys}. Toplam: ${girls} + ${boys} = ${ans} öğrenci.`,
    };
  }
  // Market günlük ekmek × 30 gün
  const morning = randInt(rng, 110, 190), noon = randInt(rng, 50, 90), evening = randInt(rng, 120, 210);
  const daily = morning + noon + evening;
  const ans = daily * 30;
  return {
    ...base, type: 'number_input', emoji: '🍞',
    prompt: `Sabah ${morning}, öğlen ${noon}, akşamları ise ${evening} ekmeğin satıldığı bir markette bir ayda (30 gün) kaç ekmek satılır?`,
    answer: ans,
    explanation: `Günlük: ${morning} + ${noon} + ${evening} = ${daily} ekmek. 30 günde: ${daily} × 30 = ${fmt(ans)} ekmek.`,
  };
}

// Morpa KAMPÜS tarzı: İşlem yapmadan bölümün basamak sayısını bulma
const DIV_DIGIT_SAMPLES: [number, number][] = [
  [224, 4], [384, 3], [729, 3], [184, 8], [744, 6], [285, 3], [954, 3],
  [530, 5], [720, 6], [832, 8], [672, 6], [196, 4], [620, 2], [500, 2],
  [816, 8], [540, 6], [640, 8], [990, 3], [240, 6], [600, 2], [490, 7],
  [250, 2], [630, 7],
];

function genDivDigitCount(base: { id: string; skill: string; grade: number; difficulty: Level; source: 'generator' }, rng: Rng): Question {
  let dividend: number, divisor: number;
  if (rng() < 0.6) {
    [dividend, divisor] = pick(rng, DIV_DIGIT_SAMPLES);
  } else {
    divisor = randInt(rng, 2, 9);
    const q = randInt(rng, Math.ceil(110 / divisor), Math.floor(990 / divisor));
    dividend = q * divisor;
  }
  const h = Math.floor(dividend / 100);
  const digits = h < divisor ? 2 : 3;
  const cmp = h < divisor ? '<' : h === divisor ? '=' : '>';
  const correct = `${digits} basamaklı`;
  const choices = ['1 basamaklı', '2 basamaklı', '3 basamaklı'];
  return {
    ...base,
    type: 'multiple_choice',
    emoji: '➗',
    prompt: 'İşlem yapmadan bölümün kaç basamaklı olduğunu bul.',
    display: `${dividend} ÷ ${divisor}`,
    choices,
    answer: choices.indexOf(correct),
    explanation: `Yüzler basamağı (${h}) ile bölen (${divisor}) karşılaştırılır: ${h} ${cmp} ${divisor} olduğu için bölüm ${digits} basamaklıdır!`,
  };
}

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
      if (rng() < 0.35) return genMulWordProblem(base, rng);
      const a = randInt(rng, 124, 987);
      const b = randInt(rng, 3, 9);
      const h = Math.floor(a / 100) * 100, t = Math.floor((a % 100) / 10) * 10, o = a % 10;
      return {
        ...base, type: 'number_input', prompt: 'Çarpımı bul.', display: `${a} × ${b} = ?`, answer: a * b,
        explanation: `${h}×${b}=${fmt(h * b)}, ${t}×${b}=${t * b}, ${o}×${b}=${o * b}. Toplam: ${fmt(a * b)}.`,
      };
    }
    case 4: {
      if (rng() < 0.45) return genMulWordProblem(base, rng);
      const a = randInt(rng, 16, 78);
      const b = randInt(rng, 12, 39);
      const bt = Math.floor(b / 10) * 10, bo = b % 10;
      return {
        ...base, type: 'number_input', prompt: 'Çarpımı bul.', display: `${a} × ${b} = ?`, answer: a * b,
        explanation: `${a} × ${bo} = ${fmt(a * bo)}, ${a} × ${bt} = ${fmt(a * bt)}. Toplam: ${fmt(a * b)}.`,
      };
    }
    default: {
      if (rng() < 0.3) {
        const a = randInt(rng, 125, 540);
        const b = randInt(rng, 13, 49);
        const bt = Math.floor(b / 10) * 10, bo = b % 10;
        return {
          ...base, type: 'number_input', prompt: 'Çarpımı bul.', display: `${a} × ${b} = ?`, answer: a * b,
          explanation: `${a} × ${bo} = ${fmt(a * bo)}, ${a} × ${bt} = ${fmt(a * bt)}. Toplam: ${fmt(a * b)}.`,
        };
      }
      return genMulWordProblem(base, rng);
    }
  }
}

// ---------- 4. sınıf: Bölme ----------

export function genDiv4(level: Level, rng: Rng): Question {
  const base = { id: genId('m4div'), skill: 'm4.div', grade: 4, difficulty: level, source: 'generator' as const };
  switch (level) {
    case 1: {
      if (rng() < 0.45) return genDivDigitCount(base, rng);
      const b = randInt(rng, 3, 8);
      const q = randInt(rng, 12, Math.floor(99 / b));
      return {
        ...base, type: 'number_input', prompt: 'Bölümü bul.', display: `${b * q} ÷ ${b} = ?`, answer: q,
        explanation: `${b} × ${q} = ${b * q} olduğu için ${b * q} ÷ ${b} = ${q}.`,
      };
    }
    case 2: {
      if (rng() < 0.35) return genDivDigitCount(base, rng);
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
      if (rng() < 0.35) return genDivDigitCount(base, rng);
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
      const t = pick(rng, [0, 1, 2]);
      if (t === 2) {
        // Kalan en büyük kaç olur -> bölünen en fazla kaç olabilir?
        const divisor = randInt(rng, 6, 14), quotient = randInt(rng, 15, 38);
        const maxRem = divisor - 1;
        const maxDividend = divisor * quotient + maxRem;
        return {
          ...base, type: 'number_input', emoji: '🧩',
          prompt: `Bir bölme işleminde bölen ${divisor}, bölüm ${quotient}'dir. Kalan sıfırdan büyük olmak üzere bölünen EN FAZLA kaç olabilir?`,
          answer: maxDividend,
          explanation: `Kalan en fazla bölenin 1 eksiği (${divisor} - 1 = ${maxRem}) olabilir. Bölünen = (${divisor} × ${quotient}) + ${maxRem} = ${fmt(maxDividend)}!`,
        };
      }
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
