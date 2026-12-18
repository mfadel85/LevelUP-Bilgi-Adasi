export type Lang = 'tr' | 'en';

const DICT = {
  tr: {
    back: '← Geri',
    whoIsPlaying: 'Hoş geldin! Bugün kim oynuyor?',
    grade: '. Sınıf',
    level: 'Seviye',
    shop: 'Gardırop & Mağaza',
    badges: 'Rozetler',
    prizes: 'Ödüllerim',
    history: 'Geçmiş',
    album: 'Albüm',
    mistakes: 'Hata Avı',
    dailyTitle: 'Günün Görevi',
    dailyDesc: '5 soru • 2x Puan + Çıkartma Paketi!',
    dailyDone: 'Bugün tamamlandı! ✓',
    familyGoal: 'Aile Hedefi',
    parentMode: 'Ebeveyn',
    startExam: 'Hazır mısın? Başla! 🚀',
    correct: 'Doğru',
    almost: 'Neredeyse',
    wrong: 'Yanlış',
    totalEarned: 'Toplam Kazanılan',
    playAgain: 'Tekrar Oyna 🔁',
    map: 'Harita 🗺️',
  },
  en: {
    back: '← Back',
    whoIsPlaying: 'Welcome! Who is playing today?',
    grade: '. Grade',
    level: 'Level',
    shop: 'Wardrobe & Shop',
    badges: 'Badges',
    prizes: 'My Prizes',
    history: 'History',
    album: 'Stickers',
    mistakes: 'Mistake Hunt',
    dailyTitle: 'Daily Challenge',
    dailyDesc: '5 questions • 2x Puan + Sticker Pack!',
    dailyDone: 'Completed today! ✓',
    familyGoal: 'Family Goal',
    parentMode: 'Parent',
    startExam: 'Ready? Start! 🚀',
    correct: 'Correct',
    almost: 'Almost',
    wrong: 'Wrong',
    totalEarned: 'Total Earned',
    playAgain: 'Play Again 🔁',
    map: 'Map 🗺️',
  },
} as const;

export type TKey = keyof typeof DICT.tr;

export function t(lang: Lang, key: TKey): string {
  return DICT[lang][key];
}
