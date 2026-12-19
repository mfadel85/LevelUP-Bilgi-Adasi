export type StickerPage = 'animals' | 'space' | 'food' | 'sea';
export type StickerRarity = 'common' | 'rare' | 'epic';

export interface StickerDef {
  id: string;
  page: StickerPage;
  name: string;
  emoji: string;
  rarity: StickerRarity;
}

export const STICKER_PAGES: Record<StickerPage, { title: string; bg: string }> = {
  animals: { title: 'Sevimli Hayvanlar', bg: 'from-emerald-100 to-lime-100' },
  space: { title: 'Uzay Macerası', bg: 'from-indigo-100 to-violet-100' },
  food: { title: 'Tatlı Lezzetler', bg: 'from-pink-100 to-amber-100' },
  sea: { title: 'Deniz Altı', bg: 'from-sky-100 to-cyan-100' },
};

export const STICKERS: StickerDef[] = [
  // Animals
  { id: 'st_rabbit', page: 'animals', name: 'Zıpzıp Tavşan', emoji: '🐰', rarity: 'common' },
  { id: 'st_cat', page: 'animals', name: 'Pamuk Kedi', emoji: '🐱', rarity: 'common' },
  { id: 'st_dog', page: 'animals', name: 'Neşeli Köpek', emoji: '🐶', rarity: 'common' },
  { id: 'st_fox', page: 'animals', name: 'Kurnaz Tilki', emoji: '🦊', rarity: 'common' },
  { id: 'st_panda', page: 'animals', name: 'Bambu Panda', emoji: '🐼', rarity: 'rare' },
  { id: 'st_koala', page: 'animals', name: 'Uykucu Koala', emoji: '🐨', rarity: 'rare' },
  { id: 'st_unicorn', page: 'animals', name: 'Altın Tekboynuz', emoji: '🦄', rarity: 'epic' },
  // Space
  { id: 'st_star', page: 'space', name: 'Parlak Yıldız', emoji: '⭐', rarity: 'common' },
  { id: 'st_moon', page: 'space', name: 'Hilal Ay', emoji: '🌙', rarity: 'common' },
  { id: 'st_rocket', page: 'space', name: 'Hızlı Roket', emoji: '🚀', rarity: 'common' },
  { id: 'st_planet', page: 'space', name: 'Halkalı Gezegen', emoji: '🪐', rarity: 'rare' },
  { id: 'st_astro', page: 'space', name: 'Astronot', emoji: '👩‍🚀', rarity: 'rare' },
  { id: 'st_ufo', page: 'space', name: 'Uzay Gemisi', emoji: '🛸', rarity: 'epic' },
  // Food
  { id: 'st_apple', page: 'food', name: 'Kırmızı Elma', emoji: '🍎', rarity: 'common' },
  { id: 'st_straw', page: 'food', name: 'Çilek', emoji: '🍓', rarity: 'common' },
  { id: 'st_cupcake', page: 'food', name: 'Cupcake', emoji: '🧁', rarity: 'common' },
  { id: 'st_donut', page: 'food', name: 'Donut', emoji: '🍩', rarity: 'rare' },
  { id: 'st_ice', page: 'food', name: 'Dondurma', emoji: '🍦', rarity: 'rare' },
  { id: 'st_cake', page: 'food', name: 'Doğum Günü Pastası', emoji: '🎂', rarity: 'epic' },
  // Sea
  { id: 'st_fish', page: 'sea', name: 'Turuncu Balık', emoji: '🐠', rarity: 'common' },
  { id: 'st_crab', page: 'sea', name: 'Yengeç', emoji: '🦀', rarity: 'common' },
  { id: 'st_shell', page: 'sea', name: 'Deniz Kabuğu', emoji: '🐚', rarity: 'common' },
  { id: 'st_octo', page: 'sea', name: 'Ahtapot', emoji: '🐙', rarity: 'rare' },
  { id: 'st_dolphin', page: 'sea', name: 'Yunus', emoji: '🐬', rarity: 'rare' },
  { id: 'st_whale', page: 'sea', name: 'Mavi Balina', emoji: '🐳', rarity: 'epic' },
];

export interface StickerTheme {
  id: string;
  title: string;
  emoji: string;
  bgGradient: string;
  bannerBg: string;
  decorEmojis: string[];
}

const CUSTOM_THEMES: Record<string, { bgGradient: string; bannerBg: string; decorEmojis: string[] }> = {
  st_rabbit: {
    bgGradient: 'linear-gradient(180deg, rgba(254,226,226,0.72) 0%, rgba(252,231,243,0.78) 50%, rgba(220,252,231,0.82) 100%)',
    bannerBg: 'bg-pink-100/90 border-pink-300 text-pink-900',
    decorEmojis: ['🐰', '🥕', '🌸'],
  },
  st_cat: {
    bgGradient: 'linear-gradient(180deg, rgba(255,237,213,0.75) 0%, rgba(254,243,199,0.82) 100%)',
    bannerBg: 'bg-amber-100/90 border-amber-300 text-amber-900',
    decorEmojis: ['🐱', '🧶', '🐾'],
  },
  st_unicorn: {
    bgGradient: 'linear-gradient(135deg, rgba(251,207,232,0.75) 0%, rgba(221,214,254,0.78) 50%, rgba(186,230,253,0.8) 100%)',
    bannerBg: 'bg-fuchsia-100/90 border-fuchsia-300 text-fuchsia-900',
    decorEmojis: ['🦄', '🌈', '✨'],
  },
  st_rocket: {
    bgGradient: 'linear-gradient(180deg, rgba(49,46,129,0.65) 0%, rgba(109,40,217,0.55) 100%)',
    bannerBg: 'bg-indigo-100/90 border-indigo-300 text-indigo-900',
    decorEmojis: ['🚀', '⭐', '🪐'],
  },
  st_whale: {
    bgGradient: 'linear-gradient(180deg, rgba(186,230,253,0.75) 0%, rgba(103,232,249,0.78) 100%)',
    bannerBg: 'bg-cyan-100/90 border-cyan-300 text-cyan-900',
    decorEmojis: ['🐳', '🌊', '🐚'],
  },
};

const PAGE_THEME_DEFAULTS: Record<StickerPage, { bgGradient: string; bannerBg: string; decorEmojis: string[] }> = {
  animals: {
    bgGradient: 'linear-gradient(180deg, rgba(209,250,229,0.72) 0%, rgba(254,249,195,0.78) 100%)',
    bannerBg: 'bg-emerald-100/90 border-emerald-300 text-emerald-900',
    decorEmojis: ['🌿', '🌸', '🐾'],
  },
  space: {
    bgGradient: 'linear-gradient(180deg, rgba(67,56,202,0.58) 0%, rgba(124,58,237,0.48) 100%)',
    bannerBg: 'bg-violet-100/90 border-violet-300 text-violet-900',
    decorEmojis: ['⭐', '🌙', '✨'],
  },
  food: {
    bgGradient: 'linear-gradient(180deg, rgba(254,215,170,0.74) 0%, rgba(251,207,232,0.78) 100%)',
    bannerBg: 'bg-rose-100/90 border-rose-300 text-rose-900',
    decorEmojis: ['🍓', '🧁', '✨'],
  },
  sea: {
    bgGradient: 'linear-gradient(180deg, rgba(186,230,253,0.78) 0%, rgba(165,243,252,0.82) 100%)',
    bannerBg: 'bg-sky-100/90 border-sky-300 text-sky-900',
    decorEmojis: ['🌊', '🐚', '🫧'],
  },
};

export function getStickerTheme(stickerId?: string | null): StickerTheme | null {
  if (!stickerId) return null;
  const st = STICKERS.find((s) => s.id === stickerId);
  if (!st) return null;
  const custom = CUSTOM_THEMES[st.id];
  const fallback = PAGE_THEME_DEFAULTS[st.page];
  const decorEmojis = custom ? custom.decorEmojis : [st.emoji, ...fallback.decorEmojis.slice(0, 2)];
  return {
    id: st.id,
    title: `${st.name} Teması`,
    emoji: st.emoji,
    bgGradient: custom?.bgGradient ?? fallback.bgGradient,
    bannerBg: custom?.bannerBg ?? fallback.bannerBg,
    decorEmojis,
  };
}

export function drawStickerPack(count = 2): StickerDef[] {
  const out: StickerDef[] = [];
  for (let i = 0; i < count; i++) {
    const r = Math.random();
    const rarity: StickerRarity = r < 0.1 ? 'epic' : r < 0.38 ? 'rare' : 'common';
    const pool = STICKERS.filter((s) => s.rarity === rarity);
    out.push(pool[Math.floor(Math.random() * pool.length)]);
  }
  return out;
}
