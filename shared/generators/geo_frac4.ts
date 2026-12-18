import type { Level, Question } from '../types.ts';
import { genId, pick, randInt, shuffle, type Rng } from './util.ts';

// ---------- 4. sınıf: Kesirler ----------

export function genFrac4(level: Level, rng: Rng): Question {
  const base = { id: genId('m4frac'), skill: 'm4.frac', grade: 4, difficulty: level, source: 'generator' as const };
  switch (level) {
    case 1: {
      const den = pick(rng, [4, 5, 6, 8, 10]);
      const num = randInt(rng, 2, den - 1);
      const shape = rng() < 0.5 ? 'pie' : 'bar';
      const correct = `${num}/${den}`;
      const opts = new Set<string>([correct]);
      while (opts.size < 3) {
        const n = randInt(rng, 1, den);
        const d = rng() < 0.5 ? den : pick(rng, [4, 5, 6, 8, 10]);
        if (n <= d) opts.add(`${n}/${d}`);
      }
      const choices = shuffle(rng, [...opts]);
      return {
        ...base, type: 'multiple_choice',
        prompt: 'Boyalı kısım hangi kesri gösterir?',
        visual: { kind: 'fraction', num, den, shape },
        choices, answer: choices.indexOf(correct),
        explanation: `Şekil ${den} eş parçaya bölünmüş ve ${num} parçası boyanmış: ${correct}.`,
      };
    }
    case 2: {
      const d1 = pick(rng, [3, 4, 5, 6]);
      const d2 = pick(rng, [7, 8, 9, 10, 12]);
      const num = pick(rng, [1, 2]);
      const askBig = rng() < 0.5;
      const correct = askBig ? `${num}/${d1}` : `${num}/${d2}`;
      const choices = shuffle(rng, [`${num}/${d1}`, `${num}/${d2}`, 'İkisi eşittir']);
      return {
        ...base, type: 'multiple_choice',
        prompt: askBig ? 'Hangi kesir daha BÜYÜKTÜR?' : 'Hangi kesir daha KÜÇÜKTÜR?',
        display: `${num}/${d1}  ile  ${num}/${d2}`,
        choices, answer: choices.indexOf(correct),
        explanation: `Paylar eşitken (${num}) paydası küçük olan parça daha büyüktür. Bu yüzden ${num}/${d1} > ${num}/${d2}.`,
      };
    }
    case 3: {
      const den = pick(rng, [4, 5, 6, 8, 9]);
      const num = randInt(rng, 2, den - 1);
      const unit = randInt(rng, 6, 18);
      const total = den * unit;
      const ans = unit * num;
      return {
        ...base, type: 'number_input',
        prompt: `${total} sayısının ${num}/${den}'i kaçtır?`,
        display: `${total} → ${num}/${den} = ?`,
        answer: ans,
        explanation: `Önce 1/${den}'i: ${total} ÷ ${den} = ${unit}. Sonra ${num} ile çarp: ${unit} × ${num} = ${ans}.`,
      };
    }
    case 4: {
      const den = pick(rng, [4, 5, 6, 8]);
      const num = randInt(rng, 2, den - 1);
      const unit = randInt(rng, 5, 16);
      const part = num * unit;
      const whole = den * unit;
      return {
        ...base, type: 'number_input',
        prompt: `${num}/${den}'i ${part} olan sayının tamamı kaçtır?`,
        display: `${num}/${den} = ${part} → Tamamı = ?`,
        answer: whole,
        explanation: `1/${den}'i: ${part} ÷ ${num} = ${unit}. Tamamı: ${unit} × ${den} = ${whole}.`,
      };
    }
    default: {
      const den = pick(rng, [5, 6, 8, 10]);
      const n1 = randInt(rng, 2, Math.floor(den / 2));
      const n2 = randInt(rng, 1, den - n1 - 1);
      const unit = randInt(rng, 8, 25);
      const total = den * unit;
      const left = (den - n1 - n2) * unit;
      return {
        ...base, type: 'number_input', emoji: '📖',
        prompt: `Zeynep ${total} sayfalık kitabın önce ${n1}/${den}'ini, sonra ${n2}/${den}'ini okudu. Okunacak kaç sayfası kaldı?`,
        answer: left,
        explanation: `Toplam okunan: ${n1 + n2}/${den}. Kalan: ${den - n1 - n2}/${den}. (${total} ÷ ${den}) × ${den - n1 - n2} = ${left} sayfa.`,
      };
    }
  }
}

// ---------- 4. sınıf: Geometri ----------

export function genGeo4(level: Level, rng: Rng): Question {
  const base = { id: genId('m4geo'), skill: 'm4.geo', grade: 4, difficulty: level, source: 'generator' as const };
  switch (level) {
    case 1: {
      const kind = pick(rng, [
        { label: 'Dar açı', deg: randInt(rng, 25, 78), exp: '90 dereceden küçük açılara dar açı denir.' },
        { label: 'Dik açı', deg: 90, exp: 'Tam 90 derece olan açıya dik açı denir.' },
        { label: 'Geniş açı', deg: randInt(rng, 102, 165), exp: '90 dereceden büyük, 180 dereceden küçük açılara geniş açı denir.' },
      ]);
      const choices = ['Dar açı', 'Dik açı', 'Geniş açı'];
      return {
        ...base, type: 'multiple_choice',
        prompt: `Ölçüsü ${kind.deg}° olan bu açı ne çeşit bir açıdır?`,
        visual: { kind: 'angle', deg: kind.deg },
        choices, answer: choices.indexOf(kind.label),
        explanation: kind.exp,
      };
    }
    case 2: {
      const total = rng() < 0.5 ? 90 : 180;
      const a = randInt(rng, 22, total - 22);
      return {
        ...base, type: 'number_input',
        prompt: total === 90
          ? `Bir dik açı (90°) iki parçaya bölünüyor. Parçalardan biri ${a}° ise diğeri kaç derecedir?`
          : `Bir doğru açı (180°) iki parçaya bölünüyor. Parçalardan biri ${a}° ise diğeri kaç derecedir?`,
        display: `${total}° - ${a}° = ?`,
        answer: total - a,
        explanation: `${total}° - ${a}° = ${total - a}°.`,
      };
    }
    case 3: {
      const w = randInt(rng, 10, 28), h = randInt(rng, 5, w - 2);
      const perim = 2 * (w + h);
      return {
        ...base, type: 'number_input',
        prompt: `Çevresi ${perim} cm olan bir dikdörtgenin uzun kenarı ${w} cm'dir. Kısa kenarı kaç cm'dir?`,
        answer: h,
        explanation: `Yarı çevre (1 uzun + 1 kısa): ${perim} ÷ 2 = ${w + h} cm. Kısa kenar: ${w + h} - ${w} = ${h} cm.`,
      };
    }
    case 4: {
      const side = randInt(rng, 6, 18);
      const perim = 4 * side;
      return {
        ...base, type: 'number_input',
        prompt: `Çevresi ${perim} cm olan bir karenin alanı kaç cm²'dir?`,
        answer: side * side,
        explanation: `Bir kenar = ${perim} ÷ 4 = ${side} cm. Alan = ${side} × ${side} = ${side * side} cm².`,
      };
    }
    default: {
      const w = randInt(rng, 12, 26), h = randInt(rng, 6, w - 3);
      const laps = randInt(rng, 3, 5);
      const perim = 2 * (w + h);
      return {
        ...base, type: 'number_input', emoji: '🏃',
        prompt: `Alanı ${w * h} m² ve uzun kenarı ${w} m olan dikdörtgen bahçenin etrafında ${laps} tur koşan biri kaç metre koşar?`,
        answer: perim * laps,
        explanation: `Kısa kenar = ${w * h} ÷ ${w} = ${h} m. 1 tur (çevre) = 2 × (${w} + ${h}) = ${perim} m. ${laps} tur = ${perim * laps} m.`,
      };
    }
  }
}
