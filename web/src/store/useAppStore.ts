import { create } from 'zustand';
import type { AvatarConfig } from '../../../shared/types.ts';
import { api, type BootstrapData, getParentToken, type ProfileState, setParentToken } from '../lib/api.ts';
import { setMuted, startMusic, stopMusic } from '../lib/audio.ts';
import type { Lang } from '../lib/i18n.ts';

interface AppStore {
  bootstrap: BootstrapData | null;
  activeProfileId: string | null;
  profileState: ProfileState | null;
  parentMode: boolean;
  muted: boolean;
  musicOn: boolean;
  lang: Lang;
  loading: boolean;
  error: string | null;

  init: () => Promise<void>;
  selectProfile: (id: string) => Promise<void>;
  refreshProfile: () => Promise<void>;
  logoutProfile: () => void;
  unlockParent: (password: string) => Promise<void>;
  lockParent: () => void;
  toggleMute: () => void;
  toggleMusic: () => void;
  toggleLang: () => void;
  setAvatarLocal: (avatar: AvatarConfig) => void;
  setProfileState: (s: ProfileState) => void;
}

const ACTIVE_PROFILE_KEY = 'bo_active_profile_id';

export const useAppStore = create<AppStore>((set, get) => ({
  bootstrap: null,
  activeProfileId: typeof sessionStorage !== 'undefined' ? sessionStorage.getItem(ACTIVE_PROFILE_KEY) : null,
  profileState: null,
  parentMode: Boolean(getParentToken()),
  muted: false,
  musicOn: false,
  lang: (localStorage.getItem('bo_lang') as Lang) || 'tr',
  loading: true,
  error: null,

  init: async () => {
    try {
      const isInitial = !get().bootstrap;
      if (isInitial) set({ loading: true, error: null });
      const savedId = get().activeProfileId;
      const bootstrap = await api.bootstrap();
      let restoredState = get().profileState;
      if (savedId && !restoredState && bootstrap.profiles.some((p) => p.id === savedId)) {
        try {
          restoredState = await api.profileState(savedId);
        } catch {
          sessionStorage.removeItem(ACTIVE_PROFILE_KEY);
        }
      }
      set({
        bootstrap,
        profileState: restoredState,
        activeProfileId: restoredState ? savedId : get().activeProfileId,
        loading: false,
      });
    } catch (e: any) {
      set({ error: e.message, loading: false });
    }
  },

  selectProfile: async (id: string) => {
    sessionStorage.setItem(ACTIVE_PROFILE_KEY, id);
    set({ activeProfileId: id, loading: true });
    try {
      const profileState = await api.profileState(id);
      set({ profileState, loading: false });
    } catch (e: any) {
      set({ error: e.message, loading: false });
    }
  },

  refreshProfile: async () => {
    const id = get().activeProfileId;
    if (!id) return;
    const [profileState, bootstrap] = await Promise.all([api.profileState(id), api.bootstrap()]);
    set({ profileState, bootstrap });
  },

  logoutProfile: () => {
    sessionStorage.removeItem(ACTIVE_PROFILE_KEY);
    set({ activeProfileId: null, profileState: null });
  },

  unlockParent: async (password: string) => {
    const { token } = await api.parentLogin(password);
    setParentToken(token);
    set({ parentMode: true });
  },

  lockParent: () => {
    setParentToken(null);
    set({ parentMode: false });
  },

  toggleMute: () => {
    const next = !get().muted;
    setMuted(next);
    set({ muted: next, musicOn: next ? false : get().musicOn });
  },

  toggleMusic: () => {
    const next = !get().musicOn;
    if (next) {
      if (get().muted) {
        setMuted(false);
        set({ muted: false });
      }
      startMusic();
    } else {
      stopMusic();
    }
    set({ musicOn: next });
  },

  toggleLang: () => {
    const next: Lang = get().lang === 'tr' ? 'en' : 'tr';
    localStorage.setItem('bo_lang', next);
    set({ lang: next });
  },

  setAvatarLocal: (avatar) => {
    const ps = get().profileState;
    if (!ps) return;
    set({ profileState: { ...ps, profile: { ...ps.profile, avatar } } });
  },

  setProfileState: (s) => set({ profileState: s }),
}));
