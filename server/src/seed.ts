import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { DatabaseSync } from 'node:sqlite';
import type { ProfileSettings } from '../../shared/types.ts';
import { getSetting, setSetting } from './db.ts';

export const SEED_MEDIA_DIR = path.resolve(process.cwd(), 'server', 'seed', 'media');

export const DEFAULT_SETTINGS: ProfileSettings = {
  autoRead: false,
  questionCounts: [5, 10, 15, 20],
  lockedCount: null,
  lockedTimer: null,
  defaultTimer: false,
  secondsPerQuestion: 30,
};

interface ObjectSeed {
  id: string;
  word: string;
  aliases?: string[];
  emoji: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  explanation: string;
  tags: string[];
}

const OBJECT_SEEDS: ObjectSeed[] = [
  // L1: short words, early MEB letter groups
  { id: 'top', word: 'top', emoji: '⚽', difficulty: 1, explanation: 'Bu bir top. Topla oyun oynarız.', tags: ['oyun'] },
  { id: 'ev', word: 'ev', emoji: '🏠', difficulty: 1, explanation: 'Bu bir ev. Ailemizle evde yaşarız.', tags: ['yaşam'] },
  { id: 'at', word: 'at', emoji: '🐴', difficulty: 1, explanation: 'Bu bir at. Atlar çok hızlı koşar.', tags: ['hayvan'] },
  { id: 'ay', word: 'ay', emoji: '🌙', difficulty: 1, explanation: 'Bu bir ay. Gece gökyüzünde parlar.', tags: ['doğa'] },
  { id: 'el', word: 'el', emoji: '✋', difficulty: 1, explanation: 'Bu bir el. Elimizde beş parmak var.', tags: ['vücut'] },
  { id: 'kek', word: 'kek', emoji: '🧁', difficulty: 1, explanation: 'Bu bir kek. Çok lezzetli bir tatlıdır.', tags: ['yiyecek'] },
  { id: 'sut', word: 'süt', emoji: '🥛', difficulty: 1, explanation: 'Bu bir süt. Süt içmek bizi güçlendirir.', tags: ['içecek'] },
  { id: 'kus', word: 'kuş', emoji: '🐦', difficulty: 1, explanation: 'Bu bir kuş. Kuşlar gökyüzünde uçar.', tags: ['hayvan'] },

  // L2: 4-letter everyday words
  { id: 'elma', word: 'elma', emoji: '🍎', difficulty: 2, explanation: 'Bu bir elma. Kırmızı ve sulu bir meyvedir.', tags: ['meyve'] },
  { id: 'kedi', word: 'kedi', emoji: '🐱', difficulty: 2, explanation: 'Bu bir kedi. Kediler miyavlar.', tags: ['hayvan'] },
  { id: 'masa', word: 'masa', emoji: '🪑', difficulty: 2, explanation: 'Bu bir masa. Üzerinde ders çalışırız.', tags: ['eşya'] },
  { id: 'saat', word: 'saat', emoji: '⏰', difficulty: 2, explanation: 'Bu bir saat. Zamanı gösterir.', tags: ['eşya'] },
  { id: 'ekmek', word: 'ekmek', emoji: '🍞', difficulty: 2, explanation: 'Bu bir ekmek. Kahvaltıda yeriz.', tags: ['yiyecek'] },
  { id: 'agac', word: 'ağaç', emoji: '🌳', difficulty: 2, explanation: 'Bu bir ağaç. Ağaçlar bize temiz hava verir.', tags: ['doğa'] },
  { id: 'tren', word: 'tren', emoji: '🚂', difficulty: 2, explanation: 'Bu bir tren. Rayların üzerinde gider.', tags: ['taşıt'] },
  { id: 'ucak', word: 'uçak', emoji: '✈️', difficulty: 2, explanation: 'Bu bir uçak. Gökyüzünde uçar.', tags: ['taşıt'] },

  // L3: 5-letter school & daily words
  { id: 'kalem', word: 'kalem', emoji: '✏️', difficulty: 3, explanation: 'Bu bir kalem. Kalem ile yazı yazarız.', tags: ['okul'] },
  { id: 'silgi', word: 'silgi', emoji: '🧽', difficulty: 3, explanation: 'Bu bir silgi. Yanlış yazdıklarımızı sileriz.', tags: ['okul'] },
  { id: 'kitap', word: 'kitap', emoji: '📖', difficulty: 3, explanation: 'Bu bir kitap. Kitap okuyarak yeni şeyler öğreniriz.', tags: ['okul'] },
  { id: 'araba', word: 'araba', emoji: '🚗', difficulty: 3, explanation: 'Bu bir araba. Dört tekerleği vardır.', tags: ['taşıt'] },
  { id: 'bebek', word: 'bebek', emoji: '👶', difficulty: 3, explanation: 'Bu bir bebek.', tags: ['oyun'] },
  { id: 'balon', word: 'balon', emoji: '🎈', difficulty: 3, explanation: 'Bu bir balon. Rengarenk uçar.', tags: ['oyun'] },
  { id: 'armut', word: 'armut', emoji: '🍐', difficulty: 3, explanation: 'Bu bir armut. Tatlı bir meyvedir.', tags: ['meyve'] },
  { id: 'limon', word: 'limon', emoji: '🍋', difficulty: 3, explanation: 'Bu bir limon. Sarı ve ekşidir.', tags: ['meyve'] },
  { id: 'kopek', word: 'köpek', emoji: '🐶', difficulty: 3, explanation: 'Bu bir köpek. Köpekler havlar.', tags: ['hayvan'] },
  { id: 'balik', word: 'balık', emoji: '🐟', difficulty: 3, explanation: 'Bu bir balık. Suda yüzer.', tags: ['hayvan'] },
  { id: 'canta', word: 'çanta', emoji: '🎒', difficulty: 3, explanation: 'Bu bir çanta. Okul eşyalarımızı taşırız.', tags: ['okul'] },
  { id: 'cicek', word: 'çiçek', emoji: '🌸', difficulty: 3, explanation: 'Bu bir çiçek. Çok güzel kokar.', tags: ['doğa'] },
  { id: 'gunes', word: 'güneş', emoji: '☀️', difficulty: 3, explanation: 'Bu güneş. Bizi ısıtır ve aydınlatır.', tags: ['doğa'] },
  { id: 'sapka', word: 'şapka', emoji: '👒', difficulty: 3, explanation: 'Bu bir şapka. Güneşten korunmak için takarız.', tags: ['giysi'] },
  { id: 'havuc', word: 'havuç', emoji: '🥕', difficulty: 3, explanation: 'Bu bir havuç. Tavşanlar havucu çok sever.', tags: ['sebze'] },
  { id: 'cilek', word: 'çilek', emoji: '🍓', difficulty: 3, explanation: 'Bu bir çilek. Kırmızı ve mis kokuludur.', tags: ['meyve'] },

  // L4: longer words & Turkish special letters
  { id: 'uzum', word: 'üzüm', emoji: '🍇', difficulty: 4, explanation: 'Bu bir üzüm. Salkım salkım yetişir.', tags: ['meyve'] },
  { id: 'makas', word: 'makas', emoji: '✂️', difficulty: 4, explanation: 'Bu bir makas. Kağıt kesmek için kullanırız.', tags: ['okul'] },
  { id: 'cetvel', word: 'cetvel', emoji: '📏', difficulty: 4, explanation: 'Bu bir cetvel. Düz çizgi çizmek için kullanırız.', tags: ['okul'] },
  { id: 'defter', word: 'defter', emoji: '📓', difficulty: 4, explanation: 'Bu bir defter. İçine yazı ve resim yaparız.', tags: ['okul'] },
  { id: 'tavsan', word: 'tavşan', emoji: '🐰', difficulty: 4, explanation: 'Bu bir tavşan. Uzun kulakları vardır.', tags: ['hayvan'] },
  { id: 'gozluk', word: 'gözlük', emoji: '👓', difficulty: 4, explanation: 'Bu bir gözlük. Daha iyi görmek için takarız.', tags: ['eşya'] },
  { id: 'yildiz', word: 'yıldız', emoji: '⭐', difficulty: 4, explanation: 'Bu bir yıldız. Gece gökyüzünde ışıldar.', tags: ['doğa'] },

  // L5: 7+ letters
  { id: 'semsiye', word: 'şemsiye', emoji: '☂️', difficulty: 5, explanation: 'Bu bir şemsiye. Yağmurda ıslanmamak için açarız.', tags: ['eşya'] },
  { id: 'oyuncak', word: 'oyuncak', aliases: ['ayı', 'ayıcık', 'oyuncak ayı'], emoji: '🧸', difficulty: 5, explanation: 'Bu bir oyuncak. Oyun zamanı çok eğlencelidir.', tags: ['oyun'] },
  { id: 'kurbaga', word: 'kurbağa', emoji: '🐸', difficulty: 5, explanation: 'Bu bir kurbağa. Zıplayarak hareket eder.', tags: ['hayvan'] },
  { id: 'bisiklet', word: 'bisiklet', emoji: '🚲', difficulty: 5, explanation: 'Bu bir bisiklet. İki tekerleği vardır.', tags: ['taşıt'] },
  { id: 'ayakkabi', word: 'ayakkabı', emoji: '👟', difficulty: 5, explanation: 'Bu bir ayakkabı. Ayağımıza giyeriz.', tags: ['giysi'] },
  { id: 'sandalye', word: 'sandalye', emoji: '🪑', difficulty: 5, explanation: 'Bu bir sandalye. Üzerine otururuz.', tags: ['eşya'] },
];

interface ReadSeed {
  id: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  prompt: string;
  emoji: string;
}

const READ_SEEDS: ReadSeed[] = [
  // L1 (2-3 kelime)
  { id: 'r1', difficulty: 1, prompt: 'Ela el al.', emoji: '✋' },
  { id: 'r2', difficulty: 1, prompt: 'Ali top at.', emoji: '⚽' },
  { id: 'r3', difficulty: 1, prompt: 'Oya kek al.', emoji: '🧁' },
  { id: 'r4', difficulty: 1, prompt: 'Lale süt iç.', emoji: '🥛' },
  { id: 'r5', difficulty: 1, prompt: 'Ata bak.', emoji: '🐴' },
  { id: 'r23', difficulty: 1, prompt: 'Efe eve gel.', emoji: '🏠' },
  { id: 'r24', difficulty: 1, prompt: 'Ayı bal yer.', emoji: '🐻' },
  { id: 'r25', difficulty: 1, prompt: 'Kuş uçtu.', emoji: '🐦' },
  { id: 'r26', difficulty: 1, prompt: 'İnek ot yer.', emoji: '🐄' },
  // L2 (3-4 kelime)
  { id: 'r6', difficulty: 2, prompt: 'Ela kalem al.', emoji: '✏️' },
  { id: 'r7', difficulty: 2, prompt: 'Ali eve koş.', emoji: '🏠' },
  { id: 'r8', difficulty: 2, prompt: 'Minik kedi uyudu.', emoji: '🐱' },
  { id: 'r9', difficulty: 2, prompt: 'Sarı limon ekşi.', emoji: '🍋' },
  { id: 'r10', difficulty: 2, prompt: 'Mavi balon uçtu.', emoji: '🎈' },
  { id: 'r27', difficulty: 2, prompt: 'Tatlı elma kırmızı.', emoji: '🍎' },
  { id: 'r28', difficulty: 2, prompt: 'Babam araba sürdü.', emoji: '🚗' },
  { id: 'r29', difficulty: 2, prompt: 'Denizde balık yüzdü.', emoji: '🐟' },
  { id: 'r30', difficulty: 2, prompt: 'Zeynep kitap okudu.', emoji: '📖' },
  // L3 (5-6 kelime)
  { id: 'r11', difficulty: 3, prompt: 'Defne okul çantasını hazırladı.', emoji: '🎒' },
  { id: 'r12', difficulty: 3, prompt: 'Bahçede kırmızı çiçekler açtı.', emoji: '🌸' },
  { id: 'r13', difficulty: 3, prompt: 'Tavşan taze havucu çok sevdi.', emoji: '🥕' },
  { id: 'r14', difficulty: 3, prompt: 'Sabah erkenden güneş doğdu.', emoji: '☀️' },
  { id: 'r15', difficulty: 3, prompt: 'Kardeşim ile birlikte kitap okuduk.', emoji: '📖' },
  { id: 'r31', difficulty: 3, prompt: 'Küçük köpek bahçede neşeyle koştu.', emoji: '🐶' },
  { id: 'r32', difficulty: 3, prompt: 'Annem masaya sıcak çorba koydu.', emoji: '🥣' },
  { id: 'r33', difficulty: 3, prompt: 'Gökyüzünde rengarenk bir gökkuşağı çıktı.', emoji: '🌈' },
  { id: 'r34', difficulty: 3, prompt: 'Mert okuldan gelince ellerini yıkadı.', emoji: '🧼' },
  // L4 (iki cümle)
  { id: 'r16', difficulty: 4, prompt: 'Yağmur yağınca renkli şemsiyemi açtım. Su damlaları şıp şıp düştü.', emoji: '☂️' },
  { id: 'r17', difficulty: 4, prompt: 'Parkta bisiklete binmek çok eğlenceli. Kaskımı takmayı hiç unutmam.', emoji: '🚲' },
  { id: 'r18', difficulty: 4, prompt: 'Küçük kuş ağacın dalına kondu. Neşeli bir şarkı söylemeye başladı.', emoji: '🐦' },
  { id: 'r19', difficulty: 4, prompt: 'Annem mutfakta mis gibi elmalı kek yaptı. Evin içi harika koktu.', emoji: '🥧' },
  { id: 'r35', difficulty: 4, prompt: 'Sabah uyandığımda pencereden kar yağdığını gördüm. Hemen atkımı ve beremi taktım.', emoji: '⛄' },
  { id: 'r36', difficulty: 4, prompt: 'Dedemle birlikte bahçeye küçük bir fidan diktik. Her gün ona su vereceğiz.', emoji: '🌱' },
  { id: 'r37', difficulty: 4, prompt: 'Sınıfta arkadaşlarımla oyun oynadık. Zil çalınca sıramıza oturduk.', emoji: '🏫' },
  { id: 'r38', difficulty: 4, prompt: 'Akşam olunca yıldızları izledik. Ay dede gökyüzünde pırıl pırıl parlıyordu.', emoji: '🌙' },
  // L5 (kısa metin)
  { id: 'r20', difficulty: 5, prompt: 'Gece olunca gökyüzünde parlak yıldızlar belirdi. Ay dede bulutların arasından gülümsedi. Herkes tatlı bir uykuya daldı.', emoji: '🌙' },
  { id: 'r21', difficulty: 5, prompt: 'Bugün okulda resim dersimiz vardı. Defterime büyük bir gökkuşağı çizdim. Öğretmenim resmimi çok beğendi ve bana yıldız verdi.', emoji: '🌈' },
  { id: 'r22', difficulty: 5, prompt: 'Hafta sonu ailemle ormana pikniğe gittik. Temiz havada oyunlar oynadık, sonra beraber meyve yedik. Çok güzel bir gün geçirdik.', emoji: '🌲' },
  { id: 'r39', difficulty: 5, prompt: 'Kütüphaneden resimli bir hayvanlar kitabı aldım. İçinde zürafalar, filler ve penguenler vardı. En çok da yavru pandayı beğendim.', emoji: '🐼' },
  { id: 'r40', difficulty: 5, prompt: 'Mutfakta anneme kurabiye yaparken yardım ettim. Hamura yıldız ve kalp şekilleri verdik. Fırından çıkınca birlikte afiyetle yedik.', emoji: '🍪' },
  { id: 'r41', difficulty: 5, prompt: 'Yaz tatilinde deniz kenarına gittik. Kardeşimle kumdan büyük bir kale yaptık. Dalgalar gelip kalenin etrafını süsledi.', emoji: '🏖️' },
];

export function seedIfNeeded(db: DatabaseSync): void {
  const now = new Date().toISOString();

  if (!getSetting(db, 'tokenSecret')) {
    setSetting(db, 'tokenSecret', crypto.randomBytes(32).toString('hex'));
  }
  if (!getSetting(db, 'familyGoal')) {
    setSetting(db, 'familyGoal', JSON.stringify({ title: 'Ailece Park & Dondurma', emoji: '🎡', target: 3000, current: 0 }));
  }

  const prizeCount = (db.prepare('SELECT COUNT(*) AS c FROM prizes').get() as { c: number }).c;
  if (prizeCount === 0) {
    const insertPrize = db.prepare('INSERT INTO prizes (id, title, emoji, cost, active, created_at) VALUES (?, ?, ?, ?, 1, ?)');
    insertPrize.run('prize-icecream', 'Dondurma', '🍦', 300, now);
    insertPrize.run('prize-tablet', '30 dk Ekstra Tablet', '📺', 250, now);
    insertPrize.run('prize-park', 'Parka Gidiş', '🎡', 500, now);
    insertPrize.run('prize-movie', 'Sinema Gecesi', '🍿', 800, now);
  }

  const habitCount = (db.prepare('SELECT COUNT(*) AS c FROM habits').get() as { c: number }).c;
  if (habitCount === 0) {
    const insertHabit = db.prepare('INSERT INTO habits (id, title, emoji, puan, active, created_at) VALUES (?, ?, ?, ?, 1, ?)');
    insertHabit.run('habit-namaz', 'Namaz Kıldım', '🕌', 25, now);
    insertHabit.run('habit-quran', "Kur'an Okudum", '📖', 30, now);
    insertHabit.run('habit-teeth', 'Dişlerimi Fırçaladım', '🪥', 15, now);
  }

  // Upsert seed questions so adding new seed items later works cleanly without overwriting user edits
  const insertQ = db.prepare(`
    INSERT OR IGNORE INTO questions (id, skill, grade, difficulty, type, prompt, display, image, emoji, visual_json, choices_json, answer_json, explanation, syllables, tags_json, source, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'seed', ?)
  `);

  for (const obj of OBJECT_SEEDS) {
    const jpgPath = path.join(SEED_MEDIA_DIR, 'objects', `${obj.id}.jpg`);
    const pngPath = path.join(SEED_MEDIA_DIR, 'objects', `${obj.id}.png`);
    const image = fs.existsSync(jpgPath)
      ? `seed/objects/${obj.id}.jpg`
      : fs.existsSync(pngPath)
        ? `seed/objects/${obj.id}.png`
        : null;
    const accepted = [obj.word, ...(obj.aliases ?? [])];
    insertQ.run(
      `seed-t1obj-${obj.id}`,
      't1.object',
      1,
      obj.difficulty,
      'text_input',
      'Resimdeki nesnenin adını yaz.',
      null,
      image,
      obj.emoji,
      null,
      null,
      JSON.stringify(accepted),
      obj.explanation,
      null,
      JSON.stringify(obj.tags),
      now,
    );
  }

  // Clear dashed syllables on existing seeded reading questions
  db.prepare(`UPDATE questions SET syllables = NULL WHERE skill = 't1.read' AND source = 'seed'`).run();

  for (const r of READ_SEEDS) {
    insertQ.run(
      `seed-t1read-${r.id}`,
      't1.read',
      1,
      r.difficulty,
      'read_aloud',
      r.prompt,
      null,
      null,
      r.emoji,
      null,
      null,
      null,
      null,
      null,
      JSON.stringify(['okuma']),
      now,
    );
  }
}
