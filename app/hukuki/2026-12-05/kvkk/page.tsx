
import Link from "next/link";

const faaliyetler = [
  {
    baslik: "Konum ve harita hizmetleri",
    veriler: "Adres, il, ilçe, teslim noktası koordinatları ve kullanıcı tarafından konum paylaşımı seçildiğinde cihaz konum bilgileri.",
    amac: "Teslim noktasının belirlenmesi, adreslerin haritada gösterilmesi ve kullanıcının talep ettiği konum paylaşımı işlevinin sunulması.",
    sebep: "Talep edilen hizmet için gerekli olduğu ölçüde KVKK m. 5/2-c; bu kapsamı aşan ve açık rıza gerektiren işlemlerde KVKK m. 5/1.",
  },
  {
    baslik: "Hesap silme ve veri sahibi talepleri",
    veriler: "Kullanıcı kimliği, hesap silme talebi, işlem durumu, işlem tarihleri ve gerekli güvenlik kayıtları.",
    amac: "Hesap silme işlemlerinin yürütülmesi, kişisel veri taleplerinin sonuçlandırılması ve hukuki yükümlülüklerin yerine getirilmesi.",
    sebep: "KVKK m. 5/2-ç kapsamında hukuki yükümlülüklerin yerine getirilmesi ve gerekli durumlarda m. 5/2-e kapsamında bir hakkın tesisi, kullanılması veya korunması.",
  },
  {
    baslik: "Üyelik ve kimlik doğrulama",
    veriler: "Ad ve soyad, e-posta adresi, kullanıcı kimliği, Google veya Apple tarafından iletilen hesap bilgileri, Apple yönlendirme e-posta adresi, kimlik doğrulama bilgileri, üyelik ve sözleşme kayıtları, 18 yaş beyanı ve beyan tarihi.",
    amac: "Üyelik hesabının oluşturulması, kullanıcı girişinin sağlanması, oturumların ve hesap güvenliğinin yönetilmesi, üyelik için belirlenen asgari yaş şartına ilişkin kullanıcı beyanının alınması ve kaydedilmesi.",
    sebep: "KVKK m. 5/2-c: Sözleşmenin kurulması veya ifasıyla doğrudan ilgili olması ve gerekli bulunması.",
  },
  {
    baslik: "Profil ve ilan işlemleri",
    veriler: "Ad ve soyad, kullanıcı adı, profil bilgileri, profil fotoğrafı, telefon numarası ve görünürlük tercihi, ilan başlığı, açıklaması, fotoğrafları, il, ilçe, teslim noktası ve harita koordinatları.",
    amac: "Ücretsiz paylaşım ilanlarının oluşturulması, yayımlanması, düzenlenmesi ve kullanıcı profillerinin görüntülenmesi.",
    sebep: "KVKK m. 5/2-c: Platform hizmetinin sunulması için gerekli sözleşmesel işlemler.",
  },
  {
    baslik: "Mesajlaşma",
    veriler: "Gönderen ve alıcı hesap bilgileri, mesaj içerikleri, paylaşılan görseller, gönderim ve okunma bilgileri.",
    amac: "Kullanıcılar arasında ilanlara ilişkin iletişimin sağlanması ve mesajlaşma işlevinin yürütülmesi.",
    sebep: "KVKK m. 5/2-c: Kullanıcılara sunulan mesajlaşma hizmetinin ifası.",
  },
  {
    baslik: "Bildirimler",
    veriler: "Kullanıcı kimliği, bildirim içeriği, bildirim durumu ve mobil cihaz bildirim belirteçleri.",
    amac: "Mesajlar, ilan işlemleri ve hesap hareketleri hakkında uygulama içi veya cihaz bildirimlerinin iletilmesi.",
    sebep: "KVKK m. 5/2-c: Talep edilen platform işlevlerinin sunulması; gerekli ve ölçülü güvenlik bildirimlerinde m. 5/2-f kapsamında meşru menfaat.",
  },
  {
    baslik: "Şikâyet, engelleme ve güvenlik",
    veriler: "İlgili kullanıcı kimlikleri, şikâyet kategorileri, açıklamalar, ilgili mesaj veya ilan bilgileri ve işlem kayıtları.",
    amac: "Şikâyetlerin değerlendirilmesi, kullanıcı engelleme tercihlerinin uygulanması, kötüye kullanımın önlenmesi ve platform güvenliğinin sağlanması.",
    sebep: "KVKK m. 5/2-f: Temel hak ve özgürlüklere zarar vermemek kaydıyla meşru menfaat; uyuşmazlıklarda m. 5/2-e kapsamında bir hakkın tesisi, kullanılması veya korunması.",
  },
  {
    baslik: "Teknik işletim ve hesap güvenliği",
    veriler: "Oturum, bağlantı, erişim, hata ve güvenlik kayıtları ile gerekli teknik tanımlayıcılar.",
    amac: "Hizmetin güvenli ve kesintisiz işletilmesi, yetkisiz erişimlerin tespiti ve teknik sorunların giderilmesi.",
    sebep: "KVKK m. 5/2-f: Ölçülü teknik güvenlik işlemlerinde meşru menfaat; ilgili yasal yükümlülüklerin bulunduğu durumlarda m. 5/2-ç.",
  },
];

const reklamFaaliyeti = {
  baslik: "Mobil reklam hizmetleri",
 veriler: "IP adresi, cihaz ve uygulama bilgileri, reklam tanımlayıcıları (iOS cihazlarda takip izni verilmesi halinde IDFA dahil), reklam görüntüleme ve etkileşim kayıtları, reklam tercihleri, Apple ATT takip izni durumu ve teknik teşhis bilgileri.",
  amac: "Mobil uygulamada reklam sunulması, reklam performansının ölçülmesi, reklam güvenliğinin sağlanması ve geçersiz reklam trafiğinin önlenmesi.",
  sebep: "Açık rızanın gerekli olduğu reklam işlemlerinde KVKK m. 5/1; gerekli, ölçülü ve meşru menfaat değerlendirmesi yapılmış güvenlik ve sahtecilik önleme işlemlerinde şartları sağlandığı ölçüde KVKK m. 5/2-f.",
};

const baslikStili = "text-xl font-bold text-slate-900";
const metinStili = "mt-3 text-sm leading-7 text-slate-700 sm:text-base";

export default function KvkkPage() {
  return (
    <main className="min-h-screen bg-[#FAF7FF] px-4 py-10 text-slate-900 sm:px-6">
      <article className="mx-auto max-w-4xl overflow-hidden rounded-3xl border border-purple-100 bg-white shadow-sm">
        <header className="border-b border-purple-100 bg-gradient-to-br from-purple-50 to-orange-50 px-6 py-9 sm:px-10">
          <Link
            href="/"
            className="text-sm font-bold text-purple-700 hover:underline"
          >
            ← Paylaş Gitsin
          </Link>

          <div className="mt-7 inline-flex rounded-full border border-purple-200 bg-white px-3 py-1 text-xs font-bold text-purple-700">
            KİŞİSEL VERİLERİN KORUNMASI
          </div>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            KVKK Aydınlatma Metni
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-600">
            Paylaş Gitsin platformunda kişisel verilerinizin hangi
            amaçlarla, hangi hukuki sebeplere dayanılarak işlendiğini,
            kimlere aktarılabileceğini ve haklarınızı açıklıyoruz.
          </p>

          <p className="mt-5 text-xs font-medium text-slate-500">
            Metin tarihi: 5 Aralık 2026
          </p>
        </header>

        <div className="space-y-10 px-6 py-9 sm:px-10">
          <section>
            <h2 className={baslikStili}>1. Veri sorumlusu</h2>
            <p className={metinStili}>
              6698 sayılı Kişisel Verilerin Korunması Kanunu
              ("KVKK") kapsamında, Paylaş Gitsin platformunun
              işletilmesi amacıyla işlenen kişisel veriler
              bakımından veri sorumlusu Melihcan Ertürk'tür.
            </p>
            <p className={metinStili}>
              İletişim:{" "}
              <a
                href="mailto:paylasgitsinapp@gmail.com"
                className="font-semibold text-purple-700 underline"
              >
                paylasgitsinapp@gmail.com
              </a>
            </p>
          </section>

          <section>
            <h2 className={baslikStili}>
              2. Platform ve kişisel veri kategorileri
            </h2>
            <p className={metinStili}>
              Paylaş Gitsin, kullanıcıların ücretsiz olarak
              eşya ve ürün paylaşabildiği, ilan yayımlayabildiği
              ve birbirleriyle iletişim kurabildiği bir platformdur.
              Platform üzerinden ürün satışı veya ödeme işlemi
              gerçekleştirilmesi amaçlanmamaktadır.
            </p>
            <p className={metinStili}>
              Kullanılan özelliklere bağlı olarak kimlik ve
              iletişim bilgileri, hesap bilgileri, profil
              içerikleri, ilan ve görseller, konum tercihi
              olarak girilen il ve ilçe bilgileri, mesajlaşma
              kayıtları, bildirim bilgileri, şikâyet ve
              güvenlik kayıtları işlenmektedir.
            </p>
            <p className={metinStili}>
              Google ve Apple gibi üçüncü taraf kimlik doğrulama
              hizmetleriyle giriş yapılması halinde, ilgili
              sağlayıcı tarafından kimlik doğrulama kapsamında
              iletilen hesap bilgileri de işlenebilir.
              Kullanıcının parolası, kimlik doğrulama
              altyapısının güvenlik mekanizmaları çerçevesinde
              yönetilir.
            </p>
          </section>

          <section>
            <h2 className={baslikStili}>
              3. Veri işleme amaçları ve hukuki sebepler
            </h2>
            <p className={metinStili}>
              Kişisel verileriniz aşağıdaki faaliyetlerle
              sınırlı olarak ve belirtilen hukuki sebepler
              çerçevesinde işlenir:
            </p>

            <div className="mt-5 space-y-4">
              {[...faaliyetler, reklamFaaliyeti].map((faaliyet) => (
                <div
                  key={faaliyet.baslik}
                  className="rounded-2xl border border-slate-200 bg-slate-50 p-5"
                >
                  <h3 className="font-bold text-purple-800">
                    {faaliyet.baslik}
                  </h3>
                  <p className="mt-3 text-sm leading-6 text-slate-700">
                    <strong>Veriler:</strong> {faaliyet.veriler}
                  </p>
                  <p className="mt-2 text-sm leading-6 text-slate-700">
                    <strong>Amaç:</strong> {faaliyet.amac}
                  </p>
                  <p className="mt-2 text-sm leading-6 text-slate-700">
                    <strong>Hukuki sebep:</strong> {faaliyet.sebep}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className={baslikStili}>
              4. Kişisel verilerin toplanma yöntemleri
            </h2>
            <p className={metinStili}>
              Kişisel verileriniz; üyelik ve giriş ekranları,
              profil düzenleme alanları, ilan oluşturma
              formları, fotoğraf yükleme işlemleri,
              mesajlaşma, bildirim tercihleri ve şikâyet
              işlemleri üzerinden elektronik ortamda
              toplanmaktadır.
            </p>
            <p className={metinStili}>
              Ayrıca platformun işletilmesi sırasında
              gerekli oturum ve güvenlik kayıtları teknik
              sistemler aracılığıyla otomatik olarak
              oluşturulabilir. Veri toplama işlemleri
              tamamen veya kısmen otomatik yöntemlerle
              gerçekleştirilebilir.
            </p>
          </section>

          <section>
            <h2 className={baslikStili}>
              5. Kişisel verilerin aktarılması
            </h2>
            <p className={metinStili}>
              Platformun işletilmesi için kullanılan
              Supabase altyapısı; kullanıcı kimlik
              doğrulaması, veri tabanı, dosya depolama
              ve ilgili teknik hizmetlerin sağlanmasında
              kullanılmaktadır.
            </p>
            <p className={metinStili}>
              Bu hizmetlerin sunulması için gerekli
              kişisel veriler, ilgili hizmeti sağlayan
              teknik altyapı kuruluşlarına hizmetin
              kapsamıyla sınırlı olarak aktarılabilir.
              Google veya Apple ile giriş kullanıldığında ilgili
              kimlik doğrulama sağlayıcısıyla teknik
              veri alışverişi gerçekleşebilir.
            </p>
            <p className={metinStili}>
              Web barındırma hizmetleri kapsamında Vercel,
              güvenlik doğrulamalarında Cloudflare Turnstile,
              harita ve adres sorgulamalarında MapTiler,
              mobil bildirimlerin iletilmesinde Expo,
              Apple ve Google altyapıları kullanılmaktadır.
              İlgili hizmetin sunulması için gerekli bağlantı,
              cihaz, güvenlik, adres, konum veya bildirim
              bilgileri hizmet sağlayıcılarına aktarılabilir.
            </p>

            <p className={metinStili}>
              Mobil reklam hizmetleri kapsamında ilgili teknik
              veriler Google AdMob ve reklam hizmetinin sunulmasında
              görev alan ilgili hizmet sağlayıcılarına aktarılabilir.
              Veriler reklam sunumu, ölçüm, güvenlik ve geçersiz
              trafiğin önlenmesi amaçlarıyla işlenebilir.
              Yurt dışı aktarımlarında KVKK'nın 9. maddesindeki
              geçerli aktarım şartlarının sağlanması gerekir.
            </p>

            <p className={metinStili}>
              Kullanıcıların herkese açık olarak
              yayımladıkları ilanlar ve görünür profil
              bilgileri, platformun diğer ziyaretçileri
              tarafından görüntülenebilir. Mesaj içerikleri
              ise ilgili mesajlaşmanın taraflarına
              sunulmak amacıyla işlenir.
            </p>
            <p className={metinStili}>
              Hukuken gerekli olması halinde kişisel
              veriler, yetkili kamu kurum ve kuruluşlarına
              ilgili yükümlülükle sınırlı olarak
              aktarılabilir.
            </p>
            <p className={metinStili}>
              Kullanılan teknik hizmetlerin yurt dışında
              veri işleme veya erişim içermesi halinde,
              ilgili aktarımın KVKK'nın 9. maddesindeki
              şartlara uygun bir hukuki mekanizmaya
              dayanması gerekir. Bu metin tek başına
              yurt dışına veri aktarımı için açık rıza
              veya aktarım izni oluşturmaz.
            </p>
          </section>

          <section>
            <h2 className={baslikStili}>
              6. Kullanıcıların paylaştığı içerikler
            </h2>
            <p className={metinStili}>
              İlan başlıkları, açıklamalar, ilan
              fotoğrafları, kullanıcı adı ve kullanıcı
              tarafından görünür hale getirilen profil
              bilgileri, paylaşım hizmetinin niteliği
              gereği diğer kullanıcılara gösterilebilir.
            </p>
            <p className={metinStili}>
              İlan ve mesaj içeriklerine üçüncü kişilere
              ait telefon numarası, adres, kimlik belgesi
              veya başka kişisel bilgilerin gereksiz
              şekilde eklenmemesi önerilir.
            </p>
          </section>

          <section>
            <h2 className={baslikStili}>
              7. Çerezler ve teknik tanımlayıcılar
            </h2>
            <p className={metinStili}>
              Platformun oturum açma, kimlik doğrulama
              ve güvenli çalışma işlevlerinde teknik
              tanımlayıcılar ve tarayıcı depolama
              mekanizmaları kullanılabilir.
            </p>
            <p className={metinStili}>
              Zorunlu olmayan analitik, reklam veya
              pazarlama amaçlı çerezler kullanılması
              halinde, bunların hukuki dayanağı ayrıca
              değerlendirilir ve gerekli olduğunda
              ayrı bir tercih veya açık rıza
              mekanizması sağlanır.
            </p>
            <p className={metinStili}>
              Ayrıntılar için{" "}
              <Link
                href="/hukuki/2026-12-05/gizlilik-politikasi"
                className="font-semibold text-purple-700 underline"
              >
                Gizlilik ve Çerez Politikası
              </Link>
              {" "}sayfasını inceleyebilirsiniz.
            </p>
          </section>

          <section>
            <h2 className={baslikStili}>
              8. Saklama, silme ve anonimleştirme
            </h2>
            <p className={metinStili}>
              Kişisel verileriniz, ilgili işleme amacının
              gerektirdiği süre boyunca ve varsa
              uygulanabilir yasal saklama yükümlülükleri
              çerçevesinde muhafaza edilir.
            </p>
            <p className={metinStili}>
              İşleme şartlarının tamamı ortadan
              kalktığında veriler, KVKK ve ilgili
              mevzuata uygun olarak silinir, yok edilir
              veya anonim hale getirilir.
            </p>
            <p className={metinStili}>
              Hesabınızın silinmesi için Profil bölümündeki hesap silme özelliğini kullanabilirsiniz. Kişisel verilerinize ilişkin diğer taleplerinizi aşağıdaki iletişim kanalı üzerinden iletebilirsiniz. Talebin kapsamı,
              saklanması hukuken gerekli kayıtlar
              dikkate alınarak değerlendirilir.
            </p>
          </section>

          <section>
            <h2 className={baslikStili}>
              9. Açık rıza ve aydınlatma ayrımı
            </h2>
            <p className={metinStili}>
              Bu metin, KVKK'nın 10. maddesi kapsamında
              hazırlanan bir aydınlatma metnidir.
              Herhangi bir kişisel veri işleme
              faaliyeti için açık rıza talebi
              niteliğinde değildir.
            </p>
            <p className={metinStili}>
              Kanunda düzenlenen diğer hukuki işleme
              şartlarının bulunduğu faaliyetler için
              ayrıca açık rıza istenmez. Açık rızanın
              hukuken gerekli olduğu ayrı bir faaliyet
              söz konusu olduğunda, ilgili kişiye
              özgür iradesiyle tercih yapabileceği
              bağımsız bir rıza mekanizması sunulur.
            </p>
            <p className={metinStili}>
              Kullanıcı Sözleşmesi'nin kabul edilmesi,
              bu aydınlatma metnine veya kişisel
              verilerin açık rızaya dayalı işlenmesine
              onay verildiği anlamına gelmez.
            </p>
          </section>

          <section>
            <h2 className={baslikStili}>
              10. KVKK'nın 11. maddesi kapsamındaki haklar
            </h2>
            <p className={metinStili}>
              İlgili kişi olarak kişisel verilerinizin
              işlenip işlenmediğini öğrenme, işlenmişse
              bilgi talep etme, işlenme amacını ve
              amacına uygun kullanılıp kullanılmadığını
              öğrenme, yurt içinde veya yurt dışında
              aktarıldığı üçüncü kişileri bilme
              haklarına sahipsiniz.
            </p>
            <p className={metinStili}>
              Ayrıca eksik veya yanlış işlenmiş
              verilerin düzeltilmesini, şartları
              oluştuğunda silinmesini veya yok
              edilmesini ve bu işlemlerin verilerin
              aktarıldığı üçüncü kişilere bildirilmesini
              isteyebilirsiniz.
            </p>
            <p className={metinStili}>
              Münhasıran otomatik sistemler vasıtasıyla
              analiz edilmesi sonucunda aleyhinize bir
              sonucun ortaya çıkmasına itiraz edebilir
              ve kanuna aykırı işleme nedeniyle zarara
              uğramanız halinde zararın giderilmesini
              talep edebilirsiniz.
            </p>
          </section>

          <section>
            <h2 className={baslikStili}>
              11. Başvuru ve iletişim
            </h2>
            <p className={metinStili}>
              KVKK kapsamındaki talepleriniz için
              öncelikle veri sorumlusuna başvurabilirsiniz.
              İletişim adresimiz:
            </p>

            <a
              href="mailto:paylasgitsinapp@gmail.com"
              className="mt-4 inline-flex break-all rounded-xl bg-purple-50 px-4 py-3 text-sm font-bold text-purple-700 hover:bg-purple-100"
            >
              paylasgitsinapp@gmail.com
            </a>

            <p className={metinStili}>
              Başvurular, Veri Sorumlusuna Başvuru Usul
              ve Esasları Hakkında Tebliğ'de belirtilen
              geçerli yöntemlerle yapılmalıdır.
              Talepler, niteliğine göre mümkün olan en
              kısa sürede ve en geç otuz gün içinde
              sonuçlandırılır.
            </p>
            <p className={metinStili}>
              Veri sorumlusuna yapılan başvurunun
              reddedilmesi, verilen cevabın yetersiz
              bulunması veya süresinde cevap verilmemesi
              halinde, kanuni şartlar ve süreler
              çerçevesinde Kişisel Verileri Koruma
              Kuruluna şikâyette bulunulabilir.
            </p>
          </section>

          <section className="rounded-2xl border border-purple-100 bg-purple-50 p-5">
            <h2 className="font-bold text-purple-900">
              Diğer hukuki belgeler
            </h2>
            <div className="mt-4 flex flex-col gap-3 text-sm">
              <Link
                href="/hukuki/2026-12-05/kullanici-sozlesmesi"
                className="font-semibold text-purple-700 underline"
              >
                Kullanıcı Sözleşmesi
              </Link>
              <Link
                href="/hukuki/2026-12-05/gizlilik-politikasi"
                className="font-semibold text-purple-700 underline"
              >
                Gizlilik ve Çerez Politikası
              </Link>
            </div>
          </section>
        </div>
      </article>
    </main>
  );
}




