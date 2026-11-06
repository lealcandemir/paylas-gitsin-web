
import Link from "next/link";

export default function KullaniciSozlesmesiPage() {
  return (
    <main className="min-h-screen bg-[#FAF7FF] px-5 py-12 text-slate-900">
      <article className="mx-auto max-w-3xl rounded-2xl bg-white p-6 shadow-sm sm:p-10">
        <Link href="/" className="font-bold text-purple-700">
          ← Paylaş Gitsin
        </Link>

        <h1 className="mt-8 text-3xl font-extrabold text-purple-700">
          Kullanıcı Sözleşmesi
        </h1>

        <p className="mt-3 text-sm text-gray-500">
          Son güncelleme: 15 Ekim 2026
        </p>

        <div className="mt-8 space-y-7 leading-7 text-gray-700">
          <section>
            <h2 className="text-xl font-bold text-gray-900">
              1. Taraflar ve Kapsam
            </h2>
            <p>
              Bu sözleşme, Paylaş Gitsin platformunu işleten
              [İŞLETMECİNİN ADI SOYADI / TİCARİ UNVANI]
              ("Platform") ile platforma üye olan kullanıcı
              arasında düzenlenmiştir.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900">
              2. Platformun Amacı
            </h2>
            <p>
              Paylaş Gitsin, kullanıcıların kullanmadıkları
              eşyaları ücretsiz olarak paylaşabilmelerini
              sağlayan bir ilan ve iletişim platformudur.
              Platform üzerinden ürün satışı veya ödeme
              işlemi gerçekleştirilmez.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900">
              3. Üyelik ve Hesap Güvenliği
            </h2>
            <p>
              Kullanıcılar doğru bilgiler vermek, hesap
              güvenliğini korumak ve hesaplarını hukuka
              aykırı amaçlarla kullanmamakla yükümlüdür.
              Başkalarının kimliğine bürünmek yasaktır.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900">
              4. İlan ve Eşya Sorumluluğu
            </h2>
            <p>
              Kullanıcı, paylaştığı eşya üzerinde tasarruf
              yetkisine sahip olduğunu, ilan bilgilerinin
              gerçeğe uygun olduğunu ve yanıltıcı açıklama
              yapmayacağını kabul eder. Yasa dışı,
              tehlikeli veya üçüncü kişilerin haklarını
              ihlal eden ilanlar yayımlanamaz.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900">
              5. Ücretsiz Paylaşım
            </h2>
            <p>
              İlanlar ücretsiz paylaşım amacıyla verilir.
              Kullanıcıların eşya karşılığında para,
              kapora, komisyon veya başka bir bedel talep
              etmesi yasaktır. Platform üzerinden ticari
              satış yapılamaz.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900">
              6. Teslimat ve Kullanıcılar Arası İlişkiler
            </h2>
            <p>
              Eşyanın teslim yeri, zamanı ve yöntemi
              kullanıcılar arasında belirlenir. Platform,
              eşyanın sahibi, satıcısı, taşıyıcısı veya
              teslimatın tarafı değildir. Kullanıcılar
              buluşma ve teslimat sırasında gerekli
              güvenlik önlemlerini almakla yükümlüdür.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900">
              7. Yasaklı Davranışlar
            </h2>
            <p>
              Dolandırıcılık, tehdit, taciz, spam,
              sahte ilan oluşturma, kişisel verileri
              izinsiz paylaşma ve platformun güvenliğini
              ihlal etme yasaktır.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900">
              8. İçerik Denetimi
            </h2>
            <p>
              Platform, hukuka veya kullanım kurallarına
              aykırı olduğu tespit edilen içerikleri
              kaldırabilir, ilanların erişimini
              sınırlandırabilir ve gerekli durumlarda
              kullanıcı hesaplarına ilişkin önlem alabilir.
              Kanundan doğan yükümlülükler saklıdır.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900">
              9. Sorumluluğun Sınırları
            </h2>
            <p>
              Kullanıcılar, kendi ilanlarından,
              açıklamalarından, iletişimlerinden ve
              aralarındaki paylaşım işlemlerinden
              sorumludur. Platform, kullanıcılar arasında
              gerçekleşen her işlemin sonucunu garanti
              etmez. Bu madde, Platformun yürürlükteki
              mevzuattan doğan ve sözleşmeyle
              kaldırılamayan sorumluluklarını ortadan
              kaldırmaz.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900">
              10. Kişisel Veriler
            </h2>
            <p>
              Kişisel verilerin işlenmesine ilişkin
              bilgilere KVKK Aydınlatma Metni ve
              Gizlilik Politikası üzerinden ulaşılabilir.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900">
              11. Sözleşme Değişiklikleri
            </h2>
            <p>
              Platform, hukuki veya operasyonel
              gereklilikler nedeniyle sözleşmeyi
              güncelleyebilir. Önemli değişiklikler
              kullanıcılara uygun yöntemlerle
              duyurulur. Gerektiğinde yeniden kabul
              alınır.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900">
              12. İletişim
            </h2>
            <p>
              İşletmeci: [AD SOYAD / TİCARİ UNVAN]
            </p>
            <p>
              İletişim e-postası: [İLETİŞİM E-POSTASI]
            </p>
            <p>
              İşletme adresi: [İŞLETME ADRESİ]
            </p>
          </section>
        </div>
      </article>
    </main>
  );
}
