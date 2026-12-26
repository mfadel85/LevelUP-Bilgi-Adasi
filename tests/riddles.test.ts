import assert from 'node:assert/strict';
import test from 'node:test';
import { buildProgressiveLetterHint, checkFillRiddleAnswer, RIDDLES, riddleReward } from '../shared/riddles.ts';

const MYSTERY_EMOJIS = new Set(['🤔', '🧩', '❓', '🧠', '🔍', '💭', '🎯', '✨', '🌀', '🎲', '✍️']);

test('riddles bank has expected counts and unique IDs/prompts', () => {
  const age7 = RIDDLES.filter((r) => r.age === 7);
  const age10Choice = RIDDLES.filter((r) => r.age === 10 && r.mode !== 'fill');
  const age10Fill = RIDDLES.filter((r) => r.age === 10 && r.mode === 'fill');

  assert.ok(age7.length >= 15, `expected at least 15 age-7 riddles, got ${age7.length}`);
  assert.ok(age10Choice.length >= 130, `expected at least 130 age-10 choice riddles, got ${age10Choice.length}`);
  assert.ok(age10Fill.length >= 100, `expected at least 100 age-10 fill riddles, got ${age10Fill.length}`);

  const ids = new Set<string>();
  const prompts = new Set<string>();

  for (const r of RIDDLES) {
    assert.ok(!ids.has(r.id), `duplicate riddle id: ${r.id}`);
    ids.add(r.id);

    const normalized = r.prompt.trim().toLowerCase();
    assert.ok(!prompts.has(normalized), `duplicate riddle prompt on ${r.id}`);
    prompts.add(normalized);

    if (r.mode === 'fill') {
      assert.ok(MYSTERY_EMOJIS.has(r.emoji), `${r.id} uses potentially revealing emoji: ${r.emoji}`);
      assert.ok(r.displayAnswer && r.displayAnswer.trim().length > 0, `${r.id} missing displayAnswer`);
      assert.ok(Array.isArray(r.acceptedAnswers) && r.acceptedAnswers.length >= 1, `${r.id} missing acceptedAnswers`);
    } else {
      assert.ok(Array.isArray(r.choices) && r.choices.length === 4, `${r.id} must have 4 choices`);
      assert.equal(new Set(r.choices).size, 4, `${r.id} must have unique choices`);
      assert.ok(r.answer !== undefined && [0, 1, 2, 3].includes(r.answer), `${r.id} has invalid answer index ${r.answer}`);
    }
    assert.ok(r.hint.trim().length > 0, `${r.id} is missing a hint`);
    assert.ok(r.explanation.trim().length > 0, `${r.id} is missing an explanation`);
  }
});

test('extra 4th-grade riddles use non-revealing icons and balanced answers', () => {
  const extra = RIDDLES.filter((r) => r.age === 10 && r.mode !== 'fill' && Number(r.id.split('_')[1]) >= 31);
  assert.ok(extra.length >= 100, `expected at least 100 extra riddles, got ${extra.length}`);

  const dist = [0, 0, 0, 0];
  for (const r of extra) {
    assert.ok(MYSTERY_EMOJIS.has(r.emoji), `${r.id} uses potentially revealing emoji: ${r.emoji}`);
    dist[r.answer!]++;
  }

  for (let i = 0; i < 4; i++) {
    assert.ok(dist[i] >= 15, `answer index ${i} appears too rarely in extra riddles: ${dist.join(',')}`);
  }
});

test('fill-in riddles validate Turkish diacritics, wrappers, typos, and progressive hints', () => {
  const sogan = RIDDLES.find((r) => r.id === 'r10f_02')!; // Soğan (5 chars)
  assert.equal(checkFillRiddleAnswer(sogan, 'SOĞAN').correct, true);
  assert.equal(checkFillRiddleAnswer(sogan, 'sogan').correct, true);
  assert.equal(checkFillRiddleAnswer(sogan, 'Bir soğandır!').correct, true);
  assert.equal(checkFillRiddleAnswer(sogan, 'sogam').close, true);
  assert.equal(checkFillRiddleAnswer(sogan, 'elma').correct, false);

  const kaplumbaga = RIDDLES.find((r) => r.id === 'r10f_08')!; // Kaplumbağa (10 chars -> 1-char typo forgiven)
  const typoRes = checkFillRiddleAnswer(kaplumbaga, 'kaplumbga');
  assert.equal(typoRes.correct, true);
  assert.equal(typoRes.typoAccepted, true);

  const istanbul = RIDDLES.find((r) => r.id === 'r10f_76')!; // İstanbul (ICU combining dot edge case)
  assert.equal(checkFillRiddleAnswer(istanbul, 'İSTANBUL').correct, true);
  assert.equal(checkFillRiddleAnswer(istanbul, 'i\u0307stanbul').correct, true);

  const denizFeneri = RIDDLES.find((r) => r.id === 'r10f_18')!; // Deniz feneri (compound space tolerance)
  assert.equal(checkFillRiddleAnswer(denizFeneri, 'denizfeneri').correct, true);

  const agePuzzle = RIDDLES.find((r) => r.id === 'r10f_30')!; // 15
  assert.equal(checkFillRiddleAnswer(agePuzzle, '15 yaşında').correct, true);
  assert.equal(checkFillRiddleAnswer(agePuzzle, '16 yaşında').correct, false);

  const hint1 = buildProgressiveLetterHint('Kum saati', 1);
  const hint2 = buildProgressiveLetterHint('Kum saati', 2);
  assert.ok(hint1.startsWith('K _ _   S _ _ _ _'));
  assert.ok(hint2.includes('S _ _ _ İ'));

  assert.equal(riddleReward(7, 'choice'), 15);
  assert.equal(riddleReward(10, 'choice'), 25);
  assert.equal(riddleReward(10, 'fill'), 35);
});
