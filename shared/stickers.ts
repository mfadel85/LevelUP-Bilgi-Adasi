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
