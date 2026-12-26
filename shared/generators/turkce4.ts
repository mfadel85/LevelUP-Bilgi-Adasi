import type { Level, Question } from '../types.ts';
import { genId, pick, shuffle, type Rng } from './util.ts';

interface McqSeed {
  prompt: string;
  correct: string;
  wrong: string[];
  explanation: string;
  emoji?: string;
}

function fromPool(
  base: { id: string; skill: string; grade: number; difficulty: Level; source: 'generator' },
  pool: McqSeed[],
  rng: Rng,
): Question {
  const item = pick(rng, pool);
  const distractors = shuffle(rng, [...item.wrong]).slice(0, 2);
  const choices = shuffle(rng, [item.correct, ...distractors]);
  return {
    ...base,
    type: 'multiple_choice',
    prompt: item.prompt,
    emoji: item.emoji,
    choices,
    answer: choices.indexOf(item.correct),
    explanation: item.explanation,
  };
}

// =====================================================================
// 1. t4.sentence: Cümle Bilgisi (4. Sınıf Türkçe)
// =====================================================================

const SENTENCE_L1: McqSeed[] = [
  {
    prompt: 'Aşağıdaki cümlelerden hangisi kurallı bir cümledir?',
    correct: 'Ali her sabah erken uyanır.',
    wrong: ['Uyanır Ali her sabah erken.', 'Erken uyanır her sabah Ali.', 'Sabah erken Ali uyanır mı?'],
    explanation: 'Yüklemi (iş, oluş, hareket bildiren kelime) sonda olan cümlelere kurallı cümle denir.',
    emoji: '☀️',
  },
  {
    prompt: '"Açtı bahçede rengarenk çiçekler." cümlesi nasıl bir cümledir?',
    correct: 'Devrik cümle',
    wrong: ['Kurallı cümle', 'Soru cümlesi', 'Ünlem cümlesi'],
    explanation: 'Yüklem ("Açtı") cümlenin başında olduğu için devrik cümledir.',
    emoji: '🌸',
  },
  {
    prompt: 'Aşağıdakilerden hangisi olumsuz bir cümledir?',
    correct: 'Bugün yağmur yağmadı.',
    wrong: ['Bugün hava çok güneşli.', 'Parkta arkadaşlarımla oynadım.', 'Ödevlerimi zamanında bitirdim.'],
    explanation: '"Yağmadı" kelimesindeki "-ma" eki eylemin gerçekleşmediğini bildirir, yani olumsuz cümledir.',
    emoji: '🌧️',
  },
  {
    prompt: 'Aşağıdakilerden hangisi soru cümlesidir?',
    correct: 'Kitabını çantana koydun mu?',
    wrong: ['Kitabını çantana koy.', 'Kitabımı masanın üzerine koydum.', 'Ne kadar güzel bir kitap!'],
    explanation: 'Soru anlamı taşıyan ve soru işareti (?) ile biten cümleler soru cümlesidir.',
    emoji: '❓',
  },
  {
    prompt: '"Kardeşim sütünü içti." cümlesinin olumsuz biçimi hangisidir?',
    correct: 'Kardeşim sütünü içmedi.',
    wrong: ['Kardeşim sütünü içti mi?', 'Sütünü içti kardeşim.', 'Kardeşim su içti.'],
    explanation: 'Olumlu eyleme "-me" olumsuzluk eki getirilerek "içmedi" yapılır.',
    emoji: '🥛',
  },
];

const SENTENCE_L2: McqSeed[] = [
  {
    prompt: '"Minik kedi bahçede top oynadı." cümlesinde işi yapan (özne) kimdir?',
    correct: 'Minik kedi',
    wrong: ['Bahçede', 'Top', 'Oynadı'],
    explanation: '"Kim oynadı?" sorusunun cevabı "Minik kedi"dir.',
    emoji: '🐱',
  },
  {
    prompt: '"Öğrenciler sınıfta sessizce kitap okuyor." cümlesinde eylem (yüklem) hangisidir?',
    correct: 'okuyor',
    wrong: ['öğrenciler', 'sınıfta', 'kitap'],
    explanation: 'Cümlede yapılan işi bildiren kelime "okuyor" yüklemidir.',
    emoji: '📖',
  },
  {
    prompt: '"geldi - okuldan - eve - koşarak - Zeynep" kelimelerinden anlamlı ve kurallı cümle hangisidir?',
    correct: 'Zeynep okuldan eve koşarak geldi.',
    wrong: ['Koşarak geldi Zeynep okuldan eve.', 'Okuldan Zeynep eve geldi koşarak.', 'Geldi Zeynep koşarak okuldan eve.'],
    explanation: 'Kurallı cümlede yüklem ("geldi") en sonda yer alır.',
    emoji: '🏃',
  },
  {
    prompt: 'Hangi kelime grubu tek başına bir cümle oluşturur?',
    correct: 'Güneş doğdu.',
    wrong: ['Mavi gökyüzü ve bulutlar', 'Okulun büyük bahçesi', 'Masadaki kırmızı kalem'],
    explanation: 'Cümle olabilmesi için yargı (iş, oluş, hareket) bildiren bir yüklem bulunmalıdır.',
    emoji: '🌅',
  },
  {
    prompt: '"Babam pazardan taze meyve ..." cümlesi hangisiyle tamamlanırsa kurallı olur?',
    correct: 'aldı.',
    wrong: ['meyve.', 'taze.', 'pazardan.'],
    explanation: 'Cümleyi tamamlamak için sona "aldı" yüklemi gelmelidir.',
    emoji: '🍎',
  },
];

const SENTENCE_L3: McqSeed[] = [
  {
    prompt: '"Çok koştuğu için yoruldu." cümlesinde nasıl bir anlam ilişkisi vardır?',
    correct: 'Sebep - Sonuç',
    wrong: ['Amaç - Sonuç', 'Karşılaştırma', 'Benzetme'],
    explanation: 'Yorulmasının sebebi çok koşmasıdır; bu bir sebep-sonuç cümlesidir.',
    emoji: '😮‍💨',
  },
  {
    prompt: '"Başarılı olmak için düzenli çalışıyor." cümlesi ne tür bir cümledir?',
    correct: 'Amaç - Sonuç',
    wrong: ['Sebep - Sonuç', 'Benzetme', 'Soru cümlesi'],
    explanation: '"Hangi amaçla çalışıyor?" -> "Başarılı olmak amacıyla". Bu bir amaç-sonuç cümlesidir.',
    emoji: '🎯',
  },
  {
    prompt: 'Aşağıdakilerden hangisi bir karşılaştırma cümlesidir?',
    correct: 'Çita, aslandan daha hızlı koşar.',
    wrong: ['Çita ormanda yaşıyor.', 'Aslan yüksek sesle kükredi.', 'Hayvanları çok seviyorum.'],
    explanation: 'Çita ile aslan koşma hızı bakımından karşılaştırılmıştır.',
    emoji: '🐆',
  },
  {
    prompt: '"Kar yağdığı için okullar tatil edildi." cümlesinde sonuç nedir?',
    correct: 'Okulların tatil edilmesi',
    wrong: ['Kar yağması', 'Kış mevsiminin gelmesi', 'Çocukların uyuması'],
    explanation: 'Sebep: kar yağması, Sonuç: okulların tatil edilmesidir.',
    emoji: '❄️',
  },
  {
    prompt: '"Kardeşine sürpriz yapmak üzere pasta pişirdi." cümlesinde altı çizili anlam ilişkisi nedir?',
    correct: 'Amaç - Sonuç',
    wrong: ['Sebep - Sonuç', 'Karşılaştırma', 'Olumsuz cümle'],
    explanation: 'Pasta pişirmesinin amacı kardeşine sürpriz yapmaktır.',
    emoji: '🎂',
  },
  {
    prompt: '"Ödevlerini erken bitirirsen seninle parka gidebiliriz." cümlesi nasıl bir cümledir?',
    correct: 'Koşul - Sonuç (Şart) cümlesi',
    wrong: ['Sebep - Sonuç cümlesi', 'Karşılaştırma cümlesi', 'Soru cümlesi'],
    explanation: 'Parka gitmenin gerçekleşmesi, ödevlerin erken bitirilmesi koşuluna bağlıdır.',
    emoji: '🛝',
  },
  {
    prompt: '"Kerem de sabahları kitap okumaya başladı." cümlesinden kesin olarak hangi bilgi çıkarılır?',
    correct: 'Daha önce de sabah kitap okuyan başka kişiler vardı.',
    wrong: ['Kerem akşamları hiç kitap okumaz.', 'Kerem en kalın kitabı okumuştur.', 'Sınıftaki herkes okumaya başladı.'],
    explanation: '"de" bağlacı örtülü anlam katar: Kerem dışında da sabah kitap okuyanlar olduğu anlaşılır.',
    emoji: '📖',
  },
  {
    prompt: '"Ağaçlar yeni elbisesini giyip baharı karşıladı." cümlesinde hangi söz sanatı kullanılmıştır?',
    correct: 'Kişileştirme (İnsana özgü özellik verme)',
    wrong: ['Karşılaştırma', 'Benzetme', 'Zıtlık'],
    explanation: 'Ağaçlara elbise giymek ve misafir karşılamak gibi insana ait özellikler verilmiştir.',
    emoji: '🌳',
  },
];

const SENTENCE_L4: McqSeed[] = [
  {
    prompt: 'Aşağıdakilerden hangisi nesnel (herkesçe kabul edilen, kanıtlanabilir) bir cümledir?',
    correct: 'Türkiye\'nin başkenti Ankara\'dır.',
    wrong: ['Ankara en güzel şehirdir.', 'Çilekli dondurma çok lezzetlidir.', 'Mavi renk en huzurlu renktir.'],
    explanation: 'Ankara\'nın başkent olması kişiden kişiye değişmeyen, kanıtlanabilir nesnel bir bilgidir.',
    emoji: '🏛️',
  },
  {
    prompt: 'Aşağıdakilerden hangisi öznel (kişisel görüş içeren) bir cümledir?',
    correct: 'Bence en eğlenceli spor yüzmedir.',
    wrong: ['Bir yıl 12 aydan oluşur.', 'Su 100 derecede kaynar.', 'Haftada 7 gün vardır.'],
    explanation: 'Kişinin kendi beğenisini ifade ettiği için öznel bir yargıdır.',
    emoji: '🏊',
  },
  {
    prompt: 'Aşağıdakilerden hangisi hayal ürünü (kurgu) bir cümledir?',
    correct: 'Bulutlar gökyüzünde şarkı söyleyerek dans ediyordu.',
    wrong: ['Bulutlar gökyüzünde yavaşça hareket ediyordu.', 'Yağmur sonrası gökkuşağı çıktı.', 'Kuşlar ağacın dalına kondu.'],
    explanation: 'Bulutların şarkı söyleyip dans etmesi gerçek hayatta olamayacak hayal ürünü bir ifadedir.',
    emoji: '☁️',
  },
  {
    prompt: '"Pamuk gibi yumuşak bir kedi kucağıma zıpladı." cümlesinde hangi söz sanatı vardır?',
    correct: 'Benzetme',
    wrong: ['Abartma', 'Karşıtlık', 'Soru'],
    explanation: 'Kedi yumuşaklık bakımından pamuğa benzetilmiştir.',
    emoji: '🐈',
  },
  {
    prompt: 'Aşağıdakilerden hangisi gerçek bir durumu anlatmaktadır?',
    correct: 'Arılar çiçeklerden nektar toplayarak bal yapar.',
    wrong: ['Arılar kendi aralarında telefonla konuşur.', 'Çiçekler yürüyerek güneşe gitti.', 'Karınca dev dağı tek eliyle kaldırdı.'],
    explanation: 'Arıların çiçeklerden nektar toplayıp bal yapması gerçek bir doğa olayıdır.',
    emoji: '🐝',
  },
  {
    prompt: '"Dünyalar kadar ödevim var!" cümlesinde hangi söz sanatı kullanılmıştır?',
    correct: 'Abartma (Mübalağa)',
    wrong: ['Benzetme', 'Tanımlama', 'Soru'],
    explanation: 'Ödevin miktarı gerçekte olamayacak kadar büyütülerek abartılmıştır.',
    emoji: '📝',
  },
  {
    prompt: 'Mini Paragraf: "Kuşlar göç etmeden önce sürüler halinde toplanır. Uzun yolculuk boyunca birbirlerine rüzgarı keserek yardım ederler. Böylece en zayıf kuş bile hedefe ulaşır." Ana fikir nedir?',
    correct: 'Birlikte ve yardımlaşarak zor yolculuklar başarılır.',
    wrong: ['Kuşlar sadece yazın uçarlar.', 'Rüzgar kuşların uçmasını engeller.', 'En güçlü kuşlar yalnız uçar.'],
    explanation: 'Metin sürü halindeki yardımlaşmanın herkesi hedefe ulaştırdığını vurgulamaktadır.',
    emoji: '🕊️',
  },
  {
    prompt: '"Matematik dersinde üçgenin açılarını ölçtük." cümlesindeki "açı" kelimesi hangi anlamda kullanılmıştır?',
    correct: 'Terim anlam',
    wrong: ['Mecaz anlam', 'Zıt anlam', 'Abartmalı anlam'],
    explanation: 'Bir bilim veya ders alanına özgü kavramlara terim anlamlı kelime denir.',
    emoji: '📐',
  },
];

const SENTENCE_L5: McqSeed[] = [
  {
    prompt: '"Çok sevinmek, mutluluktan uçacak gibi olmak" anlamına gelen deyim hangisidir?',
    correct: 'Etekleri zil çalmak',
    wrong: ['Etekleri tutuşmak', 'Gözden düşmek', 'Kulak kabartmak'],
    explanation: '"Etekleri zil çalmak" çok sevinmek anlamında kullanılan bir deyimdir.',
    emoji: '🎉',
  },
  {
    prompt: '"Birlikten kuvvet doğar." atasözü bize ne öğütler?',
    correct: 'Dayanışma ve iş birliği içinde olmayı',
    wrong: ['Her işi tek başına yapmayı', 'Çok hızlı koşmayı', 'Sadece kendimizi düşünmeyi'],
    explanation: 'İnsanlar bir araya gelip yardımlaşırsa zor işleri kolayca başarırlar.',
    emoji: '🤝',
  },
  {
    prompt: '"Eyvah, anahtarımı evde unuttum!" cümlesinin sonuna hangi noktalama işareti gelmelidir?',
    correct: 'Ünlem işareti (!)',
    wrong: ['Soru işareti (?)', 'Virgül (,)', 'İki nokta (:)'],
    explanation: 'Şaşkınlık, korku, sevinç gibi duyguları bildiren cümlelerin sonuna ünlem (!) konur.',
    emoji: '🔑',
  },
  {
    prompt: '"Sınavı kazanmak için gece gündüz çalıştı; ... hedefine ulaştı." boşluğa hangisi gelmelidir?',
    correct: 'sonunda',
    wrong: ['oysaki', 'fakat', 'ancak'],
    explanation: 'Çalışmanın olumlu sonucunu bağlamak için "sonunda" ifadesi uygundur.',
    emoji: '🏆',
  },
  {
    prompt: '"Damlaya damlaya göl olur." atasözünün konusu nedir?',
    correct: 'Tutumluluk ve birikim',
    wrong: ['Zaman kaybı', 'Kış mevsimi', 'Acelecilik'],
    explanation: 'Küçük birikimler zamanla büyük değerlere ulaşır; tutumlu olmalıyız.',
    emoji: '💧',
  },
  {
    prompt: '"Arkadaşımın kırıcı sözleri kalbimi çok kırdı." cümlesindeki "kırdı" kelimesi hangi anlamdadır?',
    correct: 'Mecaz anlam',
    wrong: ['Gerçek anlam', 'Terim anlam', 'Eş sesli sayı'],
    explanation: 'Kalp cam gibi fiziksel olarak kırılmaz; "üzmek" anlamında mecaz kullanılmıştır.',
    emoji: '💔',
  },
  {
    prompt: 'Hangi cümlede özel isme gelen ek kesme işaretiyle ( \') DOĞRU ayrılmıştır?',
    correct: 'Yarın Ankara\'ya trenle gideceğiz.',
    wrong: ['Yarın Ankaraya\' trenle gideceğiz.', 'Türk\'çe dersini çok seviyorum.', 'Ahmet\'gil bize misafirliğe geldi.'],
    explanation: 'Şehir adı Ankara\'ya gelen hal eki kesme ile ayrılır; yapım ekleri (-çe, -gil) kesmeyle ayrılmaz!',
    emoji: '✒️',
  },
];

// =====================================================================
// 2. t4.synonym: Eş ve Zıt Anlamlılar (4. Sınıf Türkçe)
// =====================================================================

const SYNONYM_L1: McqSeed[] = [
  {
    prompt: '"Öğrenci" kelimesinin eş anlamlısı nedir?',
    correct: 'Talebe',
    wrong: ['Muallim', 'Mektep', 'Vatan'],
    explanation: 'Öğrenci ve talebe aynı anlama gelen eş anlamlı kelimelerdir.',
    emoji: '🎒',
  },
  {
    prompt: '"Misafir" kelimesinin eş anlamlısı hangisidir?',
    correct: 'Konuk',
    wrong: ['Ev sahibi', 'Komşu', 'Arkadaş'],
    explanation: 'Misafir kelimesinin eş anlamlısı konuktur.',
    emoji: '🏡',
  },
  {
    prompt: '"Cevap" kelimesinin eş anlamlısı nedir?',
    correct: 'Yanıt',
    wrong: ['Soru', 'Bilgi', 'Söz'],
    explanation: 'Cevap ve yanıt eş anlamlıdır.',
    emoji: '💬',
  },
  {
    prompt: '"Hediye" kelimesinin eş anlamlısı hangisidir?',
    correct: 'Armağan',
    wrong: ['Ödül', 'Paket', 'Şaka'],
    explanation: 'Hediye kelimesinin eş anlamlısı armağandır.',
    emoji: '🎁',
  },
  {
    prompt: '"Kırmızı" kelimesinin eş anlamlısı hangisidir?',
    correct: 'Al',
    wrong: ['Ak', 'Kara', 'Sarı'],
    explanation: 'Kırmızı rengin eş anlamlısı "al"dır (ör: Al bayrak).',
    emoji: '🟥',
  },
  {
    prompt: '"Okul" kelimesinin eş anlamlısı nedir?',
    correct: 'Mektep',
    wrong: ['Sınıf', 'Kütüphane', 'Bahçe'],
    explanation: 'Okul kelimesinin eş anlamlısı mekteptir.',
    emoji: '🏫',
  },
];

const SYNONYM_L2: McqSeed[] = [
  {
    prompt: '"Sıcak" kelimesinin zıt (karşıt) anlamlısı nedir?',
    correct: 'Soğuk',
    wrong: ['Ilık', 'Sıcacık', 'Serin'],
    explanation: 'Sıcak ve soğuk birbirinin zıt anlamlısıdır.',
    emoji: '🌡️',
  },
  {
    prompt: '"Hızlı" kelimesinin zıt anlamlısı hangisidir?',
    correct: 'Yavaş',
    wrong: ['Çabuk', 'Süratli', 'Acele'],
    explanation: 'Hızlı kelimesinin karşıt anlamlısı yavaştır.',
    emoji: '🐢',
  },
  {
    prompt: '"Zengin" kelimesinin zıt anlamlısı nedir?',
    correct: 'Fakir',
    wrong: ['Varlıklı', 'Cömert', 'Güçlü'],
    explanation: 'Zengin ve fakir (yoksul) zıt anlamlı kelimelerdir.',
    emoji: '🪙',
  },
  {
    prompt: '"Uzak" kelimesinin zıt anlamlısı hangisidir?',
    correct: 'Yakın',
    wrong: ['Irak', 'Uzun', 'Geniş'],
    explanation: 'Uzak ve yakın birbirinin zıt anlamlısıdır.',
    emoji: '🧭',
  },
  {
    prompt: '"Yaşlı" kelimesinin zıt anlamlısı nedir?',
    correct: 'Genç',
    wrong: ['İhtiyar', 'Büyük', 'Kısa'],
    explanation: 'Yaşlı kelimesinin karşıt anlamlısı gençtir (ihtiyar ise eş anlamlısıdır).',
    emoji: '👶',
  },
  {
    prompt: '"Ağır" kelimesinin zıt anlamlısı hangisidir?',
    correct: 'Hafif',
    wrong: ['Büyük', 'Kaba', 'Sert'],
    explanation: 'Ağır ve hafif birbirinin zıt anlamlısıdır.',
    emoji: '🪶',
  },
];

const SYNONYM_L3: McqSeed[] = [
  {
    prompt: '"Bu yıl kış mevsimi çok soğuk geçti." cümlesindeki "yıl" kelimesinin eş anlamlısı nedir?',
    correct: 'Sene',
    wrong: ['Ay', 'Hafta', 'Asır'],
    explanation: 'Yıl ve sene eş anlamlı kelimelerdir.',
    emoji: '📅',
  },
  {
    prompt: '"Doktor hastayı dikkatlice muayene etti." cümlesinde "doktor" yerine hangi eş anlamlı kelime yazılabilir?',
    correct: 'Hekim',
    wrong: ['Hemşire', 'Eczacı', 'Öğretmen'],
    explanation: 'Doktor kelimesinin eş anlamlısı hekimdir.',
    emoji: '🩺',
  },
  {
    prompt: '"Gökyüzünde ak bulutlar süzülüyordu." cümlesindeki "ak" kelimesinin eş anlamlısı nedir?',
    correct: 'Beyaz',
    wrong: ['Siyah', 'Gri', 'Mavi'],
    explanation: 'Ak ve beyaz eş anlamlı kelimelerdir.',
    emoji: '☁️',
  },
  {
    prompt: '"Vatanımızı korumak hepimizin görevidir." cümlesindeki "vatan" ve "görev" kelimelerinin eş anlamlıları sırasıyla nelerdir?',
    correct: 'Yurt - Vazife',
    wrong: ['Şehir - İş', 'Ülke - Oyun', 'Köy - Hak'],
    explanation: 'Vatan = yurt, görev = vazife eş anlamlıdır.',
    emoji: '🇹🇷',
  },
  {
    prompt: '"Sonbahar gelince yapraklar sararır." cümlesindeki "sonbahar" kelimesinin eş anlamlısı nedir?',
    correct: 'Güz',
    wrong: ['İlkbahar', 'Yaz', 'Kış'],
    explanation: 'Sonbahar mevsiminin eş anlamlısı güzdür.',
    emoji: '🍂',
  },
];

const SYNONYM_L4: McqSeed[] = [
  {
    prompt: 'Aşağıdaki kelime çiftlerinden hangisi zıt anlamlı DEĞİLDİR?',
    correct: 'Geldi - Gelmedi',
    wrong: ['İleri - Geri', 'Doğru - Yanlış', 'Alt - Üst'],
    explanation: 'Bir kelimenin "-ma/-me" eki almış hali onun olumsuzu olur, zıt anlamlısı değildir!',
    emoji: '⚠️',
  },
  {
    prompt: 'Hangi seçenekteki kelimeler eş anlamlıdır?',
    correct: 'Öykü - Hikaye',
    wrong: ['Siyah - Beyaz', 'Az - Çok', 'Gece - Gündüz'],
    explanation: 'Öykü ve hikaye aynı anlama gelir; diğer seçenekler zıt anlamlıdır.',
    emoji: '📚',
  },
  {
    prompt: '"İnce" kelimesinin zıt anlamlısı "kalın", eş anlamlısı ise nedir?',
    correct: 'Zarif / Dar',
    wrong: ['Kaba', 'Geniş', 'Büyük'],
    explanation: 'İnce kelimesi yapı olarak zarif/narin anlamıyla eşleşir, zıttı kalındır.',
    emoji: '📏',
  },
  {
    prompt: '"Karanlık odanın ışığını açınca her yer ..." cümlesi anlamca hangi zıt kelimeyle tamamlanır?',
    correct: 'aydınlık oldu.',
    wrong: ['gece oldu.', 'kapalı oldu.', 'soğuk oldu.'],
    explanation: 'Karanlık kelimesinin zıt anlamlısı aydınlıktır.',
    emoji: '💡',
  },
  {
    prompt: 'Hangi kelime çifti hem aynı kökten olmayıp hem de zıt anlamlıdır?',
    correct: 'Gülmek - Ağlamak',
    wrong: ['Gülmek - Gülmemek', 'Okumak - Okumamak', 'Yazmak - Yazmamak'],
    explanation: 'Gülmek ve ağlamak gerçek zıt anlamlılardır; diğerleri olumsuzluk eki almıştır.',
    emoji: '😄',
  },
];

const SYNONYM_L5: McqSeed[] = [
  {
    prompt: 'Aşağıdaki kelimelerden hangisi eş sesli (sesteş) bir kelimedir?',
    correct: 'Yüz',
    wrong: ['Kalem', 'Masa', 'Okul'],
    explanation: '"Yüz" kelimesi hem sayı (100), hem çehre, hem de yüzmek eylemi olarak farklı anlamlarda kullanılır.',
    emoji: '💯',
  },
  {
    prompt: '"Çay" kelimesi hangi cümlede farklı bir anlamda kullanılmıştır?',
    correct: 'Köyün kenarından serin bir çay akıyordu.',
    wrong: ['Kahvaltıda sıcak çay içtik.', 'Misafirlere taze çay ikram ettik.', 'Termosta biraz çay kalmış.'],
    explanation: 'Burada "çay" küçük akarsu anlamındadır; diğerlerinde içecek anlamındadır.',
    emoji: '🏞️',
  },
  {
    prompt: '"Bu sorunun yanıtını bulmak çok kolaydı." cümlesindeki altı çizili kelimelerin eş ve zıt anlamlıları hangisinde doğru verilmiştir?',
    correct: 'yanıt=cevap (eş), kolay=zor (zıt)',
    wrong: ['yanıt=soru (eş), kolay=basit (zıt)', 'yanıt=söz (eş), kolay=rahat (zıt)', 'yanıt=bilgi (eş), kolay=hızlı (zıt)'],
    explanation: 'Yanıtın eş anlamlısı cevap, kolayın zıt anlamlısı zordur.',
    emoji: '🧠',
  },
  {
    prompt: '"Gül" kelimesi hangi cümlede çiçek anlamında kullanılmıştır?',
    correct: 'Bahçedeki kırmızı gül çok güzel kokuyor.',
    wrong: ['Fıkrayı duyunca hepimiz güldük.', 'Arkadaşım bana bakıp gülümsedi.', 'Komik sahnede çok güldüm.'],
    explanation: '"Gül" eş sesli bir kelimedir; ilk cümlede çiçek anlamındadır.',
    emoji: '🌹',
  },
  {
    prompt: '"Barış" kelimesinin zıt anlamlısı nedir, "Savaş" yerine kullanılabilen eş anlamlısı hangisidir?',
    correct: 'Barışın zıttı savaş, savaşın eş anlamlısı harp',
    wrong: ['Barışın zıttı sulh, eş anlamlısı kavga', 'Barışın zıttı sevgi, eş anlamlısı dostluk', 'Barışın zıttı oyun, eş anlamlısı yarış'],
    explanation: 'Barış (sulh) ve savaş (harp) birbirinin zıt anlamlısıdır.',
    emoji: '🕊️',
  },
  {
    prompt: '"Dolu" kelimesi hangi cümlede "boş" kelimesinin zıttı olarak kullanılmıştır?',
    correct: 'Sırt çantam kitaplarla tamamen doluydu.',
    wrong: ['Öğleden sonra bahçeye ceviz büyüklüğünde dolu yağdı.', 'Dolu yağışı yüzünden arabalar durdu.', 'Havadan yağan dolu tanelerini izledik.'],
    explanation: 'İlk cümlede "doluluk" durumunu anlatır ve "boş"un zıttıdır; diğerlerinde yağış türüdür.',
    emoji: '🎒',
  },
  {
    prompt: '"Acı" kelimesi hangi cümlede mecaz anlamda kullanılmıştır?',
    correct: 'Yıllar sonra duyduğu acı haberle sarsıldı.',
    wrong: ['Çiğ köfteye biraz fazla acı biber katmışlar.', 'İlacın tadı biraz acı geldi.', 'Bu acı turşu boğazımı yaktı.'],
    explanation: '"Acı haber" ifadesi tat alma duyusu değil, üzüntü veren anlamında mecazdır!',
    emoji: '💭',
  },
];

export function genTurkceSentence4(level: Level, rng: Rng): Question {
  const base = { id: genId('t4sen'), skill: 't4.sentence', grade: 4, difficulty: level, source: 'generator' as const };
  const pools = [SENTENCE_L1, SENTENCE_L2, SENTENCE_L3, SENTENCE_L4, SENTENCE_L5];
  return fromPool(base, pools[level - 1], rng);
}

export function genTurkceSynonym4(level: Level, rng: Rng): Question {
  const base = { id: genId('t4syn'), skill: 't4.synonym', grade: 4, difficulty: level, source: 'generator' as const };
  const pools = [SYNONYM_L1, SYNONYM_L2, SYNONYM_L3, SYNONYM_L4, SYNONYM_L5];
  return fromPool(base, pools[level - 1], rng);
}
