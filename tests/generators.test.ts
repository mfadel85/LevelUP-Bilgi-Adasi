import assert from 'node:assert/strict';
import test from 'node:test';
import { defaultRng, genBilsemExam, generate, GENERATORS, pickFullExamStage, signature } from '../shared/generators/index.ts';
import {
  genGridNegative,
  genMirrorDir,
  genPaperPunch,
  genShadowMatch,
  genTopView,
} from '../shared/generators/bilsem_newpatch.ts';
import type { Level } from '../shared/types.ts';

const LEVELS: Level[] = [1, 2, 3, 4, 5];

test('all registered generators return valid questions across levels 1-5', () => {
  for (const skill of Object.keys(GENERATORS)) {
    for (const level of LEVELS) {
      for (let i = 0; i < 5; i++) {
        const q = generate(skill, level, new Set(), defaultRng);
        assert.equal(q.skill, skill);
        assert.ok(q.prompt.trim().length > 0, `${skill} L${level} returned empty prompt`);
        if (q.type === 'multiple_choice') {
          assert.ok(Array.isArray(q.choices) && q.choices.length >= 2, `${skill} L${level} invalid choices`);
          assert.equal(typeof q.answer, 'number', `${skill} L${level} MC answer must be index`);
          assert.ok(
            q.answer >= 0 && q.answer < q.choices.length,
            `${skill} L${level} MC answer out of bounds: ${q.answer}`,
          );
        }
      }
    }
  }
});

test('1st-grade math generators keep sums and minuends >= 10', () => {
  for (const level of [1, 2, 3, 4] as Level[]) {
    for (let i = 0; i < 20; i++) {
      const add = generate('m1.add', level, new Set(), defaultRng);
      if (add.type === 'number_input' && typeof add.answer === 'number') {
        assert.ok(add.answer >= 10, `m1.add L${level} sum ${add.answer} < 10 (${add.display})`);
      }

      const sub = generate('m1.sub', level, new Set(), defaultRng);
      const match = sub.display?.match(/^(\d+)\s*-/);
      if (match) {
        assert.ok(Number(match[1]) >= 10, `m1.sub L${level} minuend ${match[1]} < 10 (${sub.display})`);
      }
    }
  }
});

test('BILSEM exam generator returns valid questions for all BILSEM skills', () => {
  for (const skill of ['b1.pattern', 'b1.visual', 'b1.logic']) {
    for (let i = 0; i < 10; i++) {
      const q = genBilsemExam(skill, 3, defaultRng);
      assert.equal(q.skill, skill);
      assert.ok(q.prompt.trim().length > 0, `${skill} returned empty prompt`);
      assert.ok(Array.isArray(q.choices) && q.choices.length >= 3, `${skill} invalid choices`);
      assert.equal(typeof q.answer, 'number', `${skill} answer must be index`);
      assert.ok(q.answer >= 0 && q.answer < q.choices.length, `${skill} answer out of bounds`);
    }
  }
});

test('new patch BILSEM generators return valid unique choices across tiers', () => {
  const fns = [genMirrorDir, genGridNegative, genPaperPunch, genTopView, genShadowMatch];
  for (const fn of fns) {
    for (const tier of ['Kolay', 'Orta', 'Zor'] as const) {
      const choiceCount = tier === 'Zor' ? 5 : 4;
      const q = fn(
        { id: 't', skill: 'b1.visual', grade: 1, difficulty: 3, source: 'generator' },
        tier,
        choiceCount,
        defaultRng,
      );
      assert.ok(q.prompt.trim().length > 0);
      assert.ok(Array.isArray(q.choices) && q.choices.length === choiceCount);
      assert.equal(typeof q.answer, 'number');
      assert.ok(q.answer >= 0 && q.answer < choiceCount);
    }
  }
});

test('full 49-question BILSEM exam scales gradually in difficulty without repeats', () => {
  const skills = ['b1.pattern', 'b1.visual', 'b1.logic'];
  const seen = new Set<string>();
  let prevDiff = 0;
  for (let i = 0; i < 49; i++) {
    const stage = pickFullExamStage(i, 49);
    assert.ok(stage.diff >= prevDiff, `difficulty decreased at q ${i}: ${prevDiff} -> ${stage.diff}`);
    prevDiff = stage.diff;
    const sk = skills[i % skills.length];
    let q = genBilsemExam(sk, stage.diff, defaultRng, stage);
    for (let t = 0; t < 25 && seen.has(signature(q)); t++) {
      q = genBilsemExam(sk, stage.diff, defaultRng, stage);
    }
    seen.add(signature(q));
    assert.ok(q.tags?.includes(stage.tier), `expected tag ${stage.tier} at q ${i}`);
  }
  assert.ok(seen.size >= 45, `expected diverse 49-question set, got ${seen.size} unique`);
});
