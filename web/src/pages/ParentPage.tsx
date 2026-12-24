import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SKILLS, skillsFor } from '../../../shared/skills.ts';
import type { Habit, Level, Prize, Profile, Question, Redemption, SchoolExamAward } from '../../../shared/types.ts';
import { KidPinModal } from '../components/KidPinModal.tsx';
import { TopBar } from '../components/TopBar.tsx';
import { api, mediaUrl } from '../lib/api.ts';
import { useAppStore } from '../store/useAppStore.ts';

type Tab = 'profiles' | 'questions' | 'prizes' | 'ai';

export function ParentPage() {
  const nav = useNavigate();
  const { bootstrap, parentMode, init, refreshProfile } = useAppStore();
  const [tab, setTab] = useState<Tab>('profiles');

  // Questions state
  const [qSkill, setQSkill] = useState('t1.object');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [newPrompt, setNewPrompt] = useState('');
  const [newAnswer, setNewAnswer] = useState('');
  const [newDiff, setNewDiff] = useState<Level>(3);
  const [newImage, setNewImage] = useState('');
  const [importPreview, setImportPreview] = useState<{ file: File; validCount: number; errorCount: number; errors: { index: number; error: string }[] } | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  // Prizes & Habits state
  const [prizes, setPrizes] = useState<Prize[]>([]);
  const [redemptions, setRedemptions] = useState<(Redemption & { profileName: string })[]>([]);
  const [editingPrizeId, setEditingPrizeId] = useState<string | null>(null);
  const [prizeTitle, setPrizeTitle] = useState('');
  const [prizeEmoji, setPrizeEmoji] = useState('🎁');
  const [prizeCost, setPrizeCost] = useState(300);
  const [prizeStarCost, setPrizeStarCost] = useState(0);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [editingHabitId, setEditingHabitId] = useState<string | null>(null);
  const [habitTitle, setHabitTitle] = useState('');
  const [habitEmoji, setHabitEmoji] = useState('✨');
  const [habitPuan, setHabitPuan] = useState(100);
  const [habitDailyTarget, setHabitDailyTarget] = useState(1);
  const [habitLogDate, setHabitLogDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [habitLogs, setHabitLogs] = useState<Record<string, Record<string, number>>>({});
  const [busyHabitLog, setBusyHabitLog] = useState<string | null>(null);
  const [pinProfile, setPinProfile] = useState<Profile | null>(null);
  const [confirmDeleteProfile, setConfirmDeleteProfile] = useState<Profile | null>(null);
  const [schoolAwards, setSchoolAwards] = useState<SchoolExamAward[]>([]);
  const [saProfileId, setSaProfileId] = useState('');
  const [saKind, setSaKind] = useState<'school' | 'deneme'>('school');
  const [saTitle, setSaTitle] = useState('');
  const [saStars, setSaStars] = useState(100);

  // Password, Add Child & Family Goal state
  const [newPw, setNewPw] = useState('');
  const [newKidName, setNewKidName] = useState('');
  const [newKidGrade, setNewKidGrade] = useState(1);
  const [fgTitle, setFgTitle] = useState(bootstrap?.familyGoal?.title ?? '');
  const [fgTarget, setFgTarget] = useState(bootstrap?.familyGoal?.target ?? 3000);

  // AI state
  const [aiHasKey, setAiHasKey] = useState(false);
  const [aiKeyInput, setAiKeyInput] = useState('');
  const [aiSkill, setAiSkill] = useState('t1.object');
  const [aiDiff, setAiDiff] = useState<Level>(3);
  const [aiCount, setAiCount] = useState(5);
  const [aiGenImg, setAiGenImg] = useState(true);
  const [aiBusy, setAiBusy] = useState(false);
  const [aiQueue, setAiQueue] = useState<Question[]>([]);

  useEffect(() => {
    if (!parentMode || tab !== 'ai') return;
    Promise.all([api.aiStatus(), api.aiQueue()]).then(([st, q]) => {
      setAiHasKey(st.hasKey);
      setAiQueue(q);
    });
  }, [parentMode, tab]);

  useEffect(() => {
    if (!parentMode) return;
    api.listQuestions(qSkill).then(setQuestions).catch(() => {});
  }, [parentMode, qSkill]);

  useEffect(() => {
    if (!parentMode || tab !== 'prizes') return;
    Promise.all([api.listPrizes(), api.listRedemptions(), api.listHabits(), api.getHabitLogs(habitLogDate), api.listSchoolAwards()]).then(([p, r, h, hl, sa]) => {
      setPrizes(p);
      setRedemptions(r);
      setHabits(h);
      setHabitLogs(hl.logs);
      setSchoolAwards(sa);
      if (!saProfileId && bootstrap?.profiles?.[0]?.id) {
        setSaProfileId(bootstrap.profiles[0].id);
      }
    });
  }, [parentMode, tab, habitLogDate]);

  if (!parentMode) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 p-4">
        <div className="text-xl font-black text-slate-700">Ebeveyn modu kilitli.</div>
        <button onClick={() => nav('/')} className="kid-btn px-6 py-3 bg-sky-500 text-white">Ana Sayfaya Dön</button>
      </div>
    );
  }

  async function saveProfileSetting(p: Profile, patch: Partial<Profile>) {
    await api.updateProfile(p.id, {
      name: patch.name ?? p.name,
      grade: patch.grade ?? p.grade,
      settings: patch.settings ?? p.settings,
    });
    await init();
    await refreshProfile();
    setStatusMsg(`${p.name} güncellendi.`);
  }

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    const res = await api.uploadImage(f);
    setNewImage(res.path);
  }

  async function addQuestion(e: React.FormEvent) {
    e.preventDefault();
    if (!newPrompt.trim()) return;
    const type = qSkill === 't1.read' ? 'read_aloud' : qSkill === 't1.object' ? 'text_input' : 'number_input';
    const q: Question = {
      id: '',
      skill: qSkill,
      grade: qSkill.startsWith('m4') ? 4 : 1,
      difficulty: newDiff,
      type,
      prompt: newPrompt.trim(),
      image: newImage || undefined,
      answer: type === 'text_input' ? newAnswer.split(',').map((s) => s.trim()).filter(Boolean) : type === 'number_input' ? Number(newAnswer) : undefined,
      source: 'manual',
    };
    await api.saveQuestion(q);
    setNewPrompt('');
    setNewAnswer('');
    setNewImage('');
    setQuestions(await api.listQuestions(qSkill));
    setStatusMsg('Soru eklendi!');
  }

  async function changeDiff(q: Question, diff: Level) {
    await api.saveQuestion({ ...q, difficulty: diff });
    setQuestions(await api.listQuestions(qSkill));
  }

  async function removeQuestion(id: string) {
    await api.deleteQuestion(id);
    setQuestions(await api.listQuestions(qSkill));
  }

  async function onPickImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const res = await api.importFile(file, true);
    setImportPreview({ file, ...res });
  }

  async function confirmImport() {
    if (!importPreview) return;
    const res = await api.importFile(importPreview.file, false);
    setImportPreview(null);
    setQuestions(await api.listQuestions(qSkill));
    setStatusMsg(`${res.validCount} soru içe aktarıldı!`);
  }

  async function exportAll() {
    const data = await api.exportQuestions();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'bilgi-ormani-sorular.json';
    a.click();
    URL.revokeObjectURL(url);
  }

  async function addPrize(e: React.FormEvent) {
    e.preventDefault();
    if (!prizeTitle.trim()) return;
    const existing = editingPrizeId ? prizes.find((x) => x.id === editingPrizeId) : undefined;
    await api.savePrize({
      id: editingPrizeId ?? undefined,
      title: prizeTitle.trim(),
      emoji: prizeEmoji || '🎁',
      cost: prizeCost,
      starCost: prizeStarCost,
      active: existing ? existing.active : true,
    });
    setEditingPrizeId(null);
    setPrizeTitle('');
    setPrizeEmoji('🎁');
    setPrizeCost(300);
    setPrizeStarCost(0);
    setPrizes(await api.listPrizes());
    await init();
  }

  async function decide(id: string, decision: 'approved' | 'rejected') {
    await api.decideRedemption(id, decision);
    setRedemptions(await api.listRedemptions());
    await refreshProfile();
  }

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      <TopBar backTo="/map" title="Ebeveyn Modu" />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-6 space-y-5">
        {statusMsg && (
          <div className="rounded-2xl bg-emerald-100 border border-emerald-300 px-4 py-2.5 text-sm font-bold text-emerald-900 flex justify-between">
            <span>{statusMsg}</span>
            <button onClick={() => setStatusMsg(null)}>✕</button>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          {([
            ['profiles', '👧 Profiller & Ayarlar'],
            ['questions', '📚 Soru Bankası & İçe Aktar'],
            ['ai', '🤖 AI Soru Üretici'],
            ['prizes', '🎁 Ödüller & İstekler'],
          ] as [Tab, string][]).map(([id, label]) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`kid-btn px-4 py-2.5 text-sm ${tab === id ? 'bg-indigo-600 text-white' : 'bg-white text-slate-700'}`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* TAB 1: PROFILES */}
        {tab === 'profiles' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {bootstrap?.profiles.map((p) => (
                <div key={p.id} className="kid-card p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="font-black text-lg">{p.name} ({p.grade}. Sınıf)</div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-amber-700">🪙 {p.puan} • ⭐ {p.habitStars ?? 0} • XP {p.xp}</span>
                      <button
                        onClick={() => setConfirmDeleteProfile(p)}
                        className="text-xs text-rose-500 hover:text-rose-700 font-black px-2 py-1"
                        title="Profili sil"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <label className="font-bold text-slate-600">
                      İsim
                      <input
                        defaultValue={p.name}
                        onBlur={(e) => e.target.value !== p.name && saveProfileSetting(p, { name: e.target.value })}
                        className="mt-1 w-full px-3 py-1.5 rounded-xl border border-slate-300"
                      />
                    </label>
                    <label className="font-bold text-slate-600">
                      Sınıf
                      <select
                        value={p.grade}
                        onChange={(e) => saveProfileSetting(p, { grade: Number(e.target.value) })}
                        className="mt-1 w-full px-3 py-1.5 rounded-xl border border-slate-300"
                      >
                        {[1, 2, 3, 4].map((g) => <option key={g} value={g}>{g}. Sınıf</option>)}
                      </select>
                    </label>
                  </div>

                  <label className="flex items-center gap-2 text-sm font-bold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={p.settings.autoRead}
                      onChange={(e) => saveProfileSetting(p, { settings: { ...p.settings, autoRead: e.target.checked } })}
                    />
                    Soruları otomatik sesli oku (TTS)
                  </label>

                  <div className="flex items-center justify-between rounded-2xl bg-violet-50 border border-violet-200 px-3.5 py-2.5 text-sm">
                    <span className="font-bold text-violet-900">
                      {p.hasKidPin ? '🔒 Resimli şifre aktif' : '🔓 Resimli şifre yok'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setPinProfile(p)}
                      className="kid-btn px-3 py-1.5 bg-violet-600 hover:bg-violet-700 text-white text-xs"
                    >
                      {p.hasKidPin ? 'Şifreyi Düzenle' : 'Şifre Koy'}
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <label className="font-bold text-slate-600">
                      Soru Sayısı Kilidi
                      <select
                        value={p.settings.lockedCount ?? ''}
                        onChange={(e) => saveProfileSetting(p, { settings: { ...p.settings, lockedCount: e.target.value ? Number(e.target.value) : null } })}
                        className="mt-1 w-full px-3 py-1.5 rounded-xl border border-slate-300"
                      >
                        <option value="">Çocuk seçsin</option>
                        {[5, 10, 15, 20].map((n) => <option key={n} value={n}>{n} soru</option>)}
                      </select>
                    </label>
                    <label className="font-bold text-slate-600">
                      Soru başına süre (sn)
                      <input
                        type="number"
                        defaultValue={p.settings.secondsPerQuestion}
                        onBlur={(e) => saveProfileSetting(p, { settings: { ...p.settings, secondsPerQuestion: Math.max(10, Number(e.target.value) || 30) } })}
                        className="mt-1 w-full px-3 py-1.5 rounded-xl border border-slate-300"
                      />
                    </label>
                  </div>

                  <div className="space-y-1.5 pt-2 border-t border-slate-100">
                    <div className="text-xs font-black text-slate-500">Başlangıç Zorluk Ayarı (Konu Bazlı)</div>
                    {skillsFor(p.grade).map((sk) => (
                      <div key={sk.id} className="flex items-center justify-between text-xs font-bold">
                        <span>{sk.emoji} {sk.name}</span>
                        <select
                          defaultValue=""
                          onChange={(e) => api.setMasteryOverride(p.id, sk.id, e.target.value ? Number(e.target.value) : null).then(() => setStatusMsg('Zorluk güncellendi.'))}
                          className="px-2 py-1 rounded-lg border border-slate-200"
                        >
                          <option value="">Otomatik (adaptif)</option>
                          {[1, 2, 3, 4, 5].map((l) => <option key={l} value={l}>Zorluk {l}</option>)}
                        </select>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="kid-card p-5 flex flex-wrap items-center gap-3">
              <span className="font-black text-sm text-slate-700">➕ Yeni Çocuk Ekle:</span>
              <input
                value={newKidName}
                onChange={(e) => setNewKidName(e.target.value)}
                placeholder="İsim"
                className="flex-1 min-w-36 px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
              <select
                value={newKidGrade}
                onChange={(e) => setNewKidGrade(Number(e.target.value))}
                className="px-3 py-2 rounded-xl border border-slate-300 text-sm font-bold"
              >
                {[1, 2, 3, 4].map((g) => <option key={g} value={g}>{g}. Sınıf</option>)}
              </select>
              <button
                onClick={async () => {
                  if (!newKidName.trim()) return;
                  await api.createProfile(newKidName.trim(), newKidGrade);
                  setNewKidName('');
                  await init();
                  setStatusMsg('Yeni profil eklendi.');
                }}
                className="kid-btn px-4 py-2 bg-sky-600 text-white text-sm"
              >
                Ekle
              </button>
            </div>

            <div className="kid-card p-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-black text-sm text-slate-800">💾 Tam Yedekleme & Cihaz Taşıma (Windows ↔ Linux)</div>
                <div className="text-xs text-slate-500">Tüm profiller, puanlar, geçmiş, ödüller ve resimler tek .zip dosyasında.</div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => api.downloadBackup().catch((e) => setStatusMsg(e.message))}
                  className="kid-btn px-4 py-2 bg-emerald-600 text-white text-sm"
                >
                  ⬇️ Tam Yedek İndir (.zip)
                </button>
                <label className="kid-btn px-4 py-2 bg-indigo-100 text-indigo-800 text-sm cursor-pointer">
                  ⬆️ Yedek Yükle (.zip)
                  <input
                    type="file"
                    accept=".zip"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      await api.restoreBackup(f);
                      await init();
                      await refreshProfile();
                      setStatusMsg('Yedek başarıyla yüklendi!');
                    }}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div className="kid-card p-5 flex flex-wrap items-center gap-3">
              <span className="font-black text-sm text-slate-700">Aile Hedefi:</span>
              <input
                value={fgTitle}
                onChange={(e) => setFgTitle(e.target.value)}
                placeholder="Ödül (ör: Parka Gidiş)"
                className="flex-1 min-w-44 px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
              <input
                type="number"
                value={fgTarget}
                onChange={(e) => setFgTarget(Number(e.target.value))}
                className="w-28 px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
              <button
                onClick={async () => {
                  await api.saveFamilyGoal({ title: fgTitle, target: fgTarget });
                  await init();
                  setStatusMsg('Aile hedefi güncellendi.');
                }}
                className="kid-btn px-4 py-2 bg-emerald-600 text-white text-sm"
              >
                Güncelle
              </button>
            </div>

            <div className="kid-card p-5 flex flex-wrap items-center gap-3">
              <span className="font-black text-sm text-slate-700">Ebeveyn Şifresini Değiştir:</span>
              <input
                type="password"
                value={newPw}
                onChange={(e) => setNewPw(e.target.value)}
                placeholder="Yeni şifre (min 4 karakter)"
                className="px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
              <button
                onClick={async () => {
                  await api.changePassword(newPw);
                  setNewPw('');
                  setStatusMsg('Şifre değiştirildi.');
                }}
                className="kid-btn px-4 py-2 bg-indigo-600 text-white text-sm"
              >
                Kaydet
              </button>
            </div>
          </div>
        )}

        {/* TAB 2: QUESTIONS & IMPORT */}
        {tab === 'questions' && (
          <div className="space-y-4">
            <div className="kid-card p-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="font-black text-sm">Konu:</span>
                <select value={qSkill} onChange={(e) => setQSkill(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 font-bold text-sm">
                  {SKILLS.filter((s) => s.source === 'bank').map((s) => (
                    <option key={s.id} value={s.id}>{s.grade}. Sınıf — {s.name}</option>
                  ))}
                </select>
              </div>
              <div className="flex flex-wrap gap-2">
                <label className="kid-btn px-4 py-2 bg-emerald-600 text-white text-sm cursor-pointer">
                  📥 JSON / ZIP İçe Aktar
                  <input type="file" accept=".json,.zip" onChange={onPickImport} className="hidden" />
                </label>
                <button onClick={exportAll} className="kid-btn px-4 py-2 bg-slate-200 text-slate-800 text-sm">
                  📤 Dışa Aktar (JSON)
                </button>
              </div>
            </div>

            {importPreview && (
              <div className="kid-card p-4 bg-amber-50 border-amber-300 space-y-2">
                <div className="font-black text-sm">
                  Önizleme: {importPreview.validCount} geçerli soru, {importPreview.errorCount} hatalı.
                </div>
                {importPreview.errors.length > 0 && (
                  <div className="text-xs text-rose-700">{importPreview.errors.map((e) => `#${e.index}: ${e.error}`).join(' | ')}</div>
                )}
                <div className="flex gap-2">
                  <button onClick={confirmImport} className="kid-btn px-4 py-2 bg-emerald-600 text-white text-sm">Kaydet</button>
                  <button onClick={() => setImportPreview(null)} className="kid-btn px-4 py-2 bg-slate-200 text-slate-700 text-sm">İptal</button>
                </div>
              </div>
            )}

            {/* Add Question */}
            <form onSubmit={addQuestion} className="kid-card p-5 space-y-3">
              <div className="font-black text-sm text-slate-700">Yeni Soru Ekle</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  value={newPrompt}
                  onChange={(e) => setNewPrompt(e.target.value)}
                  placeholder={qSkill === 't1.read' ? 'Okunacak cümle' : 'Soru metni (ör: Resimdeki nesnenin adını yaz.)'}
                  className="px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
                {qSkill !== 't1.read' && (
                  <input
                    value={newAnswer}
                    onChange={(e) => setNewAnswer(e.target.value)}
                    placeholder="Doğru cevap (birden fazla ise virgülle)"
                    className="px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                )}
              </div>
              <div className="flex flex-wrap items-center gap-3 text-sm">
                <label className="font-bold">
                  Zorluk:
                  <select value={newDiff} onChange={(e) => setNewDiff(Number(e.target.value) as Level)} className="ml-2 px-2 py-1 rounded-lg border border-slate-300">
                    {[1, 2, 3, 4, 5].map((d) => <option key={d} value={d}>{d}</option>)}
                  </select>
                </label>
                <label className="kid-btn px-3 py-1.5 bg-sky-100 text-sky-800 cursor-pointer text-xs">
                  🖼️ Resim Yükle
                  <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
                </label>
                {newImage && <span className="text-xs font-bold text-emerald-700">Yüklendi ✓</span>}
                <button type="submit" className="kid-btn px-5 py-2 bg-indigo-600 text-white text-sm ml-auto">Ekle</button>
              </div>
            </form>

            {/* List */}
            <div className="kid-card p-4 space-y-2">
              <div className="text-xs font-black text-slate-500">Toplam {questions.length} soru</div>
              {questions.map((q) => (
                <div key={q.id} className="flex items-center justify-between gap-3 rounded-2xl bg-slate-50 px-3 py-2 text-sm">
                  <div className="flex items-center gap-3 min-w-0">
                    {q.image ? (
                      <img src={mediaUrl(q.image)} alt="" className="w-10 h-10 object-contain rounded-lg bg-white border" />
                    ) : (
                      <span className="text-2xl w-10 text-center">{q.emoji ?? '❓'}</span>
                    )}
                    <div className="min-w-0">
                      <div className="font-bold text-slate-800 truncate">{q.prompt}</div>
                      <div className="text-xs text-slate-500">
                        {Array.isArray(q.answer) ? q.answer.join(', ') : q.answer ?? ''} • {q.source}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <select
                      value={q.difficulty}
                      onChange={(e) => changeDiff(q, Number(e.target.value) as Level)}
                      className="px-2 py-1 rounded-lg border border-slate-300 text-xs font-bold"
                    >
                      {[1, 2, 3, 4, 5].map((d) => <option key={d} value={d}>Z{d}</option>)}
                    </select>
                    <button onClick={() => removeQuestion(q.id)} className="text-rose-500 hover:text-rose-700 font-bold px-2">🗑️</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: PRIZES & REDEMPTIONS */}
        {tab === 'prizes' && (
          <div className="space-y-4">
            <div className="kid-card p-5 space-y-3">
              <h3 className="font-black text-slate-800">Bekleyen Ödül İstekleri</h3>
              {redemptions.filter((r) => r.status === 'requested').length === 0 ? (
                <div className="text-sm text-slate-500">Bekleyen istek yok.</div>
              ) : (
                redemptions
                  .filter((r) => r.status === 'requested')
                  .map((r) => (
                    <div key={r.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-amber-50 px-4 py-3 text-sm font-bold">
                      <span>
                        {r.profileName}: {r.emoji} {r.title} (
                        {[r.cost > 0 ? `${r.cost} 🪙` : '', (r.starCost ?? 0) > 0 ? `${r.starCost} ⭐` : ''].filter(Boolean).join(' + ')}
                        )
                      </span>
                      <div className="flex gap-2">
                        <button onClick={() => decide(r.id, 'approved')} className="kid-btn px-3 py-1.5 bg-emerald-500 text-white text-xs">Onayla ✓</button>
                        <button onClick={() => decide(r.id, 'rejected')} className="kid-btn px-3 py-1.5 bg-rose-500 text-white text-xs">Reddet ✗</button>
                      </div>
                    </div>
                  ))
              )}
            </div>

            <form onSubmit={addPrize} className="kid-card p-5 flex flex-wrap items-center gap-3">
              <input value={prizeEmoji} onChange={(e) => setPrizeEmoji(e.target.value)} className="w-14 text-center px-2 py-2 rounded-xl border border-slate-300" />
              <input value={prizeTitle} onChange={(e) => setPrizeTitle(e.target.value)} placeholder="Yeni ödül adı (ör: Bisiklet turu)" className="flex-1 min-w-44 px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              <div className="flex items-center gap-1">
                <span className="text-sm">🪙</span>
                <input type="number" min={0} value={prizeCost} onChange={(e) => setPrizeCost(Math.max(0, Number(e.target.value)))} title="Altın maliyeti" className="w-20 px-2.5 py-2 rounded-xl border border-slate-300 text-sm" />
              </div>
              <div className="flex items-center gap-1">
                <span className="text-sm">⭐</span>
                <input type="number" min={0} value={prizeStarCost} onChange={(e) => setPrizeStarCost(Math.max(0, Number(e.target.value)))} title="Yıldız maliyeti" className="w-20 px-2.5 py-2 rounded-xl border border-slate-300 text-sm" />
              </div>
              <button type="submit" className="kid-btn px-4 py-2 bg-emerald-600 text-white text-sm">
                {editingPrizeId ? 'Kaydet' : 'Ödül Ekle'}
              </button>
              {editingPrizeId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingPrizeId(null);
                    setPrizeTitle('');
                    setPrizeEmoji('🎁');
                    setPrizeCost(300);
                    setPrizeStarCost(0);
                  }}
                  className="kid-btn px-3 py-2 bg-slate-200 text-slate-700 text-sm"
                >
                  İptal
                </button>
              )}
            </form>

            <div className="kid-card p-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {prizes.map((p) => (
                <div key={p.id} className="flex items-center justify-between gap-2 rounded-2xl bg-slate-50 px-4 py-2.5 text-sm font-bold">
                  <span className="truncate">
                    {p.emoji} {p.title} (
                    {[p.cost > 0 ? `${p.cost} 🪙` : '', (p.starCost ?? 0) > 0 ? `${p.starCost} ⭐` : ''].filter(Boolean).join(' + ')}
                    )
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => {
                        setEditingPrizeId(p.id);
                        setPrizeTitle(p.title);
                        setPrizeEmoji(p.emoji);
                        setPrizeCost(p.cost);
                        setPrizeStarCost(p.starCost ?? 0);
                      }}
                      className="px-2.5 py-1 rounded-full text-xs bg-sky-100 text-sky-700 hover:bg-sky-200"
                    >
                      Düzenle
                    </button>
                    <button
                      onClick={async () => {
                        await api.savePrize({ ...p, active: !p.active });
                        setPrizes(await api.listPrizes());
                        await init();
                      }}
                      className={`px-2.5 py-1 rounded-full text-xs ${p.active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-500'}`}
                    >
                      {p.active ? 'Aktif' : 'Pasif'}
                    </button>
                    <button
                      onClick={async () => {
                        await api.deletePrize(p.id);
                        if (editingPrizeId === p.id) {
                          setEditingPrizeId(null);
                          setPrizeTitle('');
                          setPrizeEmoji('🎁');
                          setPrizeCost(300);
                          setPrizeStarCost(0);
                        }
                        setPrizes(await api.listPrizes());
                        await init();
                      }}
                      className="px-2 py-1 rounded-full text-xs bg-rose-100 text-rose-700 hover:bg-rose-200"
                      title="Sil"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="kid-card p-5 space-y-3">
              <h3 className="font-black text-slate-800">✨ Günlük Alışkanlıklar</h3>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!habitTitle.trim()) return;
                  const existing = editingHabitId ? habits.find((x) => x.id === editingHabitId) : undefined;
                  await api.saveHabit({
                    id: editingHabitId ?? undefined,
                    title: habitTitle.trim(),
                    emoji: habitEmoji || '✨',
                    puan: habitPuan,
                    dailyTarget: habitDailyTarget,
                    active: existing ? existing.active : true,
                  });
                  setEditingHabitId(null);
                  setHabitTitle('');
                  setHabitEmoji('✨');
                  setHabitPuan(100);
                  setHabitDailyTarget(1);
                  setHabits(await api.listHabits());
                  await init();
                }}
                className="flex flex-wrap items-center gap-2"
              >
                <input value={habitEmoji} onChange={(e) => setHabitEmoji(e.target.value)} className="w-12 text-center px-2 py-2 rounded-xl border border-slate-300" />
                <input value={habitTitle} onChange={(e) => setHabitTitle(e.target.value)} placeholder="Yeni alışkanlık (ör: Odamı topladım)" className="flex-1 min-w-44 px-3 py-2 rounded-xl border border-slate-300 text-sm" />
                <input type="number" min={5} value={habitPuan} onChange={(e) => setHabitPuan(Number(e.target.value))} title="Puan" className="w-20 px-3 py-2 rounded-xl border border-slate-300 text-sm" />
                <input type="number" min={1} max={10} value={habitDailyTarget} onChange={(e) => setHabitDailyTarget(Math.max(1, Number(e.target.value)))} title="Günlük tekrar" className="w-16 px-3 py-2 rounded-xl border border-slate-300 text-sm" />
                <button type="submit" className="kid-btn px-4 py-2 bg-teal-600 text-white text-sm">
                  {editingHabitId ? 'Kaydet' : 'Ekle'}
                </button>
                {editingHabitId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingHabitId(null);
                      setHabitTitle('');
                      setHabitEmoji('✨');
                      setHabitPuan(100);
                      setHabitDailyTarget(1);
                    }}
                    className="kid-btn px-3 py-2 bg-slate-200 text-slate-700 text-sm"
                  >
                    İptal
                  </button>
                )}
              </form>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {habits.map((h) => (
                  <div key={h.id} className="flex items-center justify-between gap-2 rounded-2xl bg-slate-50 px-4 py-2.5 text-sm font-bold">
                    <span className="truncate">
                      {h.emoji} {h.title} (+{h.puan} ⭐{(h.dailyTarget ?? 1) > 1 ? ` • ${h.dailyTarget}x/gün` : ''})
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => {
                          setEditingHabitId(h.id);
                          setHabitTitle(h.title);
                          setHabitEmoji(h.emoji);
                          setHabitPuan(h.puan);
                          setHabitDailyTarget(h.dailyTarget ?? 1);
                        }}
                        className="px-2.5 py-1 rounded-full text-xs bg-sky-100 text-sky-700 hover:bg-sky-200"
                      >
                        Düzenle
                      </button>
                      <button
                        onClick={async () => {
                          await api.saveHabit({ ...h, active: !h.active });
                          setHabits(await api.listHabits());
                          await init();
                        }}
                        className={`px-2.5 py-1 rounded-full text-xs ${h.active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-500'}`}
                      >
                        {h.active ? 'Aktif' : 'Pasif'}
                      </button>
                      <button
                        onClick={async () => {
                          await api.deleteHabit(h.id);
                          if (editingHabitId === h.id) setEditingHabitId(null);
                          setHabits(await api.listHabits());
                          await init();
                        }}
                        className="px-2 py-1 rounded-full text-xs bg-rose-100 text-rose-700 hover:bg-rose-200"
                        title="Sil"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="kid-card p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-black text-slate-800">📋 Çocukların Alışkanlık Kayıtları</h3>
                  <p className="text-xs font-bold text-slate-500">
                    Yanlışlıkla tıklanan alışkanlıkları buradan düzeltebilirsin; yıldız (⭐) ve XP otomatik güncellenir.
                  </p>
                </div>
                <input
                  type="date"
                  value={habitLogDate}
                  onChange={(e) => setHabitLogDate(e.target.value)}
                  className="px-3 py-1.5 rounded-xl border border-slate-300 text-sm font-bold bg-white"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {bootstrap?.profiles.map((p) => (
                  <div key={p.id} className="rounded-2xl bg-slate-50 p-4 space-y-2 border border-slate-200">
                    <div className="flex items-center justify-between">
                      <span className="font-black text-slate-800">{p.name} ({p.grade}. Sınıf)</span>
                      <span className="text-xs font-black text-violet-700">⭐ {p.habitStars ?? 0}</span>
                    </div>
                    <div className="space-y-1.5">
                      {habits.filter((h) => h.active).map((h) => {
                        const target = h.dailyTarget ?? 1;
                        const count = habitLogs[p.id]?.[h.id] ?? 0;
                        const key = `${p.id}:${h.id}`;
                        const updateCount = async (nextCount: number) => {
                          setBusyHabitLog(key);
                          try {
                            const res = await api.setHabitLogCount({ profileId: p.id, habitId: h.id, date: habitLogDate, count: nextCount });
                            setHabitLogs((prev) => ({
                              ...prev,
                              [p.id]: { ...(prev[p.id] ?? {}), [h.id]: res.count },
                            }));
                            await Promise.all([init(), refreshProfile()]);
                            const sign = res.deltaStars > 0 ? `+${res.deltaStars}` : `${res.deltaStars}`;
                            setStatusMsg(`${p.name} • ${h.title}: ${res.count}/${target}${res.deltaStars !== 0 ? ` (${sign} ⭐)` : ''}`);
                          } finally {
                            setBusyHabitLog(null);
                          }
                        };
                        return (
                          <div key={h.id} className="flex items-center justify-between gap-2 bg-white rounded-xl px-3 py-1.5 text-xs font-bold border border-slate-100">
                            <span className="truncate">{h.emoji} {h.title}</span>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                disabled={count <= 0 || busyHabitLog === key}
                                onClick={() => updateCount(count - 1)}
                                className="w-6 h-6 rounded-lg bg-rose-100 hover:bg-rose-200 text-rose-700 font-black disabled:opacity-35 cursor-pointer"
                                title="Azalt"
                              >
                                −
                              </button>
                              <span className={`min-w-[34px] text-center font-black ${count >= target ? 'text-emerald-700' : 'text-slate-700'}`}>
                                {count}/{target}
                              </span>
                              <button
                                disabled={count >= target || busyHabitLog === key}
                                onClick={() => updateCount(count + 1)}
                                className="w-6 h-6 rounded-lg bg-emerald-100 hover:bg-emerald-200 text-emerald-700 font-black disabled:opacity-35 cursor-pointer"
                                title="Artır"
                              >
                                +
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="kid-card p-5 space-y-4">
              <div>
                <h3 className="font-black text-slate-800">🏅 Okul &amp; Deneme Sınavı Ödülü (100 / Tam Puan)</h3>
                <p className="text-xs font-bold text-slate-500">
                  Okul sınavında 100 alınca <b>+100 ⭐</b>, birden fazla dersi kapsayan Deneme sınavında tam puan alınca <b>+500 ⭐</b> ver!
                </p>
              </div>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const pid = saProfileId || bootstrap?.profiles?.[0]?.id;
                  if (!pid || !saTitle.trim()) return;
                  const res = await api.addSchoolAward({
                    profileId: pid,
                    title: saTitle.trim(),
                    kind: saKind,
                    stars: saStars,
                  });
                  setSaTitle('');
                  setSchoolAwards(await api.listSchoolAwards());
                  await Promise.all([init(), refreshProfile()]);
                  const pName = bootstrap?.profiles.find((x) => x.id === pid)?.name ?? '';
                  setStatusMsg(`${pName} için +${res.stars} ⭐ sınav ödülü eklendi!`);
                }}
                className="space-y-3"
              >
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => { setSaKind('school'); setSaStars(100); }}
                    className={`kid-btn px-3.5 py-2 text-xs ${saKind === 'school' ? 'bg-sky-500 text-white shadow-[0_3px_0_#0369a1]' : 'bg-slate-100 text-slate-700'}`}
                  >
                    📝 Okul Sınavı (+100 ⭐)
                  </button>
                  <button
                    type="button"
                    onClick={() => { setSaKind('deneme'); setSaStars(500); }}
                    className={`kid-btn px-3.5 py-2 text-xs ${saKind === 'deneme' ? 'bg-violet-600 text-white shadow-[0_3px_0_#5b21b6]' : 'bg-slate-100 text-slate-700'}`}
                  >
                    🏆 Deneme Sınavı (+500 ⭐)
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={saProfileId || bootstrap?.profiles?.[0]?.id || ''}
                    onChange={(e) => setSaProfileId(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-slate-300 text-sm font-bold bg-white"
                  >
                    {bootstrap?.profiles.map((p) => (
                      <option key={p.id} value={p.id}>{p.name} ({p.grade}. Sınıf)</option>
                    ))}
                  </select>
                  <input
                    value={saTitle}
                    onChange={(e) => setSaTitle(e.target.value)}
                    placeholder={saKind === 'deneme' ? 'Sınav adı (ör: 1. Genel Deneme)' : 'Sınav adı (ör: Matematik 1. Yazılı)'}
                    className="flex-1 min-w-44 px-3 py-2 rounded-xl border border-slate-300 text-sm font-bold"
                  />
                  <div className="flex items-center gap-1">
                    <span className="text-sm">⭐</span>
                    <input
                      type="number"
                      min={1}
                      value={saStars}
                      onChange={(e) => setSaStars(Math.max(1, Number(e.target.value)))}
                      className="w-20 px-2.5 py-2 rounded-xl border border-slate-300 text-sm font-bold"
                      title="Verilecek yıldız"
                    />
                  </div>
                  <button type="submit" className="kid-btn px-4 py-2 bg-amber-400 hover:bg-amber-500 text-amber-950 text-sm shadow-[0_3px_0_#d97706]">
                    Yıldız Ver ⭐
                  </button>
                </div>
              </form>

              {schoolAwards.length > 0 && (
                <div className="space-y-1.5 pt-2 border-t border-slate-100">
                  <div className="text-xs font-black text-slate-500">Verilen Sınav Ödülleri</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {schoolAwards.map((a) => (
                      <div key={a.id} className="flex items-center justify-between gap-2 rounded-xl bg-amber-50/70 border border-amber-200 px-3 py-2 text-xs font-bold">
                        <span className="truncate">
                          {a.kind === 'deneme' ? '🏆' : '📝'} <b>{a.profileName}</b>: {a.title} (+{a.stars} ⭐)
                        </span>
                        <button
                          onClick={async () => {
                            await api.deleteSchoolAward(a.id);
                            setSchoolAwards(await api.listSchoolAwards());
                            await Promise.all([init(), refreshProfile()]);
                            setStatusMsg(`${a.title} ödülü geri alındı (-${a.stars} ⭐).`);
                          }}
                          className="px-2 py-0.5 rounded-full bg-rose-100 hover:bg-rose-200 text-rose-700 shrink-0"
                          title="Ödülü geri al"
                        >
                          🗑️
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: AI GENERATOR & QUEUE */}
        {tab === 'ai' && (
          <div className="space-y-4">
            <div className="kid-card p-5 flex flex-wrap items-center gap-3">
              <span className="font-black text-sm text-slate-700">
                Gemini API Anahtarı ({aiHasKey ? 'Kayıtlı ✓' : 'Ayarlanmadı'}):
              </span>
              <input
                type="password"
                value={aiKeyInput}
                onChange={(e) => setAiKeyInput(e.target.value)}
                placeholder="AIza..."
                className="flex-1 min-w-48 px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
              <button
                onClick={async () => {
                  await api.saveAiKey(aiKeyInput);
                  setAiKeyInput('');
                  setAiHasKey(true);
                  setStatusMsg('Gemini API anahtarı kaydedildi.');
                }}
                className="kid-btn px-4 py-2 bg-indigo-600 text-white text-sm"
              >
                Kaydet
              </button>
            </div>

            <div className="kid-card p-5 space-y-3">
              <div className="font-black text-sm text-slate-700">AI ile Soru Üret (Onay Kuyruğuna Eklenir)</div>
              <div className="flex flex-wrap items-center gap-3 text-sm">
                <select value={aiSkill} onChange={(e) => setAiSkill(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 font-bold">
                  {SKILLS.map((s) => (
                    <option key={s.id} value={s.id}>{s.grade}. Sınıf — {s.name}</option>
                  ))}
                </select>
                <select value={aiDiff} onChange={(e) => setAiDiff(Number(e.target.value) as Level)} className="px-3 py-2 rounded-xl border border-slate-300 font-bold">
                  {[1, 2, 3, 4, 5].map((d) => <option key={d} value={d}>Zorluk {d}</option>)}
                </select>
                <select value={aiCount} onChange={(e) => setAiCount(Number(e.target.value))} className="px-3 py-2 rounded-xl border border-slate-300 font-bold">
                  {[3, 5, 8].map((n) => <option key={n} value={n}>{n} soru</option>)}
                </select>
                {aiSkill === 't1.object' && (
                  <label className="flex items-center gap-1.5 font-bold text-slate-700">
                    <input type="checkbox" checked={aiGenImg} onChange={(e) => setAiGenImg(e.target.checked)} />
                    Çizgi film resmi üret
                  </label>
                )}
                <button
                  disabled={!aiHasKey || aiBusy}
                  onClick={async () => {
                    setAiBusy(true);
                    try {
                      const r = await api.aiGenerate(aiSkill, aiDiff, aiCount, aiGenImg);
                      setAiQueue(await api.aiQueue());
                      setStatusMsg(`${r.generated} soru onay kuyruğuna eklendi!`);
                    } catch (e: any) {
                      setStatusMsg(e.message);
                    } finally {
                      setAiBusy(false);
                    }
                  }}
                  className="kid-btn px-5 py-2 bg-violet-600 disabled:opacity-40 text-white ml-auto"
                >
                  {aiBusy ? 'Üretiliyor...' : 'Üret ✨'}
                </button>
              </div>
            </div>

            <div className="kid-card p-5 space-y-3">
              <h3 className="font-black text-slate-800">Onay Kuyruğu ({aiQueue.length})</h3>
              {aiQueue.length === 0 ? (
                <div className="text-sm text-slate-500">Onay bekleyen AI sorusu yok.</div>
              ) : (
                aiQueue.map((q) => (
                  <div key={q.id} className="flex items-center justify-between gap-3 rounded-2xl bg-slate-50 p-3 text-sm">
                    <div className="flex items-center gap-3 min-w-0">
                      {q.image ? (
                        <img src={mediaUrl(q.image)} alt="" className="w-12 h-12 object-contain rounded-xl bg-white border" />
                      ) : (
                        <span className="text-2xl w-10 text-center">{q.emoji ?? '🤖'}</span>
                      )}
                      <div className="min-w-0">
                        <div className="font-bold text-slate-800">{q.prompt}</div>
                        <div className="text-xs text-slate-500">
                          {q.skill} • Z{q.difficulty} • Cevap: {Array.isArray(q.answer) ? q.answer.join(', ') : q.choices && typeof q.answer === 'number' ? String(q.choices[q.answer]) : q.answer ?? '-'}
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <button
                        onClick={async () => {
                          await api.aiApprove(q.id);
                          setAiQueue((prev) => prev.filter((x) => x.id !== q.id));
                          setStatusMsg('Soru bankaya eklendi ✓');
                        }}
                        className="kid-btn px-3 py-1.5 bg-emerald-500 text-white text-xs"
                      >
                        Onayla ✓
                      </button>
                      <button
                        onClick={async () => {
                          await api.aiReject(q.id);
                          setAiQueue((prev) => prev.filter((x) => x.id !== q.id));
                        }}
                        className="kid-btn px-3 py-1.5 bg-rose-500 text-white text-xs"
                      >
                        Sil ✗
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </main>

      {pinProfile && (
        <KidPinModal
          profile={pinProfile}
          mode="set"
          onClose={() => setPinProfile(null)}
          onSuccess={async () => {
            const name = pinProfile.name;
            setPinProfile(null);
            await init();
            setStatusMsg(`${name} için resimli şifre güncellendi!`);
          }}
        />
      )}

      {confirmDeleteProfile && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="kid-card bg-white w-full max-w-sm p-6 space-y-4 text-center">
            <div className="text-4xl">🗑️</div>
            <div className="text-lg font-black text-slate-800">
              {confirmDeleteProfile.name} profilini silmek istediğine emin misin?
            </div>
            <div className="text-xs font-bold text-slate-500">
              Bu işlem geri alınamaz; tüm puan, yıldız ve ilerleme silinir.
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setConfirmDeleteProfile(null)}
                className="kid-btn flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm"
              >
                Vazgeç
              </button>
              <button
                onClick={async () => {
                  const p = confirmDeleteProfile;
                  setConfirmDeleteProfile(null);
                  await api.deleteProfile(p.id);
                  await init();
                  setStatusMsg(`${p.name} silindi.`);
                }}
                className="kid-btn flex-1 py-2.5 bg-rose-500 hover:bg-rose-600 text-white text-sm shadow-[0_4px_0_#be123c]"
              >
                Evet, Sil
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
