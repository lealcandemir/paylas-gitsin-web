import Link from "next/link";

const sections = [
  {
    title: "1. Taraflar ve sözleşmenin kapsamı",
    paragraphs: [
      'Bu Kullanıcı Sözleşmesi, Paylaş Gitsin platformunun işletmecisi Melihcan Ertürk ("Platform") ile platforma üye olan kullanıcı arasındaki kullanım şartlarını düzenler. İnternet sitesi paylasgitsin.tr, iletişim adresi paylasgitsinapp@gmail.com şeklindedir.',
      'Kullanıcı, üyelik sırasında bu sözleşmeye erişebilir. Sözleşmenin kabulüne ilişkin kayıtlar, ilgili mevzuat ve platformun teknik süreçleri çerçevesinde tutulabilir.',
    ],
  },
  {
    title: "2. Platformun amacı ve hizmetin niteliği",
    paragraphs: [
      'Paylaş Gitsin, kullanıcıların kullanmadıkları eşyaları karşılıksız paylaşabilmeleri için ücretsiz ilan yayımlama ve diğer kullanıcılarla iletişim kurma imkânı sunar.',
      'Platform üzerinden eşya satışı, ödeme tahsilatı, kargo veya teslimat hizmeti sunulmaz. Platform, kullanıcılar arasındaki eşya devrinin tarafı değildir.',
    ],
  },
  {
    title: "3. Üyelik ve hesap güvenliği",
    paragraphs: [
      'Paylaş Gitsin platformuna yalnızca 18 yaşını doldurmuş kişiler üye olabilir. Kullanıcı, üyelik veya sözleşme onayı sırasında 18 yaşını doldurduğunu beyan eder. Yaş şartını karşılamayan kişiler üye olamaz. Yaş beyanının gerçeğe aykırı olduğunun tespit edilmesi halinde hesap, uygulanabilir mevzuat çerçevesinde sınırlandırılabilir veya kapatılabilir.',
      'Kullanıcı, verdiği bilgilerin doğru ve güncel olmasından ve hesabının güvenliği için makul önlemleri almaktan sorumludur. Hesabı üzerinden gerçekleştirilen işlemlere ilişkin sorumluluğu, somut olay ve uygulanabilir mevzuat çerçevesinde değerlendirilir.',
      'Başkasının kimliğine bürünmek, yetkisiz hesap kullanmak, sahte hesaplarla platformu kötüye kullanmak veya güvenlik önlemlerini aşmaya çalışmak yasaktır. Yetkisiz erişim şüphesinde Platform ile iletişime geçilebilir.',
    ],
  },
  {
    title: "4. İlan verme ve içerik kuralları",
    paragraphs: [
      'İlan yayımlayan kullanıcı, ilgili eşyayı paylaşma yetkisine sahip olmalı ve açıklama, fotoğraf, durum ve konum bilgilerini yanıltıcı olmayacak şekilde sunmalıdır. Başkalarının fikrî mülkiyet, kişilik ve gizlilik haklarını ihlal eden içerikler paylaşılamaz.',
      'İlanlar yayımlanmadan önce incelenebilir. İnceleme veya onay, eşyanın güvenliğinin, hukuka uygunluğunun ya da ilan bilgilerinin doğruluğunun Platform tarafından garanti edildiği anlamına gelmez.',
    ],
  },
  {
    title: "5. Ücretsiz paylaşım ilkesi",
    paragraphs: [
      'Platformdaki eşyalar karşılıksız paylaşım amacıyla ilan edilir. Eşya karşılığında satış bedeli, kapora, komisyon, zorunlu bağış veya başka bir karşılık istenemez.',
      'Platform, ücretsiz paylaşım görünümü altında ücretli işlem veya ticari satış gerçekleştirmek amacıyla kullanılamaz. Platformun finansmanını desteklemek amacıyla reklam, sponsorluk ve tanıtım içerikleri yayımlanabilir. Reklam izinlerinin verilmemesi temel paylaşım hizmetlerinin kullanılmasına engel oluşturmaz. Reklamlara ilişkin kişisel veri işleme faaliyetleri Gizlilik ve Çerez Politikası ile KVKK Aydınlatma Metni kapsamında açıklanır.',
    ],
  },
  {
    title: "6. Yasaklı eşyalar ve davranışlar",
    paragraphs: [
      'Hukuka aykırı, izinsiz sunulan, tehlikeli veya gerekli izinler bulunmadan devredilemeyecek eşyalar ilan edilemez. Silah, mühimmat, yasa dışı madde, sahte ürün ve hukuka aykırı içerikler yasaktır.',
      'Dolandırıcılık, tehdit, taciz, ayrımcı veya nefret içerikli davranışlar, istenmeyen toplu mesajlar, kişisel verilerin hukuka aykırı ifşası ve sistemlere zarar vermeye yönelik faaliyetler yasaktır.',
    ],
  },
  {
    title: "7. Eşya talepleri, mesajlaşma ve teslimat",
    paragraphs: [
      'Kullanıcılar ilanlar üzerinden iletişim kurabilir. Talep gönderilmesi veya kabul edilmesi, Platformun eşyanın teslim edileceğini garanti ettiği anlamına gelmez.',
      'Teslimatın yeri, zamanı ve yöntemi ilgili kullanıcılar arasında kararlaştırılır. Güvenlik açısından mümkünse kamusal alanlarda buluşulması ve kişisel adres veya iletişim bilgilerinin paylaşımında dikkatli olunması önerilir.',
      'Platform, eşyanın sahibi veya taşıyıcısı değildir. Bununla birlikte, mevzuattan doğan ve sözleşmeyle kaldırılamayan sorumlulukları saklıdır.',
    ],
  },
  {
    title: "8. Şikâyet, engelleme ve içerik denetimi",
    paragraphs: [
      'Kullanıcılar, uygun olmayan ilan ve davranışları şikâyet kanalları üzerinden bildirebilir ve sunulan engelleme özelliğini kullanabilir. Bildirimler mevcut bilgi ve deliller çerçevesinde değerlendirilir.',
      'Platform, kurallara aykırı ilanları reddedebilir veya kaldırabilir; gerekli ve ölçülü hâllerde hesap özelliklerini sınırlandırabilir ya da hesabı kapatabilir. İşlemler uygulanabilir mevzuat gözetilerek gerçekleştirilir.',
      'Kullanıcı, yapılan bir işlem hakkında paylasgitsinapp@gmail.com adresinden yeniden değerlendirme talep edebilir.',
    ],
  },
  {
    title: "9. Kullanıcı içerikleri ve kullanım izni",
    paragraphs: [
      'Kullanıcı, yüklediği metin ve görseller üzerindeki haklarını korur. Kullanıcı, içeriğini platformda yayımlayarak hizmetin sunulması amacıyla barındırılması, teknik olarak çoğaltılması ve diğer kullanıcılara gösterilmesi için gerekli, münhasır olmayan kullanım iznini verir.',
      'Bu izin, içeriğin hizmet kapsamında kullanılmasına yöneliktir; içeriğin üçüncü taraf reklamlarında ayrıca izinsiz kullanılacağı anlamına gelmez.',
    ],
  },
  {
    title: "10. Hesap kapatma ve kişisel veriler",
    paragraphs: [
      'Kullanıcı, hesabının silinmesi için Profil bölümündeki hesap silme özelliğini kullanabilir. Ayrıca hesap ve kişisel verileriyle ilgili taleplerini paylasgitsinapp@gmail.com adresine iletebilir. Talepler, gerekli kimlik doğrulama ve hukuki saklama yükümlülükleri gözetilerek değerlendirilir.',
      'Hesabın kapatılması, hukuken saklanması gereken tüm kayıtların derhâl silineceği anlamına gelmez. Kişisel veri işleme faaliyetleri KVKK Aydınlatma Metni ve Gizlilik ve Çerez Politikası kapsamında açıklanır.',
    ],
  },
  {
    title: "11. Hizmetin sürekliliği ve sorumluluk",
    paragraphs: [
      'Platform; bakım, güvenlik, teknik arıza veya hukuki gereklilikler nedeniyle hizmeti geçici olarak kesintiye uğratabilir. Kullanıcılar arasında paylaşılan eşyaların niteliği, çalışır durumda olması veya teslim edilmesi garanti edilmez.',
      'Bu sözleşmedeki hiçbir hüküm, Platformun kusurundan veya emredici mevzuattan doğan ve hukuken sınırlandırılamayan sorumluluklarını ortadan kaldırmaz.',
    ],
  },
  {
    title: "12. Kişisel veriler ve açık rıza",
    paragraphs: [
      'Kişisel verilerin işlenmesine ilişkin bilgilendirme KVKK Aydınlatma Metni ve Gizlilik ve Çerez Politikası içinde yer alır. Bu sözleşmenin kabulü, ayrıca açık rıza gerektiren veri işleme faaliyetleri için açık rıza verildiği anlamına gelmez.',
    ],
  },
  {
    title: "13. Sözleşme değişiklikleri",
    paragraphs: [
      'Platform, mevzuat veya hizmetin işleyişi nedeniyle sözleşmeyi güncelleyebilir. Önemli değişiklikler kullanıcılara uygun yöntemlerle duyurulur; hukuken gerekli durumlarda yeni sürüm için yeniden kabul alınır.',
    ],
  },
  {
    title: "14. Uygulanacak hukuk ve iletişim",
    paragraphs: [
      'Bu sözleşmeye Türkiye Cumhuriyeti hukuku uygulanır. Uyuşmazlıklarda yetkili mahkeme ve merciler yürürlükteki mevzuata göre belirlenir; kullanıcıların kanuni başvuru hakları saklıdır.',
      'İşletmeci: Melihcan Ertürk. İletişim: paylasgitsinapp@gmail.com.',
    ],
  },
];

export default function KullaniciSozlesmesiPage() {
  return (
    <main className="min-h-screen bg-[#FAF7FF] px-4 py-10 text-slate-900 sm:px-6">
      <article className="mx-auto max-w-4xl overflow-hidden rounded-3xl border border-purple-100 bg-white shadow-sm">
        <header className="border-b border-purple-100 bg-gradient-to-br from-purple-50 to-orange-50 px-6 py-9 sm:px-10">
          <Link href="/" className="text-sm font-bold text-purple-700 hover:underline">
            ← Paylaş Gitsin
          </Link>
          <p className="mt-7 inline-flex rounded-full border border-purple-200 bg-white px-3 py-1 text-xs font-bold text-purple-700">
            PLATFORM KULLANIM KOŞULLARI
          </p>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Kullanıcı Sözleşmesi
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-600">
            Paylaş Gitsin'in ücretsiz paylaşım ilkelerini, üyelik kurallarını ve
            kullanıcıların hak ve yükümlülüklerini açıklıyoruz.
          </p>
          <p className="mt-5 text-xs font-medium text-slate-500">
            Metin tarihi: 5 Aralık 2026
          </p>
        </header>

        <div className="space-y-8 px-6 py-9 sm:px-10">
          {sections.map((section) => (
            <section key={section.title} className="space-y-3">
              <h2 className="text-xl font-bold text-slate-900">{section.title}</h2>
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph} className="text-sm leading-7 text-slate-700 sm:text-base">
                  {paragraph}
                </p>
              ))}
            </section>
          ))}
          <section className="space-y-3 border-t border-slate-200 pt-7">
            <h2 className="text-xl font-bold text-slate-900">İlgili belgeler</h2>
            <p>
              <Link href="/hukuki/2026-12-05/kvkk" className="font-semibold text-purple-700 underline">
                KVKK Aydınlatma Metni
              </Link>
            </p>
            <p>
              <Link href="/hukuki/2026-12-05/gizlilik-politikasi" className="font-semibold text-purple-700 underline">
                Gizlilik ve Çerez Politikası
              </Link>
            </p>
            <p className="text-sm text-slate-700">
              İletişim: <a href="mailto:paylasgitsinapp@gmail.com" className="font-semibold text-purple-700 underline">paylasgitsinapp@gmail.com</a>
            </p>
          </section>
        </div>
      </article>
    </main>
  );
}

