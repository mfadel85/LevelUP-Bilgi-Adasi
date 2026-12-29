import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import cors from '@fastify/cors';
import multipart from '@fastify/multipart';
import fastifyStatic from '@fastify/static';
import Fastify from 'fastify';
import { unzipSync, zipSync } from 'fflate';
import { BADGES, evaluateBadges } from '../../shared/badges.ts';
import {
  adoptCostFor,
  defaultPetCompanion,
  getActivePet,
  getSpeciesDef,
  PET_ACCESSORIES,
  PET_FEED_COST,
  PET_HABITATS,
  PET_SPECIES,
  petStageForXp,
  touchPetCareStreak,
} from '../../shared/pets.ts';
import { riddleReward, RIDDLES } from '../../shared/riddles.ts';
import { levelForXp, scoreExam, startLevel, updateMastery } from '../../shared/engine.ts';
import { defaultRng, genBilsemExam, generate, hasGenerator, pickFullExamStage, signature } from '../../shared/generators/index.ts';
import { DEFAULT_AVATAR_TALYA, SHOP_ITEMS, starterItemIds } from '../../shared/shop.ts';
import { SKILLS, SUBJECTS } from '../../shared/skills.ts';
import { drawStickerPack, STICKERS } from '../../shared/stickers.ts';
import type {
  AvatarConfig,
  Book,
  ExamReward,
  ExamSubmission,
  FamilyGoal,
  Habit,
  Level,
  MasteryRow,
  PetAccessory,
  PetDailyQuest,
  PetHabitat,
  PetQuestItem,
  PetSpecies,
  Prize,
  Profile,
  ProfileSettings,
  Question,
  Redemption,
} from '../../shared/types.ts';
import { getOptionalFamilyId, hashPassword, requireParent, signParentToken, verifyParentToken, verifyPassword } from './auth.ts';
import { DB_PATH, getSetting, MEDIA_DIR, openDb, setSetting } from './db.ts';
import { generateCartoonImageWithGemini, generateQuestionsWithGemini } from './gemini.ts';
import { DEFAULT_SETTINGS, SEED_MEDIA_DIR, seedIfNeeded } from './seed.ts';

let db = openDb();
seedIfNeeded(db);

let tokenSecret = getSetting(db, 'tokenSecret')!;
const parentOnly = requireParent(tokenSecret);

function ensureDefaultFamily() {
  const pwHash = getSetting(db, 'parentPasswordHash');
  if (!pwHash) return;
  const existing = db.prepare('SELECT id FROM families WHERE id = ?').get('default');
  if (!existing) {
    db.prepare(
      'INSERT INTO families (id, email, password_hash, display_name, created_at) VALUES (?, NULL, ?, ?, ?)',
    ).run('default', pwHash, 'Ana Aile', new Date().toISOString());
  }
}
ensureDefaultFamily();

function reqFamilyId(req: any): string {
  return req?.familyId || 'default';
}

function seedStarterFamilyItems(familyId: string) {
  const now = new Date().toISOString();
  const hCount = (db.prepare('SELECT COUNT(*) AS c FROM habits WHERE family_id = ?').get(familyId) as { c: number }).c;
  if (hCount === 0) {
    const insH = db.prepare(
      'INSERT INTO habits (id, family_id, title, emoji, puan, daily_target, active, created_at) VALUES (?, ?, ?, ?, ?, ?, 1, ?)',
    );
    insH.run(`h-${familyId}-brush`, familyId, 'Diş Fırçalama', '🪥', 100, 2, now);
    insH.run(`h-${familyId}-read`, familyId, 'Kitap Okuma', '📚', 100, 1, now);
    insH.run(`h-${familyId}-meal`, familyId, 'Yemeğimi Güzel Yedim', '🍽️', 100, 1, now);
    insH.run(`h-${familyId}-sleep`, familyId, '23:00’den Önce Uyudum', '😴', 100, 1, now);
  }
  const pCount = (db.prepare('SELECT COUNT(*) AS c FROM prizes WHERE family_id = ?').get(familyId) as { c: number }).c;
  if (pCount === 0) {
    const insP = db.prepare(
      'INSERT INTO prizes (id, family_id, title, emoji, cost, star_cost, active, created_at) VALUES (?, ?, ?, ?, ?, ?, 1, ?)',
    );
    insP.run(`p-${familyId}-movie`, familyId, 'Aile Film Gecesi', '🎬', 150, 200, now);
    insP.run(`p-${familyId}-ice`, familyId, 'Dondurma Ödülü', '🍦', 100, 0, now);
    insP.run(`p-${familyId}-park`, familyId, 'Park & Oyun Saati', '🛝', 0, 300, now);
  }
}

const app = Fastify({ logger: false, bodyLimit: 20 * 1024 * 1024 });
await app.register(cors, {
  origin: (origin, cb) => {
    if (!origin) return cb(null, true);
    const allowed = [
      'capacitor://localhost',
      'ionic://localhost',
      'https://localhost',
      'http://localhost',
      'https://altinyildiz.kpitracker.quest',
    ];
    if (
      allowed.includes(origin) ||
      /^https?:\/\/(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+)(:\d+)?$/.test(origin)
    ) {
      return cb(null, true);
    }
    return cb(null, false);
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
});
await app.register(multipart, { limits: { fileSize: 25 * 1024 * 1024 } });

// Serve media files: /media/seed/* from server/seed/media, /media/* from data/media
fs.mkdirSync(SEED_MEDIA_DIR, { recursive: true });
await app.register(fastifyStatic, {
  root: SEED_MEDIA_DIR,
  prefix: '/media/seed/',
  decorateReply: false,
});
await app.register(fastifyStatic, {
  root: MEDIA_DIR,
  prefix: '/media/',
  decorateReply: false,
});

// Helper mappers
function rowToProfile(r: any): Profile {
  return {
    id: r.id,
    name: r.name,
    grade: r.grade,
    color: r.color,
    avatar: JSON.parse(r.avatar_json),
    puan: r.puan,
    habitStars: r.habit_stars ?? 0,
    xp: r.xp,
    settings: JSON.parse(r.settings_json),
    streak: r.streak_days ?? 0,
    lastActiveDate: r.last_active_date ?? null,
    dailyCompletedDate: r.daily_completed_date ?? null,
    hasKidPin: Boolean(r.kid_pin),
    createdAt: r.created_at,
  };
}

function getFamilyGoal(): FamilyGoal {
  const raw = getSetting(db, 'familyGoal');
  return raw ? JSON.parse(raw) : { title: 'Ailece Park & Dondurma', emoji: '🎡', target: 3000, current: 0 };
}

function rowToQuestion(r: any): Question {
  return {
    id: r.id,
    skill: r.skill,
    grade: r.grade,
    difficulty: r.difficulty as Level,
    type: r.type,
    prompt: r.prompt,
    display: r.display ?? undefined,
    image: r.image ?? undefined,
    emoji: r.emoji ?? undefined,
    visual: r.visual_json ? JSON.parse(r.visual_json) : undefined,
    choices: r.choices_json ? JSON.parse(r.choices_json) : undefined,
    answer: r.answer_json ? JSON.parse(r.answer_json) : undefined,
    explanation: r.explanation ?? undefined,
    syllables: r.syllables ?? undefined,
    tags: r.tags_json ? JSON.parse(r.tags_json) : undefined,
    source: r.source,
  };
}

function rowToHabit(h: any): Habit {
  return {
    id: h.id,
    title: h.title,
    emoji: h.emoji,
    puan: h.puan,
    dailyTarget: h.daily_target ?? 1,
    active: Boolean(h.active),
  };
}

function getProfileState(profileId: string) {
  const row = db.prepare('SELECT * FROM profiles WHERE id = ?').get(profileId);
  if (!row) return null;
  const profile = rowToProfile(row);
  const masteryRows = db.prepare('SELECT skill, level, override, attempts, correct FROM mastery WHERE profile_id = ?').all(profileId) as unknown as MasteryRow[];
  const ownedItems = (db.prepare('SELECT item_id FROM owned_items WHERE profile_id = ?').all(profileId) as { item_id: string }[]).map((x) => x.item_id);
  const earnedBadges = (db.prepare('SELECT badge_id, earned_at FROM earned_badges WHERE profile_id = ?').all(profileId) as { badge_id: string; earned_at: string }[]);
  const redemptions = db.prepare(`
    SELECT id, profile_id AS profileId, prize_id AS prizeId, title, emoji, cost, COALESCE(star_cost, 0) AS starCost, status, created_at AS createdAt, decided_at AS decidedAt
    FROM redemptions WHERE profile_id = ? ORDER BY created_at DESC LIMIT 20
  `).all(profileId) as unknown as Redemption[];
  const history = db.prepare('SELECT id, profile_id AS profileId, topic_id AS topicId, subject, started_at AS startedAt, finished_at AS finishedAt, question_count AS questionCount, timed, time_limit_sec AS timeLimitSec, time_used_sec AS timeUsedSec, correct, almost, wrong, stars, puan_earned AS puanEarned FROM exams WHERE profile_id = ? ORDER BY finished_at DESC LIMIT 30').all(profileId);
  const mistakeCount = (db.prepare('SELECT COUNT(*) AS c FROM mistakes WHERE profile_id = ? AND resolved_at IS NULL').get(profileId) as { c: number }).c;
  const ownedStickers = db.prepare('SELECT sticker_id AS id, count FROM owned_stickers WHERE profile_id = ?').all(profileId) as { id: string; count: number }[];
  const today = new Date().toISOString().slice(0, 10);
  const habitLogRows = db.prepare(`
    SELECT hl.habit_id, hl.count, COALESCE(h.daily_target, 1) AS daily_target
    FROM habit_logs hl
    LEFT JOIN habits h ON h.id = hl.habit_id
    WHERE hl.profile_id = ? AND hl.date = ?
  `).all(profileId, today) as { habit_id: string; count: number; daily_target: number }[];
  const habitProgressToday: Record<string, number> = {};
  const completedHabitsToday: string[] = [];
  for (const hl of habitLogRows) {
    const count = hl.count ?? 1;
    habitProgressToday[hl.habit_id] = count;
    if (count >= (hl.daily_target ?? 1)) {
      completedHabitsToday.push(hl.habit_id);
    }
  }
  const books = db.prepare(`
    SELECT id, profile_id AS profileId, title, emoji, total_pages AS totalPages, current_page AS currentPage, completed_count AS completedCount, created_at AS createdAt, updated_at AS updatedAt
    FROM books WHERE profile_id = ? ORDER BY updated_at DESC
  `).all(profileId) as unknown as Book[];
  return { profile, mastery: masteryRows, ownedItems, earnedBadges, ownedStickers, redemptions, history, mistakeCount, completedHabitsToday, habitProgressToday, books };
}

function awardPetProgress(profileId: string, deltaXp: number, deltaHunger = 0, deltaHappy = 0) {
  const row = db.prepare('SELECT settings_json FROM profiles WHERE id = ?').get(profileId) as { settings_json: string } | undefined;
  if (!row) return { awardedPetXp: 0, evolved: false, prevStage: 1, newStage: 1, stageName: '' };
  const settings = JSON.parse(row.settings_json) as ProfileSettings;
  const today = new Date().toISOString().slice(0, 10);
  const active = getActivePet(settings.pet);
  if (!active || !settings.pet) {
    settings.pendingPetXp = (settings.pendingPetXp ?? 0) + deltaXp;
    db.prepare('UPDATE profiles SET settings_json = ? WHERE id = ?').run(JSON.stringify(settings), profileId);
    return { awardedPetXp: deltaXp, evolved: false, prevStage: 1, newStage: 1, stageName: '' };
  }
  const prevStage = petStageForXp(active.xp);
  active.xp += deltaXp;
  active.hunger = Math.max(0, Math.min(100, (active.hunger ?? 80) + deltaHunger));
  active.happiness = Math.max(0, Math.min(100, (active.happiness ?? 80) + deltaHappy));
  touchPetCareStreak(settings.pet, today);
  settings.pet.pets[active.species] = active;
  db.prepare('UPDATE profiles SET settings_json = ? WHERE id = ?').run(JSON.stringify(settings), profileId);
  const newStage = petStageForXp(active.xp);
  const stageName = getSpeciesDef(active.species).stageNames[newStage - 1];
  return { awardedPetXp: deltaXp, evolved: newStage > prevStage, prevStage, newStage, stageName };
}

// =====================================================================
// Kid / Public API
// =====================================================================

const PKG_VERSION: string = (() => {
  try {
    return JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'package.json'), 'utf8')).version ?? '0.0.0';
  } catch {
    return '0.0.0';
  }
})();

app.get('/api/health', async (_req, reply) => {
  try {
    db.prepare('SELECT 1 AS ok').get();
    return { ok: true, db: 'ok' };
  } catch (err) {
    return reply.code(503).send({ ok: false, db: 'error', error: (err as Error).message });
  }
});

app.get('/api/version', async () => ({
  version: PKG_VERSION,
  commit: process.env.APP_COMMIT || null,
}));

// Read-only guest trial pack for SEO / unauthenticated visitors (zero DB writes)
app.get<{ Querystring: { grade?: string } }>('/api/public/trial-pack', async (req) => {
  const grade = Number(req.query.grade) === 4 ? 4 : 1;
  const seenIds = new Set<string>();
  const seenSigs = new Set<string>();
  const items: PetQuestItem[] = [];

  const pickFresh = (skills: string[], subject: 'math' | 'turkce'): PetQuestItem | null => {
    const shuffled = [...skills].sort(() => Math.random() - 0.5);
    for (const sk of shuffled) {
      if (hasGenerator(sk)) {
        const combined = new Set([...seenIds, ...seenSigs]);
        const q = generate(sk, (grade === 1 ? 1 : 2) as Level, combined);
        seenIds.add(q.id);
        seenSigs.add(signature(q));
        return { question: q, subject, fromMistake: false };
      }
      const rows = db.prepare('SELECT * FROM questions WHERE skill = ? AND difficulty <= 2').all(sk) as any[];
      const unseen = rows.filter((r) => !seenIds.has(r.id));
      const pool = unseen.length > 0 ? unseen : rows;
      if (pool.length > 0) {
        const picked = pool[Math.floor(Math.random() * pool.length)];
        const q = rowToQuestion(picked);
        seenIds.add(q.id);
        seenSigs.add(signature(q));
        return { question: q, subject, fromMistake: false };
      }
    }
    return null;
  };

  const mathSkills = grade === 1 ? ['m1.add', 'm1.sub'] : ['m4.mul', 'm4.div', 'm4.frac', 'm4.geo'];
  const turkceSkills = grade === 1 ? ['t1.object'] : ['t4.sentence', 't4.synonym'];

  const mathItems: PetQuestItem[] = [];
  const turkceItems: PetQuestItem[] = [];

  while (mathItems.length < 2) {
    const item = pickFresh(mathSkills, 'math');
    if (!item) break;
    mathItems.push(item);
  }
  while (turkceItems.length < 2) {
    const item = pickFresh(turkceSkills, 'turkce');
    if (!item) break;
    turkceItems.push(item);
  }
  while (mathItems.length + turkceItems.length < 4) {
    const item = pickFresh(mathSkills, 'math');
    if (!item) break;
    mathItems.push(item);
  }

  const maxLen = Math.max(mathItems.length, turkceItems.length);
  for (let i = 0; i < maxLen; i++) {
    if (mathItems[i]) items.push(mathItems[i]);
    if (turkceItems[i]) items.push(turkceItems[i]);
  }

  const targetAge = grade === 1 ? 7 : 10;
  const riddlePool = RIDDLES.filter((r) => r.age === targetAge && (r.mode ?? 'choice') === 'choice');
  const sampleRiddle = riddlePool[Math.floor(Math.random() * Math.max(1, riddlePool.length))] ?? null;

  return {
    grade,
    items,
    bonusRiddle: sampleRiddle
      ? {
          id: sampleRiddle.id,
          prompt: sampleRiddle.prompt,
          choices: sampleRiddle.choices ?? [],
          answer: sampleRiddle.answer ?? 0,
          hint: sampleRiddle.hint,
          explanation: sampleRiddle.explanation,
        }
      : null,
  };
});

app.get('/api/bootstrap', async (req) => {
  const authedFamilyId = getOptionalFamilyId(req, tokenSecret);
  const needsSetup = !getSetting(db, 'parentPasswordHash');
  if (!authedFamilyId) {
    return {
      needsSetup,
      authenticated: false,
      familyId: null,
      profiles: [],
      subjects: SUBJECTS,
      skills: SKILLS,
      shopItems: SHOP_ITEMS,
      badges: BADGES,
      stickers: STICKERS,
      prizes: [],
      habits: [],
      familyGoal: null,
    };
  }
  const profiles = (db.prepare('SELECT * FROM profiles WHERE family_id = ? ORDER BY created_at ASC').all(authedFamilyId) as any[]).map(rowToProfile);
  const prizes = (db.prepare('SELECT * FROM prizes WHERE family_id = ? AND active = 1 ORDER BY cost ASC, star_cost ASC').all(authedFamilyId) as any[]).map((p) => ({
    ...p,
    starCost: p.star_cost ?? 0,
    active: Boolean(p.active),
  })) as Prize[];
  const habits = (db.prepare('SELECT * FROM habits WHERE family_id = ? AND active = 1 ORDER BY created_at ASC').all(authedFamilyId) as any[]).map(rowToHabit);
  return {
    needsSetup: false,
    authenticated: true,
    familyId: authedFamilyId,
    profiles,
    subjects: SUBJECTS,
    skills: SKILLS,
    shopItems: SHOP_ITEMS,
    badges: BADGES,
    stickers: STICKERS,
    prizes,
    habits,
    familyGoal: getFamilyGoal(),
  };
});

function createChildProfile(
  name: string,
  grade: number,
  color = '#ff7eb6',
  familyId = 'default',
  guestImport?: { species?: PetSpecies; xp?: number; puan?: number },
) {
  const id = `kid-${Date.now().toString(36)}-${crypto.randomBytes(2).toString('hex')}`;
  const now = new Date().toISOString();
  const settings: ProfileSettings = { ...DEFAULT_SETTINGS, autoRead: grade <= 2 };
  if (guestImport?.species && PET_SPECIES.some((s) => s.id === guestImport.species)) {
    const startPetXp = Math.max(0, Math.min(500, Math.round(guestImport.xp ?? 0)));
    settings.pet = {
      activeSpecies: guestImport.species,
      pets: { [guestImport.species]: defaultPetCompanion(guestImport.species, undefined, startPetXp) },
    };
  }
  const startPuan = 50 + Math.max(0, Math.min(500, Math.round(guestImport?.puan ?? 0)));
  const startXp = Math.max(0, Math.min(500, Math.round(guestImport?.xp ?? 0)));
  db.prepare(`
    INSERT INTO profiles (id, family_id, name, grade, color, avatar_json, puan, xp, settings_json, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, familyId, name.trim(), grade, color, JSON.stringify(DEFAULT_AVATAR_TALYA), startPuan, startXp, JSON.stringify(settings), now);

  const insertOwned = db.prepare('INSERT OR IGNORE INTO owned_items (profile_id, item_id, acquired_at) VALUES (?, ?, ?)');
  for (const itemId of starterItemIds()) insertOwned.run(id, itemId, now);
  return rowToProfile(db.prepare('SELECT * FROM profiles WHERE id = ?').get(id));
}

// ---- Multi-Family Auth Routes (Phase 2) ----

app.post<{
  Body: {
    email: string;
    password: string;
    displayName?: string;
    kvkkAccepted: boolean;
    childName?: string;
    childGrade?: number;
    guestTrial?: { nickname?: string; grade?: number; species?: PetSpecies; xp?: number; puan?: number };
  };
}>('/api/auth/register', async (req, reply) => {
  const { email, password, displayName, kvkkAccepted, childName, childGrade, guestTrial } = req.body ?? {};
  const normEmail = String(email ?? '').trim().toLowerCase();
  if (!normEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normEmail)) {
    return reply.code(400).send({ error: 'Geçerli bir e-posta adresi girin.' });
  }
  if (!password || password.length < 6) {
    return reply.code(400).send({ error: 'Şifre en az 6 karakter olmalı.' });
  }
  if (!kvkkAccepted) {
    return reply.code(400).send({ error: 'Devam etmek için KVKK Aydınlatma Metni’ni onaylamanız gerekir.' });
  }
  const existing = db.prepare('SELECT id FROM families WHERE email = ?').get(normEmail);
  if (existing) {
    return reply.code(409).send({ error: 'Bu e-posta adresi zaten kayıtlı. Giriş yapmayı deneyin.' });
  }

  const familyId = `fam-${Date.now().toString(36)}-${crypto.randomBytes(3).toString('hex')}`;
  const now = new Date().toISOString();
  db.prepare(
    'INSERT INTO families (id, email, password_hash, display_name, kvkk_accepted_at, created_at) VALUES (?, ?, ?, ?, ?, ?)',
  ).run(familyId, normEmail, hashPassword(password), displayName?.trim() || null, now, now);

  seedStarterFamilyItems(familyId);

  const kidName = (guestTrial?.nickname || childName || 'Kaşif').trim().slice(0, 24);
  const kidGrade = Number(guestTrial?.grade || childGrade || 1) === 4 ? 4 : Math.max(1, Math.min(4, Number(guestTrial?.grade || childGrade || 1)));
  const profile = createChildProfile(kidName, kidGrade, '#a78bfa', familyId, guestTrial);

  const token = signParentToken(tokenSecret, familyId);
  return {
    token,
    family: { id: familyId, email: normEmail, displayName: displayName?.trim() || null },
    profile,
  };
});

app.post<{ Body: { email: string; password: string } }>('/api/auth/login', async (req, reply) => {
  const normEmail = String(req.body?.email ?? '').trim().toLowerCase();
  const password = String(req.body?.password ?? '');
  const fam = db.prepare('SELECT * FROM families WHERE email = ?').get(normEmail) as
    | { id: string; email: string; password_hash: string; display_name: string | null }
    | undefined;
  if (!fam || !verifyPassword(password, fam.password_hash)) {
    return reply.code(401).send({ error: 'E-posta veya şifre hatalı.' });
  }
  const profiles = (db.prepare('SELECT * FROM profiles WHERE family_id = ? ORDER BY created_at ASC').all(fam.id) as any[]).map(rowToProfile);
  const token = signParentToken(tokenSecret, fam.id);
  return {
    token,
    family: { id: fam.id, email: fam.email, displayName: fam.display_name },
    profiles,
  };
});

app.get('/api/auth/me', { preHandler: parentOnly }, async (req) => {
  const familyId = reqFamilyId(req);
  const fam = db.prepare('SELECT id, email, display_name AS displayName, created_at AS createdAt FROM families WHERE id = ?').get(familyId);
  const profiles = (db.prepare('SELECT * FROM profiles WHERE family_id = ? ORDER BY created_at ASC').all(familyId) as any[]).map(rowToProfile);
  return { family: fam ?? { id: familyId, email: null, displayName: 'Ana Aile' }, profiles };
});

app.post<{ Body: { password: string; children?: { name: string; grade: number; color?: string }[] } }>('/api/setup', async (req, reply) => {
  if (getSetting(db, 'parentPasswordHash')) {
    return reply.code(400).send({ error: 'Kurulum zaten yapılmış.' });
  }
  if (!req.body.password || req.body.password.length < 4) {
    return reply.code(400).send({ error: 'Ebeveyn şifresi en az 4 karakter olmalı.' });
  }
  setSetting(db, 'parentPasswordHash', hashPassword(req.body.password));
  ensureDefaultFamily();
  for (const c of req.body.children ?? []) {
    if (c.name?.trim()) createChildProfile(c.name, Number(c.grade) || 1, c.color || '#ff7eb6', 'default');
  }
  return { token: signParentToken(tokenSecret, 'default') };
});

app.get<{ Params: { id: string } }>('/api/profiles/:id', async (req, reply) => {
  const state = getProfileState(req.params.id);
  if (!state) return reply.code(404).send({ error: 'Profil bulunamadı.' });
  return state;
});

app.post<{ Params: { id: string }; Body: { pin?: string[] } }>('/api/profiles/:id/verify-pin', async (req, reply) => {
  const row = db.prepare('SELECT kid_pin FROM profiles WHERE id = ?').get(req.params.id) as { kid_pin: string | null } | undefined;
  if (!row) return reply.code(404).send({ error: 'Profil bulunamadı.' });
  if (!row.kid_pin) return { ok: true };
  const pin = Array.isArray(req.body?.pin) ? req.body.pin : [];
  if (pin.length < 3 || !verifyPassword(pin.join(','), row.kid_pin)) {
    return reply.code(401).send({ error: 'Hımm, yanlış kapı! Tekrar dene 🙈' });
  }
  return { ok: true };
});

app.post<{
  Body: {
    profileId: string;
    skill: string;
    level?: number;
    seenIds?: string[];
    seenSigs?: string[];
    readMode?: 'normal' | 'long';
    bilsemMode?: 'warmup' | 'exam' | 'full';
    qIndex?: number;
    totalCount?: number;
  };
}>('/api/exam/next', async (req, reply) => {
  const { profileId, skill, seenIds = [], seenSigs = [], readMode, bilsemMode, qIndex = 0, totalCount = 10 } = req.body;
  const mRow = db.prepare('SELECT level, override FROM mastery WHERE profile_id = ? AND skill = ?').get(profileId, skill) as { level: number; override: number | null } | undefined;
  const lvl = (req.body.level ? Math.max(1, Math.min(5, Math.round(req.body.level))) : startLevel(mRow?.level, mRow?.override)) as Level;

  if (skill.startsWith('b1.') && (bilsemMode === 'exam' || bilsemMode === 'full')) {
    const forcedStage = bilsemMode === 'full' ? pickFullExamStage(qIndex, totalCount) : undefined;
    const seenSigSet = new Set(seenSigs);
    let q = genBilsemExam(skill, lvl, defaultRng, forcedStage);
    for (let i = 0; i < 25 && seenSigSet.has(signature(q)); i++) {
      q = genBilsemExam(skill, lvl, defaultRng, forcedStage);
    }
    return { question: q, level: q.difficulty };
  }

  if (hasGenerator(skill)) {
    const combinedSeen = new Set([...seenIds, ...seenSigs]);
    const q = generate(skill, lvl, combinedSeen);
    return { question: q, level: lvl };
  }

  // Bank question: prefer exact difficulty and not in seenIds; fallback to nearest difficulty
  let rows = db.prepare('SELECT * FROM questions WHERE skill = ?').all(skill) as any[];
  if (rows.length === 0) return reply.code(404).send({ error: 'Bu konu için soru bulunamadı.' });

  if (skill === 't1.read' && (readMode === 'normal' || readMode === 'long')) {
    const wordCount = (s: string) => String(s || '').trim().split(/\s+/).filter(Boolean).length;
    const filtered = readMode === 'long'
      ? rows.filter((r) => wordCount(r.prompt) > 7)
      : rows.filter((r) => wordCount(r.prompt) <= 7);
    if (filtered.length > 0) rows = filtered;
  }

  const seen = new Set(seenIds);
  const unseen = rows.filter((r) => !seen.has(r.id));
  const pool = unseen.length > 0 ? unseen : rows;
  pool.sort((a, b) => Math.abs(a.difficulty - lvl) - Math.abs(b.difficulty - lvl));
  const bestDist = Math.abs(pool[0].difficulty - lvl);
  const candidates = pool.filter((r) => Math.abs(r.difficulty - lvl) === bestDist);
  const picked = candidates[Math.floor(Math.random() * candidates.length)];
  return { question: rowToQuestion(picked), level: lvl };
});

app.post<{ Body: ExamSubmission }>('/api/exam/submit', async (req, reply) => {
  const sub = req.body;
  const pRow = db.prepare('SELECT * FROM profiles WHERE id = ?').get(sub.profileId) as any;
  if (!pRow) return reply.code(404).send({ error: 'Profil bulunamadı.' });

  const score = scoreExam(sub.answers, sub.questionCount, sub.timed, sub.timeLimitSec, sub.timeUsedSec);
  const xpBefore = pRow.xp as number;
  const levelBefore = levelForXp(xpBefore);

  // Update mastery per skill touched
  const bySkill = new Map<string, { total: number; ok: number }>();
  let maxCombo = 0;
  for (const a of sub.answers) {
    maxCombo = Math.max(maxCombo, a.combo);
    const cur = bySkill.get(a.skill) ?? { total: 0, ok: 0 };
    cur.total++;
    if (a.result === 'correct') cur.ok += 1;
    else if (a.result === 'almost') cur.ok += 0.5;
    bySkill.set(a.skill, cur);

    if (a.result === 'wrong') {
      const mId = `${sub.profileId}:${a.question.id}`;
      const existing = db.prepare('SELECT id, wrong_count FROM mistakes WHERE id = ?').get(mId) as { id: string; wrong_count: number } | undefined;
      if (existing) {
        db.prepare('UPDATE mistakes SET wrong_count = wrong_count + 1, last_wrong_at = ?, resolved_at = NULL, question_json = ? WHERE id = ?').run(sub.finishedAt, JSON.stringify(a.question), mId);
      } else {
        db.prepare('INSERT INTO mistakes (id, profile_id, skill, question_json, wrong_count, last_wrong_at) VALUES (?, ?, ?, ?, 1, ?)').run(mId, sub.profileId, a.skill, JSON.stringify(a.question), sub.finishedAt);
      }
    }
  }

  const masteryChanges: { skill: string; before: number; after: number }[] = [];
  const masteredSkills: string[] = [];
  for (const [skill, stat] of bySkill) {
    const prev = db.prepare('SELECT level, attempts, correct FROM mastery WHERE profile_id = ? AND skill = ?').get(sub.profileId, skill) as { level: number; attempts: number; correct: number } | undefined;
    const before = prev?.level ?? 1;
    const endLvl = sub.endLevels[skill] ?? before;
    const after = updateMastery(before, endLvl, stat.total ? stat.ok / stat.total : 0);
    masteryChanges.push({ skill, before, after });
    if (endLvl >= 5 || after >= 4.5) masteredSkills.push(skill);
    db.prepare(`
      INSERT INTO mastery (profile_id, skill, level, attempts, correct)
      VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(profile_id, skill) DO UPDATE SET
        level = excluded.level,
        attempts = mastery.attempts + excluded.attempts,
        correct = mastery.correct + excluded.correct
    `).run(sub.profileId, skill, after, stat.total, Math.round(stat.ok));
  }

  const examId = `ex-${Date.now().toString(36)}-${crypto.randomBytes(3).toString('hex')}`;
  db.prepare(`
    INSERT INTO exams (id, profile_id, topic_id, subject, started_at, finished_at, question_count, timed, time_limit_sec, time_used_sec, correct, almost, wrong, stars, puan_earned, answers_json)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    examId,
    sub.profileId,
    sub.topicId,
    sub.subject,
    sub.startedAt,
    sub.finishedAt,
    sub.questionCount,
    sub.timed ? 1 : 0,
    sub.timeLimitSec,
    sub.timeUsedSec,
    score.correct,
    score.almost,
    score.wrong,
    score.stars,
    score.puan,
    JSON.stringify(sub.answers),
  );

  // Badge evaluation
  const examsFinished = (db.prepare('SELECT COUNT(*) AS c FROM exams WHERE profile_id = ?').get(sub.profileId) as { c: number }).c;
  const perfectExams = (db.prepare('SELECT COUNT(*) AS c FROM exams WHERE profile_id = ? AND correct = question_count AND question_count > 0').get(sub.profileId) as { c: number }).c;
  const itemsBought = (db.prepare('SELECT COUNT(*) AS c FROM owned_items WHERE profile_id = ?').get(sub.profileId) as { c: number }).c - starterItemIds().length;
  const ownedBadges = new Set((db.prepare('SELECT badge_id FROM earned_badges WHERE profile_id = ?').all(sub.profileId) as { badge_id: string }[]).map((b) => b.badge_id));

  const tentativeXp = xpBefore + score.puan;
  const speedThisExam = Boolean(sub.timed && sub.timeLimitSec && sub.timeUsedSec <= sub.timeLimitSec / 2 && score.accuracy >= 0.8);
  const newBadges = evaluateBadges(
    {
      examsFinished,
      perfectExams,
      maxComboThisExam: maxCombo,
      speedThisExam,
      level: levelForXp(tentativeXp),
      xp: tentativeXp,
      itemsBought: Math.max(0, itemsBought),
      masteredSkills,
    },
    ownedBadges,
  );

  let badgeBonus = 0;
  const insertBadge = db.prepare('INSERT OR IGNORE INTO earned_badges (profile_id, badge_id, earned_at) VALUES (?, ?, ?)');
  for (const b of newBadges) {
    badgeBonus += b.bonus;
    insertBadge.run(sub.profileId, b.id, sub.finishedAt);
  }

  const today = new Date().toISOString().slice(0, 10);
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  const isDailyValid = Boolean(sub.isDaily && pRow.daily_completed_date !== today);

  const breakdown = [...score.lines];
  let basePuan = score.puan;
  if (isDailyValid) {
    breakdown.push({ label: 'Günün Görevi (2x Puan) 🌟', puan: score.puan });
    basePuan *= 2;
  }
  if (badgeBonus > 0) breakdown.push({ label: `Yeni rozet bonusu (${newBadges.length}) 🏅`, puan: badgeBonus });

  const totalPuan = basePuan + badgeBonus;

  // Streak update
  let nextStreak = pRow.streak_days ?? 0;
  if (pRow.last_active_date === today) {
    nextStreak = Math.max(1, nextStreak);
  } else if (pRow.last_active_date === yesterday) {
    nextStreak = nextStreak + 1;
  } else {
    nextStreak = 1;
  }
  const dailyDate = isDailyValid ? today : (pRow.daily_completed_date ?? null);

  // Sticker pack
  const pack = drawStickerPack(isDailyValid ? 3 : 2);
  const stickerMap = new Map<string, number>();
  const upsertSticker = db.prepare(`
    INSERT INTO owned_stickers (profile_id, sticker_id, count, acquired_at)
    VALUES (?, ?, 1, ?)
    ON CONFLICT(profile_id, sticker_id) DO UPDATE SET count = owned_stickers.count + 1
  `);
  for (const st of pack) {
    upsertSticker.run(sub.profileId, st.id, sub.finishedAt);
    stickerMap.set(st.id, (stickerMap.get(st.id) ?? 0) + 1);
  }
  const newStickers = [...stickerMap.entries()].map(([id, count]) => ({ id, count }));

  // Update Family Goal
  const fg = getFamilyGoal();
  fg.current += totalPuan;
  setSetting(db, 'familyGoal', JSON.stringify(fg));

  const xpAfter = xpBefore + totalPuan;
  const puanBalance = (pRow.puan as number) + totalPuan;
  db.prepare('UPDATE profiles SET puan = ?, xp = ?, streak_days = ?, last_active_date = ?, daily_completed_date = ? WHERE id = ?')
    .run(puanBalance, xpAfter, nextStreak, today, dailyDate, sub.profileId);

  const petXpGain = Math.max(15, score.stars * 12 + (isDailyValid ? 15 : 0));
  awardPetProgress(sub.profileId, petXpGain, 5, 10);

  const reward: ExamReward = {
    examId,
    stars: score.stars,
    correct: score.correct,
    almost: score.almost,
    wrong: score.wrong,
    total: score.total,
    puanEarned: totalPuan,
    breakdown,
    xpBefore,
    xpAfter,
    levelBefore,
    levelAfter: levelForXp(xpAfter),
    puanBalance,
    newBadges,
    newStickers,
    streak: nextStreak,
    isDaily: isDailyValid,
    mastery: masteryChanges,
  };
  return reward;
});

app.post<{ Body: { profileId: string; itemId: string } }>('/api/shop/buy', async (req, reply) => {
  const { profileId, itemId } = req.body;
  const item = SHOP_ITEMS.find((i) => i.id === itemId);
  if (!item) return reply.code(404).send({ error: 'Eşya bulunamadı.' });
  const pRow = db.prepare('SELECT puan, xp FROM profiles WHERE id = ?').get(profileId) as { puan: number; xp: number } | undefined;
  if (!pRow) return reply.code(404).send({ error: 'Profil bulunamadı.' });
  const owned = db.prepare('SELECT 1 FROM owned_items WHERE profile_id = ? AND item_id = ?').get(profileId, itemId);
  if (owned) return reply.code(400).send({ error: 'Bu eşya zaten sende var.' });
  const lvl = levelForXp(pRow.xp);
  if (item.minLevel && lvl < item.minLevel) return reply.code(400).send({ error: `Bu eşya için Seviye ${item.minLevel} gerekli.` });
  if (pRow.puan < item.price) return reply.code(400).send({ error: 'Yeterli puanın yok.' });

  const now = new Date().toISOString();
  db.prepare('UPDATE profiles SET puan = puan - ? WHERE id = ?').run(item.price, profileId);
  db.prepare('INSERT INTO owned_items (profile_id, item_id, acquired_at) VALUES (?, ?, ?)').run(profileId, itemId, now);

  // Check shopper badge
  const ownedBadges = new Set((db.prepare('SELECT badge_id FROM earned_badges WHERE profile_id = ?').all(profileId) as { badge_id: string }[]).map((b) => b.badge_id));
  if (!ownedBadges.has('shopper')) {
    const b = BADGES.find((x) => x.id === 'shopper')!;
    db.prepare('INSERT OR IGNORE INTO earned_badges (profile_id, badge_id, earned_at) VALUES (?, ?, ?)').run(profileId, b.id, now);
    db.prepare('UPDATE profiles SET puan = puan + ?, xp = xp + ? WHERE id = ?').run(b.bonus, b.bonus, profileId);
  }

  return getProfileState(profileId);
});

app.put<{ Params: { id: string }; Body: { avatar: AvatarConfig } }>('/api/profiles/:id/avatar', async (req, reply) => {
  const res = db.prepare('UPDATE profiles SET avatar_json = ? WHERE id = ?').run(JSON.stringify(req.body.avatar), req.params.id);
  if (res.changes === 0) return reply.code(404).send({ error: 'Profil bulunamadı.' });
  return { ok: true };
});

app.post<{ Params: { id: string }; Body: { dataUrl: string } }>('/api/profiles/:id/shirt', async (req, reply) => {
  const { dataUrl } = req.body;
  const match = /^data:image\/(png|jpeg|jpg|webp);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl || '');
  if (!match) return reply.code(400).send({ error: 'Geçersiz resim formatı.' });
  const ext = match[1] === 'jpeg' ? 'jpg' : match[1];
  const buf = Buffer.from(match[2], 'base64');
  if (buf.length > 2 * 1024 * 1024) return reply.code(400).send({ error: 'Resim çok büyük (maksimum 2 MB).' });
  const dir = path.join(MEDIA_DIR, 'shirts');
  fs.mkdirSync(dir, { recursive: true });
  const filename = `${req.params.id}-${Date.now()}.${ext}`;
  fs.writeFileSync(path.join(dir, filename), buf);
  return { imageUrl: `/media/shirts/${filename}` };
});

app.post<{ Params: { id: string }; Body: { placeThemeSticker?: string | null; placedStickers?: string[] } }>('/api/profiles/:id/place', async (req, reply) => {
  const row = db.prepare('SELECT settings_json FROM profiles WHERE id = ?').get(req.params.id) as { settings_json: string } | undefined;
  if (!row) return reply.code(404).send({ error: 'Profil bulunamadı.' });
  const settings = JSON.parse(row.settings_json) as ProfileSettings;
  if (req.body.placeThemeSticker !== undefined) {
    settings.placeThemeSticker = req.body.placeThemeSticker;
  }
  if (req.body.placedStickers !== undefined) {
    settings.placedStickers = req.body.placedStickers.slice(0, 8);
  }
  db.prepare('UPDATE profiles SET settings_json = ? WHERE id = ?').run(JSON.stringify(settings), req.params.id);
  return getProfileState(req.params.id);
});

app.post<{ Body: { profileId: string; riddleId: string; streak?: number } }>('/api/riddles/solve', async (req, reply) => {
  const { profileId, riddleId, streak = 1 } = req.body ?? {};
  const riddle = RIDDLES.find((r) => r.id === riddleId);
  if (!riddle) return reply.code(404).send({ error: 'Bilmece bulunamadı.' });
  const row = db.prepare('SELECT settings_json FROM profiles WHERE id = ?').get(profileId) as { settings_json: string } | undefined;
  if (!row) return reply.code(404).send({ error: 'Profil bulunamadı.' });

  const settings = JSON.parse(row.settings_json) as ProfileSettings;
  const solved = Array.isArray(settings.solvedRiddles) ? settings.solvedRiddles : [];
  if (solved.includes(riddleId)) {
    return { state: getProfileState(profileId), alreadySolved: true, awardedPuan: 0, awardedPetXp: 0, petEvolved: false };
  }

  settings.solvedRiddles = [...solved, riddleId];
  const streakBonusPuan = streak >= 3 ? Math.min(15, (streak - 2) * 5) : 0;
  const reward = riddleReward(riddle.age, riddle.mode) + streakBonusPuan;
  const basePetXp = riddle.mode === 'fill' ? 16 : 10;
  const streakPetBonus = streak >= 2 ? Math.min(12, (streak - 1) * 3) : 0;
  const petXp = basePetXp + streakPetBonus;

  db.prepare('UPDATE profiles SET settings_json = ?, puan = puan + ?, xp = xp + ? WHERE id = ?').run(
    JSON.stringify(settings),
    reward,
    reward,
    profileId,
  );
  const petRes = awardPetProgress(profileId, petXp, 8, 10);
  const fg = getFamilyGoal();
  fg.current += reward;
  setSetting(db, 'familyGoal', JSON.stringify(fg));

  return {
    state: getProfileState(profileId),
    alreadySolved: false,
    awardedPuan: reward,
    streakBonusPuan,
    awardedPetXp: petRes.awardedPetXp,
    petEvolved: petRes.evolved,
    newPetStage: petRes.newStage,
    petStageName: petRes.stageName,
  };
});

app.post<{ Body: { profileId: string; prizeId: string } }>('/api/prizes/request', async (req, reply) => {
  const { profileId, prizeId } = req.body;
  const pRow = db.prepare('SELECT puan, habit_stars FROM profiles WHERE id = ?').get(profileId) as { puan: number; habit_stars: number } | undefined;
  const prize = db.prepare('SELECT * FROM prizes WHERE id = ? AND active = 1').get(prizeId) as any;
  if (!pRow || !prize) return reply.code(404).send({ error: 'Bulunamadı.' });
  const goldCost = prize.cost ?? 0;
  const starCost = prize.star_cost ?? 0;
  if (pRow.puan < goldCost || (pRow.habit_stars ?? 0) < starCost) {
    return reply.code(400).send({ error: 'Yeterli altın veya yıldızın yok.' });
  }

  const id = `red-${Date.now().toString(36)}-${crypto.randomBytes(2).toString('hex')}`;
  const now = new Date().toISOString();
  db.prepare('UPDATE profiles SET puan = puan - ?, habit_stars = habit_stars - ? WHERE id = ?').run(goldCost, starCost, profileId);
  db.prepare('INSERT INTO redemptions (id, profile_id, prize_id, title, emoji, cost, star_cost, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)').run(
    id, profileId, prize.id, prize.title, prize.emoji, goldCost, starCost, 'requested', now,
  );
  return getProfileState(profileId);
});

app.delete<{ Params: { id: string }; Body: { profileId: string } }>('/api/redemptions/:id', async (req, reply) => {
  const { profileId } = req.body ?? {};
  const r = db.prepare('SELECT * FROM redemptions WHERE id = ? AND profile_id = ?').get(req.params.id, profileId) as any;
  if (!r) return reply.code(404).send({ error: 'Ödül isteği bulunamadı.' });
  if (r.status !== 'requested') return reply.code(400).send({ error: 'Sadece bekleyen istekler iptal edilebilir.' });

  const del = db.prepare("DELETE FROM redemptions WHERE id = ? AND profile_id = ? AND status = 'requested'").run(req.params.id, profileId);
  if (del.changes > 0) {
    db.prepare('UPDATE profiles SET puan = puan + ?, habit_stars = habit_stars + ? WHERE id = ?').run(
      r.cost ?? 0,
      r.star_cost ?? 0,
      profileId,
    );
  }
  return getProfileState(profileId);
});

app.get<{ Params: { id: string } }>('/api/mistakes/:id', async (req) => {
  const rows = db.prepare('SELECT id, skill, question_json, wrong_count, last_wrong_at FROM mistakes WHERE profile_id = ? AND resolved_at IS NULL ORDER BY last_wrong_at DESC LIMIT 30').all(req.params.id) as any[];
  return rows.map((r) => ({ id: r.id, skill: r.skill, wrongCount: r.wrong_count, lastWrongAt: r.last_wrong_at, question: JSON.parse(r.question_json) }));
});

app.post<{ Params: { id: string }; Body: { mistakeId: string } }>('/api/mistakes/:id/resolve', async (req) => {
  const now = new Date().toISOString();
  const res = db.prepare('UPDATE mistakes SET resolved_at = ? WHERE id = ? AND profile_id = ? AND resolved_at IS NULL').run(now, req.body.mistakeId, req.params.id);
  if (res.changes > 0) {
    db.prepare('UPDATE profiles SET puan = puan + 15, xp = xp + 15 WHERE id = ?').run(req.params.id);
  }
  return { ok: true, bonus: res.changes > 0 ? 15 : 0 };
});

// =====================================================================
// Parent API
// =====================================================================

app.post<{ Body: { password: string } }>('/api/parent/login', async (req, reply) => {
  const stored = getSetting(db, 'parentPasswordHash')!;
  if (!verifyPassword(req.body.password ?? '', stored)) {
    return reply.code(401).send({ error: 'Şifre hatalı.' });
  }
  return { token: signParentToken(tokenSecret) };
});

app.post<{ Body: { newPassword: string } }>('/api/parent/password', { preHandler: parentOnly }, async (req, reply) => {
  if (!req.body.newPassword || req.body.newPassword.length < 4) {
    return reply.code(400).send({ error: 'Şifre en az 4 karakter olmalı.' });
  }
  setSetting(db, 'parentPasswordHash', hashPassword(req.body.newPassword));
  return { ok: true };
});

app.put<{ Params: { id: string }; Body: { name?: string; grade?: number; color?: string; settings?: ProfileSettings } }>(
  '/api/parent/profiles/:id',
  { preHandler: parentOnly },
  async (req, reply) => {
    const row = db.prepare('SELECT * FROM profiles WHERE id = ?').get(req.params.id) as any;
    if (!row) return reply.code(404).send({ error: 'Profil bulunamadı.' });
    const name = req.body.name?.trim() || row.name;
    const grade = req.body.grade ?? row.grade;
    const color = req.body.color ?? row.color;
    const settings = req.body.settings ? JSON.stringify(req.body.settings) : row.settings_json;
    db.prepare('UPDATE profiles SET name = ?, grade = ?, color = ?, settings_json = ? WHERE id = ?').run(name, grade, color, settings, req.params.id);
    return rowToProfile(db.prepare('SELECT * FROM profiles WHERE id = ?').get(req.params.id));
  },
);

app.put<{ Params: { id: string }; Body: { skill: string; override: number | null } }>(
  '/api/parent/mastery/:id',
  { preHandler: parentOnly },
  async (req) => {
    const { skill, override } = req.body;
    db.prepare(`
      INSERT INTO mastery (profile_id, skill, level, override)
      VALUES (?, ?, ?, ?)
      ON CONFLICT(profile_id, skill) DO UPDATE SET override = excluded.override
    `).run(req.params.id, skill, override ?? 1, override);
    return { ok: true };
  },
);

app.get<{ Querystring: { skill?: string } }>('/api/parent/questions', { preHandler: parentOnly }, async (req) => {
  const rows = req.query.skill
    ? (db.prepare('SELECT * FROM questions WHERE skill = ? ORDER BY difficulty ASC, created_at DESC').all(req.query.skill) as any[])
    : (db.prepare('SELECT * FROM questions ORDER BY skill ASC, difficulty ASC, created_at DESC').all() as any[]);
  return rows.map(rowToQuestion);
});

app.post<{ Body: Question }>('/api/parent/questions', { preHandler: parentOnly }, async (req) => {
  const q = req.body;
  const id = q.id || `q-${Date.now().toString(36)}-${crypto.randomBytes(2).toString('hex')}`;
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO questions (id, skill, grade, difficulty, type, prompt, display, image, emoji, visual_json, choices_json, answer_json, explanation, syllables, tags_json, source, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      skill = excluded.skill, grade = excluded.grade, difficulty = excluded.difficulty, type = excluded.type,
      prompt = excluded.prompt, display = excluded.display, image = excluded.image, emoji = excluded.emoji,
      visual_json = excluded.visual_json, choices_json = excluded.choices_json, answer_json = excluded.answer_json,
      explanation = excluded.explanation, syllables = excluded.syllables, tags_json = excluded.tags_json
  `).run(
    id, q.skill, q.grade, q.difficulty, q.type, q.prompt, q.display ?? null, q.image ?? null, q.emoji ?? null,
    q.visual ? JSON.stringify(q.visual) : null, q.choices ? JSON.stringify(q.choices) : null,
    q.answer !== undefined ? JSON.stringify(q.answer) : null, q.explanation ?? null, q.syllables ?? null,
    q.tags ? JSON.stringify(q.tags) : null, q.source ?? 'manual', now,
  );
  return { id };
});

app.delete<{ Params: { id: string } }>('/api/parent/questions/:id', { preHandler: parentOnly }, async (req) => {
  db.prepare('DELETE FROM questions WHERE id = ?').run(req.params.id);
  return { ok: true };
});

app.post('/api/parent/upload', { preHandler: parentOnly }, async (req, reply) => {
  const file = await req.file();
  if (!file) return reply.code(400).send({ error: 'Dosya seçilmedi.' });
  const ext = path.extname(file.filename).toLowerCase() || '.png';
  const safeName = `${Date.now().toString(36)}-${crypto.randomBytes(4).toString('hex')}${ext}`;
  const dir = path.join(MEDIA_DIR, 'uploads');
  fs.mkdirSync(dir, { recursive: true });
  const buf = await file.toBuffer();
  fs.writeFileSync(path.join(dir, safeName), buf);
  return { path: `uploads/${safeName}` };
});

function validateQuestionItem(raw: any): { ok: true; q: Question } | { ok: false; error: string } {
  if (!raw || typeof raw !== 'object') return { ok: false, error: 'Nesne değil' };
  if (!raw.skill || typeof raw.skill !== 'string') return { ok: false, error: 'skill eksik' };
  if (!raw.prompt || typeof raw.prompt !== 'string') return { ok: false, error: 'prompt eksik' };
  const type = raw.type;
  if (!['multiple_choice', 'number_input', 'text_input', 'read_aloud'].includes(type)) {
    return { ok: false, error: `Geçersiz type: ${type}` };
  }
  const difficulty = Math.max(1, Math.min(5, Number(raw.difficulty) || 1)) as Level;
  const grade = Number(raw.grade) || (raw.skill.startsWith('m4') ? 4 : 1);
  return {
    ok: true,
    q: {
      id: String(raw.id || `imp-${crypto.randomBytes(4).toString('hex')}`),
      skill: raw.skill,
      grade,
      difficulty,
      type,
      prompt: raw.prompt,
      display: raw.display,
      image: raw.image,
      emoji: raw.emoji,
      visual: raw.visual,
      choices: raw.choices,
      answer: raw.answer,
      explanation: raw.explanation,
      syllables: raw.syllables,
      tags: raw.tags,
      source: 'import',
    },
  };
}

app.post('/api/parent/import', { preHandler: parentOnly }, async (req, reply) => {
  let dryRun = false;
  let parsedJson: any;
  const extractedImages = new Map<string, string>(); // original filename -> media relative path

  if (req.isMultipart()) {
    const file = await req.file();
    if (!file) return reply.code(400).send({ error: 'Dosya yok.' });
    dryRun = (req.query as any)?.dryRun === 'true';
    const buf = await file.toBuffer();
    if (file.filename.toLowerCase().endsWith('.zip')) {
      const files = unzipSync(new Uint8Array(buf));
      const batchId = `imp-${Date.now().toString(36)}`;
      const batchDir = path.join(MEDIA_DIR, 'imports', batchId);
      let jsonBytes: Uint8Array | null = null;
      for (const [entryName, data] of Object.entries(files)) {
        const base = path.basename(entryName);
        if (!base || entryName.endsWith('/')) continue;
        if (base.toLowerCase().endsWith('.json') && !jsonBytes) {
          jsonBytes = data;
        } else if (/\.(png|jpe?g|webp|gif|svg)$/i.test(base)) {
          if (!dryRun) {
            fs.mkdirSync(batchDir, { recursive: true });
            fs.writeFileSync(path.join(batchDir, base), data);
          }
          extractedImages.set(base, `imports/${batchId}/${base}`);
          extractedImages.set(entryName, `imports/${batchId}/${base}`);
        }
      }
      if (!jsonBytes) return reply.code(400).send({ error: 'ZIP içinde .json dosyası bulunamadı.' });
      parsedJson = JSON.parse(Buffer.from(jsonBytes).toString('utf8'));
    } else {
      parsedJson = JSON.parse(buf.toString('utf8'));
    }
  } else {
    const body = req.body as any;
    dryRun = Boolean(body?.dryRun);
    parsedJson = body?.data ?? body;
  }

  const list = Array.isArray(parsedJson) ? parsedJson : parsedJson?.questions;
  if (!Array.isArray(list)) return reply.code(400).send({ error: '"questions" dizisi bulunamadı.' });

  const valid: Question[] = [];
  const errors: { index: number; error: string }[] = [];
  list.forEach((item, index) => {
    const res = validateQuestionItem(item);
    if (!res.ok) {
      errors.push({ index, error: res.error });
    } else {
      const q = res.q;
      if (q.image && extractedImages.has(q.image)) q.image = extractedImages.get(q.image);
      valid.push(q);
    }
  });

  if (!dryRun && valid.length > 0) {
    const now = new Date().toISOString();
    const stmt = db.prepare(`
      INSERT INTO questions (id, skill, grade, difficulty, type, prompt, display, image, emoji, visual_json, choices_json, answer_json, explanation, syllables, tags_json, source, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'import', ?)
      ON CONFLICT(id) DO UPDATE SET
        skill = excluded.skill, grade = excluded.grade, difficulty = excluded.difficulty, type = excluded.type,
        prompt = excluded.prompt, display = excluded.display, image = excluded.image, emoji = excluded.emoji,
        visual_json = excluded.visual_json, choices_json = excluded.choices_json, answer_json = excluded.answer_json,
        explanation = excluded.explanation, syllables = excluded.syllables, tags_json = excluded.tags_json
    `);
    for (const q of valid) {
      stmt.run(
        q.id, q.skill, q.grade, q.difficulty, q.type, q.prompt, q.display ?? null, q.image ?? null, q.emoji ?? null,
        q.visual ? JSON.stringify(q.visual) : null, q.choices ? JSON.stringify(q.choices) : null,
        q.answer !== undefined ? JSON.stringify(q.answer) : null, q.explanation ?? null, q.syllables ?? null,
        q.tags ? JSON.stringify(q.tags) : null, now,
      );
    }
  }

  return { validCount: valid.length, errorCount: errors.length, errors: errors.slice(0, 20), saved: !dryRun };
});

app.get('/api/parent/export', { preHandler: parentOnly }, async () => {
  const rows = db.prepare('SELECT * FROM questions ORDER BY skill, difficulty').all() as any[];
  return { version: 1, exportedAt: new Date().toISOString(), questions: rows.map(rowToQuestion) };
});

app.get('/api/parent/prizes', { preHandler: parentOnly }, async (req) => {
  const familyId = reqFamilyId(req);
  return (db.prepare('SELECT * FROM prizes WHERE family_id = ? ORDER BY cost ASC, star_cost ASC').all(familyId) as any[]).map((p) => ({
    ...p,
    starCost: p.star_cost ?? 0,
    active: Boolean(p.active),
  }));
});

app.post<{ Body: Partial<Prize> & { title: string; cost: number; starCost?: number } }>('/api/parent/prizes', { preHandler: parentOnly }, async (req) => {
  const familyId = reqFamilyId(req);
  const id = req.body.id || `prize-${crypto.randomBytes(3).toString('hex')}`;
  const now = new Date().toISOString();
  const goldCost = Math.max(0, Math.round(req.body.cost ?? 0));
  const starCost = Math.max(0, Math.round(req.body.starCost ?? 0));
  db.prepare(`
    INSERT INTO prizes (id, family_id, title, emoji, cost, star_cost, active, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET title = excluded.title, emoji = excluded.emoji, cost = excluded.cost, star_cost = excluded.star_cost, active = excluded.active
    WHERE prizes.family_id = excluded.family_id
  `).run(id, familyId, req.body.title, req.body.emoji || '🎁', goldCost === 0 && starCost === 0 ? 100 : goldCost, starCost, req.body.active === false ? 0 : 1, now);
  return { id };
});

app.delete<{ Params: { id: string } }>('/api/parent/prizes/:id', { preHandler: parentOnly }, async (req) => {
  db.prepare('DELETE FROM prizes WHERE id = ? AND family_id = ?').run(req.params.id, reqFamilyId(req));
  return { ok: true };
});

app.get('/api/parent/redemptions', { preHandler: parentOnly }, async (req) => {
  const familyId = reqFamilyId(req);
  return db.prepare(`
    SELECT r.*, COALESCE(r.star_cost, 0) AS starCost, p.name AS profileName
    FROM redemptions r JOIN profiles p ON p.id = r.profile_id
    WHERE p.family_id = ?
    ORDER BY CASE r.status WHEN 'requested' THEN 0 ELSE 1 END, r.created_at DESC
    LIMIT 50
  `).all(familyId);
});

app.post<{ Params: { id: string }; Body: { decision: 'approved' | 'rejected' } }>(
  '/api/parent/redemptions/:id/decide',
  { preHandler: parentOnly },
  async (req, reply) => {
    const r = db.prepare('SELECT * FROM redemptions WHERE id = ?').get(req.params.id) as any;
    if (!r || r.status !== 'requested') return reply.code(404).send({ error: 'Bekleyen istek bulunamadı.' });
    const now = new Date().toISOString();
    db.prepare('UPDATE redemptions SET status = ?, decided_at = ? WHERE id = ?').run(req.body.decision, now, req.params.id);
    if (req.body.decision === 'rejected') {
      db.prepare('UPDATE profiles SET puan = puan + ?, habit_stars = habit_stars + ? WHERE id = ?').run(
        r.cost ?? 0,
        r.star_cost ?? 0,
        r.profile_id,
      );
    }
    return { ok: true };
  },
);

// Stickers trade
app.post<{ Body: { profileId: string; stickerId: string } }>('/api/stickers/trade', async (req, reply) => {
  const { profileId, stickerId } = req.body;
  const row = db.prepare('SELECT count FROM owned_stickers WHERE profile_id = ? AND sticker_id = ?').get(profileId, stickerId) as { count: number } | undefined;
  if (!row || row.count <= 1) return reply.code(400).send({ error: 'Takas için fazladan çıkartman olmalı.' });
  db.prepare('UPDATE owned_stickers SET count = count - 1 WHERE profile_id = ? AND sticker_id = ?').run(profileId, stickerId);
  db.prepare('UPDATE profiles SET puan = puan + 15, xp = xp + 15 WHERE id = ?').run(profileId);
  return getProfileState(profileId);
});

// Family Goal
app.put<{ Body: Partial<FamilyGoal> }>('/api/parent/family-goal', { preHandler: parentOnly }, async (req) => {
  const cur = getFamilyGoal();
  const next: FamilyGoal = {
    title: req.body.title?.trim() || cur.title,
    emoji: req.body.emoji || cur.emoji,
    target: Math.max(100, Number(req.body.target) || cur.target),
    current: req.body.current !== undefined ? Math.max(0, Number(req.body.current)) : cur.current,
  };
  setSetting(db, 'familyGoal', JSON.stringify(next));
  return next;
});

// Gemini AI Generator & Review Queue
app.get('/api/parent/ai/status', { preHandler: parentOnly }, async () => {
  return { hasKey: Boolean(getSetting(db, 'geminiApiKey')) };
});

app.post<{ Body: { apiKey: string } }>('/api/parent/ai/key', { preHandler: parentOnly }, async (req, reply) => {
  if (!req.body.apiKey?.trim()) return reply.code(400).send({ error: 'API anahtarı boş olamaz.' });
  setSetting(db, 'geminiApiKey', req.body.apiKey.trim());
  return { ok: true };
});

app.get('/api/parent/ai/queue', { preHandler: parentOnly }, async () => {
  return (db.prepare('SELECT * FROM ai_queue ORDER BY created_at DESC').all() as any[]).map(rowToQuestion);
});

app.post<{ Body: { skill: string; difficulty: Level; count?: number; generateImages?: boolean } }>(
  '/api/parent/ai/generate',
  { preHandler: parentOnly },
  async (req, reply) => {
    const apiKey = getSetting(db, 'geminiApiKey');
    if (!apiKey) return reply.code(400).send({ error: 'Önce Gemini API anahtarını kaydedin.' });
    const { skill, difficulty, count = 5, generateImages = false } = req.body;
    const grade = skill.startsWith('m4') ? 4 : 1;
    const generated = await generateQuestionsWithGemini(apiKey, skill, grade, difficulty, Math.min(10, Math.max(1, count)));
    const now = new Date().toISOString();
    const stmt = db.prepare(`
      INSERT INTO ai_queue (id, skill, grade, difficulty, type, prompt, display, image, emoji, choices_json, answer_json, explanation, syllables, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const q of generated) {
      if (generateImages && skill === 't1.object' && Array.isArray(q.answer) && q.answer[0]) {
        const img = await generateCartoonImageWithGemini(apiKey, q.answer[0]);
        if (img) q.image = img;
      }
      stmt.run(
        q.id, q.skill, q.grade, q.difficulty, q.type, q.prompt, q.display ?? null, q.image ?? null, q.emoji ?? null,
        q.choices ? JSON.stringify(q.choices) : null, q.answer !== undefined ? JSON.stringify(q.answer) : null,
        q.explanation ?? null, q.syllables ?? null, now,
      );
    }
    return { generated: generated.length };
  },
);

app.post<{ Params: { id: string } }>('/api/parent/ai/queue/:id/approve', { preHandler: parentOnly }, async (req, reply) => {
  const row = db.prepare('SELECT * FROM ai_queue WHERE id = ?').get(req.params.id) as any;
  if (!row) return reply.code(404).send({ error: 'Soru bulunamadı.' });
  db.prepare(`
    INSERT INTO questions (id, skill, grade, difficulty, type, prompt, display, image, emoji, visual_json, choices_json, answer_json, explanation, syllables, tags_json, source, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, ?, ?, ?, NULL, 'ai', ?)
  `).run(
    row.id, row.skill, row.grade, row.difficulty, row.type, row.prompt, row.display, row.image, row.emoji,
    row.choices_json, row.answer_json, row.explanation, row.syllables, row.created_at,
  );
  db.prepare('DELETE FROM ai_queue WHERE id = ?').run(req.params.id);
  return { ok: true };
});

app.delete<{ Params: { id: string } }>('/api/parent/ai/queue/:id', { preHandler: parentOnly }, async (req) => {
  db.prepare('DELETE FROM ai_queue WHERE id = ?').run(req.params.id);
  return { ok: true };
});

// Dynamic Child Profile Create / Delete
app.post<{ Body: { name: string; grade: number; color?: string } }>('/api/parent/profiles', { preHandler: parentOnly }, async (req, reply) => {
  if (!req.body.name?.trim()) return reply.code(400).send({ error: 'İsim gerekli.' });
  return createChildProfile(req.body.name, Number(req.body.grade) || 1, req.body.color || '#ff7eb6', reqFamilyId(req));
});

app.delete<{ Params: { id: string } }>('/api/parent/profiles/:id', { preHandler: parentOnly }, async (req) => {
  db.prepare('DELETE FROM profiles WHERE id = ? AND family_id = ?').run(req.params.id, reqFamilyId(req));
  return { ok: true };
});

app.put<{ Params: { id: string }; Body: { pin: string[] | null } }>(
  '/api/parent/profiles/:id/pin',
  { preHandler: parentOnly },
  async (req, reply) => {
    const pin = req.body?.pin;
    if (!pin || pin.length === 0) {
      db.prepare('UPDATE profiles SET kid_pin = NULL WHERE id = ?').run(req.params.id);
      return { ok: true, hasKidPin: false };
    }
    if (!Array.isArray(pin) || pin.length < 3 || pin.length > 4) {
      return reply.code(400).send({ error: 'Resimli şifre 3 veya 4 emoji olmalı.' });
    }
    db.prepare('UPDATE profiles SET kid_pin = ? WHERE id = ?').run(hashPassword(pin.join(',')), req.params.id);
    return { ok: true, hasKidPin: true };
  },
);

// Daily Habits
app.post<{ Body: { profileId: string; habitId: string } }>('/api/habits/complete', async (req, reply) => {
  const { profileId, habitId } = req.body;
  const habit = db.prepare('SELECT * FROM habits WHERE id = ? AND active = 1').get(habitId) as any;
  if (!habit) return reply.code(404).send({ error: 'Alışkanlık bulunamadı.' });
  const today = new Date().toISOString().slice(0, 10);
  const target = Math.max(1, habit.daily_target ?? 1);
  const existing = db.prepare('SELECT count FROM habit_logs WHERE profile_id = ? AND habit_id = ? AND date = ?').get(profileId, habitId, today) as { count: number } | undefined;
  const currentCount = existing?.count ?? 0;
  if (currentCount >= target) return reply.code(400).send({ error: 'Bu alışkanlığı bugün zaten tamamladın!' });

  const now = new Date().toISOString();
  if (existing) {
    db.prepare('UPDATE habit_logs SET count = count + 1, completed_at = ? WHERE profile_id = ? AND habit_id = ? AND date = ?').run(now, profileId, habitId, today);
  } else {
    db.prepare('INSERT INTO habit_logs (profile_id, habit_id, date, count, completed_at) VALUES (?, ?, ?, 1, ?)').run(profileId, habitId, today, now);
  }
  db.prepare('UPDATE profiles SET habit_stars = habit_stars + ?, xp = xp + ? WHERE id = ?').run(habit.puan, habit.puan, profileId);
  const fg = getFamilyGoal();
  fg.current += habit.puan;
  setSetting(db, 'familyGoal', JSON.stringify(fg));

  const petRes = awardPetProgress(profileId, 25, 10, 15);
  return { state: getProfileState(profileId), awardedPuan: habit.puan, awardedStars: habit.puan, awardedPetXp: petRes.awardedPetXp };
});

app.get('/api/parent/habits', { preHandler: parentOnly }, async (req) => {
  return (db.prepare('SELECT * FROM habits WHERE family_id = ? ORDER BY created_at ASC').all(reqFamilyId(req)) as any[]).map(rowToHabit);
});

app.post<{ Body: Partial<Habit> & { title: string; puan: number } }>('/api/parent/habits', { preHandler: parentOnly }, async (req) => {
  const familyId = reqFamilyId(req);
  const id = req.body.id || `habit-${crypto.randomBytes(3).toString('hex')}`;
  const now = new Date().toISOString();
  const dailyTarget = Math.max(1, Math.round(req.body.dailyTarget ?? 1));
  db.prepare(`
    INSERT INTO habits (id, family_id, title, emoji, puan, daily_target, active, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET title = excluded.title, emoji = excluded.emoji, puan = excluded.puan, daily_target = excluded.daily_target, active = excluded.active
    WHERE habits.family_id = excluded.family_id
  `).run(id, familyId, req.body.title.trim(), req.body.emoji || '✨', Math.max(5, Math.round(req.body.puan)), dailyTarget, req.body.active === false ? 0 : 1, now);
  return { id };
});

app.delete<{ Params: { id: string } }>('/api/parent/habits/:id', { preHandler: parentOnly }, async (req) => {
  db.prepare('DELETE FROM habits WHERE id = ? AND family_id = ?').run(req.params.id, reqFamilyId(req));
  return { ok: true };
});

app.get<{ Querystring: { date?: string } }>('/api/parent/habit-logs', { preHandler: parentOnly }, async (req) => {
  const date = req.query.date && /^\d{4}-\d{2}-\d{2}$/.test(req.query.date)
    ? req.query.date
    : new Date().toISOString().slice(0, 10);
  const rows = db.prepare('SELECT profile_id, habit_id, count FROM habit_logs WHERE date = ?').all(date) as {
    profile_id: string;
    habit_id: string;
    count: number;
  }[];
  const logs: Record<string, Record<string, number>> = {};
  for (const r of rows) {
    if (!logs[r.profile_id]) logs[r.profile_id] = {};
    logs[r.profile_id][r.habit_id] = r.count ?? 1;
  }
  return { date, logs };
});

app.put<{ Body: { profileId: string; habitId: string; date?: string; count: number } }>(
  '/api/parent/habit-logs',
  { preHandler: parentOnly },
  async (req, reply) => {
    const { profileId, habitId, count } = req.body;
    const date = req.body.date && /^\d{4}-\d{2}-\d{2}$/.test(req.body.date)
      ? req.body.date
      : new Date().toISOString().slice(0, 10);
    const habit = db.prepare('SELECT * FROM habits WHERE id = ?').get(habitId) as any;
    if (!habit) return reply.code(404).send({ error: 'Alışkanlık bulunamadı.' });

    const target = Math.max(1, habit.daily_target ?? 1);
    const newCount = Math.max(0, Math.min(target, Math.round(Number(count) || 0)));
    const existing = db.prepare('SELECT count FROM habit_logs WHERE profile_id = ? AND habit_id = ? AND date = ?').get(profileId, habitId, date) as { count: number } | undefined;
    const oldCount = existing?.count ?? 0;
    const delta = newCount - oldCount;
    const now = new Date().toISOString();

    if (newCount === 0) {
      db.prepare('DELETE FROM habit_logs WHERE profile_id = ? AND habit_id = ? AND date = ?').run(profileId, habitId, date);
    } else if (existing) {
      db.prepare('UPDATE habit_logs SET count = ?, completed_at = ? WHERE profile_id = ? AND habit_id = ? AND date = ?').run(newCount, now, profileId, habitId, date);
    } else {
      db.prepare('INSERT INTO habit_logs (profile_id, habit_id, date, count, completed_at) VALUES (?, ?, ?, ?, ?)').run(profileId, habitId, date, newCount, now);
    }

    const deltaStars = delta * (habit.puan ?? 0);
    if (deltaStars !== 0) {
      db.prepare('UPDATE profiles SET habit_stars = MAX(0, habit_stars + ?), xp = MAX(0, xp + ?) WHERE id = ?').run(deltaStars, deltaStars, profileId);
      const fg = getFamilyGoal();
      fg.current = Math.max(0, fg.current + deltaStars);
      setSetting(db, 'familyGoal', JSON.stringify(fg));
    }

    return { ok: true, count: newCount, deltaStars };
  },
);

// School & Deneme Exam Awards (100/all right -> +100 ⭐ for school test, +500 ⭐ for Deneme)
app.get('/api/parent/school-awards', { preHandler: parentOnly }, async () => {
  return db.prepare(`
    SELECT a.id, a.profile_id AS profileId, p.name AS profileName, a.title, a.kind, a.stars, a.created_at AS createdAt
    FROM school_exam_awards a
    JOIN profiles p ON p.id = a.profile_id
    ORDER BY a.created_at DESC
    LIMIT 50
  `).all();
});

app.post<{ Body: { profileId: string; title: string; kind: 'school' | 'deneme'; stars?: number } }>(
  '/api/parent/school-awards',
  { preHandler: parentOnly },
  async (req, reply) => {
    const { profileId, title, kind } = req.body ?? {};
    if (!profileId || !title?.trim()) {
      return reply.code(400).send({ error: 'Çocuk ve sınav adı gerekli.' });
    }
    const normKind: 'school' | 'deneme' = kind === 'deneme' ? 'deneme' : 'school';
    const defaultStars = normKind === 'deneme' ? 500 : 100;
    const stars = Math.max(1, Math.round(Number(req.body.stars) || defaultStars));
    const id = `sa-${Date.now().toString(36)}-${crypto.randomBytes(2).toString('hex')}`;
    const now = new Date().toISOString();

    db.prepare(`
      INSERT INTO school_exam_awards (id, profile_id, title, kind, stars, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(id, profileId, title.trim(), normKind, stars, now);
    db.prepare('UPDATE profiles SET habit_stars = habit_stars + ?, xp = xp + ? WHERE id = ?').run(stars, stars, profileId);
    const fg = getFamilyGoal();
    fg.current += stars;
    setSetting(db, 'familyGoal', JSON.stringify(fg));

    return { id, stars };
  },
);

app.delete<{ Params: { id: string } }>('/api/parent/school-awards/:id', { preHandler: parentOnly }, async (req, reply) => {
  const row = db.prepare('SELECT * FROM school_exam_awards WHERE id = ?').get(req.params.id) as any;
  if (!row) return reply.code(404).send({ error: 'Kayıt bulunamadı.' });
  db.prepare('DELETE FROM school_exam_awards WHERE id = ?').run(req.params.id);
  db.prepare('UPDATE profiles SET habit_stars = MAX(0, habit_stars - ?), xp = MAX(0, xp - ?) WHERE id = ?').run(
    row.stars ?? 0,
    row.stars ?? 0,
    row.profile_id,
  );
  const fg = getFamilyGoal();
  fg.current = Math.max(0, fg.current - (row.stars ?? 0));
  setSetting(db, 'familyGoal', JSON.stringify(fg));
  return { ok: true };
});

// Books (5 puan per page + 200 puan on book completion)
app.post<{ Body: { profileId: string; title: string; totalPages: number; emoji?: string } }>('/api/books', async (req, reply) => {
  const { profileId, title, totalPages, emoji } = req.body;
  if (!title?.trim()) return reply.code(400).send({ error: 'Kitap adı gerekli.' });
  const pages = Math.max(1, Math.min(5000, Math.round(totalPages || 1)));
  const id = `book-${Date.now().toString(36)}-${crypto.randomBytes(2).toString('hex')}`;
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO books (id, profile_id, title, emoji, total_pages, current_page, completed_count, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, 0, 0, ?, ?)
  `).run(id, profileId, title.trim(), emoji || '📚', pages, now, now);
  return { state: getProfileState(profileId), bookId: id };
});

app.post<{ Params: { id: string }; Body: { profileId: string; pages: number } }>('/api/books/:id/read', async (req, reply) => {
  const { profileId, pages } = req.body;
  const book = db.prepare('SELECT * FROM books WHERE id = ? AND profile_id = ?').get(req.params.id, profileId) as any;
  if (!book) return reply.code(404).send({ error: 'Kitap bulunamadı.' });
  const remaining = Math.max(0, book.total_pages - book.current_page);
  if (remaining === 0) return reply.code(400).send({ error: 'Bu kitap zaten bitti! Tekrar okumak için baştan başlatabilirsin.' });
  const pagesRead = Math.max(1, Math.min(remaining, Math.round(pages || 1)));
  const nextPage = book.current_page + pagesRead;
  const finishedBook = nextPage >= book.total_pages;
  const awardedPuan = pagesRead * 5 + (finishedBook ? 200 : 0);
  const now = new Date().toISOString();

  db.prepare(`
    UPDATE books SET current_page = ?, completed_count = completed_count + ?, updated_at = ? WHERE id = ?
  `).run(nextPage, finishedBook ? 1 : 0, now, book.id);
  db.prepare('UPDATE profiles SET puan = puan + ?, xp = xp + ? WHERE id = ?').run(awardedPuan, awardedPuan, profileId);
  const fg = getFamilyGoal();
  fg.current += awardedPuan;
  setSetting(db, 'familyGoal', JSON.stringify(fg));

  awardPetProgress(profileId, 5 + (finishedBook ? 25 : 0), 5, 10);
  return { state: getProfileState(profileId), awardedPuan, pagesRead, finishedBook };
});

// ================= Pet Companion Routes =================

app.post<{ Body: { profileId: string; species: PetSpecies; name?: string } }>('/api/pet/adopt', async (req, reply) => {
  const { profileId, species, name } = req.body ?? {};
  if (!PET_SPECIES.some((s) => s.id === species)) {
    return reply.code(400).send({ error: 'Geçersiz evcil dost türü.' });
  }
  const row = db.prepare('SELECT puan, settings_json FROM profiles WHERE id = ?').get(profileId) as { puan: number; settings_json: string } | undefined;
  if (!row) return reply.code(404).send({ error: 'Profil bulunamadı.' });

  const settings = JSON.parse(row.settings_json) as ProfileSettings;
  if (settings.pet?.pets?.[species]) {
    settings.pet.activeSpecies = species;
    db.prepare('UPDATE profiles SET settings_json = ? WHERE id = ?').run(JSON.stringify(settings), profileId);
    return { state: getProfileState(profileId), cost: 0, alreadyOwned: true };
  }

  const cost = adoptCostFor(settings.pet);
  if (row.puan < cost) {
    return reply.code(400).send({ error: `Yeni yumurta sahiplenmek için ${cost} 🪙 gerekiyor.` });
  }

  const bonusXp = !settings.pet ? (settings.pendingPetXp ?? 0) : 0;
  const nextPet = defaultPetCompanion(species, name, bonusXp);
  settings.pet = {
    activeSpecies: species,
    pets: { ...(settings.pet?.pets ?? {}), [species]: nextPet },
    lastFreeTreatDate: settings.pet?.lastFreeTreatDate,
    dailyCuddleDate: settings.pet?.dailyCuddleDate,
    dailyCuddles: settings.pet?.dailyCuddles,
    dailyPlayDate: settings.pet?.dailyPlayDate,
  };
  settings.pendingPetXp = 0;

  db.prepare('UPDATE profiles SET puan = puan - ?, settings_json = ? WHERE id = ?').run(cost, JSON.stringify(settings), profileId);
  return { state: getProfileState(profileId), cost, alreadyOwned: false };
});

app.post<{ Body: { profileId: string; species: PetSpecies } }>('/api/pet/select', async (req, reply) => {
  const { profileId, species } = req.body ?? {};
  const row = db.prepare('SELECT settings_json FROM profiles WHERE id = ?').get(profileId) as { settings_json: string } | undefined;
  if (!row) return reply.code(404).send({ error: 'Profil bulunamadı.' });
  const settings = JSON.parse(row.settings_json) as ProfileSettings;
  if (!settings.pet?.pets?.[species]) {
    return reply.code(400).send({ error: 'Bu dost henüz sahiplenilmemiş.' });
  }
  settings.pet.activeSpecies = species;
  db.prepare('UPDATE profiles SET settings_json = ? WHERE id = ?').run(JSON.stringify(settings), profileId);
  return { state: getProfileState(profileId) };
});

app.post<{ Body: { profileId: string; species: PetSpecies } }>('/api/pet/swap-species', async (req, reply) => {
  const { profileId, species } = req.body ?? {};
  if (!PET_SPECIES.some((s) => s.id === species)) {
    return reply.code(400).send({ error: 'Geçersiz evcil dost türü.' });
  }
  const row = db.prepare('SELECT settings_json FROM profiles WHERE id = ?').get(profileId) as { settings_json: string } | undefined;
  if (!row) return reply.code(404).send({ error: 'Profil bulunamadı.' });
  const settings = JSON.parse(row.settings_json) as ProfileSettings;
  if (!settings.pet) {
    return reply.code(400).send({ error: 'Önce bir yumurta seçmelisin!' });
  }

  // If already owned, simply switch to it
  if (settings.pet.pets[species]) {
    settings.pet.activeSpecies = species;
    db.prepare('UPDATE profiles SET settings_json = ? WHERE id = ?').run(JSON.stringify(settings), profileId);
    return { state: getProfileState(profileId), swapped: false };
  }

  const oldSpecies = settings.pet.activeSpecies;
  const oldPet = settings.pet.pets[oldSpecies] ?? Object.values(settings.pet.pets)[0];
  if (!oldPet) {
    return reply.code(400).send({ error: 'Değiştirilecek yumurta bulunamadı.' });
  }
  const oldDef = getSpeciesDef(oldPet.species);
  const newDef = getSpeciesDef(species);
  const nextName = oldPet.name === oldDef.name ? newDef.name : oldPet.name;

  delete settings.pet.pets[oldPet.species];
  settings.pet.pets[species] = {
    ...oldPet,
    species,
    name: nextName,
  };
  settings.pet.activeSpecies = species;
  db.prepare('UPDATE profiles SET settings_json = ? WHERE id = ?').run(JSON.stringify(settings), profileId);
  return { state: getProfileState(profileId), swapped: true };
});

app.post<{ Body: { profileId: string; action: 'free_treat' | 'feed' | 'cuddle' | 'play' } }>('/api/pet/care', async (req, reply) => {
  const { profileId, action } = req.body ?? {};
  const row = db.prepare('SELECT puan, settings_json FROM profiles WHERE id = ?').get(profileId) as { puan: number; settings_json: string } | undefined;
  if (!row) return reply.code(404).send({ error: 'Profil bulunamadı.' });
  const settings = JSON.parse(row.settings_json) as ProfileSettings;
  const active = getActivePet(settings.pet);
  if (!active || !settings.pet) {
    return reply.code(400).send({ error: 'Önce bir yumurta seçmelisin!' });
  }

  const today = new Date().toISOString().slice(0, 10);
  const prevStage = petStageForXp(active.xp);
  let cost = 0;
  let deltaXp = 0;
  let message = '';

  if (action === 'free_treat') {
    if (settings.pet.lastFreeTreatDate === today) {
      return reply.code(400).send({ error: 'Bugünkü ücretsiz mamanı zaten verdin! Yarın tekrar alabilirsin.' });
    }
    settings.pet.lastFreeTreatDate = today;
    deltaXp = 20;
    active.hunger = Math.min(100, (active.hunger ?? 80) + 25);
    active.happiness = Math.min(100, (active.happiness ?? 80) + 15);
    message = `${active.name} ücretsiz mamasına bayıldı! +20 XP 🍎`;
  } else if (action === 'feed') {
    cost = PET_FEED_COST;
    if (row.puan < cost) {
      return reply.code(400).send({ error: `Yıldız Çileği için ${cost} 🪙 gerekiyor.` });
    }
    deltaXp = 30;
    active.hunger = Math.min(100, (active.hunger ?? 80) + 35);
    active.happiness = Math.min(100, (active.happiness ?? 80) + 20);
    message = `Nefis Yıldız Çileği! ${active.name} çok güçlendi! +30 XP 🍓`;
  } else if (action === 'cuddle') {
    const usedToday = settings.pet.dailyCuddleDate === today ? (settings.pet.dailyCuddles ?? 0) : 0;
    const giveXp = usedToday < 3;
    settings.pet.dailyCuddleDate = today;
    settings.pet.dailyCuddles = usedToday + 1;
    deltaXp = giveXp ? 6 : 0;
    active.happiness = Math.min(100, (active.happiness ?? 80) + 12);
    const quoteList = getSpeciesDef(active.species).quotes;
    const quote = quoteList[usedToday % quoteList.length];
    message = giveXp ? `${quote} (+6 XP 💕)` : `${quote} 💕`;
  } else if (action === 'play') {
    const playedToday = settings.pet.dailyPlayDate === today;
    settings.pet.dailyPlayDate = today;
    deltaXp = playedToday ? 0 : 15;
    active.hunger = Math.max(20, (active.hunger ?? 80) - 5);
    active.happiness = Math.min(100, (active.happiness ?? 80) + 25);
    message = playedToday ? `${active.name} zıp zıp oynadı! 🎾` : `${active.name} oyunla çok eğlendi! +15 XP 🎾`;
  } else {
    return reply.code(400).send({ error: 'Geçersiz bakım işlemi.' });
  }

  active.xp += deltaXp;
  const careStreak = touchPetCareStreak(settings.pet, today);
  settings.pet.pets[active.species] = active;
  const newStage = petStageForXp(active.xp);
  const evolved = newStage > prevStage;
  const stageName = getSpeciesDef(active.species).stageNames[newStage - 1];

  db.prepare('UPDATE profiles SET puan = puan - ?, settings_json = ? WHERE id = ?').run(cost, JSON.stringify(settings), profileId);
  return { state: getProfileState(profileId), cost, deltaXp, evolved, prevStage, newStage, stageName, careStreak, message };
});

app.put<{ Body: { profileId: string; name?: string; accessory?: PetAccessory; habitat?: PetHabitat } }>('/api/pet/customize', async (req, reply) => {
  const { profileId, name, accessory, habitat } = req.body ?? {};
  const row = db.prepare('SELECT settings_json FROM profiles WHERE id = ?').get(profileId) as { settings_json: string } | undefined;
  if (!row) return reply.code(404).send({ error: 'Profil bulunamadı.' });
  const settings = JSON.parse(row.settings_json) as ProfileSettings;
  const active = getActivePet(settings.pet);
  if (!active || !settings.pet) {
    return reply.code(400).send({ error: 'Önce bir yumurta seçmelisin!' });
  }

  const stage = petStageForXp(active.xp);
  if (name !== undefined && name.trim()) {
    active.name = name.trim().slice(0, 24);
  }
  if (accessory !== undefined) {
    const acc = PET_ACCESSORIES.find((a) => a.id === accessory);
    if (!acc) return reply.code(400).send({ error: 'Geçersiz aksesuar.' });
    if (stage < acc.minStage) return reply.code(400).send({ error: `Bu aksesuar ${acc.minStage}. aşamada açılır.` });
    active.accessory = accessory;
  }
  if (habitat !== undefined) {
    if (!PET_HABITATS.some((h) => h.id === habitat)) return reply.code(400).send({ error: 'Geçersiz yaşam alanı.' });
    active.habitat = habitat;
  }

  settings.pet.pets[active.species] = active;
  db.prepare('UPDATE profiles SET settings_json = ? WHERE id = ?').run(JSON.stringify(settings), profileId);
  return { state: getProfileState(profileId) };
});

app.get<{ Params: { profileId: string } }>('/api/pet/daily-quest/:profileId', async (req, reply) => {
  const { profileId } = req.params;
  const row = db.prepare('SELECT id, grade, settings_json FROM profiles WHERE id = ?').get(profileId) as
    | { id: string; grade: number; settings_json: string }
    | undefined;
  if (!row) return reply.code(404).send({ error: 'Profil bulunamadı.' });

  const settings = JSON.parse(row.settings_json) as ProfileSettings;
  const today = new Date().toISOString().slice(0, 10);
  const alreadyDoneToday = settings.pet?.lastDailyFeedQuestDate === today;

  const skillSubjectMap = new Map(SKILLS.map((s) => [s.id, s.subject]));
  const seenIds = new Set<string>();
  const seenSigs = new Set<string>();

  const mathItems: PetQuestItem[] = [];
  const turkceItems: PetQuestItem[] = [];

  // 1. Pull up to 2 past mistakes (prefer 1 Math + 1 Türkçe, self-checkable only)
  const mistakeRows = db
    .prepare('SELECT id, skill, question_json FROM mistakes WHERE profile_id = ? AND resolved_at IS NULL ORDER BY wrong_count DESC, last_wrong_at DESC LIMIT 20')
    .all(profileId) as { id: string; skill: string; question_json: string }[];

  for (const m of mistakeRows) {
    if (mathItems.length + turkceItems.length >= 2) break;
    const subj = skillSubjectMap.get(m.skill);
    if (subj !== 'math' && subj !== 'turkce') continue;
    let q: Question;
    try {
      q = JSON.parse(m.question_json) as Question;
    } catch {
      continue;
    }
    if (!q || q.type === 'read_aloud') continue;
    const sig = signature(q);
    if (seenIds.has(q.id) || seenSigs.has(sig)) continue;
    if (subj === 'math' && mathItems.length < 2) {
      // If we already have 1 math mistake, leave room for a turkce mistake unless none exist
      if (mathItems.length === 1 && turkceItems.length === 0) continue;
      mathItems.push({ question: q, subject: 'math', fromMistake: true, mistakeId: m.id });
      seenIds.add(q.id);
      seenSigs.add(sig);
    } else if (subj === 'turkce' && turkceItems.length < 2) {
      if (turkceItems.length === 1 && mathItems.length === 0) continue;
      turkceItems.push({ question: q, subject: 'turkce', fromMistake: true, mistakeId: m.id });
      seenIds.add(q.id);
      seenSigs.add(sig);
    }
  }

  // Helper to generate or draw a fresh question at the child's mastery level
  const pickFresh = (skillPool: string[]): Question | null => {
    const shuffled = [...skillPool].sort(() => Math.random() - 0.5);
    for (const sk of shuffled) {
      const mRow = db.prepare('SELECT level, override FROM mastery WHERE profile_id = ? AND skill = ?').get(profileId, sk) as
        | { level: number; override: number | null }
        | undefined;
      const lvl = startLevel(mRow?.level, mRow?.override) as Level;
      if (hasGenerator(sk)) {
        const combined = new Set([...seenIds, ...seenSigs]);
        const q = generate(sk, lvl, combined);
        seenIds.add(q.id);
        seenSigs.add(signature(q));
        return q;
      }
      const bankRows = db.prepare('SELECT * FROM questions WHERE skill = ?').all(sk) as any[];
      const unseen = bankRows.filter((r) => !seenIds.has(r.id));
      const pool = unseen.length > 0 ? unseen : bankRows;
      if (pool.length > 0) {
        pool.sort((a, b) => Math.abs(a.difficulty - lvl) - Math.abs(b.difficulty - lvl));
        const bestDist = Math.abs(pool[0].difficulty - lvl);
        const cands = pool.filter((r) => Math.abs(r.difficulty - lvl) === bestDist);
        const picked = cands[Math.floor(Math.random() * cands.length)];
        const q = rowToQuestion(picked);
        seenIds.add(q.id);
        seenSigs.add(signature(q));
        return q;
      }
    }
    return null;
  };

  const mathSkills = row.grade <= 1 ? ['m1.add', 'm1.sub'] : ['m4.mul', 'm4.div', 'm4.frac', 'm4.geo'];
  const turkceSkills = row.grade <= 1 ? ['t1.object'] : ['t4.sentence', 't4.synonym'];

  while (mathItems.length < 2) {
    const q = pickFresh(mathSkills);
    if (!q) break;
    mathItems.push({ question: q, subject: 'math', fromMistake: false });
  }
  while (turkceItems.length < 2) {
    const q = pickFresh(turkceSkills);
    if (!q) break;
    turkceItems.push({ question: q, subject: 'turkce', fromMistake: false });
  }
  // Fallback if bank-based turkce (grade 1 in minimal test DB) had < 2 items
  while (mathItems.length + turkceItems.length < 4) {
    const q = pickFresh(mathSkills);
    if (!q) break;
    mathItems.push({ question: q, subject: 'math', fromMistake: false });
  }

  // Interleave Math & Türkçe for variety
  const items: PetQuestItem[] = [];
  const maxLen = Math.max(mathItems.length, turkceItems.length);
  for (let i = 0; i < maxLen; i++) {
    if (mathItems[i]) items.push(mathItems[i]);
    if (turkceItems[i]) items.push(turkceItems[i]);
  }

  const quest: PetDailyQuest = {
    alreadyDoneToday,
    totalCount: items.length,
    mistakeCountIncluded: items.filter((i) => i.fromMistake).length,
    items,
  };
  return quest;
});

app.post<{
  Body: { profileId: string; correctCount: number; totalCount: number; resolvedMistakeIds?: string[] };
}>('/api/pet/daily-quest/complete', async (req, reply) => {
  const { profileId, correctCount = 0, totalCount = 4, resolvedMistakeIds = [] } = req.body ?? {};
  const row = db.prepare('SELECT id, settings_json FROM profiles WHERE id = ?').get(profileId) as
    | { id: string; settings_json: string }
    | undefined;
  if (!row) return reply.code(404).send({ error: 'Profil bulunamadı.' });

  const now = new Date().toISOString();
  const today = now.slice(0, 10);

  // Resolve any mistakes rescued during the pet feeding quest
  let resolvedMistakes = 0;
  for (const mId of resolvedMistakeIds) {
    if (!mId) continue;
    const upd = db
      .prepare('UPDATE mistakes SET resolved_at = ? WHERE id = ? AND profile_id = ? AND resolved_at IS NULL')
      .run(now, mId, profileId);
    if (upd.changes > 0) resolvedMistakes++;
  }

  const settings = JSON.parse(row.settings_json) as ProfileSettings;
  const active = getActivePet(settings.pet);
  const alreadyDoneToday = settings.pet?.lastDailyFeedQuestDate === today;
  const clampedCorrect = Math.max(0, Math.min(Math.max(1, totalCount), Math.round(correctCount)));

  const awardedPetXp = alreadyDoneToday
    ? Math.max(5, clampedCorrect * 4)
    : 15 + clampedCorrect * 10;
  const awardedPuan = (alreadyDoneToday ? Math.max(5, clampedCorrect * 3) : 20 + clampedCorrect * 5) + resolvedMistakes * 10;

  let prevStage = 1;
  let newStage = 1;
  let evolved = false;
  let stageName = '';
  let careStreak = settings.pet?.careStreak ?? 0;

  if (active && settings.pet) {
    prevStage = petStageForXp(active.xp);
    active.xp += awardedPetXp;
    active.hunger = 100;
    active.happiness = 100;
    settings.pet.lastDailyFeedQuestDate = today;
    careStreak = touchPetCareStreak(settings.pet, today);
    settings.pet.pets[active.species] = active;
    newStage = petStageForXp(active.xp);
    evolved = newStage > prevStage;
    stageName = getSpeciesDef(active.species).stageNames[newStage - 1];
  } else {
    settings.pendingPetXp = (settings.pendingPetXp ?? 0) + awardedPetXp;
  }

  db.prepare('UPDATE profiles SET puan = puan + ?, xp = xp + ?, settings_json = ? WHERE id = ?').run(
    awardedPuan,
    awardedPuan,
    JSON.stringify(settings),
    profileId,
  );
  const fg = getFamilyGoal();
  fg.current += awardedPuan;
  setSetting(db, 'familyGoal', JSON.stringify(fg));

  return {
    state: getProfileState(profileId),
    awardedPuan,
    awardedPetXp,
    resolvedMistakes,
    evolved,
    prevStage,
    newStage,
    stageName,
    careStreak,
    alreadyDoneToday,
  };
});

app.post<{ Params: { id: string }; Body: { profileId: string } }>('/api/books/:id/restart', async (req, reply) => {
  const res = db.prepare('UPDATE books SET current_page = 0, updated_at = ? WHERE id = ? AND profile_id = ?').run(
    new Date().toISOString(),
    req.params.id,
    req.body.profileId,
  );
  if (res.changes === 0) return reply.code(404).send({ error: 'Kitap bulunamadı.' });
  return { state: getProfileState(req.body.profileId) };
});

app.delete<{ Params: { id: string }; Body: { profileId: string } }>('/api/books/:id', async (req) => {
  db.prepare('DELETE FROM books WHERE id = ? AND profile_id = ?').run(req.params.id, req.body.profileId);
  return { state: getProfileState(req.body.profileId) };
});

// Full Backup & Restore (ZIP of levelup.db + media/)
function collectDirFiles(dir: string, prefix: string, out: Record<string, Uint8Array>) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    const rel = `${prefix}/${entry.name}`;
    if (entry.isDirectory()) collectDirFiles(full, rel, out);
    else out[rel] = new Uint8Array(fs.readFileSync(full));
  }
}

app.get('/api/parent/backup', { preHandler: parentOnly }, async (_req, reply) => {
  db.exec('PRAGMA wal_checkpoint(TRUNCATE);');
  const files: Record<string, Uint8Array> = {
    'levelup.db': new Uint8Array(fs.readFileSync(DB_PATH)),
  };
  collectDirFiles(MEDIA_DIR, 'media', files);
  const zipped = zipSync(files, { level: 6 });
  const date = new Date().toISOString().slice(0, 10);
  reply
    .header('Content-Type', 'application/zip')
    .header('Content-Disposition', `attachment; filename="bilgi-ormani-yedek-${date}.zip"`);
  return Buffer.from(zipped);
});

app.post('/api/parent/restore', async (req, reply) => {
  const needsSetup = !getSetting(db, 'parentPasswordHash');
  if (!needsSetup) {
    const auth = req.headers.authorization;
    const token = auth?.startsWith('Bearer ') ? auth.slice(7).trim() : (req.headers['x-parent-token'] as string | undefined);
    if (!verifyParentToken(token, tokenSecret)) {
      return reply.code(401).send({ error: 'Ebeveyn doğrulaması gerekli.' });
    }
  }
  const file = await req.file();
  if (!file) return reply.code(400).send({ error: 'Yedek dosyası (.zip) seçilmedi.' });
  const buf = await file.toBuffer();
  const entries = unzipSync(new Uint8Array(buf));
  const dbBytes = entries['levelup.db'];
  if (!dbBytes) return reply.code(400).send({ error: 'Geçersiz yedek: levelup.db bulunamadı.' });

  db.close();
  try {
    for (const suffix of ['', '-wal', '-shm']) {
      if (fs.existsSync(DB_PATH + suffix)) fs.rmSync(DB_PATH + suffix, { force: true });
    }
    fs.writeFileSync(DB_PATH, dbBytes);
    for (const [entryName, data] of Object.entries(entries)) {
      if (!entryName.startsWith('media/') || entryName.endsWith('/')) continue;
      const rel = entryName.slice('media/'.length).replace(/\.\./g, '');
      const dest = path.join(MEDIA_DIR, rel);
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.writeFileSync(dest, data);
    }
  } finally {
    db = openDb();
    seedIfNeeded(db);
    tokenSecret = getSetting(db, 'tokenSecret')!;
  }
  return { ok: true };
});

// Friendly direct links for KVKK / Guest Trial (Google Play & SEO)
app.get('/kvkk', async (_req, reply) => reply.redirect('/#/kvkk'));
app.get('/gizlilik', async (_req, reply) => reply.redirect('/#/kvkk'));
app.get('/deneme', async (_req, reply) => reply.redirect('/#/deneme'));
app.get('/ucretsiz-dene', async (_req, reply) => reply.redirect('/#/deneme'));

// Serve built web app if present
const WEB_DIST = path.resolve(process.cwd(), 'web', 'dist');
if (fs.existsSync(WEB_DIST)) {
  await app.register(fastifyStatic, { root: WEB_DIST, prefix: '/' });
  app.setNotFoundHandler((req, reply) => {
    if (req.url.startsWith('/api/') || req.url.startsWith('/media/')) {
      return reply.code(404).send({ error: 'Not found' });
    }
    return reply.sendFile('index.html', WEB_DIST);
  });
}

const PORT = Number(process.env.PORT || 8080);
const HOST = process.env.HOST || '0.0.0.0';
await app.listen({ port: PORT, host: HOST });

const lanIps = Object.values(os.networkInterfaces())
  .flat()
  .filter((n): n is os.NetworkInterfaceInfo => Boolean(n && n.family === 'IPv4' && !n.internal))
  .map((n) => n.address);

console.log(`Bilgi Ormanı hazır!`);
console.log(`  Bu bilgisayar: http://localhost:${PORT}`);
for (const ip of lanIps) console.log(`  Ev ağı (tablet/telefon): http://${ip}:${PORT}`);
