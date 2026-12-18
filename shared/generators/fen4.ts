import type { Level, Question } from '../types.ts';
import { genId, pick, randInt, shuffle, type Rng } from './util.ts';

interface McqSeed {
  prompt: string;
  correct: string;
  wrong: string[];
  explanation: string;
  emoji?: string;
}

function fromPool(base: { id: string; skill: string; grade: number; difficulty: Level; source: 'generator' }, pool: McqSeed[], rng: Rng): Question {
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
// 1. f4.force: Kuvvetin Etkileri & Mıknatıslar
// =====================================================================

const FORCE_L1: McqSeed[] = [
  {
    prompt: 'Durağa yaklaşan otobüsün şoförü frene bastığında kuvvetin hangi etkisi gözlenir?',
    correct: 'Yavaşlama',
    wrong: ['Hızlanma', 'Şekil değiştirme', 'Yön değiştirme'],
    explanation: 'Harekete zıt yönde uygulanan kuvvet cismi yavaşlatır ve durdurur.',
    emoji: '🚌',
  },
  {
    prompt: 'Bisikletli çocuk pedalı daha hızlı çevirdiğinde kuvvetin hangi etkisi gözlenir?',
    correct: 'Hızlanma',
    wrong: ['Yavaşlama', 'Şekil değiştirme', 'Durdurma'],
    explanation: 'Hareket yönünde uygulanan kuvvet artırılırsa cisim hızlanır.',
    emoji: '🚲',
  },
  {
    prompt: 'Tenisçinin kendisine gelen topa raketle vurup karşıya göndermesi kuvvetin hangi etkisidir?',
    correct: 'Yön değiştirme',
    wrong: ['Şekil değiştirme', 'Durdurma', 'Esnetme'],
    explanation: 'Hareket halindeki cisme farklı yönde uygulanan kuvvet yönünü değiştirebilir.',
    emoji: '🎾',
  },
  {
    prompt: 'Bisikletli çocuğun gidonu çevirmesi kuvvetin hangi etkisine örnektir?',
    correct: 'Yön değiştirme',
    wrong: ['Şekil değiştirme', 'Yavaşlama', 'Hızlanma'],
    explanation: 'Gidonu çevirmek bisikletin hareket yönünü değiştirir.',
    emoji: '🚲',
  },
  {
    prompt: 'Oyun hamurundan top yapılması kuvvetin hangi etkisidir?',
    correct: 'Şekil değiştirme',
    wrong: ['Hızlanma', 'Yavaşlama', 'Yön değiştirme'],
    explanation: 'Kuvvet bazı cisimlerin şeklini değiştirebilir.',
    emoji: '🟡',
  },
  {
    prompt: 'Kalecinin hızla gelen topu elleriyle tutup yumuşatması kuvvetin hangi etkisidir?',
    correct: 'Yavaşlama ve durdurma',
    wrong: ['Hızlanma', 'Şekil değiştirme', 'Yön değiştirme'],
    explanation: 'Kaleci topun hareketine zıt yönde kuvvet uygulayarak topu durdurur.',
    emoji: '🧤',
  },
  {
    prompt: 'Kâğıdın kuvvet uygulanarak buruşturulması kuvvetin hangi etkisidir?',
    correct: 'Şekil değiştirme',
    wrong: ['Hızlanma', 'Yön değiştirme', 'Yavaşlama'],
    explanation: 'Buruşturulan kâğıdın şekli değişir ve eski haline kendiliğinden dönmez.',
    emoji: '📄',
  },
];

const FORCE_L2: McqSeed[] = [
  {
    prompt: 'Aşağıdaki cisimlerden hangisi kuvvet ortadan kalktığında eski hâline GERİ DÖNER (esnektir)?',
    correct: 'Yay ve lastik',
    wrong: ['Oyun hamuru', 'Bakır tel', 'Cam bardak'],
    explanation: 'Yay, lastik ve sünger esnek cisimlerdir; kuvvet kalkınca eski hâllerine dönerler.',
    emoji: '➰',
  },
  {
    prompt: 'Aşağıdaki cisimlerden hangisi ESNEK CİSİM değildir?',
    correct: 'Oyun hamuru',
    wrong: ['Bulaşık süngeri', 'Paket lastiği', 'Sarmal yay'],
    explanation: 'Oyun hamuruna kuvvet uygulandığında şekli değişir ama kuvvet kalkınca eski hâline dönmez.',
    emoji: '🧽',
  },
  {
    prompt: 'Doğu yönünde hareket eden bir oyuncak arabayı yavaşlatmak için hangi yönde kuvvet uygulanmalıdır?',
    correct: 'Batı (zıt) yönünde',
    wrong: ['Doğu (aynı) yönünde', 'Yukarı yönde', 'Kuzey yönünde'],
    explanation: 'Bir cismi yavaşlatmak için hareket yönüne zıt yönde kuvvet uygulanır.',
    emoji: '🚗',
  },
  {
    prompt: 'Hareket hâlindeki bir cismi hızlandırmak için kuvvet hangi yönde uygulanmalıdır?',
    correct: 'Cismin hareketiyle aynı yönde',
    wrong: ['Cismin hareketine zıt yönde', 'Cisme dik yönde', 'Kuvvet uygulanmamalıdır'],
    explanation: 'Hareket yönüyle aynı yönde uygulanan kuvvet cismi hızlandırır.',
    emoji: '🚀',
  },
  {
    prompt: 'Çiviyi duvara çakarken çiviye uygulanan itme kuvveti ile hamuru açarken oklavaya uygulanan kuvvet sırasıyla hangisidir?',
    correct: 'İtme - İtme/Çekme',
    wrong: ['Sadece çekme', 'Sürtünme', 'Mıknatıslık'],
    explanation: 'Günlük hayatta cisimleri hareket ettirmek için itme ve çekme kuvvetleri uygularız.',
    emoji: '🔨',
  },
];

const FORCE_L4: McqSeed[] = [
  {
    prompt: 'Mıknatıs aşağıdaki maddelerden hangilerini ÇEKER?',
    correct: 'Demir, nikel ve kobalt',
    wrong: ['Tahta, cam ve plastik', 'Bakır, altın ve kâğıt', 'Sünger, taş ve porselen'],
    explanation: 'Mıknatıslar demir, nikel ve kobalt gibi maddelerden yapılan cisimleri çeker.',
    emoji: '🧲',
  },
  {
    prompt: 'Aşağıdaki günlük eşyalardan hangisine mıknatıs yaklaştırıldığında mıknatıs onu ÇEKMEZ?',
    correct: 'Porselen kâse',
    wrong: ['Demir çivi', 'Çelik ataş', 'Buzdolabı kapağı'],
    explanation: 'Porselen, cam, tahta ve plastik mıknatıs tarafından çekilmez.',
    emoji: '🥣',
  },
  {
    prompt: 'Karışmış hâldeki tahta talaşı ile demir tozunu birbirinden en kolay nasıl ayırabiliriz?',
    correct: 'Mıknatıs kullanarak',
    wrong: ['Su dökerek', 'Üfleyerek', 'Isıtarak'],
    explanation: 'Mıknatıs demir tozlarını çeker, tahta talaşı ise tabakta kalır.',
    emoji: '🧲',
  },
  {
    prompt: 'Bir çubuk mıknatıs ortadan ikiye kırılırsa oluşan parçalar için hangisi doğrudur?',
    correct: 'Her parça yine N ve S kutuplu bir mıknatıs olur',
    wrong: ['Mıknatıslık özelliğini tamamen kaybeder', 'Bir parça sadece N, diğeri sadece S olur', 'Sadece büyük parça mıknatıs kalır'],
    explanation: 'Mıknatıslar bölündüğünde mıknatıslık özelliğini kaybetmez, her parçanın yine iki kutbu olur.',
    emoji: '🧲',
  },
  {
    prompt: 'Pusulanın renkli ibresi daima hangi yönü gösterir?',
    correct: 'Kuzeyi',
    wrong: ['Doğuyu', 'Batıyı', 'Güneybatıyı'],
    explanation: 'Pusulanın içinde serbestçe dönebilen bir mıknatıs vardır ve renkli ucu daima kuzeyi gösterir.',
    emoji: '🧭',
  },
];

const FORCE_L5: McqSeed[] = [
  {
    prompt: 'Mıknatısların cisimlere uyguladığı itme ve çekme kuvveti için hangisi DOĞRUDUR?',
    correct: 'Temas gerektirmeyen bir kuvvettir',
    wrong: ['Mutlaka dokunarak etki eder', 'Sadece sıvıların içinde çalışır', 'Tahta ve plastiği de iter'],
    explanation: 'Mıknatıslar uzaktan, yani temas gerektirmeden itme veya çekme kuvveti uygular.',
    emoji: '🧲',
  },
  {
    prompt: 'Küçük bir mıknatıs ile büyük bir buzdolabı arasındaki kuvvet için hangisi doğrudur?',
    correct: 'Mıknatıs buzdolabına çekme kuvveti uygular ama onu hareket ettiremez',
    wrong: ['Mıknatıs buzdolabını iter', 'Mıknatıs buzdolabına hiç kuvvet uygulamaz', 'Buzdolabı mıknatısı iter'],
    explanation: 'Küçük mıknatıs buzdolabına çekme kuvveti uygular fakat kütlesi büyük olduğu için buzdolabını hareket ettiremez; kendisi yapışır.',
    emoji: '🧊',
  },
  {
    prompt: 'Aşağıdaki ifadelerden hangisi YANLIŞTIR?',
    correct: 'Mıknatıs, mıknatıs dışındaki maddelere de itme kuvveti uygular',
    wrong: ['Mıknatısların kuzey (N) ve güney (S) olmak üzere iki kutbu vardır', 'Aynı kutuplar birbirini iter', 'Zıt kutuplar birbirini çeker'],
    explanation: 'Mıknatıs sadece başka bir mıknatısın aynı kutbuna itme kuvveti uygular; diğer çektiği maddelere sadece çekme kuvveti uygular.',
    emoji: '🧲',
  },
  {
    prompt: 'Buzdolabı, çamaşır makinesi gibi beyaz eşyaların dış kaplamaları neden mıknatısın çektiği maddelerden yapılır?',
    correct: 'İçindeki demir/çelik gövde dayanıklı olduğu için',
    wrong: ['Plastikten yapıldığı için', 'Bakır kaplı olduğu için', 'İçinde pil olduğu için'],
    explanation: 'Beyaz eşyaların gövdelerinde demir/çelik kullanıldığı için buzdolabı süsleri (magnetler) yapışır.',
    emoji: '🧲',
  },
];

export function genFenForce4(level: Level, rng: Rng): Question {
  const base = { id: genId('f4for'), skill: 'f4.force', grade: 4, difficulty: level, source: 'generator' as const };
  if (level === 1) return fromPool(base, FORCE_L1, rng);
  if (level === 2) return fromPool(base, FORCE_L2, rng);
  if (level === 3 || (level === 5 && rng() < 0.45)) {
    // Dynamic SVG Magnet Pole question!
    const pairs: { left: ['N' | 'S', 'N' | 'S']; right: ['N' | 'S', 'N' | 'S']; res: 'çeker' | 'iter' }[] = [
      { left: ['N', 'S'], right: ['N', 'S'], res: 'çeker' }, // S faces N
      { left: ['S', 'N'], right: ['S', 'N'], res: 'çeker' }, // N faces S
      { left: ['N', 'S'], right: ['S', 'N'], res: 'iter' },  // S faces S
      { left: ['S', 'N'], right: ['N', 'S'], res: 'iter' },  // N faces N
    ];
    const p = pick(rng, pairs);
    const facingL = p.left[1], facingR = p.right[0];
    return {
      ...base,
      type: 'multiple_choice',
      prompt: 'Şekildeki mıknatıslar birbirine yaklaştırıldığında ne yapar?',
      visual: { kind: 'f_magnet', left: p.left, right: p.right },
      choices: ['Birbirini çeker', 'Birbirini iter', 'Hiçbir şey olmaz'],
      answer: p.res === 'çeker' ? 0 : 1,
      explanation: `Karşılıklı gelen kutuplar ${facingL} ve ${facingR} olduğu için (${facingL === facingR ? 'aynı kutuplar' : 'zıt kutuplar'}) mıknatıslar birbirini ${p.res}.`,
    };
  }
  if (level === 4) return fromPool(base, FORCE_L4, rng);
  return fromPool(base, FORCE_L5, rng);
}

// =====================================================================
// 2. f4.food: Besinlerimiz
// =====================================================================

const FOOD_L1: McqSeed[] = [
  {
    prompt: 'Vücudumuza ilk sırada ENERJİ veren besin içeriği hangisidir?',
    correct: 'Karbonhidratlar',
    wrong: ['Vitaminler', 'Mineraller', 'Su'],
    explanation: 'Karbonhidratlar (ekmek, makarna, pilav, patates) vücudumuzun temel enerji kaynağıdır.',
    emoji: '🍞',
  },
  {
    prompt: 'Büyümemizi, gelişmemizi sağlayan ve yaraların iyileşmesine yardım eden YAPICI-ONARICI besin içeriği hangisidir?',
    correct: 'Proteinler',
    wrong: ['Karbonhidratlar', 'Yağlar', 'Vitaminler'],
    explanation: 'Et, süt, yumurta, balık ve baklagillerde bolca bulunan proteinler yapıcı ve onarıcıdır.',
    emoji: '🥚',
  },
  {
    prompt: 'Vücudumuzu hastalıklara karşı koruyan ve DÜZENLEYİCİ görev yapan besin içeriği hangisidir?',
    correct: 'Vitaminler',
    wrong: ['Karbonhidratlar', 'Yağlar', 'Şekerler'],
    explanation: 'Meyve ve sebzelerde bolca bulunan vitaminler düzenleyicidir ve bağışıklığımızı güçlendirir.',
    emoji: '🍊',
  },
  {
    prompt: 'Enerji veren ancak fazlası vücutta DEPOLANAN besin içeriği hangisidir?',
    correct: 'Yağlar',
    wrong: ['Vitaminler', 'Su', 'Mineraller'],
    explanation: 'Zeytinyağı, tereyağı, ceviz gibi yağlar enerji verir ve fazlası vücutta depo edilir.',
    emoji: '🫒',
  },
];

const FOOD_L2: McqSeed[] = [
  {
    prompt: 'Aşağıdaki besinlerden hangisi KARBONHİDRAT bakımından zengindir?',
    correct: 'Ekmek, makarna ve patates',
    wrong: ['Et, balık ve yumurta', 'Portakal, kivi ve ıspanak', 'Zeytin, ceviz ve tereyağı'],
    explanation: 'Tahıllar ve patates karbonhidrat açısından çok zengindir.',
    emoji: '🍝',
  },
  {
    prompt: 'Aşağıdaki besinlerden hangisi PROTEİN bakımından en zengindir?',
    correct: 'Yumurta, süt ve kırmızı et',
    wrong: ['Elma, armut ve çilek', 'Pirinç, bulgur ve bal', 'Ayçiçek yağı ve zeytin'],
    explanation: 'Hayvansal besinler (et, süt, yumurta) ve kuru baklagiller (mercimek, nohut) protein kaynağıdır.',
    emoji: '🥩',
  },
  {
    prompt: 'Koşarken düşüp dizi kanayan bir çocuğun yarasının çabuk iyileşmesi için hangi besin içeriğine daha çok ihtiyacı vardır?',
    correct: 'Protein',
    wrong: ['Karbonhidrat', 'Yağ', 'Sadece şeker'],
    explanation: 'Proteinler yapıcı ve onarıcı olduğu için yaraların ve kırıkların iyileşmesini hızlandırır.',
    emoji: '🩹',
  },
  {
    prompt: 'Kışın soğuk havalarda vücut sıcaklığını korumak ve enerji depolamak için hangi besin içeriği önemlidir?',
    correct: 'Yağlar',
    wrong: ['Sadece su', 'Sadece tuz', 'Vitaminler'],
    explanation: 'Yağlar soğuğa karşı vücudu korur ve enerji deposudur.',
    emoji: '🥜',
  },
];

const FOOD_L3: McqSeed[] = [
  // Doğru / Yanlış tarzı (4.pdf Su ve Mineraller)
  {
    prompt: '"Yalnızca insanların suya ihtiyacı vardır." ifadesi doğru mudur, yanlış mıdır?',
    correct: 'Yanlış',
    wrong: ['Doğru', 'Sadece yazın doğrudur'],
    explanation: 'Bütün canlıların (insanlar, hayvanlar ve bitkiler) yaşaması için suya ihtiyacı vardır.',
    emoji: '💧',
  },
  {
    prompt: '"Su, atık maddelerin vücuttan uzaklaştırılmasını sağlar." ifadesi doğru mudur?',
    correct: 'Doğru',
    wrong: ['Yanlış', 'Sadece kışın geçerlidir'],
    explanation: 'Su düzenleyicidir; ter ve idrar yoluyla atık maddelerin vücuttan atılmasını sağlar.',
    emoji: '💧',
  },
  {
    prompt: '"Fasulye, nohut gibi kuru besinlerde hiç su bulunmaz." ifadesi doğru mudur?',
    correct: 'Yanlış',
    wrong: ['Doğru', 'Sadece pişince doğrudur'],
    explanation: 'Az da olsa bütün besinlerin içinde su bulunur.',
    emoji: '🫘',
  },
  {
    prompt: '"Mineraller enerji verici besin içerikleridir." ifadesi doğru mudur?',
    correct: 'Yanlış',
    wrong: ['Doğru', 'Bazıları enerji verir'],
    explanation: 'Su ve mineraller enerji vermez; vücutta DÜZENLEYİCİ olarak görev yaparlar.',
    emoji: '🧂',
  },
  {
    prompt: '"Mineraller kemik ve dişlerin güçlenmesini sağlar." ifadesi doğru mudur?',
    correct: 'Doğru',
    wrong: ['Yanlış', 'Sadece saçları uzatır'],
    explanation: 'Kalsiyum ve fosfor gibi mineraller kemik ve dişlerimizi güçlendirir.',
    emoji: '🦷',
  },
  {
    prompt: '"Su, maden suyu ve balık mineral bakımından zengindir." ifadesi doğru mudur?',
    correct: 'Doğru',
    wrong: ['Yanlış', 'Sadece balıkta mineral vardır'],
    explanation: 'Maden suyu, su, balık ve sebzeler mineral bakımından zengin besinlerdir.',
    emoji: '🐟',
  },
];

const FOOD_L4: McqSeed[] = [
  {
    prompt: 'Hem bitkisel hem de hayvansal kaynaklardan elde edilen besin içeriği çifti hangisidir?',
    correct: 'Protein ve Yağ (ör. mercimek/et, zeytin/tereyağı)',
    wrong: ['Sadece su ve tuz', 'Yalnızca hayvansal vitaminler', 'Hiçbiri bitkisel değildir'],
    explanation: 'Örneğin protein etten (hayvansal) ve mercimekten (bitkisel); yağ tereyağından (hayvansal) ve zeytinden (bitkisel) alınır.',
    emoji: '🥗',
  },
  {
    prompt: 'Aşağıdakilerden hangisi DÜZENLEYİCİ görev yapan besin içeriklerinin tamamını doğru verir?',
    correct: 'Vitaminler, Su ve Mineraller',
    wrong: ['Karbonhidratlar ve Yağlar', 'Sadece Karbonhidratlar', 'Yağlar ve Proteinler'],
    explanation: 'Vitaminler, su ve mineraller vücudumuzdaki yaşamsal olayları düzenler.',
    emoji: '🥦',
  },
  {
    prompt: 'Bir futbol maçı öncesi hızlı enerji kazanmak isteyen sporcunun tabağında hangi besin içeriği mutlaka bulunmalıdır?',
    correct: 'Karbonhidrat',
    wrong: ['Sadece tuz', 'Sadece su', 'Sadece vitamin'],
    explanation: 'Karbonhidratlar vücudun ilk ve en hızlı kullandığı enerji kaynağıdır.',
    emoji: '⚽',
  },
  {
    prompt: 'Aşağıdaki besinlerden hangisi BİTKİSEL YAĞ kaynağıdır?',
    correct: 'Ayçiçeği, zeytin ve fındık',
    wrong: ['Tereyağı ve kaymak', 'Kuyruk yağı ve peynir', 'Tavuk eti ve balık'],
    explanation: 'Zeytin, ayçiçeği, mısır, fındık ve ceviz bitkisel yağ kaynaklarıdır.',
    emoji: '🌻',
  },
];

const FOOD_L5: McqSeed[] = [
  {
    prompt: 'Marketten paketli bir süt veya yoğurt alırken sağlığımız için ilk olarak neye dikkat etmeliyiz?',
    correct: 'Son kullanma tarihine (SKT) ve ambalajının sağlamlığına',
    wrong: ['Sadece paketinin rengine', 'Fiyatının en pahalı olmasına', 'Reklamda çıkıp çıkmadığına'],
    explanation: 'Son kullanma tarihi geçmiş veya ambalajı şişmiş/delinmiş gıdalar kesinlikle tüketilmemelidir.',
    emoji: '🥛',
  },
  {
    prompt: 'Dengeli ve sağlıklı beslenme ile ilgili hangisi DOĞRUDUR?',
    correct: 'Her besin grubundan vücudun ihtiyacı kadar tüketmek gerekir',
    wrong: ['Sadece sevdiğimiz tek tip yiyecekleri yemeliyiz', 'Vitamin hapı yersek meyve yemeye gerek kalmaz', 'Akşamları sadece şekerli gıdalar yemeliyiz'],
    explanation: 'Dengeli beslenme; karbonhidrat, protein, yağ, vitamin, su ve minerallerin her birinden yeterli miktarda almaktır.',
    emoji: '🍽️',
  },
  {
    prompt: 'Besin israfını önlemek için aşağıdakilerden hangisini yapmalıyız?',
    correct: 'Tabağımıza yiyebileceğimiz kadar yemek almalı, artan ekmekleri değerlendirmeliyiz',
    wrong: ['Tabağımızı taşacak kadar doldurmalıyız', 'Bayatlayan ekmekleri hemen çöpe atmalıyız', 'Alışveriş listesi yapmadan çok fazla gıda almalıyız'],
    explanation: 'İhtiyacımız kadar almak ve artan besinleri değerlendirmek besin israfını önler.',
    emoji: '♻️',
  },
  {
    prompt: 'Sigara ve alkol gibi zararlı alışkanlıklar vücudumuzda en çok hangi organlara zarar verir?',
    correct: 'Akciğer, kalp, karaciğer ve beyin',
    wrong: ['Sadece tırnaklara', 'Vücuda hiçbir zararı yoktur', 'Sadece saç rengini değiştirir'],
    explanation: 'Sigara en çok akciğerlere ve kalbe; alkol ise karaciğer ve beyne ciddi zararlar verir.',
    emoji: '🚭',
  },
];

export function genFenFood4(level: Level, rng: Rng): Question {
  const base = { id: genId('f4foo'), skill: 'f4.food', grade: 4, difficulty: level, source: 'generator' as const };
  if (level === 1) return fromPool(base, FOOD_L1, rng);
  if (level === 2) return fromPool(base, FOOD_L2, rng);
  if (level === 3) return fromPool(base, FOOD_L3, rng);
  if (level === 4) return fromPool(base, FOOD_L4, rng);
  return fromPool(base, FOOD_L5, rng);
}
