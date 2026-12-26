import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { karmaId, skillsFor, SUBJECTS } from '../../../shared/skills.ts';
import type { SubjectId } from '../../../shared/types.ts';
import { Mascot } from '../components/Mascot.tsx';
import { TopBar } from '../components/TopBar.tsx';
import { playClick } from '../lib/audio.ts';
import { useAppStore } from '../store/useAppStore.ts';

export function IslandPage() {
  const { subject } = useParams<{ subject: SubjectId }>();
  const nav = useNavigate();
  const { profileState } = useAppStore();
  const profile = profileState?.profile;

  const subj = SUBJECTS.find((s) => s.id === subject);
  const skills = profile && subject ? skillsFor(profile.grade, subject) : [];

  const [selectedTopic, setSelectedTopic] = useState<string>(skills[0]?.id ?? '');
  const [readMode, setReadMode] = useState<'normal' | 'long'>('normal');
  const [bilsemMode, setBilsemMode] = useState<'warmup' | 'exam' | 'full'>('warmup');
  const [count, setCount] = useState<number>(profile?.settings.lockedCount ?? 10);
  const [timed, setTimed] = useState<boolean>(
    profile?.settings.lockedTimer !== null && profile?.settings.lockedTimer !== undefined
      ? profile.settings.lockedTimer
      : profile?.settings.defaultTimer ?? false,
  );

  if (!profile || !subj) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <button onClick={() => nav('/map')} className="kid-btn px-6 py-3 bg-sky-500 text-white">Haritaya Dön</button>
      </div>
    );
  }

  const masteryMap = new Map(profileState.mastery.map((m) => [m.skill, m]));
  const counts = profile.settings.questionCounts ?? [5, 10, 15, 20];
  const canKarma = skills.filter((s) => s.id !== 't1.read').length > 1;
  const kId = karmaId(subj.id, profile.grade);

  function handleBilsemMode(next: 'warmup' | 'exam' | 'full') {
    playClick();
    setBilsemMode(next);
    if (next === 'full') {
      setCount(49);
      if (canKarma) setSelectedTopic(kId);
    } else if (count === 49) {
      setCount(profile?.settings.lockedCount ?? 10);
    }
  }

  function startExam() {
    if (!selectedTopic) return;
    playClick();
    nav('/exam', {
      state: {
        topicId: selectedTopic,
        subject: subj!.id,
        count: subj!.id === 'bilsem' && bilsemMode === 'full' ? 49 : count,
        timed: subj!.id === 'bilsem' && bilsemMode === 'full' ? true : timed,
        readMode: selectedTopic === 't1.read' ? readMode : undefined,
        bilsemMode: subj!.id === 'bilsem' ? bilsemMode : undefined,
      },
    });
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-100 via-teal-50 to-emerald-50 flex flex-col">
      <TopBar backTo="/map" title={subj.place} />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-6 space-y-6">
        <Mascot pose="happy" message={`${subj.place}'na hoş geldin! Konunu seç ve başla!`} size={80} />

        {subj.id === 'bilsem' && (
          <button
            onClick={() => { playClick(); nav('/bilsem-rotation'); }}
            className="kid-card w-full p-4 bg-gradient-to-r from-violet-100 via-sky-50 to-amber-100 border-violet-300 hover:scale-[1.01] transition cursor-pointer flex items-center justify-between gap-4 text-left"
          >
            <div className="flex items-center gap-3">
              <span className="text-4xl">🔄</span>
              <div>
                <div className="font-black text-slate-800 text-base md:text-lg">
                  Döndürme Atölyesi (İnteraktif Anlatım)
                </div>
                <div className="text-xs font-bold text-slate-600">
                  Saat yönü, tersi, 90°/180°/270° ve iki adımlı dönüşleri çevirerek öğren!
                </div>
              </div>
            </div>
            <span className="kid-btn px-4 py-2 bg-violet-600 text-white text-xs shadow-[0_3px_0_#5b21b6] shrink-0">
              Aç! ✨
            </span>
          </button>
        )}

        {/* Topics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {skills.map((sk) => {
            const m = masteryMap.get(sk.id);
            const lvl = m ? Math.round(m.override ?? m.level) : 1;
            const active = selectedTopic === sk.id;
            return (
              <button
                key={sk.id}
                onClick={() => { playClick(); setSelectedTopic(sk.id); }}
                className={`kid-card p-5 text-left transition cursor-pointer flex items-start gap-4 ${
                  active ? 'ring-4 ring-sky-400 bg-sky-50/70' : 'hover:border-sky-200'
                }`}
              >
                <div className="w-14 h-14 rounded-2xl bg-sky-100 flex items-center justify-center text-3xl shrink-0">
                  {sk.emoji}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-lg font-black text-slate-800">{sk.name}</div>
                  <div className="text-xs font-bold text-slate-500 mt-0.5">{sk.description}</div>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-xs font-black text-amber-700 bg-amber-100 px-2.5 py-0.5 rounded-full">
                      {'⭐'.repeat(lvl)}{'☆'.repeat(5 - lvl)} (Sv.{lvl})
                    </span>
                    {m && m.attempts > 0 && (
                      <span className="text-xs font-bold text-slate-400">{m.attempts} soru</span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}

          {canKarma && (
            <button
              onClick={() => { playClick(); setSelectedTopic(kId); }}
              className={`kid-card p-5 text-left transition cursor-pointer flex items-start gap-4 ${
                selectedTopic === kId ? 'ring-4 ring-violet-400 bg-violet-50/70' : 'hover:border-violet-200'
              }`}
            >
              <div className="w-14 h-14 rounded-2xl bg-violet-100 flex items-center justify-center text-3xl shrink-0">
                🎲
              </div>
              <div className="flex-1">
                <div className="text-lg font-black text-slate-800">Karma {subj.name}</div>
                <div className="text-xs font-bold text-slate-500 mt-0.5">Tüm konulardan karışık sorular!</div>
              </div>
            </button>
          )}
        </div>

        {/* Exam Setup */}
        <div className="kid-card p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <div className="text-sm font-black text-slate-600 mb-2">Kaç Soru Olsun?</div>
              {subj.id === 'bilsem' && bilsemMode === 'full' ? (
                <div className="rounded-2xl bg-amber-50 border-2 border-amber-300 px-4 py-3 text-amber-950 font-black text-base inline-flex items-center gap-2">
                  🏁 49 Soru (Tam Deneme Sınavı)
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {counts.map((c) => {
                    const locked = profile.settings.lockedCount !== null && profile.settings.lockedCount !== c;
                    return (
                      <button
                        key={c}
                        disabled={locked}
                        onClick={() => { playClick(); setCount(c); }}
                        className={`kid-btn px-5 py-3 text-lg ${
                          count === c
                            ? 'bg-sky-500 text-white shadow-[0_4px_0_#0369a1]'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        } ${locked ? 'opacity-40 cursor-not-allowed' : ''}`}
                      >
                        {c} Soru
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div>
              <div className="text-sm font-black text-slate-600 mb-2">Zamanlayıcı</div>
              <div className="flex gap-3">
                <button
                  disabled={profile.settings.lockedTimer !== null}
                  onClick={() => { playClick(); setTimed(false); }}
                  className={`kid-btn flex-1 py-3 px-4 text-base ${
                    !timed ? 'bg-emerald-500 text-white shadow-[0_4px_0_#047857]' : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  🐢 Rahat (Süresiz)
                </button>
                <button
                  disabled={profile.settings.lockedTimer !== null}
                  onClick={() => { playClick(); setTimed(true); }}
                  className={`kid-btn flex-1 py-3 px-4 text-base ${
                    timed ? 'bg-amber-400 text-amber-950 shadow-[0_4px_0_#d97706]' : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  ⏱️ Süreli (+Bonus)
                </button>
              </div>
            </div>
          </div>

          {selectedTopic === 't1.read' && (
            <div>
              <div className="text-sm font-black text-slate-600 mb-2">Okuma Modu</div>
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() => { playClick(); setReadMode('normal'); }}
                  className={`kid-btn flex-1 min-w-44 py-3 px-4 text-base ${
                    readMode === 'normal' ? 'bg-sky-500 text-white shadow-[0_4px_0_#0369a1]' : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  📖 Normal Cümleler (≤ 7 kelime)
                </button>
                <button
                  onClick={() => { playClick(); setReadMode('long'); }}
                  className={`kid-btn flex-1 min-w-44 py-3 px-4 text-base ${
                    readMode === 'long' ? 'bg-violet-500 text-white shadow-[0_4px_0_#5b21b6]' : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  📜 Uzun Cümleler (&gt; 7 kelime)
                </button>
              </div>
            </div>
          )}

          {subj.id === 'bilsem' && (
            <div>
              <div className="text-sm font-black text-slate-600 mb-2">BİLSEM Modu</div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <button
                  onClick={() => handleBilsemMode('warmup')}
                  className={`kid-btn py-3 px-4 text-sm sm:text-base ${
                    bilsemMode === 'warmup' ? 'bg-sky-500 text-white shadow-[0_4px_0_#0369a1]' : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  🌤️ Isınma Modu
                </button>
                <button
                  onClick={() => handleBilsemMode('exam')}
                  className={`kid-btn py-3 px-4 text-sm sm:text-base ${
                    bilsemMode === 'exam' ? 'bg-violet-600 text-white shadow-[0_4px_0_#5b21b6]' : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  ⏱️ Hızlı Sınav Modu
                </button>
                <button
                  onClick={() => handleBilsemMode('full')}
                  className={`kid-btn py-3 px-4 text-sm sm:text-base ${
                    bilsemMode === 'full' ? 'bg-amber-500 text-white shadow-[0_4px_0_#b45309]' : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  🏆 Tam Deneme (49 Soru)
                </button>
              </div>
              {bilsemMode === 'exam' && (
                <div className="text-xs font-bold text-violet-700 mt-2">
                  Gerçek BİLSEM PDF tarzı karma: Analoji, Hangisi Farklı, 4 yönlü Ayna/Su Yansıması, Negatif, Kağıt Katlama & Delik, Üstten Görünüm, Gölge, 3×3 Fark (⊖) ve döndürme! (Soru başı maks. 44 sn, son 10 sn uyarı + son saniye alarmı)
                </div>
              )}
              {bilsemMode === 'full' && (
                <div className="text-xs font-bold text-amber-800 mt-2">
                  🏆 Tam 49 Soruluk Gerçek Deneme! Sorular <strong>Kolay → Orta → Zor</strong> şeklinde kademeli zorlaşır. Her soru 44 saniyedir, son 10 saniyede uyarı sesi + ekran notu, son saniyede alarm çalar. İstediğin an duraklatabilirsin!
                </div>
              )}
            </div>
          )}

          <button
            onClick={startExam}
            disabled={!selectedTopic}
            className="kid-btn w-full py-4 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white text-2xl shadow-[0_6px_0_#047857]"
          >
            Hazır mısın? Başla! 🚀
          </button>
        </div>
      </main>
    </div>
  );
}
