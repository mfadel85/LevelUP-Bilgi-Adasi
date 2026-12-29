import confetti from 'canvas-confetti';
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getSpeciesDef, PET_SPECIES } from '../../../shared/pets.ts';
import type { PetSpecies } from '../../../shared/types.ts';
import { PetSVG } from '../components/PetSVG.tsx';
import { api, setFamilyToken } from '../lib/api.ts';
import { playCheer, playClick, playCorrect, playWrong } from '../lib/audio.ts';
import { useAppStore } from '../store/useAppStore.ts';

type AuthTab = 'login' | 'register' | 'legacy';

interface MiniTeaser {
  label: string;
  badge: string;
  prompt: string;
  choices: string[];
  answer: number;
  successNote: string;
}

const MINI_TEASERS: Record<'7' | '10', MiniTeaser> = {
  '7': {
    label: '1. Sınıf (6–7 Yaş)',
    badge: '🧩 Mini Bilmece',
    prompt: 'Ellerim var ama alkışlayamam, yüzüm var ama gülümseyemem. Hep ileri giderim ama hiç yürümem. Ben neyim?',
    choices: ['Ayna', 'Saat', 'Tablo', 'Bulut'],
    answer: 1,
    successNote: 'Harikasın! Saatin kadranına "yüz", kollarına "el" denir!',
  },
  '10': {
    label: '4. Sınıf (9–10 Yaş)',
    badge: '🧠 Zeka Bilmecesi',
    prompt: 'Şehirlerim var ama evlerim yok, nehirlerim akar ama hiç suyum yok, ormanlarım var ama tek ağacım yok. Ben neyim?',
    choices: ['Gölge', 'Harita', 'Rüya', 'Pusula'],
    answer: 1,
    successNote: 'Süpersin! Haritanın üzerinde şehirler, nehirler ve ormanlar çizilidir!',
  },
};

const PARENT_FAQS = [
  {
    q: 'PatiBilge gerçekten tamamen reklamsız mı?',
    a: 'Evet! Üçüncü parti reklamlar, açılır banner’lar, harici linkler, çocuklara yönelik paralı sandık mekanikleri veya yabancılarla sohbet kesinlikle yoktur.',
  },
  {
    q: 'Kayıt olmadan önce deneyebilir miyiz?',
    a: 'Elbette! “Kayıtsız Hemen Dene” sayfasında çocuğunuz 90 saniyede kendi yumurtasını seçip 4 soruluk mini besleme macerasını oynar. Beğenirseniz kazandığı yumurta ve XP’yi tek tıkla ücretsiz ebeveyn hesabınıza aktarabilirsiniz.',
  },
  {
    q: 'Hangi yaş grubu ve dersler yer alıyor?',
    a: '6–10 yaş (1.–4. sınıf) çocuklar için Matematik, Türkçe, Fen Bilimleri, kitap okuma takibi, 245+ bilmece (yazım hatası toleranslı) ve günlük alışkanlık takibi tek platformdadır.',
  },
  {
    q: 'Çocuğumun verileri güvende mi (KVKK)?',
    a: 'T.C. Kimlik No, adres, GPS konumu, kamera veya mikrofon kaydı toplanmaz. Tüm veriler KVKK Aydınlatma Metni’ne uygun olarak korunur ve Ebeveyn Modu’ndan dilediğiniz an silinebilir.',
  },
];

export function LandingPage() {
  const nav = useNavigate();
  const { init, selectProfile } = useAppStore();

  const [heroSpecies, setHeroSpecies] = useState<PetSpecies>('capybara');
  const [heroStage, setHeroStage] = useState<1 | 3 | 5>(3);
  const [heroBounce, setHeroBounce] = useState(0);
  const [petFedCount, setPetFedCount] = useState(0);

  // Live 1-question interactive homepage teaser
  const [teaserAge, setTeaserAge] = useState<'7' | '10'>('7');
  const [teaserChoice, setTeaserChoice] = useState<number | null>(null);
  const [teaserSolved, setTeaserSolved] = useState(false);
  const [teaserBounce, setTeaserBounce] = useState(0);

  // Parent FAQ accordion
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Auth modal state
  const [authOpen, setAuthOpen] = useState<AuthTab | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [childName, setChildName] = useState('');
  const [childGrade, setChildGrade] = useState(1);
  const [kvkkOk, setKvkkOk] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const activeDef = getSpeciesDef(heroSpecies);
  const teaser = MINI_TEASERS[teaserAge];

  useEffect(() => {
    document.title = 'PatiBilge — Evcil Dostunla Öğren, Alışkanlık Kazan!';
  }, []);

  function scrollToSection(id: string) {
    playClick();
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function handleTeaserPick(idx: number) {
    setTeaserChoice(idx);
    if (idx === teaser.answer) {
      playCorrect();
      setTeaserSolved(true);
      setTeaserBounce((b) => b + 1);
      confetti({ particleCount: 55, spread: 70, origin: { y: 0.65 } });
    } else {
      playWrong();
      setTeaserSolved(false);
    }
  }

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
    <div className="min-h-screen bg-gradient-to-b from-sky-100 via-amber-50/75 to-pink-50 flex flex-col text-slate-800">
      {/* Crisp Single-Line Sticky Navbar (Zero Wrapping on Mobile & Tablet) */}
      <header className="sticky top-0 z-30 bg-white/92 backdrop-blur-md border-b-2 border-sky-100 px-3 sm:px-5 py-2.5 safe-top">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-2 text-left cursor-pointer shrink-0"
          >
            <span className="text-2xl sm:text-3xl leading-none">🐾</span>
            <div className="leading-tight">
              <div className="font-black text-lg sm:text-xl text-sky-900 tracking-tight whitespace-nowrap">PatiBilge</div>
              <div className="text-[10px] font-extrabold text-emerald-700 hidden sm:block whitespace-nowrap">
                6–10 Yaş Reklamsız Öğrenme
              </div>
            </div>
          </button>

          {/* Nav links only on desktop (lg+) so tablet stays clean & uncrowded */}
          <nav className="hidden lg:flex items-center gap-2 text-sm font-extrabold text-slate-600">
            <button
              type="button"
              onClick={() => scrollToSection('mini-oyun')}
              className="px-3 py-2 rounded-xl hover:bg-sky-50 hover:text-sky-800 transition cursor-pointer whitespace-nowrap"
            >
              Hemen Dene
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('ozellikler')}
              className="px-3 py-2 rounded-xl hover:bg-sky-50 hover:text-sky-800 transition cursor-pointer whitespace-nowrap"
            >
              Özellikler
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('dostlar')}
              className="px-3 py-2 rounded-xl hover:bg-sky-50 hover:text-sky-800 transition cursor-pointer whitespace-nowrap"
            >
              Evcil Dostlar
            </button>
            <button
              type="button"
              onClick={() => { playClick(); nav('/kvkk'); }}
              className="px-3 py-2 rounded-xl hover:bg-sky-50 hover:text-sky-800 transition cursor-pointer whitespace-nowrap"
            >
              🔒 KVKK
            </button>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => { playClick(); setErr(null); setAuthOpen('login'); }}
              className="kid-btn min-h-[42px] px-3 sm:px-4 py-2 bg-sky-100 hover:bg-sky-200 text-sky-900 text-xs sm:text-sm font-black shadow-[0_3px_0_#bae6fd] whitespace-nowrap"
            >
              <span className="sm:hidden">Giriş</span>
              <span className="hidden sm:inline">👨‍👩‍👧‍👦 Aile Girişi</span>
            </button>
            <button
              type="button"
              onClick={() => { playClick(); nav('/deneme'); }}
              className="kid-btn min-h-[42px] px-3.5 sm:px-4 py-2 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-700 hover:to-fuchsia-700 text-white text-xs sm:text-sm font-black shadow-[0_3px_0_#5b21b6] whitespace-nowrap"
            >
              <span className="sm:hidden">🥚 Dene</span>
              <span className="hidden sm:inline">🥚 Ücretsiz Dene</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* HERO SECTION — Compact on Mobile so Pet + Primary CTA Both Shine Above the Fold */}
        <section className="max-w-6xl mx-auto px-4 pt-5 pb-10 sm:pt-8 md:pt-12 md:pb-14 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            className="lg:col-span-7 space-y-3.5 sm:space-y-5 text-center lg:text-left"
          >
            <div className="inline-flex items-center gap-1.5 sm:gap-2 px-3 py-1 rounded-full bg-white/95 border-2 border-emerald-200 shadow-sm text-[11px] sm:text-xs font-black text-emerald-800 whitespace-nowrap">
              <span>🛡️ %100 Reklamsız</span>
              <span>•</span>
              <span>🔒 KVKK</span>
              <span>•</span>
              <span>🎒 1–4. Sınıf</span>
            </div>

            <h1 className="text-[26px] sm:text-4xl lg:text-[46px] font-black text-slate-900 leading-[1.15] tracking-tight">
              Çocuğun <span className="text-violet-700">evcil dostunu büyütürken</span> ders çalışsın, alışkanlık kazansın!
            </h1>

            <p className="text-sm sm:text-base lg:text-lg font-bold text-slate-600 leading-relaxed max-w-2xl mx-auto lg:mx-0">
              Matematik, Türkçe, kitap okuma, <strong>245+ zeka bilmecesi</strong> ve günlük alışkanlık yıldızları — çocukların her gün severek açtığı güvenli öğrenme dünyası.
            </p>

            {/* Primary CTA + Secondary Link (stacked cleanly without pushing mobile pet off-screen) */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-2.5 sm:gap-3 pt-1">
              <button
                type="button"
                onClick={() => { playClick(); nav('/deneme'); }}
                className="kid-btn w-full sm:w-auto min-h-[52px] px-7 py-3.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white text-base sm:text-lg font-black shadow-[0_5px_0_#047857]"
              >
                🥚 Kayıtsız Hemen Dene (90 sn)
              </button>
              <button
                type="button"
                onClick={() => { playClick(); setErr(null); setAuthOpen('register'); }}
                className="hidden sm:inline-flex items-center justify-center kid-btn min-h-[52px] px-6 py-3.5 bg-white hover:bg-violet-50 border-2 border-violet-300 text-violet-800 text-base font-black shadow-[0_5px_0_#ddd6fe]"
              >
                ✨ Ücretsiz Hesap Aç
              </button>
            </div>

            <div className="sm:hidden flex items-center justify-center gap-3 text-xs font-black">
              <button
                type="button"
                onClick={() => { playClick(); setErr(null); setAuthOpen('register'); }}
                className="text-violet-700 underline py-1.5 px-2 cursor-pointer"
              >
                ✨ Ücretsiz Hesap Aç
              </button>
              <span className="text-slate-300">•</span>
              <button
                type="button"
                onClick={() => scrollToSection('mini-oyun')}
                className="text-rose-600 underline py-1.5 px-2 cursor-pointer"
              >
                🍓 1 Soru Çöz
              </button>
            </div>

            <div className="hidden sm:flex flex-wrap items-center justify-center lg:justify-start gap-x-5 gap-y-2 pt-1 text-xs font-extrabold text-slate-500">
              <span>✅ Kredi kartı gerekmez</span>
              <span>✅ Dış sohbet ve reklam yok</span>
              <span>✅ Telefon, tablet ve bilgisayarda çalışır</span>
            </div>
          </motion.div>

          {/* Interactive Pet Stage Card (Visible Above the Fold on Mobile, Tablet, Desktop!) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.06 }}
            className="lg:col-span-5"
          >
            <div className="kid-card p-4 sm:p-6 bg-gradient-to-b from-amber-100 via-pink-50 to-sky-100 border-4 border-white shadow-xl text-center space-y-3 sm:space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="px-3 py-1.5 rounded-full bg-white text-violet-800 text-xs font-black shadow-sm">
                  {activeDef.emoji} {activeDef.name}
                </span>
                <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-black">
                  {petFedCount > 0 ? `💕 ${petFedCount}x Sevildi!` : '✨ Dokun & Zıplat!'}
                </span>
              </div>

              {/* Touch-friendly 40px+ Stage Switcher */}
              <div className="grid grid-cols-3 gap-1.5 bg-white/85 p-1.5 rounded-2xl border border-amber-200">
                {([
                  [1, '🥚 Yumurta'],
                  [3, '🐣 Yavru'],
                  [5, '👑 Efsane'],
                ] as const).map(([st, label]) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => { playClick(); setHeroStage(st); setHeroBounce((b) => b + 1); }}
                    className={`min-h-[40px] px-2 py-1.5 rounded-xl text-xs font-black transition cursor-pointer whitespace-nowrap ${
                      heroStage === st
                        ? 'bg-violet-600 text-white shadow-sm'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  playCheer();
                  setHeroBounce((b) => b + 1);
                  setPetFedCount((c) => c + 1);
                }}
                className="mx-auto block cursor-pointer focus:outline-none active:scale-95 transition-transform"
                title="Zıplatmak ve sevmek için dokun!"
              >
                <PetSVG species={heroSpecies} stage={heroStage} mood="excited" size={186} bounceKey={heroBounce} />
              </button>

              <div className="text-xs sm:text-sm font-black text-slate-700 bg-white/95 rounded-2xl px-3.5 py-2 border border-amber-200">
                “{activeDef.quotes[petFedCount % activeDef.quotes.length]}”
              </div>

              {/* 5 Species Tap Targets (48x48px) */}
              <div className="flex items-center justify-center gap-2 pt-0.5">
                {PET_SPECIES.map((sp) => (
                  <button
                    key={sp.id}
                    type="button"
                    onClick={() => { playClick(); setHeroSpecies(sp.id); setHeroBounce((b) => b + 1); }}
                    className={`w-12 h-12 rounded-2xl border-2 text-2xl flex items-center justify-center transition cursor-pointer ${
                      heroSpecies === sp.id
                        ? 'bg-white border-amber-400 scale-110 shadow-md ring-2 ring-amber-200'
                        : 'bg-white/65 border-white hover:bg-white'
                    }`}
                    aria-label={sp.name}
                    title={sp.name}
                  >
                    {sp.emoji}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        </section>

        {/* INTERACTIVE LIVE 1-QUESTION MINI-GAME TEASER (Instant Hook on Homepage!) */}
        <section id="mini-oyun" className="max-w-5xl mx-auto px-4 pb-12">
          <div className="kid-card p-5 sm:p-7 bg-gradient-to-r from-rose-100 via-amber-50 to-violet-100 border-4 border-white shadow-lg space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="inline-block px-3 py-1 rounded-full bg-rose-500 text-white text-[11px] font-black">
                  🍓 Şimdi Burada Dene!
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
                  1 Bilmece Çöz, {activeDef.name}’ya İlk Mamasını Ver!
                </h2>
              </div>

              <div className="inline-flex bg-white/90 p-1 rounded-2xl border border-amber-200 self-start sm:self-auto">
                {(['7', '10'] as const).map((age) => (
                  <button
                    key={age}
                    type="button"
                    onClick={() => {
                      playClick();
                      setTeaserAge(age);
                      setTeaserChoice(null);
                      setTeaserSolved(false);
                    }}
                    className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-black transition cursor-pointer whitespace-nowrap ${
                      teaserAge === age ? 'bg-violet-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {MINI_TEASERS[age].label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
              <div className="md:col-span-8 bg-white/95 rounded-3xl p-4 sm:p-5 border-2 border-amber-200 space-y-4">
                <div className="text-xs font-black text-violet-700">{teaser.badge}</div>
                <p className="text-base sm:text-lg font-black text-slate-800 leading-snug">
                  “{teaser.prompt}”
                </p>

                <div className="grid grid-cols-2 gap-2.5">
                  {teaser.choices.map((choice, idx) => {
                    const isPicked = teaserChoice === idx;
                    const isCorrect = idx === teaser.answer;
                    let cls = 'bg-sky-50 hover:bg-sky-100 border-2 border-sky-200 text-slate-800';
                    if (teaserSolved && isCorrect) {
                      cls = 'bg-emerald-100 border-2 border-emerald-500 text-emerald-900';
                    } else if (isPicked && !isCorrect) {
                      cls = 'bg-rose-100 border-2 border-rose-400 text-rose-900';
                    }
                    return (
                      <button
                        key={choice}
                        type="button"
                        onClick={() => handleTeaserPick(idx)}
                        className={`kid-btn min-h-[48px] px-3.5 py-2.5 text-sm sm:text-base font-black text-left flex items-center gap-2 ${cls}`}
                      >
                        <span className="w-6 h-6 rounded-full bg-white text-xs font-black flex items-center justify-center shrink-0">
                          {['A', 'B', 'C', 'D'][idx]}
                        </span>
                        <span>{choice}</span>
                      </button>
                    );
                  })}
                </div>

                {teaserChoice !== null && (
                  <div
                    className={`rounded-2xl p-3.5 text-xs sm:text-sm font-black flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${
                      teaserSolved
                        ? 'bg-emerald-50 border-2 border-emerald-300 text-emerald-900'
                        : 'bg-amber-50 border-2 border-amber-300 text-amber-900'
                    }`}
                  >
                    <span>
                      {teaserSolved
                        ? `🎉 ${teaser.successNote}`
                        : 'Hımm, neredeyse! Bir şık daha dene, bulacaksın 💪'}
                    </span>
                    {teaserSolved && (
                      <button
                        type="button"
                        onClick={() => { playClick(); nav('/deneme'); }}
                        className="kid-btn min-h-[42px] px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white text-xs font-black shrink-0 whitespace-nowrap"
                      >
                        🥚 Yumurtanı Çatlat →
                      </button>
                    )}
                  </div>
                )}
              </div>

              <div className="md:col-span-4 flex flex-col items-center text-center gap-2">
                <div className="bg-white/85 rounded-3xl p-3 border-2 border-white shadow-sm">
                  <PetSVG
                    species={heroSpecies}
                    stage={teaserSolved ? 3 : 2}
                    mood={teaserSolved ? 'excited' : 'hungry'}
                    size={132}
                    bounceKey={teaserBounce}
                  />
                </div>
                <div className="text-xs font-black text-slate-700 bg-white/90 px-3 py-1.5 rounded-full border border-rose-200">
                  {teaserSolved ? '😋 Nefis! +20 XP Kazandım!' : '🍓 Doğru cevap beni besler!'}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* DUAL ECONOMY SHOWCASE (Parents' Favorite Differentiator: ⭐ vs 🪙) */}
        <section id="ozellikler" className="bg-white/85 border-y-2 border-sky-100 py-12 px-4">
          <div className="max-w-6xl mx-auto space-y-8">
            <div className="text-center space-y-2">
              <span className="inline-block px-3 py-1 rounded-full bg-sky-100 text-sky-800 text-xs font-black">
                Ebeveynlerin En Sevdiği Sistem
              </span>
              <h2 className="text-2xl md:text-3xl font-black text-slate-900">
                Ders Başarısı ve Günlük Alışkanlıklar Bir Arada
              </h2>
              <p className="text-sm md:text-base font-semibold text-slate-600 max-w-2xl mx-auto">
                Sadece test çözdüren uygulamalar yerine; evde düzenli yaşamı, kitap okumayı ve sorumluluk bilincini oyunla sevdiren ikili ödül sistemi.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <article className="kid-card p-6 bg-gradient-to-b from-amber-50 to-white border-amber-200 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-amber-400 text-amber-950 text-2xl flex items-center justify-center shadow-sm">
                    🪙
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-black">
                    Dersler → Altın
                  </span>
                </div>
                <h3 className="text-lg font-black text-slate-900">Okul Dersleri &amp; 245+ Bilmece</h3>
                <p className="text-sm font-semibold text-slate-600 leading-relaxed">
                  1–4. sınıf Matematik, Türkçe, Fen Bilimleri, kitap okuma takibi ve yazım hatası toleranslı bilmecelerle her doğru cevap <strong>Altın (🪙)</strong> kazandırır.
                </p>
              </article>

              <article className="kid-card p-6 bg-gradient-to-b from-emerald-50 to-white border-emerald-200 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-500 text-white text-2xl flex items-center justify-center shadow-sm">
                    ⭐
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-black">
                    Alışkanlıklar → Yıldız
                  </span>
                </div>
                <h3 className="text-lg font-black text-slate-900">Günlük Alışkanlık Takibi</h3>
                <p className="text-sm font-semibold text-slate-600 leading-relaxed">
                  Diş fırçalama, düzenli uyku, yemek yeme, kitap okuma ve ailenizin belirlediği değerler <strong>Yıldız (⭐)</strong> kazandırır; ekran kavgası biter.
                </p>
              </article>

              <article className="kid-card p-6 bg-gradient-to-b from-violet-50 to-white border-violet-200 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-violet-600 text-white text-2xl flex items-center justify-center shadow-sm">
                    🎁
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-violet-100 text-violet-900 text-xs font-black">
                    🪙 + ⭐ → Aile Ödülü
                  </span>
                </div>
                <h3 className="text-lg font-black text-slate-900">Gerçek Aile Ödülleri &amp; Evcil Dost</h3>
                <p className="text-sm font-semibold text-slate-600 leading-relaxed">
                  Çocuğunuz hem yumurtasını 5 aşamada büyütür hem de biriktirdiği <strong>Altın &amp; Yıldızları</strong> ebeveyn onaylı gerçek ödüllere dönüştürür.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* BALANCED 5-PET SHOWCASE (Centered Flex-Wrap — ZERO Orphan Left-Aligned Cards!) */}
        <section id="dostlar" className="max-w-6xl mx-auto px-4 py-12 space-y-6">
          <div className="text-center space-y-2">
            <h2 className="text-2xl md:text-3xl font-black text-slate-900">
              5 Sevimli Yumurta Arkadaşı
            </h2>
            <p className="text-sm md:text-base font-semibold text-slate-600">
              Her dostun 5 evrim aşaması ve özel aksesuarları var — birine dokun, hemen dene!
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-3.5 sm:gap-4">
            {PET_SPECIES.map((sp) => (
              <button
                key={sp.id}
                type="button"
                onClick={() => {
                  playClick();
                  setHeroSpecies(sp.id);
                  nav('/deneme');
                }}
                className="w-[calc(50%-0.5rem)] sm:w-[calc(33.333%-0.75rem)] lg:w-[calc(20%-0.8rem)] kid-card p-4 bg-white text-center space-y-2 hover:border-amber-400 hover:-translate-y-1 transition cursor-pointer relative"
              >
                {sp.id === 'capybara' && (
                  <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full bg-orange-500 text-white text-[10px] font-black">
                    YENİ
                  </span>
                )}
                <PetSVG species={sp.id} stage={4} size={102} animateIdle={false} />
                <div className="font-black text-slate-900 text-sm">{sp.emoji} {sp.name}</div>
                <p className="text-[11px] font-semibold text-slate-500 leading-snug">{sp.tagline}</p>
              </button>
            ))}
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section id="nasil-calisir" className="max-w-5xl mx-auto px-4 pb-12 space-y-6">
          <h2 className="text-2xl md:text-3xl font-black text-slate-900 text-center">
            4 Adımda PatiBilge
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              ['1', '🥚', 'Yumurtanı Seç', 'Kapibara, Baykuş, Tilki, Ejderha veya Tavşan yumurtasıyla başla.'],
              ['2', '🍓', 'Günlük 5 Dk Öğren', '“Büyüt Beni!” göreviyle eski hatalar + Matematik/Türkçe çöz.'],
              ['3', '⭐', 'Alışkanlıklarını İşaretle', 'Kitap oku, düzenli uyu, günlük görevlerden yıldız kazan.'],
              ['4', '🎁', 'Aile Ödülünü Al', 'Altın ve yıldızları ailece belirlediğiniz ödüllere dönüştür.'],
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

        {/* PARENT FAQ ACCORDION (Trust + Rich SEO Content) */}
        <section id="sss" className="max-w-3xl mx-auto px-4 pb-12 space-y-4">
          <h2 className="text-2xl md:text-3xl font-black text-slate-900 text-center">
            Ebeveynlerin Sık Sorduğu Sorular
          </h2>
          <div className="space-y-2.5">
            {PARENT_FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="kid-card bg-white overflow-hidden border-2 border-sky-100">
                  <button
                    type="button"
                    onClick={() => { playClick(); setOpenFaq(isOpen ? null : idx); }}
                    className="w-full min-h-[52px] px-5 py-3.5 text-left flex items-center justify-between gap-3 font-black text-sm sm:text-base text-slate-800 cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <span className="text-sky-600 text-lg shrink-0">{isOpen ? '−' : '+'}</span>
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-xs sm:text-sm font-semibold text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* HIGH-CONTRAST BOTTOM CTA */}
        <section className="max-w-4xl mx-auto px-4 pb-14">
          <div className="kid-card p-6 md:p-10 bg-gradient-to-r from-violet-700 via-fuchsia-600 to-rose-500 text-white text-center space-y-4 border-4 border-white shadow-xl">
            <h2 className="text-2xl md:text-3xl font-black">
              İlk Yumurtayı Ücretsiz Uyandırmaya Hazır mısınız?
            </h2>
            <p className="text-sm md:text-base font-bold opacity-95 max-w-xl mx-auto">
              Önce kayıt olmadan 90 saniyelik mini macerayı deneyin — çocuğunuz beğendiğinde tek tıkla ebeveyn hesabınıza kaydedin.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => { playClick(); nav('/deneme'); }}
                className="kid-btn min-h-[52px] px-7 py-3.5 bg-amber-300 hover:bg-amber-400 text-amber-950 text-base font-black shadow-[0_4px_0_#b45309]"
              >
                🥚 Hemen Kayıtsız Dene →
              </button>
              <button
                type="button"
                onClick={() => { playClick(); setErr(null); setAuthOpen('login'); }}
                className="kid-btn min-h-[52px] px-6 py-3.5 bg-white hover:bg-violet-50 text-violet-900 text-base font-black shadow-[0_4px_0_rgba(15,23,42,0.2)]"
              >
                👨‍👩‍👧‍👦 Aile Girişi
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Accessible Footer (44px+ Tap Targets) */}
      <footer className="bg-white border-t-2 border-sky-100 py-6 px-4 text-center text-xs font-bold text-slate-500 space-y-2">
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-4">
          <span className="font-black text-sky-900 px-2 py-2">🐾 PatiBilge.com</span>
          <button
            type="button"
            onClick={() => { playClick(); nav('/deneme'); }}
            className="inline-flex items-center min-h-[44px] px-3 hover:text-violet-700 underline cursor-pointer"
          >
            Ücretsiz Dene
          </button>
          <button
            type="button"
            onClick={() => { playClick(); nav('/kvkk'); }}
            className="inline-flex items-center min-h-[44px] px-3 hover:text-sky-700 underline cursor-pointer"
          >
            🔒 KVKK &amp; Çocuk Gizliliği
          </button>
          <a
            href="mailto:iletisim@patibilge.com"
            className="inline-flex items-center min-h-[44px] px-3 hover:text-sky-700 underline"
          >
            iletisim@patibilge.com
          </a>
        </div>
        <div>© {new Date().getFullYear()} PatiBilge — Çocuklar için %100 reklamsız, güvenli öğrenme platformu.</div>
      </footer>

      {/* CLEAN NON-OVERLAPPING FAMILY AUTH MODAL (44px+ Close & Tabs) */}
      {authOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/65 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="kid-card bg-white max-w-md w-full p-5 sm:p-6 space-y-4 border-4 border-sky-200">
            {/* Dedicated Modal Header Row — Zero Overlap! */}
            <div className="flex items-center justify-between gap-2">
              <div className="font-black text-lg text-slate-900 flex items-center gap-2">
                <span>🐾</span>
                <span>PatiBilge Aile Hesabı</span>
              </div>
              <button
                type="button"
                onClick={() => setAuthOpen(null)}
                aria-label="Kapat"
                className="w-11 h-11 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 font-black text-lg flex items-center justify-center cursor-pointer shrink-0"
              >
                ✕
              </button>
            </div>

            {/* Spacious 44px Tabs */}
            <div className="grid grid-cols-3 gap-1.5 bg-slate-100 p-1.5 rounded-2xl text-xs font-black">
              <button
                type="button"
                onClick={() => { setAuthOpen('login'); setErr(null); }}
                className={`min-h-[44px] px-2 rounded-xl cursor-pointer transition ${
                  authOpen === 'login' ? 'bg-white text-sky-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                Giriş Yap
              </button>
              <button
                type="button"
                onClick={() => { setAuthOpen('register'); setErr(null); }}
                className={`min-h-[44px] px-2 rounded-xl cursor-pointer transition ${
                  authOpen === 'register' ? 'bg-white text-violet-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                Ücretsiz Kayıt
              </button>
              <button
                type="button"
                onClick={() => { setAuthOpen('legacy'); setErr(null); }}
                className={`min-h-[44px] px-2 rounded-xl cursor-pointer transition ${
                  authOpen === 'legacy' ? 'bg-white text-amber-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                🔑 Ana Aile
              </button>
            </div>

            {authOpen === 'login' && (
              <form onSubmit={handleLogin} className="space-y-3">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Ebeveyn e-posta"
                  className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border-2 border-slate-200 text-sm font-bold focus:border-sky-500 focus:outline-none"
                />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Şifreniz"
                  className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border-2 border-slate-200 text-sm font-bold focus:border-sky-500 focus:outline-none"
                />
                {err && <div className="text-xs font-black text-rose-600">{err}</div>}
                <button
                  type="submit"
                  disabled={busy}
                  className="kid-btn w-full min-h-[48px] py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-black shadow-[0_4px_0_#047857]"
                >
                  {busy ? 'Giriş Yapılıyor...' : 'Giriş Yap'}
                </button>
              </form>
            )}

            {authOpen === 'register' && (
              <form onSubmit={handleRegister} className="space-y-3">
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    required
                    value={childName}
                    onChange={(e) => setChildName(e.target.value)}
                    placeholder="Çocuğun adı"
                    className="col-span-2 min-h-[46px] px-3 py-2.5 rounded-xl border-2 border-slate-200 text-sm font-bold focus:border-violet-500 focus:outline-none"
                  />
                  <select
                    value={childGrade}
                    onChange={(e) => setChildGrade(Number(e.target.value))}
                    className="min-h-[46px] px-2 py-2.5 rounded-xl border-2 border-slate-200 text-sm font-bold bg-white"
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
                  className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border-2 border-slate-200 text-sm font-bold focus:border-violet-500 focus:outline-none"
                />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Şifre (en az 6 karakter)"
                  className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border-2 border-slate-200 text-sm font-bold focus:border-violet-500 focus:outline-none"
                />
                <label className="flex items-start gap-2.5 text-xs font-bold text-slate-600 cursor-pointer py-1">
                  <input
                    type="checkbox"
                    checked={kvkkOk}
                    onChange={(e) => setKvkkOk(e.target.checked)}
                    className="mt-0.5 w-5 h-5 accent-violet-600 shrink-0"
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
                  className="kid-btn w-full min-h-[48px] py-3 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white font-black shadow-[0_4px_0_#5b21b6]"
                >
                  {busy ? 'Hesap Oluşturuluyor...' : '🚀 Hesabımı Oluştur'}
                </button>
              </form>
            )}

            {authOpen === 'legacy' && (
              <form onSubmit={handleLegacyLogin} className="space-y-3">
                <p className="text-xs font-semibold text-slate-600">
                  Mevcut kurulumun ebeveyn şifresini girerek ana aile profillerinize ulaşın.
                </p>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Ebeveyn şifresi"
                  className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border-2 border-slate-200 text-sm font-bold focus:border-amber-500 focus:outline-none"
                />
                {err && <div className="text-xs font-black text-rose-600">{err}</div>}
                <button
                  type="submit"
                  disabled={busy}
                  className="kid-btn w-full min-h-[48px] py-3 bg-amber-400 hover:bg-amber-500 text-amber-950 font-black shadow-[0_4px_0_#d97706]"
                >
                  {busy ? 'Giriş Yapılıyor...' : 'Ana Aileye Giriş Yap'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
