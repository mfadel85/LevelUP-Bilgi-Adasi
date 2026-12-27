import type { PetAccessory, PetCollection, PetCompanion, PetHabitat, PetSpecies } from './types.ts';

export interface PetSpeciesDef {
  id: PetSpecies;
  name: string;
  emoji: string;
  tagline: string;
  primary: string;
  secondary: string;
  belly: string;
  accent: string;
  eggPattern: string;
  stageNames: [string, string, string, string, string];
  quotes: string[];
}

export const PET_STAGE_THRESHOLDS: readonly number[] = [0, 60, 180, 450, 1000];

export const PET_FEED_COST = 15;
export const PET_EXTRA_EGG_COST = 80;

export const PET_SPECIES: PetSpeciesDef[] = [
  {
    id: 'owl',
    name: 'Bilge Baykuş',
    emoji: '🦉',
    tagline: 'Kitapları ve gece yıldızlarını çok sever!',
    primary: '#14b8a6',
    secondary: '#0f766e',
    belly: '#fef3c7',
    accent: '#fbbf24',
    eggPattern: '#5eead4',
    stageNames: ['Zümrüt Yumurta', 'Çatlayan Yumurta', 'Minik Baykuş', 'Genç Bilge', 'Yıldız Koruyucusu'],
    quotes: [
      'Huu-huu! Bugün yeni bir bilgi keşfedelim mi?',
      'Kanatlarım senin başarınla büyüyor!',
      'Bir bilmece daha çözelim, çok zevkli!',
      'Günde 5 dakika çalışmak beni süper güçlendirir!',
    ],
  },
  {
    id: 'fox',
    name: 'Yıldız Tilkisi',
    emoji: '🦊',
    tagline: 'Çok hızlı, meraklı ve oyun arkadaşı!',
    primary: '#f97316',
    secondary: '#c2410c',
    belly: '#fff7ed',
    accent: '#fde047',
    eggPattern: '#fdba74',
    stageNames: ['Alev Yumurtası', 'Çatlayan Yumurta', 'Pofuduk Tilki', 'Çevik Kaşif', 'Kuyruklu Yıldız'],
    quotes: [
      'Hadi zıplayalım! Bir sınav daha kazanalım!',
      'Kuyruğum mutluluktan parlıyor ✨',
      'Alışkanlık yıldızları bana çok enerji veriyor!',
      'Seninle aynı takımda olmak harika!',
    ],
  },
  {
    id: 'dragon',
    name: 'Bulut Ejderi',
    emoji: '🐉',
    tagline: 'Sihirli pulları olan sevimli gökyüzü dostu!',
    primary: '#6366f1',
    secondary: '#4338ca',
    belly: '#e0e7ff',
    accent: '#38bdf8',
    eggPattern: '#a5b4fc',
    stageNames: ['Ejder Yumurtası', 'Çatlayan Yumurta', 'Bebek Ejderha', 'Kanatlı Kahraman', 'Gökkuşağı Efsanesi'],
    quotes: [
      'Püfff! Sıcak sevgiler ve yıldız kıvılcımları!',
      'Yakında kocaman kanatlarım açılacak!',
      'Zor soruları birlikte aşarız!',
      'Her doğru cevap pullarımı parlatıyor 🌟',
    ],
  },
  {
    id: 'bunny',
    name: 'Ay Tavşanı',
    emoji: '🐰',
    tagline: 'Pamuk gibi yumuşacık ve havuç delisi!',
    primary: '#ec4899',
    secondary: '#be185d',
    belly: '#fdf2f8',
    accent: '#c084fc',
    eggPattern: '#f9a8d4',
    stageNames: ['Pembe Yumurta', 'Çatlayan Yumurta', 'Pamuk Tavşancık', 'Zıpzıp Prens', 'Ay Işığı Meleği'],
    quotes: [
      'Zıp zıp! Bugün çok neşeliyim!',
      'Beni sevince kulaklarım dikiliyor 💕',
      'Okuduğun her sayfa beni büyütüyor!',
      'En tatlı çalışma arkadaşı sensin!',
    ],
  },
  {
    id: 'capybara',
    name: 'Kapibara',
    emoji: '🍊',
    tagline: 'Sakin, tatlı ve başında mandalina taşımayı çok sever!',
    primary: '#b47b4e',
    secondary: '#7c4d2b',
    belly: '#fef3c7',
    accent: '#fb923c',
    eggPattern: '#fdba74',
    stageNames: ['Kapibara Yumurtası', 'Çatlayan Yumurta', 'Minik Kapibara', 'Huzurlu Dost', 'Mandalina Kralı'],
    quotes: [
      'Mandalina dengede, kafam rahat! Haydi öğrenelim 🍊',
      'Acele etme, birlikte sakince çözeriz ✨',
      'Seninle arkadaş olmak çok huzurlu!',
      'Her doğru cevap mandalinamı biraz daha parlatıyor 🌟',
    ],
  },
];

export const PET_ACCESSORIES: { id: PetAccessory; name: string; emoji: string; minStage: number }[] = [
  { id: 'none', name: 'Sade', emoji: '✨', minStage: 1 },
  { id: 'ribbon', name: 'Sevimli Fiyonk', emoji: '🎀', minStage: 2 },
  { id: 'glasses', name: 'Bilge Gözlük', emoji: '🤓', minStage: 3 },
  { id: 'scarf', name: 'Sıcak Atkı', emoji: '🧣', minStage: 3 },
  { id: 'backpack', name: 'Keşif Çantası', emoji: '🎒', minStage: 4 },
  { id: 'crown', name: 'Efsane Taç', emoji: '👑', minStage: 5 },
];

export const PET_HABITATS: { id: PetHabitat; name: string; emoji: string; bg: string; ground: string }[] = [
  {
    id: 'forest',
    name: 'Büyülü Orman',
    emoji: '🌲',
    bg: 'linear-gradient(180deg, #bae6fd 0%, #d9f99d 65%, #86efac 100%)',
    ground: '#22c55e',
  },
  {
    id: 'space',
    name: 'Yıldız Galaksisi',
    emoji: '🌌',
    bg: 'linear-gradient(180deg, #0f172a 0%, #312e81 60%, #4c1d95 100%)',
    ground: '#6366f1',
  },
  {
    id: 'rainbow',
    name: 'Gökkuşağı Bulutu',
    emoji: '🌈',
    bg: 'linear-gradient(180deg, #fecdd3 0%, #fef08a 50%, #bae6fd 100%)',
    ground: '#f472b6',
  },
  {
    id: 'candy',
    name: 'Şeker Vadisi',
    emoji: '🍭',
    bg: 'linear-gradient(180deg, #fbcfe8 0%, #e9d5ff 60%, #cffafe 100%)',
    ground: '#ec4899',
  },
];

export function getSpeciesDef(species: PetSpecies): PetSpeciesDef {
  return PET_SPECIES.find((s) => s.id === species) ?? PET_SPECIES[0];
}

/** Evolution stage 1..5 */
export function petStageForXp(xp: number): 1 | 2 | 3 | 4 | 5 {
  if (xp >= PET_STAGE_THRESHOLDS[4]) return 5;
  if (xp >= PET_STAGE_THRESHOLDS[3]) return 4;
  if (xp >= PET_STAGE_THRESHOLDS[2]) return 3;
  if (xp >= PET_STAGE_THRESHOLDS[1]) return 2;
  return 1;
}

export function petProgress(xp: number) {
  const stage = petStageForXp(xp);
  const start = PET_STAGE_THRESHOLDS[stage - 1];
  const next: number | null = stage < 5 ? (PET_STAGE_THRESHOLDS[stage] ?? null) : null;
  const currentInStage = xp - start;
  const span = next !== null ? next - start : 1;
  const ratio = next !== null ? Math.min(1, Math.max(0, currentInStage / span)) : 1;
  return {
    stage,
    start,
    next,
    currentInStage,
    remaining: next !== null ? Math.max(0, next - xp) : 0,
    ratio,
    isMax: stage === 5,
  };
}

export function defaultPetCompanion(species: PetSpecies, customName?: string, initialXp = 0): PetCompanion {
  const def = getSpeciesDef(species);
  return {
    species,
    name: customName?.trim() || def.name,
    xp: initialXp,
    hunger: 85,
    happiness: 90,
    accessory: 'none',
    habitat: species === 'dragon' ? 'space' : species === 'bunny' ? 'candy' : species === 'fox' ? 'rainbow' : 'forest',
  };
}

export function adoptCostFor(petCollection?: PetCollection): number {
  const ownedCount = petCollection ? Object.keys(petCollection.pets ?? {}).length : 0;
  return ownedCount === 0 ? 0 : PET_EXTRA_EGG_COST;
}

export type PetMood = 'happy' | 'excited' | 'hungry' | 'curious';

export function isPetHungryToday(collection?: PetCollection, today = new Date().toISOString().slice(0, 10)): boolean {
  const active = getActivePet(collection);
  if (!active || !collection) return false;
  if ((active.hunger ?? 80) < 45) return true;
  return collection.lastDailyFeedQuestDate !== today;
}

export function getPetMood(pet: PetCompanion, collection?: PetCollection, today?: string): PetMood {
  if ((pet.hunger ?? 80) < 38) return 'hungry';
  if (collection && collection.lastDailyFeedQuestDate !== (today ?? new Date().toISOString().slice(0, 10)) && (pet.hunger ?? 80) < 75) {
    return 'hungry';
  }
  if ((pet.happiness ?? 80) >= 92) return 'excited';
  if ((pet.happiness ?? 80) >= 70) return 'happy';
  return 'curious';
}

export function touchPetCareStreak(collection: PetCollection, today: string): number {
  const prevDate = collection.lastCareDate;
  if (prevDate === today) {
    return Math.max(1, collection.careStreak ?? 1);
  }
  const yesterday = new Date(Date.parse(`${today}T00:00:00Z`) - 86_400_000).toISOString().slice(0, 10);
  const nextStreak = prevDate === yesterday ? (collection.careStreak ?? 0) + 1 : 1;
  collection.lastCareDate = today;
  collection.careStreak = nextStreak;
  return nextStreak;
}

export function getActivePet(petCollection?: PetCollection): PetCompanion | null {
  if (!petCollection) return null;
  return petCollection.pets?.[petCollection.activeSpecies] ?? Object.values(petCollection.pets ?? {})[0] ?? null;
}
