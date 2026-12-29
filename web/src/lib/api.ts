import type {
  AvatarConfig,
  BadgeDef,
  Book,
  ExamReward,
  ExamSubmission,
  ExamSummary,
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
  SchoolExamAward,
} from '../../../shared/types.ts';
import type { StickerDef } from '../../../shared/stickers.ts';
import type { SkillDef, SubjectDef } from '../../../shared/skills.ts';
import type { ShopItem } from '../../../shared/shop.ts';

export interface BootstrapData {
  needsSetup?: boolean;
  authenticated?: boolean;
  familyId?: string | null;
  profiles: Profile[];
  subjects: SubjectDef[];
  skills: SkillDef[];
  shopItems: ShopItem[];
  badges: BadgeDef[];
  stickers: StickerDef[];
  prizes: Prize[];
  habits: Habit[];
  familyGoal: FamilyGoal | null;
}

export interface ProfileState {
  profile: Profile;
  mastery: MasteryRow[];
  ownedItems: string[];
  earnedBadges: { badge_id: string; earned_at: string }[];
  ownedStickers: { id: string; count: number }[];
  redemptions: Redemption[];
  history: ExamSummary[];
  mistakeCount: number;
  completedHabitsToday: string[];
  habitProgressToday?: Record<string, number>;
  books?: Book[];
}

const TOKEN_KEY = 'bilgi_ormani_parent_token';
const FAMILY_TOKEN_KEY = 'patibilge_family_token';

export function getParentToken(): string | null {
  return sessionStorage.getItem(TOKEN_KEY) || localStorage.getItem(FAMILY_TOKEN_KEY);
}

export function setParentToken(token: string | null) {
  if (token) sessionStorage.setItem(TOKEN_KEY, token);
  else sessionStorage.removeItem(TOKEN_KEY);
}

export function getFamilyToken(): string | null {
  return localStorage.getItem(FAMILY_TOKEN_KEY);
}

export function setFamilyToken(token: string | null) {
  if (token) {
    localStorage.setItem(FAMILY_TOKEN_KEY, token);
    sessionStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(FAMILY_TOKEN_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
  }
}

export const API_BASE = ((import.meta.env.VITE_API_BASE as string | undefined) ?? '').replace(/\/$/, '');

async function req<T>(url: string, init: RequestInit = {}, auth = false): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body && !(init.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (auth) {
    const token = getParentToken();
    if (token) headers.set('Authorization', `Bearer ${token}`);
  }
  const fullUrl = url.startsWith('http') ? url : `${API_BASE}${url}`;
  const res = await fetch(fullUrl, { ...init, headers });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || 'Bir hata oluştu');
  }
  return res.json();
}

export const api = {
  getTrialPack: (grade: 1 | 4) =>
    req<{
      grade: 1 | 4;
      items: PetQuestItem[];
      bonusRiddle: {
        id: string;
        prompt: string;
        choices: string[];
        answer: number;
        hint?: string;
        explanation?: string;
      } | null;
    }>(`/api/public/trial-pack?grade=${grade}`),
  registerFamily: (data: {
    email: string;
    password: string;
    displayName?: string;
    kvkkAccepted: boolean;
    childName?: string;
    childGrade?: number;
    guestTrial?: { nickname?: string; grade?: number; species?: PetSpecies; xp?: number; puan?: number };
  }) =>
    req<{ token: string; family: { id: string; email: string; displayName: string | null }; profile: Profile }>(
      '/api/auth/register',
      { method: 'POST', body: JSON.stringify(data) },
    ),
  loginFamily: (email: string, password: string) =>
    req<{ token: string; family: { id: string; email: string; displayName: string | null }; profiles: Profile[] }>(
      '/api/auth/login',
      { method: 'POST', body: JSON.stringify({ email, password }) },
    ),
  bootstrap: () => req<BootstrapData>('/api/bootstrap', {}, Boolean(getParentToken())),
  profileState: (id: string) => req<ProfileState>(`/api/profiles/${id}`),
  verifyKidPin: (id: string, pin: string[]) =>
    req<{ ok: boolean }>(`/api/profiles/${id}/verify-pin`, { method: 'POST', body: JSON.stringify({ pin }) }),
  nextQuestion: (
    profileId: string,
    skill: string,
    level?: number,
    seenIds: string[] = [],
    readMode?: 'normal' | 'long',
    bilsemMode?: 'warmup' | 'exam' | 'full',
    qIndex?: number,
    totalCount?: number,
    seenSigs: string[] = [],
  ) =>
    req<{ question: Question; level: number }>('/api/exam/next', {
      method: 'POST',
      body: JSON.stringify({ profileId, skill, level, seenIds, seenSigs, readMode, bilsemMode, qIndex, totalCount }),
    }),
  submitExam: (sub: ExamSubmission) =>
    req<ExamReward>('/api/exam/submit', { method: 'POST', body: JSON.stringify(sub) }),
  buyItem: (profileId: string, itemId: string) =>
    req<ProfileState>('/api/shop/buy', { method: 'POST', body: JSON.stringify({ profileId, itemId }) }),
  saveAvatar: (profileId: string, avatar: AvatarConfig) =>
    req<{ ok: boolean }>(`/api/profiles/${profileId}/avatar`, { method: 'PUT', body: JSON.stringify({ avatar }) }),
  uploadShirtImage: (profileId: string, dataUrl: string) =>
    req<{ imageUrl: string }>(`/api/profiles/${profileId}/shirt`, { method: 'POST', body: JSON.stringify({ dataUrl }) }),
  savePlaceDecoration: (profileId: string, data: { placeThemeSticker?: string | null; placedStickers?: string[] }) =>
    req<ProfileState>(`/api/profiles/${profileId}/place`, { method: 'POST', body: JSON.stringify(data) }),
  addBook: (profileId: string, title: string, totalPages: number, emoji?: string) =>
    req<{ state: ProfileState; bookId: string }>('/api/books', {
      method: 'POST',
      body: JSON.stringify({ profileId, title, totalPages, emoji }),
    }),
  readBookPages: (bookId: string, profileId: string, pages: number) =>
    req<{ state: ProfileState; awardedPuan: number; pagesRead: number; finishedBook: boolean }>(`/api/books/${bookId}/read`, {
      method: 'POST',
      body: JSON.stringify({ profileId, pages }),
    }),
  restartBook: (bookId: string, profileId: string) =>
    req<{ state: ProfileState }>(`/api/books/${bookId}/restart`, {
      method: 'POST',
      body: JSON.stringify({ profileId }),
    }),
  deleteBook: (bookId: string, profileId: string) =>
    req<{ state: ProfileState }>(`/api/books/${bookId}`, {
      method: 'DELETE',
      body: JSON.stringify({ profileId }),
    }),
  solveRiddle: (profileId: string, riddleId: string, streak = 1) =>
    req<{
      state: ProfileState;
      alreadySolved: boolean;
      awardedPuan: number;
      streakBonusPuan?: number;
      awardedPetXp?: number;
      petEvolved?: boolean;
      newPetStage?: number;
      petStageName?: string;
    }>('/api/riddles/solve', {
      method: 'POST',
      body: JSON.stringify({ profileId, riddleId, streak }),
    }),
  adoptPet: (profileId: string, species: PetSpecies, name?: string) =>
    req<{ state: ProfileState; cost: number; alreadyOwned: boolean }>('/api/pet/adopt', {
      method: 'POST',
      body: JSON.stringify({ profileId, species, name }),
    }),
  selectPet: (profileId: string, species: PetSpecies) =>
    req<{ state: ProfileState }>('/api/pet/select', {
      method: 'POST',
      body: JSON.stringify({ profileId, species }),
    }),
  swapPetSpecies: (profileId: string, species: PetSpecies) =>
    req<{ state: ProfileState; swapped: boolean }>('/api/pet/swap-species', {
      method: 'POST',
      body: JSON.stringify({ profileId, species }),
    }),
  carePet: (profileId: string, action: 'free_treat' | 'feed' | 'cuddle' | 'play') =>
    req<{
      state: ProfileState;
      cost: number;
      deltaXp: number;
      evolved: boolean;
      prevStage: number;
      newStage: number;
      stageName: string;
      careStreak: number;
      message: string;
    }>('/api/pet/care', {
      method: 'POST',
      body: JSON.stringify({ profileId, action }),
    }),
  customizePet: (profileId: string, data: { name?: string; accessory?: PetAccessory; habitat?: PetHabitat }) =>
    req<{ state: ProfileState }>('/api/pet/customize', {
      method: 'PUT',
      body: JSON.stringify(data ? { profileId, ...data } : { profileId }),
    }),
  getPetDailyQuest: (profileId: string) =>
    req<PetDailyQuest>(`/api/pet/daily-quest/${profileId}`),
  completePetDailyQuest: (
    profileId: string,
    data: { correctCount: number; totalCount: number; resolvedMistakeIds: string[] },
  ) =>
    req<{
      state: ProfileState;
      awardedPuan: number;
      awardedPetXp: number;
      resolvedMistakes: number;
      evolved: boolean;
      prevStage: number;
      newStage: number;
      stageName: string;
      careStreak: number;
      alreadyDoneToday: boolean;
    }>('/api/pet/daily-quest/complete', {
      method: 'POST',
      body: JSON.stringify({ profileId, ...data }),
    }),
  requestPrize: (profileId: string, prizeId: string) =>
    req<ProfileState>('/api/prizes/request', { method: 'POST', body: JSON.stringify({ profileId, prizeId }) }),
  cancelRedemption: (redemptionId: string, profileId: string) =>
    req<ProfileState>(`/api/redemptions/${redemptionId}`, { method: 'DELETE', body: JSON.stringify({ profileId }) }),
  mistakes: (profileId: string) =>
    req<{ id: string; skill: string; wrongCount: number; lastWrongAt: string; question: Question }[]>(`/api/mistakes/${profileId}`),
  resolveMistake: (profileId: string, mistakeId: string) =>
    req<{ ok: boolean; bonus: number }>(`/api/mistakes/${profileId}/resolve`, {
      method: 'POST',
      body: JSON.stringify({ mistakeId }),
    }),

  // Parent
  parentLogin: (password: string) =>
    req<{ token: string }>('/api/parent/login', { method: 'POST', body: JSON.stringify({ password }) }),
  changePassword: (newPassword: string) =>
    req<{ ok: boolean }>('/api/parent/password', { method: 'POST', body: JSON.stringify({ newPassword }) }, true),
  updateProfile: (id: string, data: { name?: string; grade?: number; color?: string; settings?: ProfileSettings }) =>
    req<Profile>(`/api/parent/profiles/${id}`, { method: 'PUT', body: JSON.stringify(data) }, true),
  setKidPin: (id: string, pin: string[] | null) =>
    req<{ ok: boolean; hasKidPin: boolean }>(`/api/parent/profiles/${id}/pin`, { method: 'PUT', body: JSON.stringify({ pin }) }, true),
  setMasteryOverride: (id: string, skill: string, override: number | null) =>
    req<{ ok: boolean }>(`/api/parent/mastery/${id}`, { method: 'PUT', body: JSON.stringify({ skill, override }) }, true),
  listQuestions: (skill?: string) =>
    req<Question[]>(`/api/parent/questions${skill ? `?skill=${encodeURIComponent(skill)}` : ''}`, {}, true),
  saveQuestion: (q: Question) =>
    req<{ id: string }>('/api/parent/questions', { method: 'POST', body: JSON.stringify(q) }, true),
  deleteQuestion: (id: string) =>
    req<{ ok: boolean }>(`/api/parent/questions/${id}`, { method: 'DELETE' }, true),
  uploadImage: (file: File) => {
    const fd = new FormData();
    fd.append('file', file);
    return req<{ path: string }>('/api/parent/upload', { method: 'POST', body: fd }, true);
  },
  importFile: (file: File, dryRun = false) => {
    const fd = new FormData();
    fd.append('file', file);
    return req<{ validCount: number; errorCount: number; errors: { index: number; error: string }[]; saved: boolean }>(
      `/api/parent/import?dryRun=${dryRun}`,
      { method: 'POST', body: fd },
      true,
    );
  },
  exportQuestions: () => req<{ version: number; questions: Question[] }>('/api/parent/export', {}, true),
  listPrizes: () => req<Prize[]>('/api/parent/prizes', {}, true),
  savePrize: (p: Partial<Prize> & { title: string; cost: number; starCost?: number }) =>
    req<{ id: string }>('/api/parent/prizes', { method: 'POST', body: JSON.stringify(p) }, true),
  deletePrize: (id: string) =>
    req<{ ok: boolean }>(`/api/parent/prizes/${id}`, { method: 'DELETE' }, true),
  listRedemptions: () => req<(Redemption & { profileName: string })[]>('/api/parent/redemptions', {}, true),
  decideRedemption: (id: string, decision: 'approved' | 'rejected') =>
    req<{ ok: boolean }>(`/api/parent/redemptions/${id}/decide`, { method: 'POST', body: JSON.stringify({ decision }) }, true),
  tradeSticker: (profileId: string, stickerId: string) =>
    req<ProfileState>('/api/stickers/trade', { method: 'POST', body: JSON.stringify({ profileId, stickerId }) }),
  saveFamilyGoal: (fg: Partial<FamilyGoal>) =>
    req<FamilyGoal>('/api/parent/family-goal', { method: 'PUT', body: JSON.stringify(fg) }, true),
  aiStatus: () => req<{ hasKey: boolean }>('/api/parent/ai/status', {}, true),
  saveAiKey: (apiKey: string) =>
    req<{ ok: boolean }>('/api/parent/ai/key', { method: 'POST', body: JSON.stringify({ apiKey }) }, true),
  aiQueue: () => req<Question[]>('/api/parent/ai/queue', {}, true),
  aiGenerate: (skill: string, difficulty: Level, count: number, generateImages: boolean) =>
    req<{ generated: number }>('/api/parent/ai/generate', { method: 'POST', body: JSON.stringify({ skill, difficulty, count, generateImages }) }, true),
  aiApprove: (id: string) =>
    req<{ ok: boolean }>(`/api/parent/ai/queue/${id}/approve`, { method: 'POST' }, true),
  aiReject: (id: string) =>
    req<{ ok: boolean }>(`/api/parent/ai/queue/${id}`, { method: 'DELETE' }, true),
  setupApp: (password: string, children: { name: string; grade: number; color?: string }[]) =>
    req<{ token: string }>('/api/setup', { method: 'POST', body: JSON.stringify({ password, children }) }),
  createProfile: (name: string, grade: number, color = '#ff7eb6') =>
    req<Profile>('/api/parent/profiles', { method: 'POST', body: JSON.stringify({ name, grade, color }) }, true),
  deleteProfile: (id: string) =>
    req<{ ok: boolean }>(`/api/parent/profiles/${id}`, { method: 'DELETE' }, true),
  downloadBackup: async () => {
    const token = getParentToken();
    const res = await fetch(`${API_BASE}/api/parent/backup`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!res.ok) throw new Error('Yedek indirilemedi.');
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bilgi-ormani-yedek-${new Date().toISOString().slice(0, 10)}.zip`;
    a.click();
    URL.revokeObjectURL(url);
  },
  restoreBackup: (file: File) => {
    const fd = new FormData();
    fd.append('file', file);
    return req<{ ok: boolean }>('/api/parent/restore', { method: 'POST', body: fd }, true);
  },
  completeHabit: (profileId: string, habitId: string) =>
    req<{ state: ProfileState; awardedPuan: number; awardedStars?: number; awardedPetXp?: number }>('/api/habits/complete', {
      method: 'POST',
      body: JSON.stringify({ profileId, habitId }),
    }),
  listHabits: () => req<Habit[]>('/api/parent/habits', {}, true),
  saveHabit: (h: Partial<Habit> & { title: string; puan: number }) =>
    req<{ id: string }>('/api/parent/habits', { method: 'POST', body: JSON.stringify(h) }, true),
  deleteHabit: (id: string) =>
    req<{ ok: boolean }>(`/api/parent/habits/${id}`, { method: 'DELETE' }, true),
  getHabitLogs: (date: string) =>
    req<{ date: string; logs: Record<string, Record<string, number>> }>(`/api/parent/habit-logs?date=${encodeURIComponent(date)}`, {}, true),
  setHabitLogCount: (data: { profileId: string; habitId: string; date: string; count: number }) =>
    req<{ ok: boolean; count: number; deltaStars: number }>('/api/parent/habit-logs', {
      method: 'PUT',
      body: JSON.stringify(data),
    }, true),
  listSchoolAwards: () => req<SchoolExamAward[]>('/api/parent/school-awards', {}, true),
  addSchoolAward: (data: { profileId: string; title: string; kind: 'school' | 'deneme'; stars?: number }) =>
    req<{ id: string; stars: number }>('/api/parent/school-awards', {
      method: 'POST',
      body: JSON.stringify(data),
    }, true),
  deleteSchoolAward: (id: string) =>
    req<{ ok: boolean }>(`/api/parent/school-awards/${id}`, { method: 'DELETE' }, true),
};

export function mediaUrl(relOrUrl?: string): string | undefined {
  if (!relOrUrl) return undefined;
  if (relOrUrl.startsWith('http://') || relOrUrl.startsWith('https://') || relOrUrl.startsWith('data:')) return relOrUrl;
  if (relOrUrl.startsWith('/')) return `${API_BASE}${relOrUrl}`;
  return `${API_BASE}/media/${relOrUrl}`;
}
