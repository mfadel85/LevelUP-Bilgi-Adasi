# 🌳 Bilgi Ormanı (Knowledge Forest)

[🇹🇷 Türkçe](#-türkçe) • [🇬🇧 English](#-english)

---

## 🇹🇷 Türkçe

**Bilgi Ormanı**, ilkokul öğrencileri (1. sınıf ve 4. sınıf) için tasarlanmış, oyunlaştırılmış, adaptif ve yerel ağda (tablet, telefon, bilgisayar) veya sunucuda çalışabilen bir sınav ve öğrenme platformudur.

### ✨ Özellikler
- **Adaptif Zorluk Motoru:** Her konu çocuğun son seviyesinden başlar; arka arkaya 2 doğru cevapta zorluk yükselir, yanlışta düşer (1–5 seviye).
- **Dersler ve Konular:**
  - **1. Sınıf Matematik:** 1–20 Toplama ve Çıkarma (1. seviyede görselli sayma desteği ve dokunmatik sayı klavyesi).
  - **1. Sınıf Türkçe:** Resimdeki nesneyi yazma (Türkçe harf toleranslı *"Neredeyse!"* yarım puan kontrolü) ve ebeveyn onaylı sesli cümle okuma.
  - **4. Sınıf Matematik:** Çarpma, Bölme (kalanlı dahil), Kesirler (SVG pasta/çubuk görselleri) ve Geometri (açılar, çevre, alan).
  - **BİLSEM Kalesi:** Kod ile sınırsız üretilen SVG zeka soruları (sayı dizileri, 3×3 matrisler, kelime şifreleri, kare birleştirme, negatif, ayna, döndürme, birim küpler, şekil sayma, kelime avı).
- **Oyunlaştırma (Gamification):**
  - **Puan & XP / Seviye:** Her doğru, seri (combo), hız ve mükemmel sınav için puan ve XP.
  - **Karakter & Mağaza:** Toca-tarzı katmanlı SVG avatar özelleştirme (saç, kıyafet, şapka, gözlük, evcil dost, arka plan).
  - **Çıkartma Albümü & Rozetler:** Sınav sonu çıkartma paketleri, fazla çıkartmaları puana takas etme, başarı rozetleri.
  - **Günlük Seri, Günün Görevi & Aile Hedefi:** 2x puanlı günlük görev ve kardeşlerin ortak puan biriktirdiği aile hedefi.
  - **Gerçek Ödüller & Hata Avı:** Ebeveyn onaylı gerçek hayat ödülleri ve yanlış yapılan soruları tekrar çözüp puan kazanma.
- **Ebeveyn Modu (Şifre Korumalı):**
  - Aynı arayüz üzerinden kilit açarak profil ekleme/düzenleme, zorluk sınırı, soru bankası yönetimi.
  - `.json` / `.zip` ile soru ve görsel içe/dışa aktarma.
  - **Google Gemini AI** ile otomatik Türkçe soru ve çizgi film görseli üretimi (onay kuyruğundan geçirerek).
  - **Tek Tıkla Yedekleme (`.zip`):** Tüm veritabanı ve görselleri tek `.zip` olarak indirip başka bir cihaza (Windows ↔ Ubuntu Linux) taşıma.
- **Ses & Çoklu Dil:** Web Audio ses efektleri, açılıp kapanabilen arka plan müziği, Türkçe sesli okuma (TTS) ve TR/EN arayüz dili.

### 🛠️ Teknoloji Yığını (Tech Stack)
- **Önyüz (Frontend):** React 19, TypeScript, Vite, Tailwind CSS v4, Motion (Framer Motion), Zustand, canvas-confetti
- **Arkayüz (Backend):** Node.js (v24+ yerleşik `node:sqlite`), Fastify, `@fastify/static`, `@fastify/multipart`, `fflate`
- **Veritabanı & Medya:** SQLite (`data/levelup.db`) + yerel dosya sistemi (`data/media/`)
- **Yapay Zeka (Opsiyonel):** Google Gemini API (`gemini-2.5-flash`, `gemini-2.5-flash-image`)
- **Dağıtım:** Docker & Docker Compose, PWA manifest

### 🚀 Kurulum ve Çalıştırma
> Gereksinim: **Node.js 24+** (`node:sqlite` desteği için).

**Windows:**
`start.bat` dosyasına çift tıklayın veya:
```powershell
npm install
npm run build
node server/src/index.ts
```

**Linux (Ubuntu):**
```bash
chmod +x start.sh
./start.sh
```

**Docker:**
```bash
docker compose up -d --build
```

Tarayıcıdan `http://localhost:8080` (veya aynı Wi-Fi'daki tablet/telefonlardan konsolda yazan `http://<PC-IP>:8080`) adresini açın. İlk açılışta ebeveyn şifrenizi ve çocuk profillerinizi oluşturabilir veya başka cihazdan aldığınız `.zip` yedeğini yükleyebilirsiniz.

---

## 🇬🇧 English

**Bilgi Ormanı** (*Knowledge Forest*) is a gamified, adaptive exam and learning engine built for primary school students (1st and 4th grade Turkish curriculum + BİLSEM visual puzzles). It runs locally on your home Wi-Fi (tablets, phones, desktop) or can be deployed online with Docker.

### ✨ Features
- **Adaptive Difficulty Engine:** Starts at each child's mastery level per topic and adjusts dynamically (2 correct in a row moves up, 1 wrong moves down, levels 1–5).
- **Subjects & Modules:**
  - **1st-Grade Math:** Addition & subtraction (1–20) with emoji counting visuals at level 1 and a touch-friendly number pad.
  - **1st-Grade Turkish:** Picture-to-word spelling (lenient Turkish character matching with *"Neredeyse!"* half-points) and parent-verified read-aloud sentences.
  - **4th-Grade Math:** Multiplication, division (including remainders), fractions (SVG pie/bar visuals), and geometry (angles, perimeter, area).
  - **BİLSEM Castle:** Unlimited code-generated SVG logic & spatial puzzles (number sequences, 3×3 matrices, letter-digit ciphers, grid overlay, color negative, mirror reflection, 90°/180° rotation, isometric unit cubes, shape counting, word hunt).
- **Gamification:**
  - **Puan & XP / Levels:** Earned from answers, combos, speed bonuses, and perfect exams.
  - **Layered SVG Avatar & Shop:** Unlockable hair, outfits, hats, glasses, pets, and backgrounds.
  - **Sticker Album & Badges:** Random sticker packs after exams, duplicate trade-ins for puan, and achievement badges.
  - **Daily Streak, Daily Challenge & Family Goal:** 2x puan daily challenge and a shared cooperative goal across siblings.
  - **Real-Life Prizes & Mistake Hunt:** Parent-approved real rewards and a dedicated review mode to fix past mistakes.
- **Parent Mode (Password-Protected):**
  - Inline admin mode to add/edit child profiles, set difficulty overrides or exam locks, and manage custom questions.
  - `.json` / `.zip` question & image import/export with validation preview.
  - **Google Gemini AI** question & cartoon image generator with a parent approval queue.
  - **One-Click Full Backup (`.zip`):** Export `levelup.db` + `data/media/` and restore on another machine (Windows ↔ Ubuntu Linux).
- **Audio & i18n:** Synthesized Web Audio SFX, toggleable background music, Turkish Text-to-Speech (TTS), and switchable TR/EN UI.

### 🛠️ Tech Stack
- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Motion (Framer Motion), Zustand, canvas-confetti
- **Backend:** Node.js (v24+ built-in `node:sqlite`), Fastify, `@fastify/static`, `@fastify/multipart`, `fflate`
- **Storage:** SQLite (`data/levelup.db`) + local media directory (`data/media/`)
- **AI (Optional):** Google Gemini API (`gemini-2.5-flash`, `gemini-2.5-flash-image`)
- **Deployment:** Docker & Docker Compose, PWA manifest

### 🚀 Quick Start
> Requirement: **Node.js 24+** (for built-in `node:sqlite`).

**Windows:**
Double-click `start.bat` or run:
```powershell
npm install
npm run build
node server/src/index.ts
```

**Linux (Ubuntu):**
```bash
chmod +x start.sh
./start.sh
```

**Docker:**
```bash
docker compose up -d --build
```

Open `http://localhost:8080` (or `http://<PC-IP>:8080` from tablets/phones on your LAN). On first launch, set your parent password and child profiles—or restore a `.zip` backup from another device.
