import assert from 'node:assert/strict';
import test from 'node:test';
import { checkFillRiddleAnswer, RIDDLES, riddleReward } from '../shared/riddles.ts';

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

test('fill-in riddles validate Turkish diacritics, typos, and rewards', () => {
  const sample = RIDDLES.find((r) => r.id === 'r10f_02')!; // Soğan
  assert.equal(checkFillRiddleAnswer(sample, 'SOĞAN').correct, true);
  assert.equal(checkFillRiddleAnswer(sample, 'sogan').correct, true);
  assert.equal(checkFillRiddleAnswer(sample, 'sogam').close, true);
  assert.equal(checkFillRiddleAnswer(sample, 'elma').correct, false);

  assert.equal(riddleReward(7, 'choice'), 15);
  assert.equal(riddleReward(10, 'choice'), 25);
  assert.equal(riddleReward(10, 'fill'), 35);
});
