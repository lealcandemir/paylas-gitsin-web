import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Destek ve İletişim | Paylaş Gitsin",
  description:
    "Paylaş Gitsin destek merkezi, sıkça sorulan sorular ve iletişim bilgileri.",
};

const konular = [
  {
    icon: "👤",
    title: "Hesap ve giriş işlemleri",
    text: "Üyelik, giriş, şifre yenileme ve profil sorunları.",
  },
  {
    icon: "📦",
    title: "İlan ve paylaşım işlemleri",
    text: "İlan oluşturma, düzenleme, kaldırma ve eşya talepleri.",
  },
  {
    icon: "💬",
    title: "Mesajlaşma ve bildirimler",
    text: "Mesaj gönderme, sohbet ve bildirim sorunları.",
  },
  {
    icon: "🛡️",
    title: "Güvenlik ve şikâyet",
    text: "Uygunsuz ilanlar, kullanıcı şikâyetleri ve güvenlik sorunları.",
  },
  {
    icon: "⚙️",
    title: "Teknik destek",
    text: "Web ve mobil uygulamada karşılaştığın teknik sorunlar.",
  },
  {
    icon: "🔒",
    title: "Gizlilik ve kişisel veriler",
    text: "KVKK başvuruları, gizlilik tercihleri ve hesap silme talepleri.",
  },
];

const sorular = [
  {
    soru: "Paylaş Gitsin ücretli mi?",
    cevap:
      "Hayır. İlan oluşturmak, eşyaları keşfetmek ve diğer kullanıcılarla iletişim kurmak ücretsizdir.",
  },
  {
    soru: "Kimler üye olabilir?",
    cevap:
      "18 yaşını doldurmuş kişiler Paylaş Gitsin platformuna üye olabilir.",
  },
  {
    soru: "Bir ilanı veya kullanıcıyı nasıl şikâyet edebilirim?",
    cevap:
      "İlgili ilan veya kullanıcı ekranındaki şikâyet seçeneğini kullanabilir ya da destek ekibimize ulaşabilirsin.",
  },
  {
    soru: "Hesabımı nasıl silebilirim?",
    cevap:
      "Profil bölümündeki Hesabımı Kalıcı Sil seçeneğini kullanabilirsin. Yeni sözleşme onay ekranından da hesabını silebilirsin. Hesabına erişemiyorsan destek ekibimize ulaşabilirsin.",
  },
  {
    soru: "Reklam gizlilik tercihlerimi nasıl değiştirebilirim?",
    cevap:
      "Mobil uygulamadaki Reklam Gizlilik Tercihleri bölümünden, kullanılabilir olduğu durumlarda reklam izinlerini yönetebilirsin.",
  },
  {
    soru: "Eşyanın teslimatı nasıl gerçekleşir?",
    cevap:
      "Teslimatın yeri ve zamanı paylaşan ve teslim alan kullanıcı arasında belirlenir. Güvenli buluşma alanlarını tercih etmeni öneririz.",
  },
];

export default function DestekPage() {
  return (
    <main className="min-h-screen bg-[#FAF7FF] px-4 py-10">
      <div className="mx-auto max-w-5xl">

        <Link
          href="/"
          className="text-sm font-bold text-purple-700"
        >
          ← Ana sayfaya dön
        </Link>

        <section className="mt-6 rounded-3xl bg-gradient-to-br from-purple-800 to-purple-500 p-8 text-white md:p-12">
          <p className="font-semibold text-orange-200">
            PAYLAŞ GİTSİN
          </p>

          <h1 className="mt-3 text-3xl font-black md:text-5xl">
            Sana nasıl yardımcı olabiliriz?
          </h1>

          <p className="mt-4 max-w-2xl leading-7 text-purple-100">
            Paylaş Gitsin deneyiminle ilgili soruların,
            önerilerin ve karşılaştığın sorunlar için
            destek ekibimize ulaşabilirsin.
          </p>
        </section>

        <h2 className="mb-5 mt-10 text-2xl font-extrabold text-purple-900">
          Destek konuları
        </h2>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {konular.map((konu) => (
            <article
              key={konu.title}
              className="rounded-2xl border border-purple-100 bg-white p-6 shadow-sm"
            >
              <span className="text-3xl">{konu.icon}</span>
              <h3 className="mt-4 font-bold text-purple-900">
                {konu.title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                {konu.text}
              </p>
            </article>
          ))}
        </div>

        <section className="mt-10 rounded-3xl border border-purple-100 bg-white p-7 shadow-sm">
          <h2 className="text-2xl font-extrabold text-purple-900">
            Bizimle iletişime geç
          </h2>

          <p className="mt-3 leading-7 text-slate-600">
            Sorununun açıklamasını, kullandığın cihazı
            ve varsa hata ekranının görüntüsünü
            e-posta üzerinden iletebilirsin.
            Şifreni veya doğrulama kodlarını paylaşma.
          </p>

          <a
            href="mailto:paylasgitsinapp@gmail.com"
            className="mt-5 inline-block break-all rounded-xl bg-purple-700 px-5 py-4 font-bold text-white"
          >
            paylasgitsinapp@gmail.com
          </a>
        </section>

        <section className="mt-10">
          <h2 className="mb-5 text-2xl font-extrabold text-purple-900">
            Sıkça sorulan sorular
          </h2>

          <div className="space-y-3">
            {sorular.map((item) => (
              <details
                key={item.soru}
                className="rounded-2xl border border-purple-100 bg-white p-5"
              >
                <summary className="cursor-pointer font-bold text-purple-900">
                  {item.soru}
                </summary>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  {item.cevap}
                </p>
              </details>
            ))}
          </div>
        </section>

        <section className="mt-10 rounded-2xl border border-purple-100 bg-white p-6">
          <h2 className="text-lg font-bold text-purple-900">
            Hukuki belgeler
          </h2>

          <div className="mt-4 flex flex-wrap gap-5 text-sm font-semibold text-purple-700">
            <Link href="/hukuki/2026-12-05/kullanici-sozlesmesi">
              Kullanıcı Sözleşmesi
            </Link>

            <Link href="/hukuki/2026-12-05/gizlilik-politikasi">
              Gizlilik Politikası
            </Link>

            <Link href="/hukuki/2026-12-05/kvkk">
              KVKK Aydınlatma Metni
            </Link>
          </div>
        </section>

        <p className="mt-10 text-center text-sm text-slate-500">
          © 2026 Paylaş Gitsin. Paylaşmanın dijital hali.
        </p>

      </div>
    </main>
  );
}
