import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getSpeciesDef, PET_SPECIES } from '../../../shared/pets.ts';
import type { PetSpecies } from '../../../shared/types.ts';
import { PetSVG } from '../components/PetSVG.tsx';
import { api, setFamilyToken } from '../lib/api.ts';
import { playClick, playCheer } from '../lib/audio.ts';
import { useAppStore } from '../store/useAppStore.ts';

type AuthTab = 'login' | 'register' | 'legacy';

export function LandingPage() {
  const nav = useNavigate();
  const { init, selectProfile } = useAppStore();

  const [heroSpecies, setHeroSpecies] = useState<PetSpecies>('capybara');
  const [heroStage, setHeroStage] = useState<1 | 3 | 5>(3);
  const [heroBounce, setHeroBounce] = useState(0);

  const [authOpen, setAuthOpen] = useState<AuthTab | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [childName, setChildName] = useState('');
  const [childGrade, setChildGrade] = useState(1);
  const [kvkkOk, setKvkkOk] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const activeDef = getSpeciesDef(heroSpecies);

  useEffect(() => {
    document.title = 'PatiBilge — Evcil Dostunla Öğren, Alışkanlık Kazan!';
  }, []);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setBusy(true);
    try {
      const res = await api.loginFamily(email, password);
      setFamilyToken(res.token);
      setAuthOpen(null);
      await init();
    } catch (error) {
      setErr((error as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function handleLegacyLogin(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setBusy(true);
    try {
      const res = await api.parentLogin(password);
      setFamilyToken(res.token);
      setAuthOpen(null);
      await init();
    } catch (error) {
      setErr((error as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    if (!kvkkOk) {
      setErr('Lütfen KVKK Aydınlatma Metni’ni onaylayın.');
      return;
    }
    setBusy(true);
    try {
      const res = await api.registerFamily({
        email,
        password,
        kvkkAccepted: kvkkOk,
        childName: childName.trim() || 'Kaşif',
        childGrade,
        guestTrial: { species: heroSpecies, grade: childGrade, nickname: childName.trim() || 'Kaşif' },
      });
      setFamilyToken(res.token);
      setAuthOpen(null);
      await init();
      await selectProfile(res.profile.id);
      playCheer();
      nav('/map');
    } catch (error) {
      setErr((error as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-100 via-amber-50/70 to-pink-50 flex flex-col text-slate-800">
      {/* Sticky Top Navbar */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b-2 border-sky-100 px-4 py-3 safe-top">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-3xl leading-none">🐾</span>
            <div className="leading-tight">
              <div className="font-black text-xl text-sky-900 tracking-tight">PatiBilge</div>
              <div className="text-[10px] font-extrabold text-emerald-700 hidden sm:block">
                6–10 Yaş Reklamsız Öğrenme &amp; Alışkanlık
              </div>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-5 text-sm font-extrabold text-slate-600">
            <a href="#ozellikler" className="hover:text-sky-700 transition">Özellikler</a>
            <a href="#dostlar" className="hover:text-sky-700 transition">Evcil Dostlar</a>
            <a href="#nasil-calisir" className="hover:text-sky-700 transition">Nasıl Çalışır?</a>
            <button onClick={() => { playClick(); nav('/kvkk'); }} className="hover:text-sky-700 transition cursor-pointer">
              Güvenlik &amp; KVKK
            </button>
          </nav>

          <div className="flex items-center gap-2">
            <button
              onClick={() => { playClick(); setErr(null); setAuthOpen('login'); }}
              className="kid-btn px-3.5 py-2 bg-sky-100 hover:bg-sky-200 text-sky-900 text-xs sm:text-sm font-black shadow-[0_3px_0_#bae6fd]"
            >
              👨‍👩‍👧‍👦 Aile Girişi
            </button>
            <button
              onClick={() => { playClick(); nav('/deneme'); }}
              className="kid-btn px-4 py-2 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-700 hover:to-fuchsia-700 text-white text-xs sm:text-sm font-black shadow-[0_3px_0_#5b21b6]"
            >
              🥚 Ücretsiz Dene
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="max-w-6xl mx-auto px-4 pt-8 pb-12 md:pt-12 md:pb-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="lg:col-span-7 space-y-5 text-center lg:text-left"
          >
            <div className="inline-flex flex-wrap items-center justify-center lg:justify-start gap-2 px-3.5 py-1.5 rounded-full bg-white/90 border-2 border-emerald-200 shadow-sm text-xs font-black text-emerald-800">
              <span>🛡️ %100 Reklamsız</span>
              <span>•</span>
              <span>🔒 KVKK Uyumlu</span>
              <span>•</span>
              <span>🎒 1–4. Sınıf</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 leading-tight tracking-tight">
              Çocuğun <span className="text-violet-700">evcil dostunu büyütürken</span> ders çalışsın, güzel alışkanlıklar kazansın!
            </h1>

            <p className="text-base sm:text-lg font-semibold text-slate-600 leading-relaxed max-w-2xl mx-auto lg:mx-0">
              <strong>PatiBilge</strong>; Matematik, Türkçe, kitap okuma, 245+ zeka bilmecesi ve günlük alışkanlık takibini (yıldızlar &amp; aile ödülleri) tek bir sıcak, reklamsız ve güvenli dünyada birleştirir.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 pt-1">
              <button
                onClick={() => { playClick(); nav('/deneme'); }}
                className="kid-btn w-full sm:w-auto px-7 py-4 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white text-base sm:text-lg font-black shadow-[0_5px_0_#047857]"
              >
                🥚 Kayıtsız Hemen Dene (90 sn)
              </button>
              <button
                onClick={() => { playClick(); setErr(null); setAuthOpen('register'); }}
                className="kid-btn w-full sm:w-auto px-6 py-4 bg-white hover:bg-violet-50 border-2 border-violet-300 text-violet-800 text-base font-black shadow-[0_5px_0_#ddd6fe]"
              >
                ✨ Ücretsiz Aile Hesabı Aç
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-5 gap-y-2 pt-2 text-xs font-extrabold text-slate-500">
              <span>✅ Kart gerekmez</span>
              <span>✅ Dış sohbet yok</span>
              <span>✅ Kendi telefon/tabletinden takip et</span>
            </div>
          </motion.div>

          {/* Interactive Pet Showcase Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.08 }}
            className="lg:col-span-5"
          >
            <div className="kid-card p-5 sm:p-6 bg-gradient-to-b from-amber-100 via-pink-50 to-sky-100 border-4 border-white shadow-xl text-center space-y-4">
              <div className="flex items-center justify-between text-xs font-black">
                <span className="px-3 py-1 rounded-full bg-white text-violet-800 shadow-sm">
                  {activeDef.emoji} {activeDef.name}
                </span>
                <div className="flex gap-1 bg-white/80 p-1 rounded-full">
                  {([
                    [1, 'Yumurta'],
                    [3, 'Yavru'],
                    [5, 'Efsane'],
                  ] as const).map(([st, label]) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => { playClick(); setHeroStage(st); setHeroBounce((b) => b + 1); }}
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-black transition cursor-pointer ${
                        heroStage === st ? 'bg-violet-600 text-white' : 'text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => { playCheer(); setHeroBounce((b) => b + 1); }}
                className="mx-auto block cursor-pointer focus:outline-none active:scale-95 transition-transform"
                title="Zıplatmak için tıkla!"
              >
                <PetSVG species={heroSpecies} stage={heroStage} mood="excited" size={210} bounceKey={heroBounce} />
              </button>

              <div className="text-xs font-black text-slate-700 bg-white/90 rounded-2xl px-3.5 py-2 border border-amber-200">
                “{activeDef.quotes[0]}”
              </div>

              <div className="flex items-center justify-center gap-2 pt-1">
                {PET_SPECIES.map((sp) => (
                  <button
                    key={sp.id}
                    type="button"
                    onClick={() => { playClick(); setHeroSpecies(sp.id); setHeroBounce((b) => b + 1); }}
                    className={`w-11 h-11 rounded-2xl border-2 text-2xl flex items-center justify-center transition cursor-pointer ${
                      heroSpecies === sp.id
                        ? 'bg-white border-amber-400 scale-110 shadow-md'
                        : 'bg-white/60 border-white hover:bg-white'
                    }`}
                    title={sp.name}
                  >
                    {sp.emoji}
                  </button>
                ))}
              </div>
              <div className="text-[11px] font-bold text-slate-500">
                Dostunu seç ve dokunarak zıplat! 👆
              </div>
            </div>
          </motion.div>
        </section>

        {/* Core Pillars Section */}
        <section id="ozellikler" className="bg-white/80 border-y-2 border-sky-100 py-12 px-4">
          <div className="max-w-6xl mx-auto space-y-8">
            <div className="text-center space-y-2">
              <span className="inline-block px-3 py-1 rounded-full bg-sky-100 text-sky-800 text-xs font-black">
                Neden PatiBilge?
              </span>
              <h2 className="text-2xl md:text-3xl font-black text-slate-900">
                Eğitim, Karakter ve Oyun Tek Çatı Altında
              </h2>
              <p className="text-sm md:text-base font-semibold text-slate-600 max-w-2xl mx-auto">
                Sadece test çözdüren sıkıcı uygulamalar yerine, çocukların her gün kendi isteğiyle geri döndüğü pozitif bir öğrenme düzeni.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <article className="kid-card p-6 bg-gradient-to-b from-sky-50 to-white border-sky-200 space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-sky-500 text-white text-2xl flex items-center justify-center shadow-sm">
                  📚
                </div>
                <h3 className="text-lg font-black text-slate-900">Okul Dersleri &amp; 245+ Bilmece</h3>
                <p className="text-sm font-semibold text-slate-600 leading-relaxed">
                  1–4. sınıf Matematik (toplama, çıkarma, çarpma, bölme, kesirler, geometri), Türkçe (okuma, cümle bilgisi, eş &amp; zıt anlamlılar), Fen ve yazım toleranslı bilmeceler.
                </p>
              </article>

              <article className="kid-card p-6 bg-gradient-to-b from-amber-50 to-white border-amber-200 space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-amber-400 text-amber-950 text-2xl flex items-center justify-center shadow-sm">
                  ⭐
                </div>
                <h3 className="text-lg font-black text-slate-900">Ayrı Ödül Ekonomisi (⭐ &amp; 🪙)</h3>
                <p className="text-sm font-semibold text-slate-600 leading-relaxed">
                  Ders başarısı <strong>Altın (🪙)</strong>, günlük alışkanlıklar (kitap okuma, diş fırçalama, uyku düzeni, ibadet vb.) <strong>Yıldız (⭐)</strong> kazandırır; ebeveynler kendi aile ödüllerini belirler.
                </p>
              </article>

              <article className="kid-card p-6 bg-gradient-to-b from-violet-50 to-white border-violet-200 space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-violet-600 text-white text-2xl flex items-center justify-center shadow-sm">
                  🥚
                </div>
                <h3 className="text-lg font-black text-slate-900">Evrimleşen Bilgi Dostu</h3>
                <p className="text-sm font-semibold text-slate-600 leading-relaxed">
                  Her gün 4 mini soruluk <strong>“Büyüt Beni!”</strong> göreviyle geçmiş hatalar tekrar edilir; yumurta çatlar ve 5 aşamada efsane dosta dönüşür.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* 5 Pets Parade */}
        <section id="dostlar" className="max-w-6xl mx-auto px-4 py-12 space-y-6">
          <div className="text-center space-y-2">
            <h2 className="text-2xl md:text-3xl font-black text-slate-900">
              5 Sevimli Yumurta Arkadaşı
            </h2>
            <p className="text-sm md:text-base font-semibold text-slate-600">
              Çocuğun kendi dostunu seçer, isim verir, büyütür ve aksesuarlar açar!
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {PET_SPECIES.map((sp) => (
              <div key={sp.id} className="kid-card p-4 bg-white text-center space-y-2 hover:border-amber-300 transition">
                <PetSVG species={sp.id} stage={4} size={110} animateIdle={false} />
                <div className="font-black text-slate-900 text-sm">{sp.emoji} {sp.name}</div>
                <p className="text-[11px] font-semibold text-slate-500 leading-snug">{sp.tagline}</p>
              </div>
            ))}
          </div>
        </section>

        {/* How It Works */}
        <section id="nasil-calisir" className="max-w-5xl mx-auto px-4 pb-12 space-y-6">
          <h2 className="text-2xl md:text-3xl font-black text-slate-900 text-center">
            Nasıl Çalışır?
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {[
              ['1', '🥚', 'Yumurtanı Seç', 'Kapibara, Baykuş, Tilki, Ejderha veya Tavşan yumurtasıyla başla.'],
              ['2', '🍓', 'Günlük 5 Dk Öğren', '“Büyüt Beni!” göreviyle Matematik ve Türkçe sorularını çöz.'],
              ['3', '⭐', 'Alışkanlıklarını İşaretle', 'Kitap oku, güzel uyu, görevlerini yapıp yıldız topla.'],
              ['4', '🎁', 'Aile Ödülü Kazan', 'Puanları ailece belirlediğiniz gerçek ödüllere dönüştür.'],
            ].map(([num, icon, title, desc]) => (
              <div key={num} className="kid-card p-5 bg-white space-y-2 text-center">
                <div className="inline-flex w-8 h-8 rounded-full bg-sky-100 text-sky-800 font-black text-sm items-center justify-center">
                  {num}
                </div>
                <div className="text-3xl">{icon}</div>
                <div className="font-black text-slate-900 text-sm">{title}</div>
                <p className="text-xs font-semibold text-slate-600 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="max-w-4xl mx-auto px-4 pb-14">
          <div className="kid-card p-6 md:p-10 bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-500 text-white text-center space-y-4 border-4 border-white shadow-xl">
            <h2 className="text-2xl md:text-3xl font-black">
              İlk Yumurtayı Ücretsiz Uyandırmaya Hazır mısınız?
            </h2>
            <p className="text-sm md:text-base font-bold opacity-95 max-w-xl mx-auto">
              Önce kayıt olmadan 90 saniyelik mini macerayı deneyin — çocuğunuz beğendiğinde tek tıkla ebeveyn hesabınıza kaydedin.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-1">
              <button
                onClick={() => { playClick(); nav('/deneme'); }}
                className="kid-btn px-7 py-3.5 bg-amber-300 hover:bg-amber-400 text-amber-950 text-base font-black shadow-[0_4px_0_#b45309]"
              >
                🥚 Hemen Kayıtsız Dene →
              </button>
              <button
                onClick={() => { playClick(); setErr(null); setAuthOpen('login'); }}
                className="kid-btn px-6 py-3.5 bg-white/20 hover:bg-white/30 border-2 border-white text-white text-base font-black"
              >
                👨‍👩‍👧‍👦 Aile Girişi
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t-2 border-sky-100 py-6 px-4 text-center text-xs font-bold text-slate-500 space-y-2">
        <div className="flex flex-wrap items-center justify-center gap-4">
          <span className="font-black text-sky-900">🐾 PatiBilge.com</span>
          <button onClick={() => { playClick(); nav('/deneme'); }} className="hover:text-violet-700 underline cursor-pointer">
            Ücretsiz Dene
          </button>
          <button onClick={() => { playClick(); nav('/kvkk'); }} className="hover:text-sky-700 underline cursor-pointer">
            🔒 KVKK &amp; Çocuk Gizliliği
          </button>
          <a href="mailto:iletisim@patibilge.com" className="hover:text-sky-700 underline">
            iletisim@patibilge.com
          </a>
        </div>
        <div>© {new Date().getFullYear()} PatiBilge — Çocuklar için %100 reklamsız, güvenli öğrenme platformu.</div>
      </footer>

      {/* Family Auth Modal (Login / Register / Owner Legacy Password) */}
      {authOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/65 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="kid-card bg-white max-w-md w-full p-6 space-y-4 border-4 border-sky-200 relative">
            <button
              type="button"
              onClick={() => setAuthOpen(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 font-black text-lg cursor-pointer"
            >
              ✕
            </button>

            <div className="flex gap-1.5 bg-slate-100 p-1 rounded-2xl text-xs font-black">
              <button
                type="button"
                onClick={() => { setAuthOpen('login'); setErr(null); }}
                className={`flex-1 py-2 rounded-xl cursor-pointer transition ${
                  authOpen === 'login' ? 'bg-white text-sky-800 shadow-sm' : 'text-slate-500'
                }`}
              >
                Giriş Yap
              </button>
              <button
                type="button"
                onClick={() => { setAuthOpen('register'); setErr(null); }}
                className={`flex-1 py-2 rounded-xl cursor-pointer transition ${
                  authOpen === 'register' ? 'bg-white text-violet-800 shadow-sm' : 'text-slate-500'
                }`}
              >
                Ücretsiz Kayıt
              </button>
              <button
                type="button"
                onClick={() => { setAuthOpen('legacy'); setErr(null); }}
                className={`px-3 py-2 rounded-xl cursor-pointer transition ${
                  authOpen === 'legacy' ? 'bg-white text-amber-800 shadow-sm' : 'text-slate-500'
                }`}
                title="Ana Aile Şifresi ile Giriş"
              >
                🔑 Ana
              </button>
            </div>

            {authOpen === 'login' && (
              <form onSubmit={handleLogin} className="space-y-3">
                <h2 className="text-xl font-black text-slate-900">👨‍👩‍👧‍👦 Aile Girişi</h2>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Ebeveyn e-posta"
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-200 text-sm font-bold focus:border-sky-500 focus:outline-none"
                />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Şifreniz"
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-200 text-sm font-bold focus:border-sky-500 focus:outline-none"
                />
                {err && <div className="text-xs font-black text-rose-600">{err}</div>}
                <button
                  type="submit"
                  disabled={busy}
                  className="kid-btn w-full py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-black shadow-[0_4px_0_#047857]"
                >
                  {busy ? 'Giriş Yapılıyor...' : 'Giriş Yap'}
                </button>
              </form>
            )}

            {authOpen === 'register' && (
              <form onSubmit={handleRegister} className="space-y-3">
                <h2 className="text-xl font-black text-slate-900">✨ Ücretsiz Aile Hesabı</h2>
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    required
                    value={childName}
                    onChange={(e) => setChildName(e.target.value)}
                    placeholder="Çocuğun adı"
                    className="col-span-2 px-3 py-2.5 rounded-xl border-2 border-slate-200 text-sm font-bold focus:border-violet-500 focus:outline-none"
                  />
                  <select
                    value={childGrade}
                    onChange={(e) => setChildGrade(Number(e.target.value))}
                    className="px-2 py-2.5 rounded-xl border-2 border-slate-200 text-sm font-bold bg-white"
                  >
                    {[1, 2, 3, 4].map((g) => <option key={g} value={g}>{g}. Sınıf</option>)}
                  </select>
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Ebeveyn e-posta"
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-200 text-sm font-bold focus:border-violet-500 focus:outline-none"
                />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Şifre (en az 6 karakter)"
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-200 text-sm font-bold focus:border-violet-500 focus:outline-none"
                />
                <label className="flex items-start gap-2 text-xs font-bold text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={kvkkOk}
                    onChange={(e) => setKvkkOk(e.target.checked)}
                    className="mt-0.5 w-4 h-4 accent-violet-600"
                  />
                  <span>
                    <button type="button" onClick={() => nav('/kvkk')} className="underline text-sky-700 cursor-pointer">
                      KVKK Aydınlatma Metni
                    </button>
                    ’ni okudum ve onaylıyorum.
                  </span>
                </label>
                {err && <div className="text-xs font-black text-rose-600">{err}</div>}
                <button
                  type="submit"
                  disabled={busy}
                  className="kid-btn w-full py-3 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white font-black shadow-[0_4px_0_#5b21b6]"
                >
                  {busy ? 'Hesap Oluşturuluyor...' : '🚀 Hesabımı Oluştur'}
                </button>
              </form>
            )}

            {authOpen === 'legacy' && (
              <form onSubmit={handleLegacyLogin} className="space-y-3">
                <h2 className="text-xl font-black text-slate-900">🔑 Ana Aile Girişi</h2>
                <p className="text-xs font-semibold text-slate-600">
                  Mevcut kurulumun ebeveyn şifresini girerek aile profillerinize ulaşın.
                </p>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Ebeveyn şifresi"
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-200 text-sm font-bold focus:border-amber-500 focus:outline-none"
                />
                {err && <div className="text-xs font-black text-rose-600">{err}</div>}
                <button
                  type="submit"
                  disabled={busy}
                  className="kid-btn w-full py-3 bg-amber-400 hover:bg-amber-500 text-amber-950 font-black shadow-[0_4px_0_#d97706]"
                >
                  {busy ? 'Giriş Yapılıyor...' : 'Aileme Giriş Yap'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
