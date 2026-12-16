import Link from "next/link";

const sections = [
  {
    title: "1. Platform ve veri sorumlusu",
    paragraphs: [
      "Paylaş Gitsin, kullanıcıların eşyalarını ücretsiz olarak paylaşabildiği, ilan oluşturabildiği ve diğer kullanıcılarla iletişim kurabildiği bir platformdur. Platformun veri sorumlusu Melihcan Ertürk'tür.",
      "İnternet sitesi: https://paylasgitsin.tr | İletişim: paylasgitsinapp@gmail.com",
    ],
  },
  {
    title: "2. Hesap, profil ve giriş bilgileri",
    paragraphs: [
      "Platform üyeliği için 18 yaşını doldurmuş olmak gereklidir. Bu şart kapsamında kullanıcının yaş beyanı ve beyan tarihi kaydedilir. Bu işlem için doğum tarihi veya kimlik belgesi talep edilmez. Yaş beyanı, kimlik üzerinden yaş doğrulaması niteliğinde değildir.",
      "Üyelik ve oturum işlemlerinde e-posta adresi, kullanıcı kimliği, kimlik doğrulama ve hesap işlem bilgileri işlenir. Kullanıcı tarafından sağlanan ad, kullanıcı adı, profil fotoğrafı ve diğer profil alanları, ilgili özelliklerin sunulması amacıyla işlenebilir.",
      "Google veya Apple ile giriş seçildiğinde, kimlik doğrulama amacıyla ilgili sağlayıcıyla gerekli hesap bilgileri paylaşılabilir. Sağlayıcı tarafından iletilen kullanıcı kimliği, e-posta adresi ve mevcut olması halinde ad ve profil bilgileri işlenebilir. Apple ile giriş sırasında E-postamı Gizle seçeneği kullanıldığında Apple tarafından oluşturulan yönlendirme e-posta adresi kullanılabilir. Parolalar kimlik doğrulama altyapısı üzerinden yönetilir; parolanızı diğer kişilerle paylaşmamalısınız.",
    ],
  },
  {
    title: "3. İlanlar, fotoğraflar ve konum bilgileri",
    paragraphs: [
      "İlan başlığı, açıklama, kategori, görseller, il ve ilçe seçimleri ile ilan durumu; ilan oluşturma, arama, görüntüleme ve yönetim işlevleri için işlenir. Favorilere ekleme ve ilanla ilgili diğer hesap işlemleri de kaydedilebilir.",
      "Herkese açık ilanlara ev adresi, telefon numarası, kimlik belgesi veya üçüncü kişilere ait kişisel bilgiler eklememenizi öneririz. Mobil uygulamada teslim noktası belirlemek için adres bilgileri ve harita koordinatları işlenebilir. Adresin harita üzerinde bulunması amacıyla adres, il ve ilçe bilgileri MapTiler hizmetine gönderilebilir. Kullanıcı konum paylaşma özelliğini seçtiğinde cihazın konum bilgisine işletim sistemi izni kapsamında erişilebilir. Konum izinleri cihaz ayarlarından yönetilebilir.",
    ],
  },
  {
    title: "4. Mesajlaşma, bildirimler ve güvenlik",
    paragraphs: [
      "Kullanıcılar arasındaki mesajlar, mesajlara eklenen içerikler, gönderim ve okunma durumları mesajlaşma hizmeti kapsamında işlenebilir. Şikâyet, engelleme, moderasyon ve güvenlik işlem kayıtları; kötüye kullanımın önlenmesi ve ilgili taleplerin değerlendirilmesi amacıyla tutulabilir.",
      "Uygulama içi bildirimler ve mobil cihaz bildirimleri için kullanıcı kimliği, bildirim içeriği, bildirim durumu ve gerekli cihaz bildirim belirteçleri işlenebilir. Mobil bildirim izinleri cihazın işletim sistemi ayarlarından yönetilebilir.",
      "Mesajlaşma hizmetinin uçtan uca şifreli olduğu yönünde bir taahhütte bulunmuyoruz. Mesajlarda özel nitelikli veya gereksiz hassas kişisel bilgileri paylaşmamanızı öneririz.",
    ],
  },
  {
    title: "5. Teknik altyapı ve yurt dışı veri aktarımı",
    paragraphs: [
      "Paylaş Gitsin; kimlik doğrulama, veri tabanı, dosya depolama ve ilgili teknik işlevler için Supabase altyapısını kullanır. Supabase projesinin seçili veri tabanı bölgesi Zürih, İsviçre'dir. Bu nedenle ilgili kişisel verilerin Türkiye dışında işlenmesi söz konusudur.",
      "Veri tabanı bölgesi, tüm alt hizmetlerin ve erişimlerin yalnızca İsviçre'de gerçekleştiğini garanti etmez. Web barındırma hizmetinde Vercel, güvenlik doğrulamalarında Cloudflare Turnstile, harita ve adres sorgulamalarında MapTiler, mobil bildirimlerde Expo ve ilgili Apple veya Google bildirim altyapıları kullanılmaktadır. Bu hizmetler kapsamında hizmetin niteliğine göre bağlantı, cihaz, güvenlik, konum veya bildirim bilgileri işlenebilir.",
      "Yurt dışına veri aktarımı, KVKK'nın 9. maddesinde öngörülen geçerli aktarım şartlarına ve gerekli güvencelere uygun olarak gerçekleştirilmelidir. Bu politika, tek başına bir açık rıza veya yurt dışı aktarım izni oluşturmaz. İşleme amaçları, hukuki sebepler ve alıcı grupları hakkında ayrıntılar KVKK Aydınlatma Metni'nde açıklanır.",
    ],
  },
  {
    title: "6. Çerezler ve tarayıcı depolama teknolojileri",
    paragraphs: [
      "Oturum açma, kimlik doğrulama ve temel platform işlevleri için zorunlu teknik çerezler veya tarayıcı depolama teknolojileri kullanılabilir. Bu teknolojiler, oturumun sürdürülmesi ve hizmetin güvenli şekilde çalışması gibi amaçlara hizmet eder.",
      "Zorunlu olmayan analitik, reklam veya pazarlama teknolojileri kullanıma alınırsa ilgili amaçlar ve sağlayıcılar açıklanır; hukuken gerekli durumlarda bu teknolojiler etkinleştirilmeden önce ayrı bir tercih mekanizması sunulur. Tarayıcı ayarlarından çerezleri yönetebilirsiniz; bazı kısıtlamalar oturum işlevlerini etkileyebilir.",
    ],
  },
  {
    title: "7. Görünür içerikler ve kullanıcı tercihleri",
    paragraphs: [
      "Yayımladığınız ilanlar, ilan görselleri, kullanıcı adı ve herkese açık profil alanları diğer kullanıcılar veya ziyaretçiler tarafından görülebilir. Mesaj içerikleri ise mesajlaşmanın taraflarına sunulmak üzere işlenir.",
      "Gizli kalmasını istediğiniz bilgileri herkese açık alanlara yazmayın. Kullanıcılar telefon numaralarının görünürlüğünü profil ayarlarından yönetebilir. Telefon numarası, kullanıcının görünürlük tercihine ve ilgili erişim kurallarına göre diğer kullanıcılara gösterilebilir. Telefon numarasının gizlenmesi, daha önce bu bilgiyi edinmiş kişilerin kayıtlarından silinmesini sağlamaz.",
    ],
  },
  {
    title: "8. Reklam ve ticari iletişim",
    paragraphs: [
      "Paylaş Gitsin, hizmetin finansmanını desteklemek amacıyla mobil uygulamasında Google AdMob reklam hizmetini kullanabilir. Reklamlar ilan akışında ve ilan detaylarında banner biçiminde gösterilebilir.",
      "Reklam hizmeti kapsamında IP adresi, cihaz ve uygulama bilgileri, reklam tanımlayıcıları, reklam görüntüleme ve etkileşim bilgileri ile teknik teşhis kayıtları Google tarafından işlenebilir.",
      "Mobil uygulama kişiselleştirilmemiş reklam talep edecek şekilde yapılandırılmıştır. Kişiselleştirilmemiş reklamlar da reklam ölçümü, güvenlik ve sahtecilik önleme amacıyla belirli teknik verilerin işlenmesini içerebilir.",
      "Reklam izinleri Google User Messaging Platform aracılığıyla yönetilebilir. Kullanıcılar, ilgili tercih formunun mevcut olduğu durumlarda Profil veya Keşfet bölümündeki Reklam Gizlilik Tercihleri alanından tercihlerini değiştirebilir.",
      "iOS cihazlarda Apple'ın App Tracking Transparency (ATT) mekanizması aracılığıyla kullanıcı takibi için izin talep edilebilir. Kullanıcının izin vermesi halinde reklam tanımlayıcısı (IDFA), reklam sunumu ve reklam performansının ölçülmesi amacıyla kullanılabilir. Takip izni reddedildiğinde IDFA'ya erişilmez ve Apple'ın kuralları kapsamında kullanıcı takibi yapılmamalıdır. Takip izninin reddedilmesi uygulamanın temel işlevlerinin kullanılmasını engellemez. Kullanıcılar takip izinlerini iOS cihazlarında Ayarlar > Gizlilik ve Güvenlik > Takip bölümünden değiştirebilir.",
      "Reklam amaçlı veri işleme için hukuken gerekli izinler, kullanıcı sözleşmesinden bağımsız olarak değerlendirilir. Reklam izninin verilmemesi platformun temel paylaşım işlevlerinin kullanılmasına engel oluşturmaz.",
      "Google tarafından gerçekleştirilen veri işleme faaliyetleri hakkında https://policies.google.com/privacy ve https://policies.google.com/technologies/partner-sites adreslerinden ayrıntılı bilgi alınabilir.",
      "Platformda doğrudan sponsorluk ve tanıtım içerikleri de yayımlanabilir. Ticari elektronik ileti gönderimi için gerekli izinler ayrıca alınır.",
    ],
  },
  {
    title: "9. Veri güvenliği",
    paragraphs: [
      "Kişisel verilere yetkisiz erişimi ve kötüye kullanımı önlemek amacıyla kimlik doğrulama, erişim yetkilendirmesi ve uygun teknik ve idari güvenlik önlemleri uygulanması esastır. Hiçbir internet hizmeti mutlak güvenlik garantisi veremez.",
      "Hesabınızla ilgili şüpheli bir işlem veya güvenlik sorunu fark ederseniz paylasgitsinapp@gmail.com adresine bildirebilirsiniz.",
    ],
  },
  {
    title: "10. Saklama, hesap silme ve kişisel veri talepleri",
    paragraphs: [
      "Kişisel veriler, işlenme amaçlarının gerektirdiği süre boyunca ve varsa uygulanabilir yasal yükümlülükler çerçevesinde saklanır. İşleme şartları ortadan kalktığında veriler mevzuata uygun biçimde silinir, yok edilir veya anonim hale getirilir.",
      "Hesabınızın ve hesabınızla ilişkili kişisel verilerin silinmesi için platformun Profil bölümündeki hesap silme özelliğini kullanabilirsiniz. Silme işlemi gerekli güvenlik doğrulamaları ve teknik işlem aşamaları kapsamında yürütülür. Ayrıca kişisel verilerinizle ilgili taleplerinizi paylasgitsinapp@gmail.com adresine iletebilirsiniz. Yasal olarak saklanması gereken kayıtlar ile diğer kullanıcıların haklarını ilgilendiren kayıtlar ayrıca değerlendirilir.",
      "KVKK'nın 11. maddesi kapsamındaki haklarınız, veri işleme hukuki sebepleri ve geçerli başvuru yöntemleri için KVKK Aydınlatma Metni'ni inceleyebilirsiniz.",
    ],
  },
  {
    title: "11. Politika güncellemeleri",
    paragraphs: [
      "Platform özellikleri, kullanılan hizmet sağlayıcıları veya ilgili mevzuat değiştiğinde bu politika güncellenebilir. Güncel metin bu sayfada yayımlanır. Önemli değişiklikler, niteliğine uygun yöntemlerle kullanıcılara ayrıca duyurulabilir.",
    ],
  },
];

export default function GizlilikPolitikasiPage() {
  return (
    <main className="min-h-screen bg-[#FAF7FF] px-4 py-10 text-slate-900 sm:px-6">
      <article className="mx-auto max-w-4xl overflow-hidden rounded-3xl border border-purple-100 bg-white shadow-sm">
        <header className="border-b border-purple-100 bg-gradient-to-br from-purple-50 to-orange-50 px-6 py-9 sm:px-10">
          <Link href="/" className="text-sm font-bold text-purple-700 hover:underline">
            ← Paylaş Gitsin
          </Link>
          <p className="mt-7 inline-flex rounded-full border border-purple-200 bg-white px-3 py-1 text-xs font-bold text-purple-700">
            GİZLİLİK VE VERİ GÜVENLİĞİ
          </p>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Gizlilik ve Çerez Politikası
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-600">
            Paylaş Gitsin'de bilgilerinizin nasıl kullanıldığını, hangi içeriklerin görünür olduğunu ve gizlilik tercihlerinizi açıklıyoruz.
          </p>
          <p className="mt-5 text-xs font-medium text-slate-500">İlk yayın tarihi: 5 Aralık 2026 | Son güncelleme: 16 Aralık 2026</p>
        </header>
        <div className="space-y-9 px-6 py-9 sm:px-10">
          {sections.map((section) => (
            <section key={section.title}>
              <h2 className="text-xl font-bold text-slate-900">{section.title}</h2>
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph} className="mt-3 text-sm leading-7 text-slate-700 sm:text-base">
                  {paragraph}
                </p>
              ))}
            </section>
          ))}
          <section className="rounded-2xl border border-purple-100 bg-purple-50 p-5">
            <h2 className="font-bold text-purple-900">İlgili belgeler ve iletişim</h2>
            <div className="mt-4 flex flex-col gap-3 text-sm">
              <Link href="/hukuki/2026-12-05/kvkk" className="font-semibold text-purple-700 underline">
                KVKK Aydınlatma Metni
              </Link>
              <Link href="/hukuki/2026-12-05/kullanici-sozlesmesi" className="font-semibold text-purple-700 underline">
                Kullanıcı Sözleşmesi
              </Link>
              <a href="mailto:paylasgitsinapp@gmail.com" className="font-semibold text-purple-700 underline">
                paylasgitsinapp@gmail.com
              </a>
            </div>
          </section>
        </div>
      </article>
    </main>
  );
}


