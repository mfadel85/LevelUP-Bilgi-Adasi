export type AvatarCategory =
  | 'skin'
  | 'eyes'
  | 'hair'
  | 'hairColor'
  | 'top'
  | 'bottom'
  | 'shoes'
  | 'hat'
  | 'glasses'
  | 'pet'
  | 'bg';

export interface ShopItem {
  id: string;
  category: AvatarCategory;
  name: string;
  price: number;
  minLevel?: number;
  /** CSS color or variant key used by AvatarSVG */
  value: string;
  /** Optional secondary color */
  accent?: string;
  emoji?: string;
}

export const CATEGORY_LABELS: Record<AvatarCategory, string> = {
  skin: 'Ten',
  eyes: 'Gözler',
  hair: 'Saç',
  hairColor: 'Saç Rengi',
  top: 'Üst',
  bottom: 'Alt',
  shoes: 'Ayakkabı',
  hat: 'Şapka',
  glasses: 'Gözlük',
  pet: 'Evcil Dost',
  bg: 'Arka Plan',
};

export const SHOP_ITEMS: ShopItem[] = [
  // Free starter items (price 0)
  { id: 'skin_1', category: 'skin', name: 'Açık Şeftali', price: 0, value: '#fde2c8' },
  { id: 'skin_2', category: 'skin', name: 'Buğday', price: 0, value: '#f3c69f' },
  { id: 'skin_3', category: 'skin', name: 'Karamel', price: 0, value: '#d99b66' },
  { id: 'skin_4', category: 'skin', name: 'Çikolata', price: 0, value: '#9c6644' },

  { id: 'eyes_happy', category: 'eyes', name: 'Neşeli', price: 0, value: 'happy' },
  { id: 'eyes_sparkle', category: 'eyes', name: 'Işıltılı', price: 40, value: 'sparkle' },
  { id: 'eyes_wink', category: 'eyes', name: 'Göz Kırpan', price: 60, value: 'wink' },

  { id: 'hair_long', category: 'hair', name: 'Uzun Düz', price: 0, value: 'long' },
  { id: 'hair_bob', category: 'hair', name: 'Küt', price: 0, value: 'bob' },
  { id: 'hair_pigtails', category: 'hair', name: 'İki Örgü', price: 0, value: 'pigtails' },
  { id: 'hair_bun', category: 'hair', name: 'Topuz', price: 80, value: 'bun' },
  { id: 'hair_curly', category: 'hair', name: 'Kıvırcık', price: 100, value: 'curly' },

  { id: 'hc_brown', category: 'hairColor', name: 'Kahve', price: 0, value: '#5c3a21' },
  { id: 'hc_black', category: 'hairColor', name: 'Siyah', price: 0, value: '#2b2523' },
  { id: 'hc_blonde', category: 'hairColor', name: 'Sarı', price: 0, value: '#e6b84c' },
  { id: 'hc_pink', category: 'hairColor', name: 'Pembe', price: 90, minLevel: 2, value: '#ff7aa2' },
  { id: 'hc_lilac', category: 'hairColor', name: 'Lila', price: 110, minLevel: 3, value: '#a78bfa' },
  { id: 'hc_teal', category: 'hairColor', name: 'Turkuaz', price: 120, minLevel: 4, value: '#2dd4bf' },

  { id: 'top_tee_pink', category: 'top', name: 'Pembe Tişört', price: 0, value: 'tee', accent: '#ff8fab' },
  { id: 'top_tee_mint', category: 'top', name: 'Nane Tişört', price: 0, value: 'tee', accent: '#74d3ae' },
  { id: 'top_hoodie', category: 'top', name: 'Mor Kapüşonlu', price: 70, value: 'hoodie', accent: '#b197fc' },
  { id: 'top_star', category: 'top', name: 'Yıldızlı Kazak', price: 110, minLevel: 2, value: 'star', accent: '#63b3ed' },
  { id: 'top_rainbow', category: 'top', name: 'Gökkuşağı Bluz', price: 160, minLevel: 3, value: 'rainbow', accent: '#f6ad55' },

  { id: 'bot_jeans', category: 'bottom', name: 'Mavi Kot', price: 0, value: 'pants', accent: '#5b8def' },
  { id: 'bot_skirt', category: 'bottom', name: 'Pembe Etek', price: 0, value: 'skirt', accent: '#f472b6' },
  { id: 'bot_lavender', category: 'bottom', name: 'Lila Etek', price: 65, value: 'skirt', accent: '#c084fc' },
  { id: 'bot_shorts', category: 'bottom', name: 'Sarı Şort', price: 55, value: 'shorts', accent: '#fbbf24' },

  { id: 'shoe_white', category: 'shoes', name: 'Beyaz Spor', price: 0, value: '#f8fafc', accent: '#94a3b8' },
  { id: 'shoe_pink', category: 'shoes', name: 'Pembe Spor', price: 45, value: '#fb7185', accent: '#fff1f2' },
  { id: 'shoe_star', category: 'shoes', name: 'Altın Bot', price: 95, minLevel: 2, value: '#f59e0b', accent: '#fef3c7' },

  { id: 'hat_none', category: 'hat', name: 'Şapkasız', price: 0, value: 'none' },
  { id: 'hat_bow', category: 'hat', name: 'Pembe Fiyonk', price: 60, value: 'bow', accent: '#ff6b9d', emoji: '🎀' },
  { id: 'hat_cap', category: 'hat', name: 'Mavi Kep', price: 80, value: 'cap', accent: '#60a5fa', emoji: '🧢' },
  { id: 'hat_crown', category: 'hat', name: 'Prenses Tacı', price: 180, minLevel: 3, value: 'crown', accent: '#fbbf24', emoji: '👑' },
  { id: 'hat_cat', category: 'hat', name: 'Kedi Kulak', price: 120, minLevel: 2, value: 'catEars', accent: '#f472b6', emoji: '🐱' },

  { id: 'gl_none', category: 'glasses', name: 'Gözlüksüz', price: 0, value: 'none' },
  { id: 'gl_round', category: 'glasses', name: 'Yuvarlak', price: 70, value: 'round', accent: '#475569', emoji: '👓' },
  { id: 'gl_star', category: 'glasses', name: 'Yıldız Gözlük', price: 130, minLevel: 2, value: 'star', accent: '#ec4899', emoji: '🤩' },
  { id: 'gl_sun', category: 'glasses', name: 'Güneş Gözlüğü', price: 110, value: 'sun', accent: '#1e293b', emoji: '🕶️' },

  { id: 'pet_none', category: 'pet', name: 'Yok', price: 0, value: 'none' },
  { id: 'pet_cat', category: 'pet', name: 'Pamuk Kedi', price: 150, value: 'cat', emoji: '🐱' },
  { id: 'pet_owl', category: 'pet', name: 'Mini Baykuş', price: 180, minLevel: 2, value: 'owl', emoji: '🦉' },
  { id: 'pet_bunny', category: 'pet', name: 'Zıpzıp Tavşan', price: 160, value: 'bunny', emoji: '🐰' },
  { id: 'pet_unicorn', category: 'pet', name: 'Tekboynuz', price: 300, minLevel: 4, value: 'unicorn', emoji: '🦄' },

  { id: 'bg_meadow', category: 'bg', name: 'Çayır', price: 0, value: 'linear-gradient(180deg, #bae6fd 0%, #dcfce7 100%)' },
  { id: 'bg_sunset', category: 'bg', name: 'Gün Batımı', price: 75, value: 'linear-gradient(180deg, #fbcfe8 0%, #fde68a 100%)' },
  { id: 'bg_space', category: 'bg', name: 'Uzay', price: 140, minLevel: 2, value: 'linear-gradient(180deg, #312e81 0%, #7c3aed 100%)' },
  { id: 'bg_rainbow', category: 'bg', name: 'Gökkuşağı', price: 200, minLevel: 3, value: 'linear-gradient(135deg, #fecdd3 0%, #fef08a 50%, #bae6fd 100%)' },
];

export const DEFAULT_AVATAR_TALYA: Record<string, string> = {
  skin: 'skin_1',
  eyes: 'eyes_happy',
  hair: 'hair_pigtails',
  hairColor: 'hc_brown',
  top: 'top_tee_pink',
  bottom: 'bot_skirt',
  shoes: 'shoe_white',
  hat: 'hat_none',
  glasses: 'gl_none',
  pet: 'pet_none',
  bg: 'bg_meadow',
};

export const DEFAULT_AVATAR_AYLA: Record<string, string> = {
  skin: 'skin_2',
  eyes: 'eyes_happy',
  hair: 'hair_long',
  hairColor: 'hc_black',
  top: 'top_tee_mint',
  bottom: 'bot_jeans',
  shoes: 'shoe_white',
  hat: 'hat_none',
  glasses: 'gl_none',
  pet: 'pet_none',
  bg: 'bg_meadow',
};

export function starterItemIds(): string[] {
  return SHOP_ITEMS.filter((i) => i.price === 0).map((i) => i.id);
}
