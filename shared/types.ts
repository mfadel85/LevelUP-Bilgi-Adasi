// Shared types used by both the server and the web app.
// NOTE: keep this file "erasable" TypeScript only (no enums/namespaces) so Node can run it directly.

export type Grade = 1 | 2 | 3 | 4;
export type SubjectId = 'math' | 'turkce' | 'fen' | 'bilsem';
export type Level = 1 | 2 | 3 | 4 | 5;

export type QuestionType = 'multiple_choice' | 'number_input' | 'text_input' | 'read_aloud';

/** A choice can be plain text, an image, or a mini SVG visual. */
export type Choice = string | { text?: string; image?: string; visual?: Visual };

export type BilsemGridData = {
  size: 2 | 3 | 4;
  /** row-major colors (null/white = empty) */
  cells: (string | null)[];
  /** optional small dot in a cell index */
  dot?: number;
};

export type BilsemShapeKey = 'circle' | 'square' | 'triangle' | 'diamond' | 'star' | 'hex';

export type BilsemShapeFig = {
  shape: BilsemShapeKey;
  color: string;
  count: 1 | 2 | 3;
  hollow?: boolean;
  dot?: boolean;
  hole?: boolean;
  size?: 'sm' | 'md' | 'lg';
};

export type MiniTile = {
  colors: [string, string, string, string];
  dotIdx?: 0 | 1 | 2 | 3;
};

export type ArrowState = {
  deg: 0 | 90 | 180 | 270;
  dotCorner: 0 | 1 | 2 | 3;
};

export type TriCell = {
  fill: string;
  mode: 'empty' | 'full' | 'tl' | 'tr' | 'bl' | 'br';
};

export type TriGridData = {
  size: number;
  cells: TriCell[];
};

/** Optional visual aid rendered by the client (e.g. emoji counting, fractions, geometry, BİLSEM). */
export type Visual =
  | { kind: 'count'; emoji: string; a: number; b: number; op: '+' | '-' }
  | { kind: 'emoji'; emoji: string }
  | { kind: 'fraction'; num: number; den: number; shape?: 'pie' | 'bar' }
  | { kind: 'angle'; deg: number }
  | { kind: 'rect'; w: number; h: number; unit?: string }
  | { kind: 'b_grid'; grid: BilsemGridData }
  | { kind: 'b_overlay'; a: BilsemGridData; b: BilsemGridData }
  | { kind: 'b_xor'; a: BilsemGridData; b: BilsemGridData }
  | { kind: 'b_analogy'; a: BilsemGridData; b: BilsemGridData; c: BilsemGridData }
  | { kind: 'b_mirror'; grid: BilsemGridData }
  | { kind: 'b_rotate'; grid: BilsemGridData; deg: 90 | 180 | 270; ccw?: boolean }
  | { kind: 'b_matrix'; rows: { shape: BilsemShapeKey; color: string }[][] }
  | { kind: 'b_cubes'; cols: number[][] } // heights[row][col]
  | { kind: 'b_shapes'; shape: 'tri' | 'rect'; parts: number }
  | { kind: 'b_words'; lines: string[] }
  | { kind: 'b_cipher'; sampleWord: string; sampleCode: string; targetWord: string }
  | { kind: 'b_hidden_code'; code: string; seed: number }
  | { kind: 'b_shape_fig'; fig: BilsemShapeFig }
  | { kind: 'b_shape_analogy'; a: BilsemShapeFig; b: BilsemShapeFig; c: BilsemShapeFig }
  | { kind: 'b_seq_boxes'; nums: number[] }
  | {
      kind: 'b_cross_table';
      variant: 'color' | 'nest';
      rowShapes: BilsemShapeKey[];
      colItems: { color: string; shape?: BilsemShapeKey }[];
      clues: { r: number; c: number }[];
      target: { r: number; c: number };
    }
  | { kind: 'b_solid_icon'; shape: BilsemShapeKey; color: string }
  | { kind: 'b_nest_icon'; outer: BilsemShapeKey; inner: BilsemShapeKey; innerColor: string }
  | { kind: 'b_count_tiles'; sample: MiniTile; grid: MiniTile[][]; cols: number }
  | { kind: 'b_arrow_seq'; items: ArrowState[] }
  | { kind: 'b_arrow_box'; state: ArrowState }
  | { kind: 'b_tri_grid'; grid: TriGridData; boxSize?: number }
  | { kind: 'b_strips'; label: string; order: number[] }
  | { kind: 'b_square_grid'; rows: number; cols: number }
  | { kind: 'b_mirror_dir'; grid: BilsemGridData; dir: 'right' | 'left' | 'bottom' | 'top' }
  | { kind: 'b_grid_negative'; grid: BilsemGridData }
  | { kind: 'b_paper_punch'; fold: 'v' | 'h' | 'vh'; holes: [number, number][] }
  | { kind: 'b_top_view'; cols: number[][] }
  | { kind: 'b_shadow'; figure: 'rocket' | 'castle' | 'robot' | 'fish' | 'boat'; variant: number; shadow?: boolean; flaw?: 'none' | 'fin' | 'top' | 'flag' | 'mirror' }
  | { kind: 'f_magnet'; left: ['N' | 'S', 'N' | 'S']; right: ['N' | 'S', 'N' | 'S'] };

export interface Question {
  id: string;
  skill: string;
  grade: number;
  difficulty: Level;
  type: QuestionType;
  prompt: string;
  /** Big text shown in the center (e.g. "8 + 7 = ?"). Optional. */
  display?: string;
  /** Image path: absolute URL, or relative to /media (e.g. "seed/objects/kalem.png"). */
  image?: string;
  /** Emoji fallback if the image is missing. */
  emoji?: string;
  visual?: Visual;
  choices?: Choice[];
  /**
   * multiple_choice: index of the correct choice (number)
   * number_input: number
   * text_input: list of accepted strings
   * read_aloud: not used (parent verified)
   */
  answer?: number | string[];
  explanation?: string;
  /** read_aloud helper, e.g. "E-la ka-lem al." */
  syllables?: string;
  tags?: string[];
  /** where it came from */
  source?: 'generator' | 'seed' | 'import' | 'manual' | 'ai';
}

export type AnswerResult = 'correct' | 'almost' | 'wrong' | 'skipped';

export interface AnsweredQuestion {
  index: number;
  skill: string;
  level: Level;
  question: Question;
  given: string | number | null;
  result: AnswerResult;
  timeMs: number;
  /** combo (consecutive correct) count AFTER this answer */
  combo: number;
}

export interface ExamSubmission {
  profileId: string;
  /** a skill id or a "karma:<subject>" id */
  topicId: string;
  subject: SubjectId;
  startedAt: string;
  finishedAt: string;
  questionCount: number;
  timed: boolean;
  timeLimitSec: number | null;
  timeUsedSec: number;
  /** true when the timer ran out before all questions were answered */
  timedOut: boolean;
  isDaily?: boolean;
  /** staircase level per skill at the end of the exam (used for mastery update) */
  endLevels: Record<string, number>;
  answers: AnsweredQuestion[];
}

export interface RewardLine {
  label: string;
  puan: number;
}

export interface ExamReward {
  examId: string;
  stars: 0 | 1 | 2 | 3;
  correct: number;
  almost: number;
  wrong: number;
  total: number;
  puanEarned: number;
  breakdown: RewardLine[];
  xpBefore: number;
  xpAfter: number;
  levelBefore: number;
  levelAfter: number;
  puanBalance: number;
  newBadges: BadgeDef[];
  newStickers?: { id: string; count: number }[];
  streak?: number;
  isDaily?: boolean;
  mastery: { skill: string; before: number; after: number }[];
}

export interface BadgeDef {
  id: string;
  name: string;
  description: string;
  emoji: string;
  bonus: number;
}

export interface AvatarConfig {
  [category: string]: string;
}

export interface Profile {
  id: string;
  name: string;
  grade: number;
  color: string;
  avatar: AvatarConfig;
  puan: number;
  habitStars?: number;
  xp: number;
  settings: ProfileSettings;
  streak?: number;
  lastActiveDate?: string | null;
  dailyCompletedDate?: string | null;
  hasKidPin?: boolean;
  createdAt: string;
}

export interface FamilyGoal {
  title: string;
  emoji: string;
  target: number;
  current: number;
}

export type PetSpecies = 'owl' | 'fox' | 'dragon' | 'bunny' | 'capybara';
export type PetAccessory = 'none' | 'ribbon' | 'glasses' | 'scarf' | 'backpack' | 'crown';
export type PetHabitat = 'forest' | 'space' | 'rainbow' | 'candy';

export interface PetCompanion {
  species: PetSpecies;
  name: string;
  xp: number;
  hunger: number;
  happiness: number;
  accessory: PetAccessory;
  habitat: PetHabitat;
}

export interface PetCollection {
  activeSpecies: PetSpecies;
  pets: Partial<Record<PetSpecies, PetCompanion>>;
  lastFreeTreatDate?: string;
  dailyCuddleDate?: string;
  dailyCuddles?: number;
  dailyPlayDate?: string;
  lastDailyFeedQuestDate?: string;
  careStreak?: number;
  lastCareDate?: string;
  riddleStreak?: number;
}

export interface PetQuestItem {
  question: Question;
  subject: 'math' | 'turkce';
  fromMistake: boolean;
  mistakeId?: string;
}

export interface PetDailyQuest {
  alreadyDoneToday: boolean;
  totalCount: number;
  mistakeCountIncluded: number;
  items: PetQuestItem[];
}

export interface ProfileSettings {
  /** read questions aloud with TTS automatically */
  autoRead: boolean;
  /** allowed question counts */
  questionCounts: number[];
  /** if set, the child can't change the count */
  lockedCount: number | null;
  /** if set (true/false), the child can't change the timer toggle */
  lockedTimer: boolean | null;
  defaultTimer: boolean;
  /** seconds per question used to compute the whole-exam countdown */
  secondsPerQuestion: number;
  /** sticker id used to theme the WorldMap place */
  placeThemeSticker?: string | null;
  /** sticker ids pinned to decorate the WorldMap place */
  placedStickers?: string[];
  /** solved riddle ids */
  solvedRiddles?: string[];
  /** evolving pet companion collection */
  pet?: PetCollection;
  /** pet XP earned before adopting the first egg */
  pendingPetXp?: number;
}

export interface Book {
  id: string;
  profileId: string;
  title: string;
  emoji: string;
  totalPages: number;
  currentPage: number;
  completedCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface SchoolExamAward {
  id: string;
  profileId: string;
  profileName?: string;
  title: string;
  kind: 'school' | 'deneme';
  stars: number;
  createdAt: string;
}

export interface Prize {
  id: string;
  title: string;
  emoji: string;
  cost: number;
  starCost?: number;
  active: boolean;
}

export interface Habit {
  id: string;
  title: string;
  emoji: string;
  puan: number;
  dailyTarget?: number;
  active: boolean;
}

export interface Redemption {
  id: string;
  profileId: string;
  prizeId: string;
  title: string;
  emoji: string;
  cost: number;
  starCost?: number;
  status: 'requested' | 'approved' | 'rejected';
  createdAt: string;
  decidedAt: string | null;
}

export interface MasteryRow {
  skill: string;
  level: number;
  override: number | null;
  attempts: number;
  correct: number;
}

export interface ExamSummary {
  id: string;
  profileId: string;
  topicId: string;
  subject: SubjectId;
  startedAt: string;
  finishedAt: string;
  questionCount: number;
  timed: boolean;
  timeLimitSec: number | null;
  timeUsedSec: number;
  correct: number;
  almost: number;
  wrong: number;
  stars: number;
  puanEarned: number;
}
