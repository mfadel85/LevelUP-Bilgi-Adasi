import type { Level, Question } from '../types.ts';
import { genAdd1, genSub1 } from './math1.ts';
import { genDiv4, genMul4 } from './math4.ts';
import { genFrac4, genGeo4 } from './geo_frac4.ts';
import { genBilsemExam, genBilsemLogic, genBilsemPattern, genBilsemVisual, pickFullExamStage } from './bilsem.ts';
import { genFenFood4, genFenForce4 } from './fen4.ts';
import { genTurkceSentence4, genTurkceSynonym4 } from './turkce4.ts';
import { defaultRng, type Rng } from './util.ts';

export type Generator = (level: Level, rng: Rng) => Question;

export const GENERATORS: Record<string, Generator> = {
  'm1.add': genAdd1,
  'm1.sub': genSub1,
  'm4.mul': genMul4,
  'm4.div': genDiv4,
  'm4.frac': genFrac4,
  'm4.geo': genGeo4,
  'b1.pattern': genBilsemPattern,
  'b1.visual': genBilsemVisual,
  'b1.logic': genBilsemLogic,
  'f4.force': genFenForce4,
  'f4.food': genFenFood4,
  't4.sentence': genTurkceSentence4,
  't4.synonym': genTurkceSynonym4,
};

export function hasGenerator(skill: string): boolean {
  return skill in GENERATORS;
}

/** Generate a question, avoiding duplicates of already-shown "display/prompt" signatures. */
export function generate(skill: string, level: Level, seen: Set<string> = new Set(), rng: Rng = defaultRng): Question {
  const g = GENERATORS[skill];
  if (!g) throw new Error(`No generator for ${skill}`);
  let q = g(level, rng);
  for (let i = 0; i < 20 && seen.has(signature(q)); i++) q = g(level, rng);
  return q;
}

export function signature(q: Question): string {
  return `${q.skill}|${q.display ?? ''}|${q.prompt}|${q.visual ? JSON.stringify(q.visual) : ''}`;
}

export { defaultRng, genBilsemExam, pickFullExamStage };
export type { Rng };
