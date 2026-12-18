import type { BadgeDef } from './types.ts';

export const BADGES: BadgeDef[] = [
  { id: 'first_exam', name: 'İlk Adım', description: 'İlk sınavını bitir', emoji: '👣', bonus: 20 },
  { id: 'exams_10', name: 'Çalışkan Arı', description: '10 sınav bitir', emoji: '🐝', bonus: 50 },
  { id: 'exams_50', name: 'Bilgi Kaşifi', description: '50 sınav bitir', emoji: '🧭', bonus: 150 },
  { id: 'perfect_1', name: 'Mükemmel!', description: 'Bir sınavda hepsini doğru yap', emoji: '🌟', bonus: 30 },
  { id: 'perfect_10', name: 'Yıldız Yağmuru', description: '10 mükemmel sınav', emoji: '🌠', bonus: 100 },
  { id: 'combo_5', name: 'Ateşli Seri', description: 'Arka arkaya 5 doğru', emoji: '🔥', bonus: 20 },
  { id: 'combo_10', name: 'Durdurulamaz', description: 'Arka arkaya 10 doğru', emoji: '🚀', bonus: 50 },
  { id: 'speed', name: 'Hız Canavarı', description: 'Süreli sınavı yarı sürede %80 başarıyla bitir', emoji: '⚡', bonus: 40 },
  { id: 'level_5', name: 'Seviye 5', description: '5. seviyeye ulaş', emoji: '🏅', bonus: 50 },
  { id: 'level_10', name: 'Seviye 10', description: '10. seviyeye ulaş', emoji: '🏆', bonus: 150 },
  { id: 'xp_1000', name: 'Puan Avcısı', description: 'Toplam 1000 XP kazan', emoji: '💰', bonus: 50 },
  { id: 'shopper', name: 'Moda İkonu', description: 'Mağazadan ilk eşyanı al', emoji: '🛍️', bonus: 10 },
  { id: 'm1.add_master', name: 'Toplama Ustası', description: 'Toplamada 5. zorluğa ulaş', emoji: '➕', bonus: 60 },
  { id: 'm1.sub_master', name: 'Çıkarma Ustası', description: 'Çıkarmada 5. zorluğa ulaş', emoji: '➖', bonus: 60 },
  { id: 't1.object_master', name: 'Kelime Ustası', description: 'Nesneyi Yaz\'da 5. zorluğa ulaş', emoji: '✏️', bonus: 60 },
  { id: 't1.read_master', name: 'Okuma Yıldızı', description: 'Okumada 5. zorluğa ulaş', emoji: '📚', bonus: 60 },
  { id: 'm4.mul_master', name: 'Çarpım Ustası', description: 'Çarpmada 5. zorluğa ulaş', emoji: '✖️', bonus: 60 },
  { id: 'm4.div_master', name: 'Bölme Ustası', description: 'Bölmede 5. zorluğa ulaş', emoji: '➗', bonus: 60 },
  { id: 'b1.pattern_master', name: 'Örüntü Dehası', description: 'BİLSEM Örüntüde 5. zorluğa ulaş', emoji: '🧩', bonus: 70 },
  { id: 'b1.visual_master', name: 'Görsel Usta', description: 'BİLSEM Görselde 5. zorluğa ulaş', emoji: '🪞', bonus: 70 },
  { id: 'b1.logic_master', name: 'Dikkat Şampiyonu', description: 'BİLSEM Dikkatte 5. zorluğa ulaş', emoji: '🧊', bonus: 70 },
  { id: 'f4.force_master', name: 'Mıknatıs Ustası', description: 'Kuvvet ve Mıknatıslarda 5. zorluğa ulaş', emoji: '🧲', bonus: 70 },
  { id: 'f4.food_master', name: 'Besin Uzmanı', description: 'Besinlerimizde 5. zorluğa ulaş', emoji: '🥗', bonus: 70 },
];

export interface BadgeStats {
  examsFinished: number;
  perfectExams: number;
  maxComboThisExam: number;
  speedThisExam: boolean;
  level: number;
  xp: number;
  itemsBought: number;
  /** skill ids where the child reached difficulty 5 (staircase end or mastery >= 4.5) */
  masteredSkills: string[];
}

export function evaluateBadges(stats: BadgeStats, owned: Set<string>): BadgeDef[] {
  const earned: BadgeDef[] = [];
  const check = (id: string, cond: boolean) => {
    if (cond && !owned.has(id)) {
      const b = BADGES.find((x) => x.id === id);
      if (b) earned.push(b);
    }
  };
  check('first_exam', stats.examsFinished >= 1);
  check('exams_10', stats.examsFinished >= 10);
  check('exams_50', stats.examsFinished >= 50);
  check('perfect_1', stats.perfectExams >= 1);
  check('perfect_10', stats.perfectExams >= 10);
  check('combo_5', stats.maxComboThisExam >= 5);
  check('combo_10', stats.maxComboThisExam >= 10);
  check('speed', stats.speedThisExam);
  check('level_5', stats.level >= 5);
  check('level_10', stats.level >= 10);
  check('xp_1000', stats.xp >= 1000);
  check('shopper', stats.itemsBought >= 1);
  for (const s of stats.masteredSkills) check(`${s}_master`, true);
  return earned;
}
