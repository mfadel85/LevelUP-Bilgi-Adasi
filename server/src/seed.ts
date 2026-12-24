import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { DatabaseSync } from 'node:sqlite';
import type { ProfileSettings } from '../../shared/types.ts';
import { starterItemIds } from '../../shared/shop.ts';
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
  // More L1 (2-3 kelime)
  { id: 'r42', difficulty: 1, prompt: 'Baba gel.', emoji: '👨' },
  { id: 'r43', difficulty: 1, prompt: 'Anne gül.', emoji: '👩' },
  { id: 'r44', difficulty: 1, prompt: 'Kedi süt iç.', emoji: '🐱' },
  { id: 'r45', difficulty: 1, prompt: 'Topu tut.', emoji: '⚽' },
  { id: 'r46', difficulty: 1, prompt: 'Güneş açtı.', emoji: '☀️' },
  { id: 'r47', difficulty: 1, prompt: 'Kar yağdı.', emoji: '❄️' },
  // More L2 (3-4 kelime)
  { id: 'r48', difficulty: 2, prompt: 'Küçük tavşan hızlı zıpladı.', emoji: '🐰' },
  { id: 'r49', difficulty: 2, prompt: 'Annem taze ekmek aldı.', emoji: '🍞' },
  { id: 'r50', difficulty: 2, prompt: 'Kırmızı araba yolda gitti.', emoji: '🚗' },
  { id: 'r51', difficulty: 2, prompt: 'Minik kuş şarkı söyledi.', emoji: '🐦' },
  { id: 'r52', difficulty: 2, prompt: 'Elif güzel resim çizdi.', emoji: '🎨' },
  { id: 'r53', difficulty: 2, prompt: 'Can okul çantasını taktı.', emoji: '🎒' },
  // More L3 (5-6 kelime)
  { id: 'r54', difficulty: 3, prompt: 'Sabah kahvaltıda peynir ve zeytin yedik.', emoji: '🧀' },
  { id: 'r55', difficulty: 3, prompt: 'Parktaki salıncakta sırayla sallandık.', emoji: '🛝' },
  { id: 'r56', difficulty: 3, prompt: 'Dedem bahçedeki sarı çiçekleri suladı.', emoji: '🌻' },
  { id: 'r57', difficulty: 3, prompt: 'Öğretmenimiz sınıfta bize masal okudu.', emoji: '📖' },
  { id: 'r58', difficulty: 3, prompt: 'Kış gelince ağaçların yaprakları döküldü.', emoji: '🍂' },
  { id: 'r59', difficulty: 3, prompt: 'Akşam uyumadan önce dişlerimi fırçaladım.', emoji: '🪥' },
  // More L4 (iki cümle)
  { id: 'r60', difficulty: 4, prompt: 'Sabah erkenden uyandım ve elimi yüzümü yıkadım. Kahvaltımı yaptıktan sonra okula hazırlandım.', emoji: '☀️' },
  { id: 'r61', difficulty: 4, prompt: 'Bahçede renkli kelebekler uçuşuyordu. Sessizce yaklaşıp onları izledik.', emoji: '🦋' },
  { id: 'r62', difficulty: 4, prompt: 'Bugün pazara gidip taze çilek ve muz aldık. Eve gelince meyve salatası yaptık.', emoji: '🍓' },
  { id: 'r63', difficulty: 4, prompt: 'Küçük kaplumbağa yavaş yavaş yürüyordu. Güneşin altında dinlenmeyi çok seviyordu.', emoji: '🐢' },
  { id: 'r64', difficulty: 4, prompt: 'Okul bahçesinde arkadaşlarımla ip atladık. Hepimiz çok eğlendik ve güldük.', emoji: '🤸' },
  { id: 'r65', difficulty: 4, prompt: 'Gece gökyüzünde dolunay vardı. Pencereden bakınca yıldızlar pırıl pırıl parlıyordu.', emoji: '🌕' },
  // More L5 (kısa metin)
  { id: 'r66', difficulty: 5, prompt: 'Cumartesi günü ailemle birlikte hayvanat bahçesine gittik. Uzun boyunlu zürafaları ve sevimli maymunları gördük. Dönüşte hep birlikte dondurma yedik.', emoji: '🦒' },
  { id: 'r67', difficulty: 5, prompt: 'Minik serçe bahçedeki büyük çınar ağacına yuva yaptı. Her sabah erkenden uyanıp neşeyle ötmeye başladı. Onun sesi bütün sokağa neşe verdi.', emoji: '🐦' },
  { id: 'r68', difficulty: 5, prompt: 'Kardeşimle odamızdaki oyuncakları renklerine göre ayırdık. Kırmızı arabaları bir kutuya, mavi küpleri diğer kutuya koyduk. Odamız tertemiz olunca çok sevindik.', emoji: '🧸' },
  { id: 'r69', difficulty: 5, prompt: 'İlkbahar gelince doğa yeniden uyandı. Ağaçlar pembe ve beyaz çiçeklerle süslendi. Arılar çiçeklerden bal toplamak için çalışmaya başladı.', emoji: '🌸' },
  { id: 'r70', difficulty: 5, prompt: 'Bugün fen dersinde fasulye tohumu ektik. Pamukların arasına koyduğumuz tohumlara biraz su verdik. Her gün büyümelerini merakla takip edeceğiz.', emoji: '🌱' },
  { id: 'r71', difficulty: 5, prompt: 'Akşam yemeğinden sonra babamla satranç oynadık. Taşları dikkatle hareket ettirip güzel hamleler yaptım. Oyunun sonunda birbirimizi tebrik ettik.', emoji: '♟️' },
  // Extra Normal (≤ 7 words, L1-L3)
  { id: 'r72', difficulty: 1, prompt: 'Ali su iç.', emoji: '💧' },
  { id: 'r73', difficulty: 1, prompt: 'Ece top al.', emoji: '⚽' },
  { id: 'r74', difficulty: 1, prompt: 'Oda çok temiz.', emoji: '✨' },
  { id: 'r75', difficulty: 2, prompt: 'Mert hızlı koştu.', emoji: '🏃' },
  { id: 'r76', difficulty: 2, prompt: 'Kırmızı elma çok tatlı.', emoji: '🍎' },
  { id: 'r77', difficulty: 2, prompt: 'Serçe dala kondu.', emoji: '🐦' },
  { id: 'r78', difficulty: 2, prompt: 'Dedem bahçeyi suladı.', emoji: '🌿' },
  { id: 'r79', difficulty: 3, prompt: 'Kardeşimle birlikte resim yaptık.', emoji: '🎨' },
  { id: 'r80', difficulty: 3, prompt: 'Okul bahçesinde neşeyle oyun oynadık.', emoji: '🏫' },
  { id: 'r81', difficulty: 3, prompt: 'Uyumadan önce sütümü içtim.', emoji: '🥛' },
  // Extra Long (> 7 words, L4-L5)
  { id: 'r82', difficulty: 4, prompt: 'Sabah erkenden kalkıp penceremi açtım. İçeriye mis gibi serin bir hava doldu.', emoji: '🌬️' },
  { id: 'r83', difficulty: 4, prompt: 'Mutfaktan nefis bir çorba kokusu geliyordu. Hep birlikte sofraya oturup afiyetle yedik.', emoji: '🍲' },
  { id: 'r84', difficulty: 4, prompt: 'Kedi koltuğun üzerine kıvrılıp mışıl mışıl uyudu. Onu uyandırmamak için sessizce yürüdük.', emoji: '😴' },
  { id: 'r85', difficulty: 4, prompt: 'Bahçedeki salıncakta sırayla sallandık. Güneş batarken eve dönüp ellerimizi yıkadık.', emoji: '🛝' },
  { id: 'r86', difficulty: 4, prompt: 'Yağmur dinince gökyüzünde büyük bir gökkuşağı çıktı. Bütün renklerini tek tek saymaya çalıştık.', emoji: '🌈' },
  { id: 'r87', difficulty: 4, prompt: 'Arkadaşımla parkta uçurtma uçurduk. Rüzgar esince uçurtmamız bulutlara doğru yükseldi.', emoji: '🪁' },
  { id: 'r88', difficulty: 4, prompt: 'Kütüphanede yeni bir hikaye kitabı seçtim. Resimleri çok renkli olduğu için hemen okumak istedim.', emoji: '📚' },
  { id: 'r89', difficulty: 4, prompt: 'Annemle pazardan taze meyve ve sebzeler aldık. Eve dönünce hepsini güzelce yerleştirdik.', emoji: '🧺' },
  { id: 'r90', difficulty: 5, prompt: 'Pazar sabahı ailemle birlikte sahilde uzun bir yürüyüş yaptık. Deniz kuşları üzerimizde süzülüp durdu. Temiz hava hepimize çok iyi geldi.', emoji: '🌊' },
  { id: 'r91', difficulty: 5, prompt: 'Sınıfımıza yeni bir öğrenci geldi. Teneffüste onunla tanışıp okulun bahçesini gezdirdik. Birlikte oyun oynayınca hemen arkadaş olduk.', emoji: '🤝' },
  { id: 'r92', difficulty: 5, prompt: 'Kış akşamı dışarıda lapa lapa kar yağıyordu. Biz içeride sıcak çay eşliğinde bilmeceler çözdük. Sabah olunca kardan adam yapmaya karar verdik.', emoji: '☃️' },
  { id: 'r93', difficulty: 5, prompt: 'Babamla birlikte bisikletlerimizin lastiklerini kontrol ettik. Sonra kasklarımızı takıp parkın etrafında tur attık. Kurallara uyduğumuz için çok mutlu olduk.', emoji: '🚴' },
  { id: 'r94', difficulty: 5, prompt: 'Okulda geri dönüşüm hakkında güzel bir sunum izledik. Kağıt, cam ve plastikleri ayrı kutulara atmayı öğrendik. Doğayı korumak hepimizin görevidir.', emoji: '♻️' },
  { id: 'r95', difficulty: 5, prompt: 'Dedemin köyünde sabahları horoz sesiyle uyanırdık. Tavuklara yem verip taze yumurtaları toplardık. Doğa ile iç içe olmak çok eğlenceliydi.', emoji: '🐓' },
  { id: 'r96', difficulty: 5, prompt: 'Akşam olunca yıldızları izlemek için balkona çıktık. Gökyüzünde parlayan ay ve sayısız yıldız vardı. Uyumadan önce güzel bir hikaye okuyup yattık.', emoji: '✨' },
];

export function seedIfNeeded(db: DatabaseSync): void {
  const now = new Date().toISOString();

  if (!getSetting(db, 'tokenSecret')) {
    setSetting(db, 'tokenSecret', crypto.randomBytes(32).toString('hex'));
  }
  if (!getSetting(db, 'familyGoal')) {
    setSetting(db, 'familyGoal', JSON.stringify({ title: 'Ailece Park & Dondurma', emoji: '🎡', target: 3000, current: 0 }));
  }

  const insertPrize = db.prepare('INSERT OR IGNORE INTO prizes (id, title, emoji, cost, star_cost, active, created_at) VALUES (?, ?, ?, ?, ?, 1, ?)');
  insertPrize.run('prize-icecream', 'Dondurma', '🍦', 300, 0, now);
  insertPrize.run('prize-tablet', '30 dk Ekstra Tablet', '📺', 0, 300, now);
  insertPrize.run('prize-story', 'Yatmadan Önce Ekstra Masal', '🌙', 0, 200, now);
  insertPrize.run('prize-park', 'Parka Gidiş', '🎡', 300, 400, now);
  insertPrize.run('prize-movie', 'Sinema Gecesi', '🍿', 500, 500, now);

  if (!getSetting(db, 'seedPrizesV2')) {
    db.prepare("UPDATE prizes SET cost = 0, star_cost = 300 WHERE id = 'prize-tablet'").run();
    db.prepare("UPDATE prizes SET cost = 300, star_cost = 400 WHERE id = 'prize-park'").run();
    db.prepare("UPDATE prizes SET cost = 500, star_cost = 500 WHERE id = 'prize-movie'").run();
    setSetting(db, 'seedPrizesV2', '1');
  }

  const insertHabit = db.prepare('INSERT OR IGNORE INTO habits (id, title, emoji, puan, daily_target, active, created_at) VALUES (?, ?, ?, ?, ?, 1, ?)');
  insertHabit.run('habit-namaz', 'Namaz Kıldım', '🕌', 100, 5, now);
  insertHabit.run('habit-quran', "Kur'an Okudum", '📖', 100, 1, now);
  insertHabit.run('habit-teeth', 'Dişlerimi Fırçaladım', '🪥', 100, 1, now);
  insertHabit.run('habit-wakeup', "09:00'dan Önce Uyandım", '☀️', 100, 1, now);
  insertHabit.run('habit-sleep', "23:00'ten Önce Uyudum", '🌙', 100, 1, now);
  insertHabit.run('habit-meals', 'Yemeklerimi Güzelce Yedim', '🍽️', 100, 3, now);

  if (!getSetting(db, 'seedHabitsV2')) {
    db.prepare("UPDATE habits SET daily_target = 5 WHERE id = 'habit-namaz' AND daily_target = 1").run();
    setSetting(db, 'seedHabitsV2', '1');
  }

  if (!getSetting(db, 'seedHabitsV3')) {
    db.prepare("UPDATE habits SET puan = 100 WHERE id IN ('habit-namaz', 'habit-quran', 'habit-teeth', 'habit-wakeup', 'habit-sleep', 'habit-meals')").run();
    setSetting(db, 'seedHabitsV3', '1');
  }

  // Ensure all profiles own any newly added free starter avatar items
  const profileIds = (db.prepare('SELECT id FROM profiles').all() as { id: string }[]).map((p) => p.id);
  if (profileIds.length > 0) {
    const insertOwned = db.prepare('INSERT OR IGNORE INTO owned_items (profile_id, item_id, acquired_at) VALUES (?, ?, ?)');
    for (const pid of profileIds) {
      for (const itemId of starterItemIds()) insertOwned.run(pid, itemId, now);
    }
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
