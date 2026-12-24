import type { SubjectId } from './types.ts';

export interface SkillDef {
  id: string;
  subject: SubjectId;
  grade: number;
  name: string;
  short: string;
  emoji: string;
  /** 'generator' = questions created by code, 'bank' = questions from the database */
  source: 'generator' | 'bank';
  description: string;
  /** names for difficulty levels 1..5 shown to parents */
  levels: string[];
}

export interface SubjectDef {
  id: SubjectId;
  name: string;
  place: string;
  emoji: string;
  color: string;
  /** image under /media/seed/map */
  image: string;
}

export const SUBJECTS: SubjectDef[] = [
  { id: 'math', name: 'Matematik', place: 'Matematik Adası', emoji: '🔢', color: '#7cc6fe', image: 'seed/map/math.jpg' },
  { id: 'turkce', name: 'Türkçe', place: 'Türkçe Ormanı', emoji: '📖', color: '#9be3a8', image: 'seed/map/turkce.jpg' },
  { id: 'fen', name: 'Fen Bilimleri', place: 'Fen Laboratuvarı', emoji: '🔬', color: '#fda4af', image: '' },
  { id: 'bilsem', name: 'BİLSEM', place: 'BİLSEM Kalesi', emoji: '🧩', color: '#d7b8ff', image: 'seed/map/bilsem.jpg' },
];

export const SKILLS: SkillDef[] = [
  {
    id: 'm1.add', subject: 'math', grade: 1, name: 'Toplama (10-20)', short: 'Toplama', emoji: '➕', source: 'generator',
    description: '10 ile 20 arası toplama işlemleri',
    levels: ['10-14 arası, resimli', '10-16 arası', '20\'ye kadar, onluk geçmeden', '20\'ye kadar, onluk geçerek', 'Eksik sayı ve problemler'],
  },
  {
    id: 'm1.sub', subject: 'math', grade: 1, name: 'Çıkarma (10-20)', short: 'Çıkarma', emoji: '➖', source: 'generator',
    description: '10 ile 20 arası sayılardan çıkarma işlemleri',
    levels: ['10-14 arası, resimli', '10-16 arası', '20\'ye kadar, onluk bozmadan', '20\'ye kadar, onluk bozarak', 'Eksik sayı ve problemler'],
  },
  {
    id: 't1.object', subject: 'turkce', grade: 1, name: 'Resimdeki Nesneyi Yaz', short: 'Nesneyi Yaz', emoji: '✏️', source: 'bank',
    description: 'Resimdeki nesnenin adını yaz',
    levels: ['Kısa kelimeler', '4 harfli kelimeler', '5 harfli kelimeler', 'Uzun kelimeler', 'Çok uzun / özel harfler'],
  },
  {
    id: 't1.read', subject: 'turkce', grade: 1, name: 'Cümle Okuma', short: 'Okuma', emoji: '📖', source: 'bank',
    description: 'Cümleyi sesli oku, ebeveynin onaylasın',
    levels: ['2-3 kelime', '3-4 kelime', '5-6 kelime', 'İki cümle', 'Kısa metin'],
  },
  {
    id: 'm4.mul', subject: 'math', grade: 4, name: 'Çarpma', short: 'Çarpma', emoji: '✖️', source: 'generator',
    description: '2 ve 3 basamaklı çarpmalar ve çok adımlı problemler',
    levels: ['2 basamak × 1 basamak (kolay)', '2 basamak × 1 basamak (zor)', '3 basamak × 1 basamak', '2 basamak × 2 basamak', '3×2 basamak ve çok adımlı problemler'],
  },
  {
    id: 'm4.div', subject: 'math', grade: 4, name: 'Bölme', short: 'Bölme', emoji: '➗', source: 'generator',
    description: '2-4 basamaklı kalansız ve kalanlı bölme',
    levels: ['2 basamaklı ÷ 1 basamaklı', '2 basamaklı kalanlı bölme', '3 basamaklı ÷ 1 basamaklı', '3 basamaklı kalanlı ve bölünen bulma', '2 basamaklıya bölme ve problemler'],
  },
  {
    id: 'm4.frac', subject: 'math', grade: 4, name: 'Kesirler', short: 'Kesirler', emoji: '🍕', source: 'generator',
    description: 'Kesir okuma, karşılaştırma, bütünü bulma ve problemler',
    levels: ['Şekildeki kesri bul', 'Payı eşit kesir karşılaştırma', 'Çokluğun kesrini bulma', 'Kesri verilen bütünü bulma', 'Çok adımlı kesir problemleri'],
  },
  {
    id: 'm4.geo', subject: 'math', grade: 4, name: 'Geometri', short: 'Geometri', emoji: '📐', source: 'generator',
    description: 'Açılar, tümler/bütünler, çevre ve alan problemleri',
    levels: ['Açı çeşitleri (dar/dik/geniş)', '90° ve 180° açı tamamlama', 'Çevreden kenar bulma', 'Çevreden alan hesaplama', 'Alan ve çevre problemleri'],
  },
  {
    id: 'b1.pattern', subject: 'bilsem', grade: 1, name: 'Örüntü & Şifre', short: 'Örüntü', emoji: '🧩', source: 'generator',
    description: 'Sayı dizileri, 3×3 matrisler ve kelime şifreleri',
    levels: ['Kolay diziler ve şifre', 'Matris ve artan diziler', 'Orta şifre ve matris', 'İki kurallı diziler', 'Zor matris ve şifre'],
  },
  {
    id: 'b1.visual', subject: 'bilsem', grade: 1, name: 'Görsel Zeka', short: 'Görsel', emoji: '🪞', source: 'generator',
    description: 'Kare birleştirme, negatif, ayna ve döndürme',
    levels: ['2×2 ayna ve negatif', '3×3 negatif ve birleştirme', '90° ve 180° döndürme', '3×3 ayna ve döndürme', 'Karmaşık 3×3 birleştirme'],
  },
  {
    id: 'b1.logic', subject: 'bilsem', grade: 1, name: 'Dikkat & Sayma', short: 'Dikkat', emoji: '🧊', source: 'generator',
    description: 'Birim küpler, şekil sayma ve kelime avı',
    levels: ['Kolay küpler ve şekiller', 'Kelime avı ve küp sayma', 'Orta küpler ve üçgenler', 'Çok katlı küpler', 'Zor dikkat ve sayma'],
  },
  {
    id: 'f4.force', subject: 'fen', grade: 4, name: 'Kuvvet ve Mıknatıslar', short: 'Kuvvet & Mıknatıs', emoji: '🧲', source: 'generator',
    description: 'Kuvvetin etkileri, esnek cisimler ve mıknatıs kutupları',
    levels: ['Kuvvetin temel etkileri', 'Esnek cisimler ve kuvvet yönü', 'Mıknatıs kutupları (iter/çeker)', 'Mıknatısın çektiği maddeler', 'Karma kuvvet & mıknatıs soruları'],
  },
  {
    id: 'f4.food', subject: 'fen', grade: 4, name: 'Besinlerimiz', short: 'Besinler', emoji: '🥗', source: 'generator',
    description: 'Besin içerikleri, su, mineraller ve sağlıklı beslenme',
    levels: ['Temel besin grupları', 'Besinlerin vücuttaki görevleri', 'Su ve mineraller (Doğru/Yanlış)', 'Besin içerikleri eşleştirme', 'Dengeli beslenme ve sağlık'],
  },
  {
    id: 't4.sentence', subject: 'turkce', grade: 4, name: 'Cümle Bilgisi', short: 'Cümle Bilgisi', emoji: '📝', source: 'generator',
    description: 'Kurallı/devrik, olumlu/olumsuz, sebep-sonuç, öznel/nesnel ve deyimler',
    levels: ['Kurallı, devrik, olumlu ve soru cümleleri', 'Özne, yüklem ve cümle kurma', 'Sebep-sonuç, amaç-sonuç ve karşılaştırma', 'Öznel/nesnel ve gerçek/hayal ürünü', 'Deyimler, atasözleri ve noktalama'],
  },
  {
    id: 't4.synonym', subject: 'turkce', grade: 4, name: 'Eş ve Zıt Anlamlılar', short: 'Eş & Zıt Anlam', emoji: '🔄', source: 'generator',
    description: 'Eş anlamlı, zıt anlamlı ve eş sesli kelimeler',
    levels: ['Temel eş anlamlılar', 'Temel zıt anlamlılar', 'Cümlede eş anlamlı bulma', 'Zıt anlamlı ve olumsuzluk farkı', 'Eş sesli (sesteş) kelimeler'],
  },
];

export const KARMA_PREFIX = 'karma:';

export function karmaId(subject: SubjectId, grade: number): string {
  return `${KARMA_PREFIX}${subject}:${grade}`;
}

export function getSkill(id: string): SkillDef | undefined {
  return SKILLS.find((s) => s.id === id);
}

export function skillsFor(grade: number, subject?: SubjectId): SkillDef[] {
  if (subject === 'bilsem') return SKILLS.filter((s) => s.subject === 'bilsem');
  return SKILLS.filter((s) => (s.grade === grade || s.subject === 'bilsem') && (!subject || s.subject === subject));
}

/** Skills that a topic id expands to (a skill id or a karma id). */
export function topicSkills(topicId: string): SkillDef[] {
  if (topicId.startsWith(KARMA_PREFIX)) {
    const [, subject, grade] = topicId.split(':');
    // read_aloud needs a parent; leave it out of mixed exams
    return skillsFor(Number(grade), subject as SubjectId).filter((s) => s.id !== 't1.read');
  }
  const s = getSkill(topicId);
  return s ? [s] : [];
}

export function topicName(topicId: string): string {
  if (topicId.startsWith(KARMA_PREFIX)) {
    const [, subject] = topicId.split(':');
    const subj = SUBJECTS.find((s) => s.id === subject);
    return `Karma ${subj?.name ?? ''}`.trim();
  }
  return getSkill(topicId)?.name ?? topicId;
}

export function subjectsForGrade(grade: number): SubjectDef[] {
  const ids = new Set(SKILLS.filter((s) => s.grade === grade || s.subject === 'bilsem').map((s) => s.subject));
  return SUBJECTS.filter((s) => ids.has(s.id));
}
