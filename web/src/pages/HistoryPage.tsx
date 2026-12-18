import { useNavigate } from 'react-router-dom';
import { getSkill, skillsFor, topicName } from '../../../shared/skills.ts';
import { TopBar } from '../components/TopBar.tsx';
import { useAppStore } from '../store/useAppStore.ts';

export function HistoryPage() {
  const nav = useNavigate();
  const { profileState } = useAppStore();

  if (!profileState) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <button onClick={() => nav('/')} className="kid-btn px-6 py-3 bg-sky-500 text-white">Girişe Dön</button>
      </div>
    );
  }

  const { profile, mastery, history } = profileState;
  const gradeSkills = skillsFor(profile.grade);
  const mMap = new Map(mastery.map((m) => [m.skill, m]));

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-50 via-indigo-50 to-white flex flex-col">
      <TopBar backTo="/map" title="Geçmiş & Performans" />
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-6 space-y-6">
        {/* Skill Mastery */}
        <div className="kid-card p-5 space-y-4">
          <h2 className="text-lg font-black text-slate-800">Konu Seviyeleri</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {gradeSkills.map((sk) => {
              const m = mMap.get(sk.id);
              const lvl = m ? m.level : 1;
              const acc = m && m.attempts > 0 ? Math.round((m.correct / m.attempts) * 100) : null;
              return (
                <div key={sk.id} className="rounded-2xl bg-sky-50/70 border border-sky-100 p-3.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-black text-slate-800">{sk.emoji} {sk.name}</span>
                    <span className="text-xs font-black text-sky-700">Sv.{lvl.toFixed(1)} / 5</span>
                  </div>
                  <div className="h-2.5 bg-white rounded-full overflow-hidden border border-sky-100">
                    <div className="h-full bg-sky-500 rounded-full" style={{ width: `${(lvl / 5) * 100}%` }} />
                  </div>
                  <div className="text-xs font-bold text-slate-500 flex justify-between">
                    <span>{m?.attempts ?? 0} soru çözüldü</span>
                    {acc !== null && <span>Başarı: %{acc}</span>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Performance Chart */}
        {history.length > 0 && (
          <div className="kid-card p-5 space-y-3">
            <h2 className="text-lg font-black text-slate-800">Son Sınavlar Başarı Grafiği (%)</h2>
            <div className="flex items-end gap-2 h-36 pt-4 px-2 bg-sky-50/60 rounded-2xl border border-sky-100">
              {history.slice(0, 12).reverse().map((ex) => {
                const pct = ex.questionCount ? Math.round((ex.correct / ex.questionCount) * 100) : 0;
                return (
                  <div key={ex.id} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                    <span className="text-[10px] font-black text-slate-600">{pct}%</span>
                    <div
                      className={`w-full max-w-8 rounded-t-xl transition-all ${
                        pct >= 80 ? 'bg-emerald-400' : pct >= 50 ? 'bg-amber-400' : 'bg-rose-400'
                      }`}
                      style={{ height: `${Math.max(8, pct)}%` }}
                      title={`${topicName(ex.topicId)}: %${pct}`}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Exam History */}
        <div className="kid-card p-5 space-y-3">
          <h2 className="text-lg font-black text-slate-800">Son Sınavlar</h2>
          {history.length === 0 ? (
            <div className="text-sm font-bold text-slate-500 py-4 text-center">Henüz tamamlanmış sınav yok.</div>
          ) : (
            <div className="space-y-2">
              {history.map((ex) => {
                const dateStr = new Date(ex.finishedAt).toLocaleString('tr-TR', { dateStyle: 'short', timeStyle: 'short' });
                const sk = getSkill(ex.topicId);
                return (
                  <div key={ex.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-slate-50 px-4 py-3 text-sm">
                    <div>
                      <div className="font-black text-slate-800">{sk?.emoji ?? '🎲'} {topicName(ex.topicId)}</div>
                      <div className="text-xs font-bold text-slate-400">{dateStr} • {ex.timeUsedSec} sn</div>
                    </div>
                    <div className="flex items-center gap-3 font-black">
                      <span className="text-emerald-700">{ex.correct}/{ex.questionCount} doğru</span>
                      <span>{'⭐'.repeat(ex.stars)}</span>
                      <span className="bg-amber-100 text-amber-800 px-2.5 py-0.5 rounded-full">+{ex.puanEarned} 🪙</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
