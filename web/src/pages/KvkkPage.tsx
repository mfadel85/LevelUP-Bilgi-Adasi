import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { TopBar } from '../components/TopBar.tsx';
import { playClick } from '../lib/audio.ts';
import { useAppStore } from '../store/useAppStore.ts';

const LAST_UPDATED = '28 Aralık 2026';

export function KvkkPage() {
  const nav = useNavigate();
  const profileState = useAppStore((s) => s.profileState);
  const backTarget = profileState ? '/map' : '/';

  useEffect(() => {
    const prevTitle = document.title;
    document.title = 'KVKK Aydınlatma Metni ve Gizlilik Politikası | PatiBilge.com';
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    return () => {
      document.title = prevTitle;
    };
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-50 via-white to-amber-50 flex flex-col">
      <TopBar backTo={backTarget} title="🔒 KVKK & Gizlilik" />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-6 md:py-10 space-y-6">
        {/* Hero Header */}
        <section className="kid-card p-6 md:p-8 bg-gradient-to-r from-sky-100/90 via-white to-emerald-100/80 border-sky-200 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-600 text-white text-xs font-black">
              🐾 PatiBilge.com
            </span>
            <span className="text-xs font-bold text-slate-500">
              Son Güncelleme: {LAST_UPDATED}
            </span>
          </div>
          <h1 className="text-2xl md:text-3xl font-black text-slate-900 leading-tight">
            Kişisel Verilerin Korunması (KVKK) Aydınlatma Metni ve Çocuk Gizliliği Politikası
          </h1>
          <p className="text-sm md:text-base font-semibold text-slate-600 leading-relaxed">
            <strong>PatiBilge.com</strong> olarak çocuklarınızın güvenliğini, mahremiyetini ve kişisel verilerinin korunmasını her şeyin önünde tutuyoruz. Bu metin, 6698 sayılı Kişisel Verilerin Korunması Kanunu (“KVKK”) uyarınca veri işleme ilkelerimizi şeffaf biçimde açıklamak amacıyla hazırlanmıştır.
          </p>
        </section>

        {/* Parent-Friendly 4-Pillar Trust Summary */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="kid-card p-4 bg-white border-emerald-200 space-y-1">
            <div className="text-2xl">🚫</div>
            <div className="font-black text-slate-800 text-sm">Sıfır Reklam</div>
            <p className="text-xs font-semibold text-slate-600 leading-relaxed">
              Üçüncü parti reklam ağları, açılır reklamlar veya reklam amaçlı izleme bulunmaz.
            </p>
          </div>
          <div className="kid-card p-4 bg-white border-sky-200 space-y-1">
            <div className="text-2xl">🛡️</div>
            <div className="font-black text-slate-800 text-sm">Veri Satışı Yok</div>
            <p className="text-xs font-semibold text-slate-600 leading-relaxed">
              Çocuk ve aile verileri hiçbir koşulda satılmaz, kiralanmaz veya pazarlama için paylaşılmaz.
            </p>
          </div>
          <div className="kid-card p-4 bg-white border-violet-200 space-y-1">
            <div className="text-2xl">👨‍👩‍👧‍👦</div>
            <div className="font-black text-slate-800 text-sm">Tam Ebeveyn Kontrolü</div>
            <p className="text-xs font-semibold text-slate-600 leading-relaxed">
              Profil oluşturma, düzenleme, yedekleme ve silme işlemleri şifreli Ebeveyn Modu altındadır.
            </p>
          </div>
          <div className="kid-card p-4 bg-white border-amber-200 space-y-1">
            <div className="text-2xl">💬</div>
            <div className="font-black text-slate-800 text-sm">Güvenli Kapalı Ortam</div>
            <p className="text-xs font-semibold text-slate-600 leading-relaxed">
              Yabancılarla sohbet, herkese açık profil veya dış bağlantılı sosyal paylaşım yoktur.
            </p>
          </div>
        </section>

        {/* Detailed Legal Sections */}
        <article className="kid-card p-6 md:p-8 bg-white space-y-6 text-slate-700 leading-relaxed text-sm md:text-[15px]">
          <section className="space-y-2">
            <h2 className="text-lg md:text-xl font-black text-slate-900">1. Veri Sorumlusu</h2>
            <p className="font-medium">
              6698 sayılı Kişisel Verilerin Korunması Kanunu (“KVKK”) kapsamında kişisel verileriniz, veri sorumlusu sıfatıyla <strong>PatiBilge</strong> (<em>https://patibilge.com</em>) tarafından aşağıda açıklanan çerçevede, hukuka ve dürüstlük kurallarına uygun olarak işlenmektedir.
            </p>
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 text-xs md:text-sm font-semibold space-y-1">
              <div><strong>Platform:</strong> PatiBilge (https://patibilge.com)</div>
              <div><strong>KVKK Başvuru E-posta:</strong> <a href="mailto:kvkk@patibilge.com" className="text-sky-700 underline">kvkk@patibilge.com</a></div>
              <div><strong>Genel İletişim:</strong> <a href="mailto:iletisim@patibilge.com" className="text-sky-700 underline">iletisim@patibilge.com</a></div>
            </div>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg md:text-xl font-black text-slate-900">2. İşlenen Kişisel Veri Kategorileri</h2>
            <p className="font-medium">
              PatiBilge, <strong>veri minimizasyonu</strong> ilkesi gereği yalnızca eğitim ve alışkanlık takibi deneyimini sunmak için gerekli olan asgari verileri işler:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 font-medium">
              <li>
                <strong>Çocuk Profil Bilgileri (Yalnızca Ebeveyn Girişiyle):</strong> Ebeveyn tarafından belirlenen ad veya rumuz, sınıf düzeyi (1–4. sınıf), tema rengi, seçilen avatar/evcil dost ayarları ve isteğe bağlı görsel profil kilidi (tek yönlü kriptografik özet / hash olarak).
              </li>
              <li>
                <strong>Eğitim ve Gelişim Verileri:</strong> Çözülen alıştırma ve sınav sonuçları, konu bazlı ustalık seviyesi, tekrar edilmek üzere kaydedilen hatalı sorular, okunan kitap sayfa kayıtları, çözülen bilmeceler, kazanılan puan/yıldız/rozet ve evcil dost gelişim puanları.
              </li>
              <li>
                <strong>Günlük Alışkanlık ve Ödül Kayıtları:</strong> Ebeveyn tarafından tanımlanan günlük alışkanlıkların tamamlanma durumu ve çocukların oluşturduğu ödül talepleri.
              </li>
              <li>
                <strong>İsteğe Bağlı Medya Dosyaları:</strong> Avatar tişört tasarımı veya ebeveyn tarafından eklenen özel sorular için kullanıcının kendi isteğiyle yüklediği görseller.
              </li>
              <li>
                <strong>Teknik ve Güvenlik Verileri:</strong> Hizmetin güvenli çalışması için zorunlu oturum bilgileri ve hata günlükleri.
              </li>
            </ul>
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3.5 text-xs md:text-sm font-bold text-emerald-900">
              ✅ Toplanmayan Veriler: T.C. Kimlik Numarası, ev adresi, hassas konum (GPS), telefon rehberi, kamera/mikrofon kaydı veya üçüncü parti reklam tanımlayıcıları kesinlikle toplanmaz.
            </div>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg md:text-xl font-black text-slate-900">3. Kişisel Verilerin İşlenme Amaçları</h2>
            <ul className="list-disc pl-5 space-y-1.5 font-medium">
              <li>Çocuğun sınıfına ve performansına göre uyarlanabilir Matematik, Türkçe, Fen ve zeka soruları sunmak,</li>
              <li>Geçmiş hataları tekrar ettirerek öğrenmeyi pekiştirmek (<em>Hata Avı</em> ve <em>Büyüt Beni</em> görevleri),</li>
              <li>Günlük alışkanlık, kitap okuma ve evcil dost büyüme ilerlemesini oturumlar arasında kaydetmek,</li>
              <li>Ebeveynlerin çocuklarının gelişimini takip etmesini, ödül onaylamasını ve veri yedeği almasını sağlamak,</li>
              <li>Platformun bilgi güvenliğini ve teknik sürekliliğini korumak.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg md:text-xl font-black text-slate-900">4. Hukuki Sebepler ve Çocukların Gizliliği (Ebeveyn Onayı)</h2>
            <p className="font-medium">
              Kişisel verileriniz; KVKK’nın 5. maddesinin 2. fıkrası uyarınca <em>bir sözleşmenin kurulması veya ifasıyla doğrudan doğruya ilgili olması</em> (hizmetin sunulması), <em>veri sorumlusunun hukuki yükümlülüğünü yerine getirmesi</em> ve <em>temel hak ve özgürlüklere zarar vermemek kaydıyla meşru menfaat</em> hukuki sebeplerine dayanarak işlenir.
            </p>
            <p className="font-medium">
              PatiBilge 6–10 yaş arası çocuklar için tasarlanmıştır. Çocuk profilleri yalnızca <strong>ebeveyn veya yasal vasi</strong> tarafından oluşturulabilir ve yönetilebilir. Ebeveyn şifresi olmaksızın profil oluşturma, dışa aktarma veya hesap ayarları değişikliği yapılamaz.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg md:text-xl font-black text-slate-900">5. Çerezler (Cookies) ve Yerel Depolama</h2>
            <p className="font-medium">
              PatiBilge.com üzerinde reklam, yeniden pazarlama (remarketing) veya davranışsal profilleme çerezleri <strong>kullanılmaz</strong>. Yalnızca aktif profilin sayfa yenilendiğinde kaybolmaması, ses/dil tercihlerinin hatırlanması ve ebeveyn oturumunun doğrulanması için tarayıcı yerel depolaması (<code>localStorage</code> / <code>sessionStorage</code>) kullanılır.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg md:text-xl font-black text-slate-900">6. Verilerin Aktarımı, Saklanması ve Güvenliği</h2>
            <p className="font-medium">
              Kişisel verileriniz üçüncü parti reklam şirketleri veya veri aracıları ile <strong>paylaşılmaz</strong>. Veriler, yalnızca hizmetin barındırıldığı güvenlik duvarı korumalı sunucu altyapısında saklanır; tüm iletişim <strong>HTTPS (TLS)</strong> ile şifrelenir ve ebeveyn/çocuk parolaları geri döndürülemez kriptografik özetleme (hash) yöntemleriyle korunur.
            </p>
            <p className="font-medium">
              Verileriniz, hesabınız aktif olduğu sürece veya ebeveyn tarafından silinene kadar saklanır. Hesap/profil silme talebinizde ilgili tüm öğrenme kayıtları ve yüklenen görseller kalıcı olarak silinir.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg md:text-xl font-black text-slate-900">7. KVKK Madde 11 Kapsamındaki Haklarınız</h2>
            <p className="font-medium">KVKK’nın 11. maddesi uyarınca veri sahibi (ve çocuklar adına veli/vasi) olarak aşağıdaki haklara sahipsiniz:</p>
            <ul className="list-disc pl-5 space-y-1 font-medium">
              <li>Kişisel verilerinizin işlenip işlenmediğini öğrenme ve işlenmişse buna ilişkin bilgi talep etme,</li>
              <li>İşlenme amacını ve amacına uygun kullanılıp kullanılmadığını öğrenme,</li>
              <li>Eksik veya yanlış işlenmiş verilerin düzeltilmesini isteme,</li>
              <li>KVKK’nın 7. maddesindeki şartlar çerçevesinde kişisel verilerin silinmesini veya yok edilmesini talep etme,</li>
              <li>İşlenen verilerin münhasıran otomatik sistemler aracılığıyla analiz edilmesi suretiyle aleyhe bir sonucun ortaya çıkmasına itiraz etme,</li>
              <li>Kanuna aykırı işleme sebebiyle zarara uğranması hâlinde zararın giderilmesini talep etme.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg md:text-xl font-black text-slate-900">8. Başvuru ve Veri Silme Yöntemi</h2>
            <p className="font-medium">
              Haklarınızı kullanmak, verilerinizin bir kopyasını almak veya tüm verilerinizin kalıcı olarak silinmesini talep etmek için Ebeveyn Modu’ndaki <strong>Yedekle / Veri Yönetimi</strong> araçlarını kullanabilir ya da doğrudan{' '}
              <a href="mailto:kvkk@patibilge.com" className="text-sky-700 font-bold underline">
                kvkk@patibilge.com
              </a>{' '}
              adresine e-posta gönderebilirsiniz. Başvurularınız KVKK kapsamında en geç <strong>30 gün</strong> içinde ücretsiz olarak sonuçlandırılır.
            </p>
          </section>
        </article>

        {/* Bottom Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
          <button
            onClick={() => { playClick(); nav(backTarget); }}
            className="kid-btn px-6 py-3 bg-sky-500 hover:bg-sky-600 text-white shadow-[0_4px_0_#0369a1]"
          >
            ← {profileState ? 'Haritaya Dön' : 'Ana Sayfaya Dön'}
          </button>
          <span className="text-xs font-bold text-slate-500">
            © {new Date().getFullYear()} PatiBilge.com — Çocuklar için güvenli ve reklamsız öğrenme
          </span>
        </div>
      </main>
    </div>
  );
}
