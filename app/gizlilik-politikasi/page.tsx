
import Link from "next/link";

export default function GizlilikPolitikasiPage() {
  return (
    <main className="min-h-screen bg-[#FAF7FF] px-5 py-12 text-slate-900">
      <article className="mx-auto max-w-3xl rounded-2xl bg-white p-6 shadow-sm sm:p-10">
        <Link href="/" className="font-bold text-purple-700">
          ← Paylaş Gitsin
        </Link>

        <h1 className="mt-8 text-3xl font-extrabold text-purple-700">
          Gizlilik ve Çerez Politikası
        </h1>

        <p className="mt-3 text-sm text-gray-500">
          Son güncelleme: 15 Ekim 2026
        </p>

        <div className="mt-8 space-y-7 leading-7 text-gray-700">
          <section>
            <h2 className="text-xl font-bold text-gray-900">
              1. Genel Bilgilendirme
            </h2>
            <p>
              Paylaş Gitsin, kullanıcıların ücretsiz
              eşya paylaşabilmesi amacıyla oluşturulmuş
              bir dijital platformdur. Bu politika,
              platformda kullanılan kişisel verileri,
              gizlilik uygulamalarını ve çerezleri
              açıklamaktadır.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900">
              2. Hesap ve Profil Bilgileri
            </h2>
            <p>
              Üyelik işlemlerinde e-posta adresi ve
              kimlik doğrulama bilgileri kullanılır.
              Kullanıcıların profillerine eklediği
              ad-soyad, kullanıcı adı, telefon numarası
              ve profil fotoğrafı da hizmetin
              sunulması kapsamında işlenebilir.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900">
              3. İlanlar ve Mesajlaşma
            </h2>
            <p>
              Paylaşılan ilan başlıkları, açıklamalar,
              fotoğraflar ve konum bilgileri ilanların
              görüntülenmesi için kullanılabilir.
              Kullanıcılar arasındaki mesajlar,
              mesajlaşma hizmetinin sağlanması ve
              güvenlik süreçlerinin yürütülmesi
              amacıyla işlenebilir.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900">
              4. Teknik Altyapı
            </h2>
            <p>
              Platformun kimlik doğrulama, veri
              saklama ve dosya yükleme işlevlerinde
              Supabase altyapısından yararlanılır.
              Google ile giriş özelliği kullanıldığında
              ilgili kimlik doğrulama hizmeti de
              devreye girer.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900">
              5. Çerezler ve Benzeri Teknolojiler
            </h2>
            <p>
              Platform, oturum yönetimi ve temel
              işlevlerin çalışması için çerezlerden
              veya tarayıcı depolama teknolojilerinden
              yararlanabilir. Kullanılan teknolojiler
              ve saklama süreleri, yayına alınacak
              sistemin teknik incelemesine göre
              ayrıntılandırılacaktır.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900">
              6. Reklamlar
            </h2>
            <p>
              Paylaş Gitsin, gelecekte reklam
              gösterimi yoluyla gelir elde edebilir.
              Reklam hizmetlerinin kullanılması
              halinde ilgili sağlayıcılar ve
              kullanılan teknolojiler hakkında
              bilgilendirme yapılacak; gerekli
              durumlarda reklam çerezleri için
              kullanıcıların ayrı tercihleri
              alınacaktır.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900">
              7. Bilgilerin Görünürlüğü
            </h2>
            <p>
              İlanlar ve herkese açık profil bilgileri
              diğer ziyaretçiler tarafından
              görüntülenebilir. Telefon numarası,
              kullanıcı ilgili paylaşım seçeneğini
              etkinleştirmedikçe ilan üzerinden
              gösterilmez.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900">
              8. Veri Güvenliği
            </h2>
            <p>
              Kişisel verilere yetkisiz erişimi
              önlemek amacıyla uygun teknik ve
              idari güvenlik önlemleri uygulanması
              hedeflenmektedir. Bununla birlikte,
              hiçbir internet hizmetinde mutlak
              güvenlik garanti edilemez.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900">
              9. Saklama ve Kullanıcı Talepleri
            </h2>
            <p>
              Veriler, hizmetin gerektirdiği ve
              mevzuatın öngördüğü süreler boyunca
              saklanır. Kullanıcılar, kişisel
              verilerine ilişkin taleplerini
              KVKK Aydınlatma Metni'nde belirtilen
              kanallardan iletebilir.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900">
              10. İletişim
            </h2>
            <p>
              İşletmeci: [AD SOYAD / TİCARİ UNVAN]
            </p>
            <p>
              E-posta: [İLETİŞİM E-POSTASI]
            </p>
          </section>
        </div>
      </article>
    </main>
  );
}
