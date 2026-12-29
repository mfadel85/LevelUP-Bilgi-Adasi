import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

async function waitForServer(url: string, timeoutMs = 10_000): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // Server still starting
    }
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

test('server starts against temp DATA_DIR and enforces idempotent riddle rewards', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bilgi-ormani-test-'));
  const port = 18090 + Math.floor(Math.random() * 1000);
  const base = `http://127.0.0.1:${port}`;

  const child = spawn(process.execPath, ['server/src/index.ts'], {
    env: { ...process.env, PORT: String(port), HOST: '127.0.0.1', DATA_DIR: tmpDir },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  let stderr = '';
  child.stderr.on('data', (chunk) => { stderr += chunk.toString(); });

  try {
    await waitForServer(`${base}/api/health`);

    const health = await (await fetch(`${base}/api/health`)).json() as { ok: boolean; db?: string };
    assert.equal(health.ok, true);
    assert.equal(health.db, 'ok');

    const version = await (await fetch(`${base}/api/version`)).json() as { version: string };
    assert.ok(version.version.length > 0, 'version endpoint should return package version');

    const boot = await (await fetch(`${base}/api/bootstrap`)).json() as { needsSetup: boolean; profiles: Array<{ id: string }> };
    assert.equal(boot.needsSetup, true);
    assert.equal(boot.profiles.length, 0);

    const setupRes = await fetch(`${base}/api/setup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: 'test-parent-pass', children: [{ name: 'TestKid', grade: 4 }] }),
    });
    assert.equal(setupRes.status, 200);
    const { token: setupToken } = await setupRes.json() as { token: string };

    // Unauthenticated bootstrap must NOT leak family profiles
    const anonBoot = await (await fetch(`${base}/api/bootstrap`)).json() as { authenticated?: boolean; needsSetup: boolean; profiles: Array<{ id: string }> };
    assert.equal(anonBoot.needsSetup, false);
    assert.equal(anonBoot.authenticated, false);
    assert.equal(anonBoot.profiles.length, 0);

    // Authenticated bootstrap returns the family's profiles
    const bootAfter = await (await fetch(`${base}/api/bootstrap`, {
      headers: { Authorization: `Bearer ${setupToken}` },
    })).json() as { authenticated?: boolean; needsSetup: boolean; profiles: Array<{ id: string }> };
    assert.equal(bootAfter.needsSetup, false);
    assert.equal(bootAfter.authenticated, true);
    assert.equal(bootAfter.profiles.length, 1);

    const profileId = bootAfter.profiles[0].id;
    const first = await (await fetch(`${base}/api/riddles/solve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ profileId, riddleId: 'r10_31' }),
    })).json() as { awardedPuan: number };
    assert.equal(first.awardedPuan, 25);

    const second = await (await fetch(`${base}/api/riddles/solve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ profileId, riddleId: 'r10_31' }),
    })).json() as { awardedPuan: number };
    assert.equal(second.awardedPuan, 0);

    // Fill-in riddle reward with 3x streak (+35 + 5 = 40 puan, +16 + 6 = 22 pending Pet XP)
    const fillSolve = await (await fetch(`${base}/api/riddles/solve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ profileId, riddleId: 'r10f_01', streak: 3 }),
    })).json() as { awardedPuan: number; streakBonusPuan?: number; awardedPetXp?: number };
    assert.equal(fillSolve.awardedPuan, 40);
    assert.equal(fillSolve.streakBonusPuan, 5);
    assert.equal(fillSolve.awardedPetXp, 22);

    // Adopt first pet egg for free & inherit pending XP (10 + 22 = 32)
    const adoptRes = await (await fetch(`${base}/api/pet/adopt`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ profileId, species: 'owl', name: 'Pamuk' }),
    })).json() as { cost: number; state: { profile: { settings: { pet?: { pets: { owl?: { xp: number; name: string } } } } } } };
    assert.equal(adoptRes.cost, 0);
    assert.equal(adoptRes.state.profile.settings.pet?.pets.owl?.xp, 32);

    // Free treat + paid feed crosses Stage 2 evolution (60 XP threshold: 32 + 20 + 30 = 82)
    const treat = await (await fetch(`${base}/api/pet/care`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ profileId, action: 'free_treat' }),
    })).json() as { deltaXp: number; evolved: boolean; careStreak: number };
    assert.equal(treat.deltaXp, 20);
    assert.equal(treat.evolved, false);
    assert.equal(treat.careStreak, 1);

    const feed = await (await fetch(`${base}/api/pet/care`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ profileId, action: 'feed' }),
    })).json() as { deltaXp: number; evolved: boolean; prevStage: number; newStage: number; stageName: string };
    assert.equal(feed.deltaXp, 30);
    assert.equal(feed.evolved, true);
    assert.equal(feed.prevStage, 1);
    assert.equal(feed.newStage, 2);
    assert.ok(feed.stageName.length > 0);

    // Daily Pet Feeding Quest ("Büyüt Beni!") returns 4 mixed Math + Türkçe questions & awards +55 XP
    const quest = await (await fetch(`${base}/api/pet/daily-quest/${profileId}`)).json() as {
      alreadyDoneToday: boolean;
      totalCount: number;
      items: { subject: 'math' | 'turkce'; question: { prompt: string } }[];
    };
    assert.equal(quest.alreadyDoneToday, false);
    assert.equal(quest.totalCount, 4);
    assert.equal(quest.items.length, 4);
    assert.ok(quest.items.some((i) => i.subject === 'math'));
    assert.ok(quest.items.some((i) => i.subject === 'turkce'));

    const questDone = await (await fetch(`${base}/api/pet/daily-quest/complete`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ profileId, correctCount: 4, totalCount: 4, resolvedMistakeIds: [] }),
    })).json() as {
      awardedPetXp: number;
      awardedPuan: number;
      alreadyDoneToday: boolean;
      state: { profile: { settings: { pet?: { lastDailyFeedQuestDate?: string; pets: { owl?: { hunger: number; happiness: number } } } } } };
    };
    assert.equal(questDone.alreadyDoneToday, false);
    assert.equal(questDone.awardedPetXp, 55);
    assert.equal(questDone.awardedPuan, 40);
    assert.equal(questDone.state.profile.settings.pet?.pets.owl?.hunger, 100);
    assert.equal(questDone.state.profile.settings.pet?.pets.owl?.happiness, 100);
    assert.ok(questDone.state.profile.settings.pet?.lastDailyFeedQuestDate);

    // Subsequent daily quest check reflects alreadyDoneToday
    const questAgain = await (await fetch(`${base}/api/pet/daily-quest/${profileId}`)).json() as { alreadyDoneToday: boolean };
    assert.equal(questAgain.alreadyDoneToday, true);

    // Swap active egg to Capybara while preserving accumulated XP (82 + 55 = 137)
    const swapRes = await (await fetch(`${base}/api/pet/swap-species`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ profileId, species: 'capybara' }),
    })).json() as {
      swapped: boolean;
      state: { profile: { settings: { pet?: { activeSpecies: string; pets: { capybara?: { xp: number } } } } } };
    };
    assert.equal(swapRes.swapped, true);
    assert.equal(swapRes.state.profile.settings.pet?.activeSpecies, 'capybara');
    assert.equal(swapRes.state.profile.settings.pet?.pets.capybara?.xp, 137);

    // Public read-only guest trial pack (no auth, zero DB writes)
    const trialRes = await (await fetch(`${base}/api/public/trial-pack?grade=4`)).json() as {
      grade: number;
      items: { subject: 'math' | 'turkce'; question: { prompt: string } }[];
      bonusRiddle: { prompt: string } | null;
    };
    assert.equal(trialRes.grade, 4);
    assert.equal(trialRes.items.length, 4);
    assert.ok(trialRes.items.some((i) => i.subject === 'math'));
    assert.ok(trialRes.items.some((i) => i.subject === 'turkce'));
    assert.ok(trialRes.bonusRiddle?.prompt);

    // Multi-family registration imports guest trial egg & XP and isolates tenant data
    const regNoKvkk = await fetch(`${base}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'yeni@patibilge.com', password: 'secret123', kvkkAccepted: false }),
    });
    assert.equal(regNoKvkk.status, 400);

    const regOk = await (await fetch(`${base}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'yeni@patibilge.com',
        password: 'secret123',
        kvkkAccepted: true,
        guestTrial: { nickname: 'Efe', grade: 4, species: 'capybara', xp: 55, puan: 40 },
      }),
    })).json() as {
      token: string;
      family: { id: string; email: string };
      profile: { id: string; name: string; puan: number; xp: number; settings: { pet?: { activeSpecies: string; pets: { capybara?: { xp: number } } } } };
    };
    assert.ok(regOk.token);
    assert.equal(regOk.profile.name, 'Efe');
    assert.equal(regOk.profile.puan, 90); // 50 starter + 40 guest
    assert.equal(regOk.profile.settings.pet?.activeSpecies, 'capybara');
    assert.equal(regOk.profile.settings.pet?.pets.capybara?.xp, 55);

    // Family bootstrap returns ONLY that family's profiles (strict isolation from default family)
    const famBoot = await (await fetch(`${base}/api/bootstrap`, {
      headers: { Authorization: `Bearer ${regOk.token}` },
    })).json() as { profiles: { name: string }[]; habits: unknown[]; prizes: unknown[] };
    assert.equal(famBoot.profiles.length, 1);
    assert.equal(famBoot.profiles[0].name, 'Efe');
    assert.ok(famBoot.habits.length >= 4);
    assert.ok(famBoot.prizes.length >= 3);

    // Login works with registered credentials
    const loginRes = await (await fetch(`${base}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'yeni@patibilge.com', password: 'secret123' }),
    })).json() as { token: string; profiles: { name: string }[] };
    assert.ok(loginRes.token);
    assert.equal(loginRes.profiles[0].name, 'Efe');

    // Full 49-question BILSEM exam gradual difficulty ramp
    const qEarly = await (await fetch(`${base}/api/exam/next`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ profileId, skill: 'b1.visual', bilsemMode: 'full', qIndex: 0, totalCount: 49 }),
    })).json() as { question: { tags?: string[]; difficulty: number } };
    assert.equal(qEarly.question.tags?.[0], 'Kolay');

    const qMid = await (await fetch(`${base}/api/exam/next`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ profileId, skill: 'b1.visual', bilsemMode: 'full', qIndex: 24, totalCount: 49 }),
    })).json() as { question: { tags?: string[]; difficulty: number } };
    assert.equal(qMid.question.tags?.[0], 'Orta');

    const qLate = await (await fetch(`${base}/api/exam/next`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ profileId, skill: 'b1.visual', bilsemMode: 'full', qIndex: 48, totalCount: 49 }),
    })).json() as { question: { tags?: string[]; difficulty: number } };
    assert.equal(qLate.question.tags?.[0], 'Zor');
  } catch (err) {
    throw new Error(`${(err as Error).message}\nServer stderr:\n${stderr}`);
  } finally {
    child.kill('SIGTERM');
    await new Promise((resolve) => child.once('exit', resolve));
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
