# Bilgi Ormanı / Altın Yıldız — Çalıştırma ve CI/CD Yayınlama Rehberi

## 1. Lokal Geliştirme
Gerekli Node sürümü: **Node 22** (`.nvmrc`).

```bash
npm ci
npm run typecheck
npm test
npm run dev:server   # API + SQLite (varsayılan: http://localhost:8080)
npm run dev:web      # Vite frontend
```

Ortam değişkenleri için [`.env.example`](.env.example) dosyasına bakın (`PORT`, `HOST`, `DATA_DIR`, `VITE_API_BASE`).

## 2. Docker ile Çalıştırma
```bash
docker compose up -d --build
```
[Dockerfile](Dockerfile) `node:22-slim` üzerinde multi-stage build ve `/api/health` healthcheck kullanır. Veritabanı ve medya dosyaları `./data` klasöründe kalıcı olarak saklanır.

## 3. Otomatik CI/CD Pipeline (GitHub Actions)

### CI (`.github/workflows/ci.yml`)
`main` dalına yapılan her push ve PR'da çalışır:
- `npm ci`
- `npm run typecheck`
- `npm test` (bilmece veri doğrulaması, soru üreteçleri, geçici DB ile API smoke testi)
- `npm run build`
- `npm audit --omit=dev --audit-level=high`

### VPS Deploy (`.github/workflows/deploy.yml`)
`main` üzerinde CI başarılı olduğunda (veya manuel `workflow_dispatch` ile) çalışır:
- `web/dist` derlenir ve sürüm arşivi olarak VPS'e yüklenir.
- [`scripts/deploy-release.sh`](scripts/deploy-release.sh) çalıştırılır:
  - `/var/www/altinyildiz.kpitracker.quest/releases/<sha>` altına açar.
  - Kalıcı `shared/data` klasörünü symlinkler (veritabanı ve medya hiçbir zaman ezilmez).
  - [`scripts/backup-db.sh`](scripts/backup-db.sh) ile deploy öncesi güvenli SQLite yedeği (`VACUUM INTO`) alır (son 14 yedek tutulur).
  - `current` symlinkini atomik olarak değiştirir ve `altinyildiz.service` servisini yeniden başlatır.
  - `/api/health` (`{ ok: true, db: 'ok' }`) başarısız olursa önceki sürüme **otomatik rollback** yapar.
  - Son 5 release saklanır.

**Gerekli GitHub Secrets** (`Settings → Secrets and variables → Actions`):
- `VPS_HOST`
- `VPS_USER`
- `VPS_SSH_KEY` (özel deploy anahtarı)

**Tek seferlik VPS hazırlığı:**
- Mevcut `data/` klasörünü `/var/www/altinyildiz.kpitracker.quest/shared/data` konumuna taşıyın.
- `altinyildiz.service` içinde `WorkingDirectory=/var/www/altinyildiz.kpitracker.quest/current` olacak şekilde güncelleyin.

### Android APK Release (`.github/workflows/android.yml`)
`v*` etiketlerinde (ör. `git tag v1.0.0 && git push --tags`) veya manuel `workflow_dispatch` ile çalışır:
- `npm run cap:sync` çalıştırıp APK derler.
- Release keystore secretları (`ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`) tanımlıysa imzalı `release` APK, değilse kurulabilir `debug` APK üretir.
- `v*` etiketlerinde APK otomatik olarak GitHub Release sayfasına eklenir.

## 4. Yedekleme ve Sağlık Kontrolü
- **Manuel SQLite yedeği:** `./scripts/backup-db.sh`
- **Sağlık kontrolü:** `GET /api/health` (SQLite `SELECT 1` kontrolü dahil)
- **Sürüm kontrolü:** `GET /api/version` (`{ version, commit }`)
