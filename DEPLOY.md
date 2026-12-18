# Bilgi Ormanı — Çalıştırma ve Yayınlama Rehberi

## 1. Ev Ağı (Lokal) Kullanımı
- `start.bat` dosyasına çift tıklayın (veya `c:\LevelUp` içinde `node server/src/index.ts` çalıştırın).
- Konsolda yazan **Bu bilgisayar** (`http://localhost:8080`) ve **Ev ağı** (`http://<PC-IP>:8080`) adreslerinden tablet ve telefonla bağlanabilirsiniz.
- Tabletlerde tarayıcı menüsünden **"Ana Ekrana Ekle"** diyerek tam ekran uygulama gibi açabilirsiniz.

## 2. İnternete Yayınlama (Docker / VPS)
Sunucunuzda Docker kuruluysa tek komutla çalıştırabilirsiniz:

```bash
docker compose up -d --build
```

Veritabanı ve yüklenen tüm resimler `./data` klasöründe kalıcı olarak saklanır.

### HTTPS (Domain ile)
Bir VPS üzerinde Caddy veya Nginx reverse proxy ile `8080` portunu domaininize yönlendirebilirsiniz. Örnek `Caddyfile`:

```
bilgiormani.ornek.com {
    reverse_proxy localhost:8080
}
```

### Yedekleme
Tüm ilerleme, profiller, puanlar ve sorular `data/levelup.db` ve `data/media/` içindedir; bu klasörü kopyalamanız yedek almak için yeterlidir.
