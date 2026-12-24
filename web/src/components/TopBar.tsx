import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { levelProgress } from '../../../shared/engine.ts';
import { playClick } from '../lib/audio.ts';
import { t } from '../lib/i18n.ts';
import { useAppStore } from '../store/useAppStore.ts';
import { AvatarSVG } from './AvatarSVG.tsx';
import { ParentModal } from './ParentModal.tsx';

interface Props {
  backTo?: string;
  title?: string;
}

export function TopBar({ backTo, title }: Props) {
  const nav = useNavigate();
  const { profileState, parentMode, lockParent, muted, musicOn, toggleMute, toggleMusic, lang, toggleLang, logoutProfile } = useAppStore();
  const [showLock, setShowLock] = useState(false);

  const profile = profileState?.profile;
  const prog = profile ? levelProgress(profile.xp) : null;

  return (
    <>
      <header className="sticky top-0 z-30 bg-white/85 backdrop-blur-md border-b-2 border-sky-100 px-3 py-2 safe-top">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            {backTo && (
              <button
                onClick={() => { playClick(); nav(backTo); }}
                className="kid-btn px-3.5 py-2 bg-sky-100 hover:bg-sky-200 text-sky-800 text-sm md:text-base shadow-[0_3px_0_#bae6fd]"
              >
                {t(lang, 'back')}
              </button>
            )}
            {profile ? (
              <button
                onClick={() => { playClick(); nav('/avatar'); }}
                className="flex items-center gap-2.5 text-left rounded-2xl pr-3 py-0.5 hover:bg-sky-50 transition cursor-pointer"
                title="Avatarını düzenle"
              >
                <AvatarSVG avatar={profile.avatar} size={46} className="!rounded-2xl !border-2" />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-extrabold text-slate-800 truncate">{profile.name}</span>
                    <span className="text-xs font-extrabold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">
                      Sv.{prog?.level}
                    </span>
                  </div>
                  {prog && (
                    <div className="w-24 md:w-32 h-2 bg-slate-200 rounded-full overflow-hidden mt-1">
                      <div
                        className="h-full bg-gradient-to-r from-amber-400 to-pink-400 rounded-full transition-all"
                        style={{ width: `${Math.round(prog.ratio * 100)}%` }}
                      />
                    </div>
                  )}
                </div>
              </button>
            ) : (
              <span className="font-black text-lg text-sky-700">🌳 Bilgi Ormanı</span>
            )}
            {title && <span className="hidden md:inline font-extrabold text-slate-500 ml-2">/ {title}</span>}
          </div>

          <div className="flex items-center gap-1.5 md:gap-2">
            {profile && (profile.streak ?? 0) > 0 && (
              <div className="hidden sm:flex items-center gap-1 bg-orange-100 border-2 border-orange-300 px-2.5 py-1.5 rounded-2xl font-black text-orange-800 text-sm" title="Günlük Seri">
                <span>🔥</span>
                <span>{profile.streak}</span>
              </div>
            )}
            {profile && (
              <div className="flex items-center gap-1.5">
                <div className="flex items-center gap-1 bg-amber-100 border-2 border-amber-300 px-2.5 py-1.5 rounded-2xl font-black text-amber-900 text-sm md:text-base" title="Sınav & Okuma Altını">
                  <span>🪙</span>
                  <span>{profile.puan}</span>
                </div>
                <div className="flex items-center gap-1 bg-violet-100 border-2 border-violet-300 px-2.5 py-1.5 rounded-2xl font-black text-violet-900 text-sm md:text-base" title="Alışkanlık Yıldızı">
                  <span>⭐</span>
                  <span>{profile.habitStars ?? 0}</span>
                </div>
              </div>
            )}

            <button
              onClick={() => { playClick(); toggleLang(); }}
              className="kid-btn px-2.5 py-2 text-xs font-black bg-sky-50 border-2 border-sky-200 text-sky-700"
              title="Dil / Language"
            >
              {lang.toUpperCase()}
            </button>

            <button
              onClick={() => { playClick(); toggleMusic(); }}
              className={`kid-btn p-2.5 text-base border-2 ${musicOn ? 'bg-violet-100 border-violet-300 text-violet-700' : 'bg-slate-100 border-slate-200 text-slate-500'}`}
              title="Müzik"
            >
              🎵
            </button>
            <button
              onClick={() => toggleMute()}
              className={`kid-btn p-2.5 text-base border-2 ${!muted ? 'bg-emerald-100 border-emerald-300 text-emerald-700' : 'bg-rose-100 border-rose-300 text-rose-700'}`}
              title={muted ? 'Sesi Aç' : 'Sessiz'}
            >
              {muted ? '🔇' : '🔊'}
            </button>

            {parentMode ? (
              <div className="flex items-center gap-1">
                <button
                  onClick={() => { playClick(); nav('/parent'); }}
                  className="kid-btn px-3 py-2 bg-indigo-600 text-white text-xs md:text-sm shadow-[0_3px_0_#3730a3]"
                >
                  ⚙️ Ebeveyn
                </button>
                <button
                  onClick={() => { playClick(); lockParent(); }}
                  className="kid-btn px-2.5 py-2 bg-slate-200 text-slate-700 text-xs"
                  title="Ebeveyn modunu kilitle"
                >
                  🔓
                </button>
              </div>
            ) : (
              <button
                onClick={() => { playClick(); setShowLock(true); }}
                className="kid-btn px-2.5 py-2 bg-slate-100 hover:bg-slate-200 border-2 border-slate-200 text-slate-600 text-sm"
                title="Ebeveyn Modu"
              >
                🔒
              </button>
            )}

            {profile && (
              <button
                onClick={() => { playClick(); logoutProfile(); nav('/'); }}
                className="kid-btn px-2.5 py-2 bg-pink-100 hover:bg-pink-200 text-pink-700 text-xs md:text-sm"
                title="Profil Değiştir"
              >
                👥
              </button>
            )}
          </div>
        </div>
      </header>

      {showLock && <ParentModal onClose={() => setShowLock(false)} onUnlocked={() => { setShowLock(false); nav('/parent'); }} />}
    </>
  );
}
