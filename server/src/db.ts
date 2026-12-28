import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

export const DATA_DIR = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : path.resolve(process.cwd(), 'data');
export const MEDIA_DIR = path.join(DATA_DIR, 'media');
export const DB_PATH = path.join(DATA_DIR, 'levelup.db');

export function openDb(): DatabaseSync {
  fs.mkdirSync(MEDIA_DIR, { recursive: true });
  const db = new DatabaseSync(DB_PATH);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');

  db.exec(`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS families (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE,
      password_hash TEXT NOT NULL,
      display_name TEXT,
      kvkk_accepted_at TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS profiles (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      grade INTEGER NOT NULL,
      color TEXT NOT NULL,
      avatar_json TEXT NOT NULL,
      puan INTEGER NOT NULL DEFAULT 0,
      xp INTEGER NOT NULL DEFAULT 0,
      settings_json TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS mastery (
      profile_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      skill TEXT NOT NULL,
      level REAL NOT NULL DEFAULT 1,
      override INTEGER,
      attempts INTEGER NOT NULL DEFAULT 0,
      correct INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (profile_id, skill)
    );

    CREATE TABLE IF NOT EXISTS questions (
      id TEXT PRIMARY KEY,
      skill TEXT NOT NULL,
      grade INTEGER NOT NULL,
      difficulty INTEGER NOT NULL,
      type TEXT NOT NULL,
      prompt TEXT NOT NULL,
      display TEXT,
      image TEXT,
      emoji TEXT,
      visual_json TEXT,
      choices_json TEXT,
      answer_json TEXT,
      explanation TEXT,
      syllables TEXT,
      tags_json TEXT,
      source TEXT NOT NULL DEFAULT 'manual',
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_questions_skill_diff ON questions(skill, difficulty);

    CREATE TABLE IF NOT EXISTS exams (
      id TEXT PRIMARY KEY,
      profile_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      topic_id TEXT NOT NULL,
      subject TEXT NOT NULL,
      started_at TEXT NOT NULL,
      finished_at TEXT NOT NULL,
      question_count INTEGER NOT NULL,
      timed INTEGER NOT NULL,
      time_limit_sec INTEGER,
      time_used_sec INTEGER NOT NULL,
      correct INTEGER NOT NULL,
      almost INTEGER NOT NULL,
      wrong INTEGER NOT NULL,
      stars INTEGER NOT NULL,
      puan_earned INTEGER NOT NULL,
      answers_json TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_exams_profile_date ON exams(profile_id, finished_at DESC);

    CREATE TABLE IF NOT EXISTS owned_items (
      profile_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      item_id TEXT NOT NULL,
      acquired_at TEXT NOT NULL,
      PRIMARY KEY (profile_id, item_id)
    );

    CREATE TABLE IF NOT EXISTS earned_badges (
      profile_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      badge_id TEXT NOT NULL,
      earned_at TEXT NOT NULL,
      PRIMARY KEY (profile_id, badge_id)
    );

    CREATE TABLE IF NOT EXISTS prizes (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      emoji TEXT NOT NULL,
      cost INTEGER NOT NULL,
      active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS redemptions (
      id TEXT PRIMARY KEY,
      profile_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      prize_id TEXT NOT NULL,
      title TEXT NOT NULL,
      emoji TEXT NOT NULL,
      cost INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'requested',
      created_at TEXT NOT NULL,
      decided_at TEXT
    );

    CREATE TABLE IF NOT EXISTS mistakes (
      id TEXT PRIMARY KEY,
      profile_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      skill TEXT NOT NULL,
      question_json TEXT NOT NULL,
      wrong_count INTEGER NOT NULL DEFAULT 1,
      last_wrong_at TEXT NOT NULL,
      resolved_at TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_mistakes_profile ON mistakes(profile_id, resolved_at);

    CREATE TABLE IF NOT EXISTS owned_stickers (
      profile_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      sticker_id TEXT NOT NULL,
      count INTEGER NOT NULL DEFAULT 1,
      acquired_at TEXT NOT NULL,
      PRIMARY KEY (profile_id, sticker_id)
    );

    CREATE TABLE IF NOT EXISTS ai_queue (
      id TEXT PRIMARY KEY,
      skill TEXT NOT NULL,
      grade INTEGER NOT NULL,
      difficulty INTEGER NOT NULL,
      type TEXT NOT NULL,
      prompt TEXT NOT NULL,
      display TEXT,
      image TEXT,
      emoji TEXT,
      choices_json TEXT,
      answer_json TEXT,
      explanation TEXT,
      syllables TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS habits (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      emoji TEXT NOT NULL,
      puan INTEGER NOT NULL,
      daily_target INTEGER NOT NULL DEFAULT 1,
      active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS habit_logs (
      profile_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      habit_id TEXT NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
      date TEXT NOT NULL,
      count INTEGER NOT NULL DEFAULT 1,
      completed_at TEXT NOT NULL,
      PRIMARY KEY (profile_id, habit_id, date)
    );

    CREATE TABLE IF NOT EXISTS books (
      id TEXT PRIMARY KEY,
      profile_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      emoji TEXT NOT NULL DEFAULT '📚',
      total_pages INTEGER NOT NULL,
      current_page INTEGER NOT NULL DEFAULT 0,
      completed_count INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS school_exam_awards (
      id TEXT PRIMARY KEY,
      profile_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      kind TEXT NOT NULL,
      stars INTEGER NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  // Safe column migrations for profiles, habits, habit_logs, prizes, and redemptions
  const cols = (db.prepare('PRAGMA table_info(profiles)').all() as { name: string }[]).map((c) => c.name);
  if (!cols.includes('streak_days')) db.exec('ALTER TABLE profiles ADD COLUMN streak_days INTEGER NOT NULL DEFAULT 0;');
  if (!cols.includes('last_active_date')) db.exec('ALTER TABLE profiles ADD COLUMN last_active_date TEXT;');
  if (!cols.includes('daily_completed_date')) db.exec('ALTER TABLE profiles ADD COLUMN daily_completed_date TEXT;');
  if (!cols.includes('habit_stars')) db.exec('ALTER TABLE profiles ADD COLUMN habit_stars INTEGER NOT NULL DEFAULT 0;');
  if (!cols.includes('kid_pin')) db.exec('ALTER TABLE profiles ADD COLUMN kid_pin TEXT;');
  if (!cols.includes('family_id')) db.exec("ALTER TABLE profiles ADD COLUMN family_id TEXT NOT NULL DEFAULT 'default';");
  db.exec('CREATE INDEX IF NOT EXISTS idx_profiles_family ON profiles(family_id);');

  const habitCols = (db.prepare('PRAGMA table_info(habits)').all() as { name: string }[]).map((c) => c.name);
  if (!habitCols.includes('daily_target')) db.exec('ALTER TABLE habits ADD COLUMN daily_target INTEGER NOT NULL DEFAULT 1;');
  if (!habitCols.includes('family_id')) db.exec("ALTER TABLE habits ADD COLUMN family_id TEXT NOT NULL DEFAULT 'default';");
  db.exec('CREATE INDEX IF NOT EXISTS idx_habits_family ON habits(family_id);');

  const habitLogCols = (db.prepare('PRAGMA table_info(habit_logs)').all() as { name: string }[]).map((c) => c.name);
  if (!habitLogCols.includes('count')) db.exec('ALTER TABLE habit_logs ADD COLUMN count INTEGER NOT NULL DEFAULT 1;');

  const prizeCols = (db.prepare('PRAGMA table_info(prizes)').all() as { name: string }[]).map((c) => c.name);
  if (!prizeCols.includes('star_cost')) db.exec('ALTER TABLE prizes ADD COLUMN star_cost INTEGER NOT NULL DEFAULT 0;');
  if (!prizeCols.includes('family_id')) db.exec("ALTER TABLE prizes ADD COLUMN family_id TEXT NOT NULL DEFAULT 'default';");
  db.exec('CREATE INDEX IF NOT EXISTS idx_prizes_family ON prizes(family_id);');

  const redCols = (db.prepare('PRAGMA table_info(redemptions)').all() as { name: string }[]).map((c) => c.name);
  if (!redCols.includes('star_cost')) db.exec('ALTER TABLE redemptions ADD COLUMN star_cost INTEGER NOT NULL DEFAULT 0;');

  return db;
}

export function getSetting(db: DatabaseSync, key: string): string | undefined {
  const row = db.prepare('SELECT value FROM settings WHERE key = ?').get(key) as { value: string } | undefined;
  return row?.value;
}

export function setSetting(db: DatabaseSync, key: string, value: string): void {
  db.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').run(key, value);
}
