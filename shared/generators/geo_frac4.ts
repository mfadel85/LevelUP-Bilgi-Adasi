import type { Level, Question } from '../types.ts';
import { genId, numberChoices, pick, randInt, shuffle, type Rng } from './util.ts';

// ---------- 4. sınıf: Kesirler ----------

export function genFrac4(level: Level, rng: Rng): Question {
  const base = { id: genId('m4frac'), skill: 'm4.frac', grade: 4, difficulty: level, source: 'generator' as const };
  switch (level) {
    case 1: {
      const den = pick(rng, [2, 3, 4, 5, 6, 8]);
      const num = randInt(rng, 1, den - 1);
      const shape = rng() < 0.5 ? 'pie' : 'bar';
      const correct = `${num}/${den}`;
      const opts = new Set<string>([correct]);
      while (opts.size < 3) {
        const n = randInt(rng, 1, den);
        const d = rng() < 0.5 ? den : pick(rng, [2, 3, 4, 5, 6, 8]);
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
      const den = pick(rng, [4, 5, 6, 8, 10]);
      const a = randInt(rng, 1, den - 1);
      let b = randInt(rng, 1, den - 1);
      while (b === a) b = randInt(rng, 1, den - 1);
      const askBig = rng() < 0.5;
      const correct = askBig ? (a > b ? `${a}/${den}` : `${b}/${den}`) : (a < b ? `${a}/${den}` : `${b}/${den}`);
      const choices = [`${a}/${den}`, `${b}/${den}`, 'İkisi eşittir'];
      return {
        ...base, type: 'multiple_choice',
        prompt: askBig ? 'Hangi kesir daha BÜYÜKTÜR?' : 'Hangi kesir daha KÜÇÜKTÜR?',
        display: `${a}/${den}  ile  ${b}/${den}`,
        choices, answer: choices.indexOf(correct),
        explanation: `Paydalar eşit (${den}) olduğu için payı ${askBig ? 'büyük' : 'küçük'} olan kesir ${askBig ? 'büyüktür' : 'küçüktür'}.`,
      };
    }
    case 3: {
      const den = pick(rng, [2, 3, 4, 5, 6]);
      const unit = randInt(rng, 3, 12);
      const total = den * unit;
      return {
        ...base, type: 'number_input',
        prompt: `${total} sayısının 1/${den}'i kaçtır?`,
        display: `${total} → 1/${den} = ?`,
        answer: unit,
        explanation: `Bir bütünün 1/${den}'ini bulmak için ${den}'e böleriz: ${total} ÷ ${den} = ${unit}.`,
      };
    }
    case 4: {
      const den = pick(rng, [3, 4, 5, 6, 8]);
      const num = randInt(rng, 2, den - 1);
      const unit = randInt(rng, 3, 10);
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
    default: {
      const den = pick(rng, [4, 5, 6, 8]);
      const num = randInt(rng, 2, den - 1);
      const unit = randInt(rng, 4, 15);
      const total = den * unit;
      const used = unit * num;
      const left = total - used;
      return {
        ...base, type: 'number_input', emoji: '🍰',
        prompt: `Bir pastanede ${total} kurabiye vardı. Kurabiyelerin ${num}/${den}'i satıldı. Geriye kaç kurabiye kaldı?`,
        answer: left,
        explanation: `Satılan: (${total} ÷ ${den}) × ${num} = ${used}. Kalan: ${total} - ${used} = ${left}.`,
      };
    }
  }
}

// ---------- 4. sınıf: Geometri ----------

export function genGeo4(level: Level, rng: Rng): Question {
  const base = { id: genId('m4geo'), skill: 'm4.geo', grade: 4, difficulty: level, source: 'generator' as const };
  switch (level) {
    case 1: {
      const shapes = [
        { name: 'Üçgen', sides: 3, emoji: '🔺' },
        { name: 'Kare', sides: 4, emoji: '🟦' },
        { name: 'Beşgen', sides: 5, emoji: '⬟' },
        { name: 'Altıgen', sides: 6, emoji: '⬡' },
      ];
      const s = pick(rng, shapes);
      const { choices, answer } = numberChoices(rng, s.sides, 3, 2, 3);
      return {
        ...base, type: 'multiple_choice', emoji: s.emoji,
        prompt: `Bir ${s.name.toLowerCase()}in kaç tane kenarı vardır?`,
        choices, answer,
        explanation: `${s.name} ${s.sides} kenarlı ve ${s.sides} köşelidir.`,
      };
    }
    case 2: {
      const kind = pick(rng, [
        { label: 'Dar açı', deg: randInt(rng, 25, 75), exp: '90 dereceden küçük açılara dar açı denir.' },
        { label: 'Dik açı', deg: 90, exp: 'Tam 90 derece olan açıya dik açı denir.' },
        { label: 'Geniş açı', deg: randInt(rng, 105, 155), exp: '90 dereceden büyük, 180 dereceden küçük açılara geniş açı denir.' },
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
    case 3: {
      if (rng() < 0.5) {
        const a = randInt(rng, 4, 15);
        return {
          ...base, type: 'number_input',
          prompt: `Bir kenarı ${a} cm olan karenin çevresi kaç cm'dir?`,
          visual: { kind: 'rect', w: a, h: a, unit: 'cm' },
          answer: 4 * a,
          explanation: `Karenin 4 eşit kenarı vardır: 4 × ${a} = ${4 * a} cm.`,
        };
      }
      const w = randInt(rng, 6, 16), h = randInt(rng, 3, w - 1);
      return {
        ...base, type: 'number_input',
        prompt: `Kenarları ${w} cm ve ${h} cm olan dikdörtgenin çevresi kaç cm'dir?`,
        visual: { kind: 'rect', w, h, unit: 'cm' },
        answer: 2 * (w + h),
        explanation: `Çevre = 2 × (${w} + ${h}) = ${2 * (w + h)} cm.`,
      };
    }
    case 4: {
      const w = randInt(rng, 4, 14), h = randInt(rng, 3, 12);
      const isSq = w === h;
      return {
        ...base, type: 'number_input',
        prompt: isSq
          ? `Bir kenarı ${w} cm olan karenin alanı kaç cm²'dir?`
          : `Kenarları ${w} cm ve ${h} cm olan dikdörtgenin alanı kaç cm²'dir?`,
        visual: { kind: 'rect', w, h, unit: 'cm' },
        answer: w * h,
        explanation: `Alan = ${w} × ${h} = ${w * h} cm².`,
      };
    }
    default: {
      const w = randInt(rng, 8, 20), h = randInt(rng, 4, w - 2);
      const laps = randInt(rng, 2, 4);
      const perim = 2 * (w + h);
      return {
        ...base, type: 'number_input', emoji: '🏃',
        prompt: `Uzun kenarı ${w} m, kısa kenarı ${h} m olan dikdörtgen şeklindeki bahçenin etrafında ${laps} tur koşan biri kaç metre koşar?`,
        answer: perim * laps,
        explanation: `1 tur (çevre) = 2 × (${w} + ${h}) = ${perim} m. ${laps} tur = ${perim} × ${laps} = ${perim * laps} m.`,
      };
    }
  }
}
