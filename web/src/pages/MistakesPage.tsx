import confetti from 'canvas-confetti';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { checkAnswer, correctAnswerText } from '../../../shared/engine.ts';
import type { Question } from '../../../shared/types.ts';
import { Mascot } from '../components/Mascot.tsx';
import { TopBar } from '../components/TopBar.tsx';
import { api, mediaUrl } from '../lib/api.ts';
import { playCorrect, playWrong } from '../lib/audio.ts';
import { useAppStore } from '../store/useAppStore.ts';

interface MistakeItem {
  id: string;
  skill: string;
  wrongCount: number;
  question: Question;
}

export function MistakesPage() {
  const nav = useNavigate();
  const { profileState, refreshProfile } = useAppStore();
  const [list, setList] = useState<MistakeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [answer, setAnswer] = useState('');
  const [msg, setMsg] = useState<string | null>(null);

  const profile = profileState?.profile;

  useEffect(() => {
    if (!profile) return;
    api.mistakes(profile.id).then((rows) => {
      setList(rows);
      setLoading(false);
    });
  }, [profile]);

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <button onClick={() => nav('/')} className="kid-btn px-6 py-3 bg-sky-500 text-white">Girişe Dön</button>
      </div>
    );
  }

  const current = list[0];

  async function tryAnswer(given: string | number) {
    if (!current || !profile) return;
    const res = checkAnswer(current.question, given);
    if (res === 'correct') {
      playCorrect();
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 } });
      await api.resolveMistake(profile.id, current.id);
      await refreshProfile();
      setList((prev) => prev.slice(1));
      setAnswer('');
      setMsg('Harika! Hatayı düzelttin ve +15 🪙 kazandın!');
    } else {
      playWrong();
      setMsg(`Biraz daha dikkat! Doğrusu: ${correctAnswerText(current.question)}`);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-rose-50 via-amber-50 to-sky-100 flex flex-col">
      <TopBar backTo="/map" title="Hata Avı" />
      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-6 space-y-5">
        {msg && <div className="kid-card p-4 bg-emerald-50 border-emerald-300 font-black text-emerald-800 text-center">{msg}</div>}

        {loading ? (
          <div className="kid-card p-8 text-center font-bold">Yükleniyor...</div>
        ) : !current ? (
          <div className="kid-card p-8 text-center space-y-4">
            <Mascot pose="cheer" message="Tebrikler! Hiç bekleyen hatan kalmadı!" size={96} className="justify-center" />
            <button onClick={() => nav('/map')} className="kid-btn px-6 py-3 bg-sky-500 text-white">Haritaya Dön</button>
          </div>
        ) : (
          <div className="kid-card p-6 space-y-5">
            <div className="flex justify-between text-xs font-black text-rose-600">
              <span>Kalan Hata: {list.length}</span>
              <span>Çözünce +15 🪙</span>
            </div>
            <h2 className="text-xl font-black text-center text-slate-800">{current.question.prompt}</h2>
            {current.question.image && (
              <img src={mediaUrl(current.question.image)} alt="" className="w-40 h-40 object-contain mx-auto rounded-2xl border-2 border-sky-100" />
            )}
            {current.question.emoji && !current.question.image && (
              <div className="text-6xl text-center">{current.question.emoji}</div>
            )}
            {current.question.display && (
              <div className="text-4xl font-black text-center text-indigo-700">{current.question.display}</div>
            )}

            {current.question.type === 'multiple_choice' && current.question.choices ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {current.question.choices.map((c, idx) => (
                  <button
                    key={idx}
                    onClick={() => tryAnswer(idx)}
                    className="kid-btn py-4 bg-sky-50 hover:bg-sky-100 border-2 border-sky-200 text-lg"
                  >
                    {typeof c === 'string' ? c : c.text}
                  </button>
                ))}
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (answer.trim()) tryAnswer(answer);
                }}
                className="flex gap-2 max-w-sm mx-auto"
              >
                <input
                  type={current.question.type === 'number_input' ? 'number' : 'text'}
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  placeholder="Cevap..."
                  className="flex-1 px-4 py-3 rounded-2xl border-2 border-sky-300 text-center text-xl font-black"
                />
                <button type="submit" className="kid-btn px-5 py-3 bg-emerald-500 text-white">Dene ✓</button>
              </form>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
