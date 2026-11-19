
"use client";

import HaritaIkon from "../HaritaIkon";
import {
  useEffect,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import dynamic from "next/dynamic";
import { turkiyeKonumlari } from "../../lib/turkiye-konumlari";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import KonumSecim from "./KonumSecim";

const KonumSecici = dynamic(
  () => import("./KonumSecici").then((modul) => modul.default),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[350px] items-center justify-center rounded-2xl bg-purple-50">
        Harita yükleniyor...
      </div>
    ),
  }
);

type Konum = {
  enlem: number;
  boylam: number;
};

type AcilSure = 6 | 12 | 24 | 48;

const kategoriler = [
  "Mobilya",
  "Elektronik",
  "Giyim & Aksesuar",
  "Bebek & Çocuk",
  "Kitap & Kırtasiye",
  "Ev & Mutfak",
  "Spor & Outdoor",
  "Yapı & Tamirat",
  "Oyuncak & Oyun",
  "Bahçe & Bitki",
  "Evcil Hayvan Ürünleri",
  "Araç & Bisiklet",
  "Diğer",
];

const acilSureler: AcilSure[] = [6, 12, 24, 48];

export default function IlanVer() {
  const [oturumKontrolEdiliyor, setOturumKontrolEdiliyor] = useState(true);

  useEffect(() => {
    let aktif = true;

    async function kontrolEt() {
      try {
        const { data: { user }, error } = await supabase.auth.getUser();
        if (!aktif) return;
        if (error || !user) {
          window.location.replace("/giris?next=%2Filan-ver");
          return;
        }
        setOturumKontrolEdiliyor(false);
      } catch {
        if (aktif) window.location.replace("/giris?next=%2Filan-ver");
      }
    }

    void kontrolEt();
    return () => { aktif = false; };
  }, []);

  const [adim, setAdim] = useState<1 | 2 | 3>(1);
  const [kargoVar, setKargoVar] = useState(false);
  const [telefonGoster, setTelefonGoster] = useState(false);
  const [baslik, setBaslik] = useState("");
  const [aciklama, setAciklama] = useState("");
  const [kategori, setKategori] = useState("");
  const [sehir, setSehir] = useState("");
  const [ilce, setIlce] = useState("");

  const [fotograflar, setFotograflar] = useState<File[]>([]);
  const [kapakIndex, setKapakIndex] = useState(0);
  const [onizlemeler, setOnizlemeler] = useState<string[]>([]);

  // ACİL İLAN
  const [acilMi, setAcilMi] = useState(false);
  const [acilSure, setAcilSure] = useState<AcilSure>(24);

  const [konum, setKonum] = useState<Konum | null>(null);
  const [kaydediliyor, setKaydediliyor] = useState(false);

  useEffect(() => {
    const adresler = fotograflar.map((dosya) =>
      URL.createObjectURL(dosya)
    );

    setOnizlemeler(adresler);

    return () => {
      adresler.forEach((adres) => URL.revokeObjectURL(adres));
    };
  }, [fotograflar]);

  function fotografEkle(event: ChangeEvent<HTMLInputElement>) {
    const secilenler = Array.from(event.target.files ?? []);
    event.target.value = "";

    if (!secilenler.length) return;

    const izinliTurler = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (
      secilenler.some(
        (dosya) => !izinliTurler.includes(dosya.type)
      )
    ) {
      alert(
        "Yalnızca JPG, PNG veya WebP fotoğraf yükleyebilirsin."
      );
      return;
    }

    if (
      secilenler.some(
        (dosya) => dosya.size > 5 * 1024 * 1024
      )
    ) {
      alert("Her fotoğraf en fazla 5 MB olabilir.");
      return;
    }

    const yeniListe = [...fotograflar, ...secilenler];

    if (yeniListe.length > 10) {
      alert("Bir ilana en fazla 10 fotoğraf ekleyebilirsin.");
      return;
    }

    setFotograflar(yeniListe);
  }

  function fotografSil(index: number) {
    setFotograflar((onceki) =>
      onceki.filter((_, i) => i !== index)
    );

    setKapakIndex((onceki) => {
      if (onceki === index) return 0;
      return onceki > index ? onceki - 1 : onceki;
    });
  }

  function sonrakiAdim() {
    if (!baslik.trim() || !aciklama.trim() || !kategori || !sehir || !ilce || !konum) {
      alert("Önce başlık, açıklama, kategori, il/ilçe ve harita teslim noktasını tamamla.");
      setAdim(1);
      return;
    }
    setAdim((onceki) => onceki === 1 ? 2 : 3);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function fotografTasi(index: number, yon: -1 | 1) {
    const hedef = index + yon;
    if (hedef < 0 || hedef >= fotograflar.length) return;
    setFotograflar((onceki) => {
      const yeni = [...onceki];
      [yeni[index], yeni[hedef]] = [yeni[hedef], yeni[index]];
      return yeni;
    });
    setKapakIndex((onceki) => onceki === index ? hedef : onceki === hedef ? index : onceki);
  }

  async function ilanOlustur(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (kaydediliyor) return;
    if (adim !== 3) return;

    if (!sehir || !ilce) {
      alert("Lütfen il ve ilçe seç.");
      return;
    }

    if (!konum) {
      alert("Lütfen haritadan ilan konumunu seç.");
      return;
    }

    const form = e.currentTarget;
    const formData = new FormData(form);

    setKaydediliyor(true);

    try {
      const {
        data: { user },
        error: kullaniciHatasi,
      } = await supabase.auth.getUser();

      if (kullaniciHatasi || !user) {
        alert("İlan vermek için önce giriş yapmalısın.");
        window.location.assign("/giris");
        return;
      }

      // Kullanıcı başına en fazla 2 aktif acil ilan.
      // Kalıcı güvenlik için bu kural daha sonra
      // Supabase tarafında da uygulanacak.
      if (acilMi) {
        const { count, error: sayimHatasi } = await supabase
          .from("ilanlar")
          .select("*", {
            count: "exact",
            head: true,
          })
          .eq("kullanici_id", user.id)
          .eq("acil_mi", true)
          .gt("acil_bitis_tarihi", new Date().toISOString())
          .in("durum", ["aktif", "onay_bekliyor"]);

        if (sayimHatasi) {
          alert(
            "Acil ilan sınırı kontrol edilemedi: " +
              sayimHatasi.message
          );
          return;
        }

        if ((count ?? 0) >= 2) {
          alert(
            "Aynı anda en fazla 2 acil ilan oluşturabilirsin."
          );
          return;
        }
      }

      // Kapak fotoğrafını ilk sıraya al.
      const siraliFotograflar = [...fotograflar];

      if (siraliFotograflar.length > 0) {
        const [kapak] = siraliFotograflar.splice(
          kapakIndex,
          1
        );

        siraliFotograflar.unshift(kapak);
      }

      const fotografUrlListesi: string[] = [];
      const yuklenenDosyaYollari: string[] = [];

      const depolama = supabase.storage.from(
        "ilan-fotograflari"
      );

      async function yuklenenleriTemizle() {
        if (yuklenenDosyaYollari.length > 0) {
          const { error: silmeHatasi } =
            await depolama.remove(yuklenenDosyaYollari);

          if (silmeHatasi) {
            console.error(
              "Yüklenen fotoğraflar temizlenemedi:",
              silmeHatasi
            );
          }
        }
      }

      for (const fotograf of siraliFotograflar) {
        const uzanti =
          fotograf.type === "image/png"
            ? "png"
            : fotograf.type === "image/webp"
            ? "webp"
            : "jpg";

        const dosyaAdi = `${
          user.id
        }/${crypto.randomUUID()}.${uzanti}`;

        const { error: yuklemeHatasi } =
          await depolama.upload(dosyaAdi, fotograf, {
            contentType: fotograf.type,
          });

        if (yuklemeHatasi) {
          await yuklenenleriTemizle();

          alert(
            "Fotoğraf yüklenemedi: " +
              yuklemeHatasi.message
          );
          return;
        }

        yuklenenDosyaYollari.push(dosyaAdi);

        fotografUrlListesi.push(
          depolama.getPublicUrl(dosyaAdi).data.publicUrl
        );
      }

      // Acil süre ilan kaydedildiği anda başlar.
      const acilBitisTarihi = acilMi
        ? new Date(
            Date.now() + acilSure * 60 * 60 * 1000
          ).toISOString()
        : null;

      const { error } = await supabase
        .from("ilanlar")
        .insert({telefon_goster: telefonGoster,
          baslik: String(formData.get("baslik") ?? ""),
          aciklama: kargoVar
            ? `${aciklama.trim()}\n\nTeslimat: Elden teslim veya kargo (kargo ücreti ve koşulları alıcıyla kararlaştırılır).`
            : aciklama.trim(),
          kategori: String(formData.get("kategori") ?? ""),
          sehir: String(formData.get("sehir") ?? ""),
          il: String(formData.get("sehir") ?? ""),
          ilce: String(formData.get("ilce") ?? ""),
          kullanici_id: user.id,
          foto_url: fotografUrlListesi[0] ?? null,
          fotograf_url: fotografUrlListesi[0] ?? null,
          fotograflar: fotografUrlListesi,
          durum: "onay_bekliyor",
          enlem: konum.enlem,
          boylam: konum.boylam,

          // YENİ ACİL İLAN ALANLARI
          acil_mi: acilMi,
          acil_bitis_tarihi: acilBitisTarihi,
        });

      if (error) {
        await yuklenenleriTemizle();

        alert(
          "İlan kaydedilemedi: " + error.message
        );
        return;
      }

      alert(
        acilMi
          ? "🚨 Acil ilanın kaydedildi! Yönetici onayından sonra yayınlanacak."
          : "İlanın kaydedildi! Yönetici onayından sonra yayınlanacak."
      );

      window.location.assign("/");
    } catch (hata) {
      console.error("İlan oluşturma hatası:", hata);
      alert("Beklenmeyen bir hata oluştu.");
    } finally {
      setKaydediliyor(false);
    }
  }

  if (oturumKontrolEdiliyor) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#FAF7FF]">
        <p className="font-semibold text-purple-700">Oturum kontrol ediliyor...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#FAF7FF] text-slate-900">
      <header className="border-b border-purple-100 bg-white p-5">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Link
            href="/"
            className="font-semibold text-purple-700"
          >
            ← Ana Sayfa
          </Link>

          <h1 className="text-xl font-extrabold text-purple-700">
            İlan Ver
          </h1>
        </div>
      </header>

      <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
        <div className="mb-8">
          <h2 className="text-3xl font-extrabold">
            Bir eşyanı paylaş 💜
          </h2>

          <p className="mt-3 text-gray-500">
            Kullanmadığın eşyanı ihtiyacı olan biriyle
            ücretsiz paylaş.
          </p>
        </div>

        <form
          onSubmit={ilanOlustur}
          className="space-y-6 rounded-3xl border border-purple-100 bg-white p-5 shadow-sm sm:p-7 lg:p-10"
        >
          <div className="rounded-3xl bg-purple-700 p-5 text-white">
            <h3 className="text-center text-xl font-extrabold">İlan Ver</h3>
            <div className="mt-5 grid grid-cols-3 gap-2">
              {(["İlan Bilgileri", "Fotoğraflar", "Onay"] as const).map((etiket, index) => {
                const hedef = (index + 1) as 1 | 2 | 3;
                return (
                  <button key={etiket} type="button" disabled={kaydediliyor}
                    onClick={() => {
                      if (hedef === 1) setAdim(1);
                      else if (!baslik.trim() || !aciklama.trim() || !kategori || !sehir || !ilce || !konum) {
                        alert("Önce ilan bilgilerini ve harita konumunu tamamla."); setAdim(1);
                      } else setAdim(hedef);
                    }} className="flex flex-col items-center gap-2 text-center text-xs font-semibold">
                    <span className={`flex h-9 w-9 items-center justify-center rounded-full font-extrabold ${adim === hedef ? "bg-orange-500 text-white" : "bg-white text-purple-700"}`}>{hedef}</span>
                    {etiket}
                  </button>
                );
              })}
            </div>
          </div>
          <div className={adim === 1 ? "space-y-6" : "hidden"}>
          {/* İLAN TÜRÜ SEÇİMİ */}
          <div className="rounded-3xl border border-purple-100 bg-[#FAF8FF] p-5">
            <h3 className="text-lg font-extrabold text-purple-900">
              İlan Türünü Seç
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Eşyanı normal veya acil ilan olarak ücretsiz
              paylaşabilirsin.
            </p>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                disabled={kaydediliyor}
                onClick={() => setAcilMi(false)}
                aria-pressed={!acilMi}
                className={`rounded-2xl border-2 p-5 text-left transition ${
                  !acilMi
                    ? "border-purple-600 bg-purple-100 shadow-sm"
                    : "border-gray-200 bg-white hover:border-purple-300"
                }`}
              >
                <span className="text-2xl">📦</span>

                <span className="mt-2 block font-extrabold text-purple-900">
                  Normal İlan
                </span>

                <span className="mt-1 block text-xs text-slate-500">
                  Standart ücretsiz paylaşım
                </span>

                {!acilMi && (
                  <span className="mt-3 inline-block rounded-full bg-purple-700 px-3 py-1 text-xs font-bold text-white">
                    Seçildi ✓
                  </span>
                )}
              </button>

              <button
                type="button"
                disabled={kaydediliyor}
                onClick={() => setAcilMi(true)}
                aria-pressed={acilMi}
                className={`rounded-2xl border-2 p-5 text-left transition ${
                  acilMi
                    ? "border-orange-500 bg-orange-50 shadow-sm"
                    : "border-gray-200 bg-white hover:border-orange-300"
                }`}
              >
                <span className="text-2xl">🚨</span>

                <span className="mt-2 block font-extrabold text-orange-700">
                  Acil İlan
                </span>

                <span className="mt-1 block text-xs text-slate-500">
                  Eşyanı hızlıca paylaş
                </span>

                {acilMi && (
                  <span className="mt-3 inline-block rounded-full bg-orange-500 px-3 py-1 text-xs font-bold text-white">
                    Acil İlan Seçildi ✓
                  </span>
                )}
              </button>
            </div>

            {/* ACİL SÜRE SEÇİMİ */}
            {acilMi && (
              <div className="mt-5 rounded-2xl border border-orange-200 bg-white p-5">
                <div className="flex items-center gap-2">
                  <span className="text-xl">⏰</span>

                  <h4 className="font-extrabold text-orange-700">
                    Acil İlan Süresi
                  </h4>
                </div>

                <p className="mt-2 text-sm text-slate-600">
                  Eşyanı ne kadar süre içerisinde
                  paylaşmak istiyorsun?
                </p>

                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {acilSureler.map((sure) => (
                    <button
                      key={sure}
                      type="button"
                      disabled={kaydediliyor}
                      onClick={() => setAcilSure(sure)}
                      aria-pressed={acilSure === sure}
                      className={`rounded-xl border-2 px-3 py-4 text-sm font-extrabold transition ${
                        acilSure === sure
                          ? "border-orange-500 bg-orange-500 text-white shadow-md"
                          : "border-orange-100 bg-orange-50 text-orange-700 hover:border-orange-300"
                      }`}
                    >
                      {sure} Saat
                    </button>
                  ))}
                </div>

                <div className="mt-4 rounded-xl bg-orange-50 p-4">
                  <p className="text-sm font-semibold text-orange-900">
                    🚨 İlanın {acilSure} saat boyunca acil
                    olarak işaretlenecek.
                  </p>

                  <p className="mt-2 text-xs leading-5 text-orange-800">
                    Acil süre dolduğunda ilan silinmeyecek.
                    Normal ilan olarak gösterilecek.
                  </p>
                </div>

                <div className="mt-3 rounded-xl border border-green-200 bg-green-50 p-3">
                  <p className="text-sm font-bold text-green-800">
                    ✓ Acil ilan oluşturmak tamamen ücretsizdir.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* BAŞLIK */}
          <div>
            <label
              htmlFor="baslik"
              className="mb-2 block font-semibold"
            >
              Eşyanın adı
            </label>

            <input
              id="baslik"
              name="baslik"
              required
              maxLength={100}
              value={baslik}
              onChange={(e) => setBaslik(e.target.value)}
              placeholder="Örn: Ücretsiz çalışma masası"
              className="w-full rounded-xl border border-gray-200 p-4 outline-none focus:border-purple-500"
            />
          </div>

          {/* AÇIKLAMA */}
          <div>
            <label
              htmlFor="aciklama"
              className="mb-2 block font-semibold"
            >
              Açıklama
            </label>

            <textarea
              id="aciklama"
              name="aciklama"
              required
              rows={5}
              value={aciklama}
              onChange={(e) => setAciklama(e.target.value)}
              placeholder="Eşyanın durumunu ve özelliklerini yaz..."
              className="w-full rounded-xl border border-gray-200 p-4 outline-none focus:border-purple-500"
            />
          </div>

          {/* KATEGORİ */}
          <div>
            <label
              htmlFor="kategori"
              className="mb-2 block font-semibold"
            >
              Kategori
            </label>

            <select
              id="kategori"
              name="kategori"
              required
              value={kategori}
              onChange={(e) => setKategori(e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-white p-4"
            >
              <option value="">Kategori seç</option>

              {kategoriler.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          {/* ŞEHİR VE İLÇE */}
          <div className="grid gap-4 md:grid-cols-2">
            <KonumSecim
              etiket="Şehir"
              deger={sehir}
              secenekler={Object.keys(turkiyeKonumlari)}
              placeholder="İl seçiniz"
              onChange={(yeniSehir) => {
                setSehir(yeniSehir);
                setIlce("");
                setKonum(null);
              }}
            />

            <KonumSecim
              etiket="İlçe"
              deger={ilce}
              secenekler={turkiyeKonumlari[sehir] || []}
              placeholder={
                sehir
                  ? "İlçe seçiniz"
                  : "Önce il seçiniz"
              }
              disabled={!sehir}
              onChange={(yeniIlce) => {
                setIlce(yeniIlce);
                setKonum(null);
              }}
            />

            <input
              type="hidden"
              name="sehir"
              value={sehir}
            />

            <input
              type="hidden"
              name="ilce"
              value={ilce}
            />
          </div>

          {/* HARİTA */}
          <div>
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-100 text-purple-700">
                <HaritaIkon size={23} />
              </div>

              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Teslimat Konumu
                </h3>

                <p className="text-sm text-slate-500">
                  Eşyanın teslim edileceği noktayı belirle
                </p>
              </div>
            </div>

            <p className="mb-4 text-sm text-gray-600">
              Haritayı yakınlaştırarak eşyanın teslim
              edilebileceği noktayı seç.
            </p>

            <div className="w-full min-w-0">
              <KonumSecici
                konum={konum}
                onKonumSec={setKonum}
                sehir={sehir}
                ilce={ilce}
              />
            </div>

            <div className="mt-3 rounded-xl border border-orange-200 bg-orange-50 p-4 text-sm text-orange-900">
              <strong>Gizlilik uyarısı:</strong>{" "}
              Seçtiğin konum ilan yayınlandığında
              herkes tarafından görülebilir. Ev adresin
              yerine güvenli bir buluşma noktası
              seçmeni öneriyoruz.
            </div>
          </div>

          <div className="rounded-2xl border border-purple-100 bg-purple-50 p-5">
            <h3 className="text-lg font-extrabold text-purple-900">Teslimat Yöntemi</h3>
            <p className="mt-1 text-sm text-slate-600">Eşyayı nasıl teslim etmek istersin?</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <button type="button" disabled={kaydediliyor} onClick={() => setKargoVar(false)}
                className={`rounded-xl border-2 p-4 text-left ${!kargoVar ? "border-purple-600 bg-white" : "border-purple-100 bg-white/70"}`}>
                <strong className="block">🤝 Yalnızca elden teslim</strong>
                <span className="mt-1 block text-xs text-slate-500">Alıcıyla seçtiğin teslim noktasında buluşursun.</span>
              </button>
              <button type="button" disabled={kaydediliyor} onClick={() => setKargoVar(true)}
                className={`rounded-xl border-2 p-4 text-left ${kargoVar ? "border-orange-500 bg-orange-50" : "border-purple-100 bg-white"}`}>
                <strong className="block">📦 Elden teslim veya kargo</strong>
                <span className="mt-1 block text-xs text-slate-500">İstersen kargoyla da gönderebilirsin.</span>
              </button>
            </div>
            {kargoVar && <p className="mt-3 rounded-xl bg-orange-50 p-3 text-sm text-orange-900">Kargo ücretini ve gönderim koşullarını alıcıyla mesajlaşarak kararlaştırırsın. Paylaş Gitsin kargo siparişi oluşturmaz veya ödeme almaz.</p>}
          </div>
          {/* TELEFON PAYLAŞIM TERCİHİ */}
                <div className="rounded-2xl border border-purple-200 bg-purple-50 p-5">
    <button
      type="button"
      role="switch"
      aria-checked={telefonGoster}
      disabled={kaydediliyor}
      onClick={() => setTelefonGoster((onceki) => !onceki)}
      className="flex w-full items-center justify-between gap-4 text-left"
    >
      <span className="font-bold text-purple-900">
        📞 Telefon Numaramı Göster
      </span>

      <span
        className={`relative h-7 w-12 shrink-0 rounded-full transition ${
          telefonGoster ? "bg-purple-700" : "bg-gray-300"
        }`}
      >
        <span
          className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow-sm transition ${
            telefonGoster ? "left-6" : "left-1"
          }`}
        />
      </span>
    </button>

    <p className="mt-3 text-xs leading-5 text-slate-600">
      {telefonGoster
        ? "Telefon numaran, profilindeki paylaşım izni de açıksa, yalnızca bu ilan üzerinden iletişim kuran ve engellenmemiş kullanıcılara gösterilebilir."
        : "Telefon numaran bu ilanda gizli tutulacak."}
    </p>
  </div>
          <button type="button" disabled={kaydediliyor} onClick={sonrakiAdim}
            className="w-full rounded-xl bg-purple-700 px-5 py-4 font-bold text-white hover:bg-purple-800">Devam Et: Fotoğraflar →</button>
          </div>
          <div className={adim === 2 ? "space-y-6" : "hidden"}>
          {/* FOTOĞRAFLAR */}
          <div>
            <label
              htmlFor="foto"
              className="mb-2 block font-semibold"
            >
              Eşyanın fotoğrafları
            </label>

            <p className="mb-3 text-sm text-slate-500">
              En fazla 10 fotoğraf ekle. JPG, PNG veya
              WebP; her biri en fazla 5 MB.
              Fotoğraflardan birini kapak olarak seçebilirsin.
            </p>

            <input
              id="foto"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              multiple
              onChange={fotografEkle}
              disabled={
                kaydediliyor || fotograflar.length >= 10
              }
              className="w-full rounded-xl border border-dashed border-purple-300 bg-purple-50 p-4 disabled:opacity-60"
            />

            <p className="mt-2 text-xs font-medium text-purple-700">
              {fotograflar.length} / 10 fotoğraf seçildi
            </p>

            {fotograflar.length > 0 && (
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                {fotograflar.map((dosya, index) => (
                  <div
                    key={`${dosya.name}-${dosya.lastModified}-${index}`}
                    className={`overflow-hidden rounded-2xl border bg-white ${
                      kapakIndex === index
                        ? "border-orange-400 ring-2 ring-orange-100"
                        : "border-purple-100"
                    }`}
                  >
                    <div className="relative h-32 bg-purple-50">
                      {onizlemeler[index] && (
                        <img
                          src={onizlemeler[index]}
                          alt={`Fotoğraf ${index + 1}`}
                          className="h-full w-full object-contain"
                        />
                      )}

                      {kapakIndex === index && (
                        <span className="absolute left-2 top-2 rounded-full bg-orange-500 px-2 py-1 text-[11px] font-bold text-white">
                          Kapak
                        </span>
                      )}
                    </div>

                    <div className="space-y-2 p-2">
                      <p
                        className="truncate text-xs text-slate-500"
                        title={dosya.name}
                      >
                        {dosya.name}
                      </p>

                      <button
                        type="button"
                        onClick={() => setKapakIndex(index)}
                        disabled={
                          kaydediliyor ||
                          kapakIndex === index
                        }
                        className="w-full rounded-lg bg-purple-50 px-2 py-2 text-xs font-bold text-purple-700 disabled:opacity-60"
                      >
                        {kapakIndex === index
                          ? "Kapak seçildi"
                          : "Kapak yap"}
                      </button>

                      <div className="grid grid-cols-2 gap-2">
                        <button type="button" disabled={kaydediliyor || index === 0} onClick={() => fotografTasi(index, -1)} className="rounded-lg border border-purple-200 px-2 py-2 text-xs font-semibold text-purple-700 disabled:opacity-30">← Öne al</button>
                        <button type="button" disabled={kaydediliyor || index === fotograflar.length - 1} onClick={() => fotografTasi(index, 1)} className="rounded-lg border border-purple-200 px-2 py-2 text-xs font-semibold text-purple-700 disabled:opacity-30">Sona al →</button>
                      </div>
                      <button
                        type="button"
                        onClick={() => fotografSil(index)}
                        disabled={kaydediliyor}
                        className="w-full rounded-lg border border-red-100 px-2 py-2 text-xs font-semibold text-red-600 disabled:opacity-60"
                      >
                        Fotoğrafı kaldır
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex gap-3">
            <button type="button" onClick={() => setAdim(1)} className="flex-1 rounded-xl border border-purple-200 py-4 font-bold text-purple-700">← Geri</button>
            <button type="button" onClick={sonrakiAdim} className="flex-1 rounded-xl bg-purple-700 py-4 font-bold text-white">Devam Et: Onay →</button>
          </div>
          </div>
          <div className={adim === 3 ? "space-y-6" : "hidden"}>
            <div className="rounded-2xl border border-purple-100 bg-purple-50 p-5">
              <h3 className="text-lg font-extrabold text-purple-900">İlanını Kontrol Et</h3>
              <p className="mt-2 text-sm text-slate-700"><strong>Başlık:</strong> {baslik}</p>
              <p className="mt-2 text-sm text-slate-700"><strong>Kategori:</strong> {kategori}</p>
              <p className="mt-2 text-sm text-slate-700"><strong>Konum:</strong> {sehir} / {ilce}</p>
              <p className="mt-2 text-sm text-slate-700"><strong>Teslimat:</strong> {kargoVar ? "Elden teslim veya kargo" : "Yalnızca elden teslim"}</p>
              <p className="mt-2 text-sm text-slate-700"><strong>İlan türü:</strong> {acilMi ? `Acil (${acilSure} saat)` : "Normal"}</p>
              <p className="mt-2 text-sm text-slate-700"><strong>Fotoğraf:</strong> {fotograflar.length} adet</p>
              <p className="mt-3 whitespace-pre-wrap text-sm text-slate-600">{aciklama}</p>
              {onizlemeler[kapakIndex] && <img src={onizlemeler[kapakIndex]} alt="Seçilen kapak fotoğrafı" className="mt-4 h-44 w-full rounded-xl bg-white object-contain" />}
            </div>
            <p className="rounded-xl border border-orange-200 bg-orange-50 p-4 text-sm text-orange-900">İlanın gönderildikten sonra yönetici onayına düşer. Onaylanmadan yayında görünmez.</p>
          {/* ÜCRETSİZ PAYLAŞIM UYARISI */}
          <div className="rounded-xl bg-orange-50 p-4 text-sm text-orange-800">
            Bu platformda satış yapılmaz. Paylaşılan
            bütün eşyalar ücretsiz olmalıdır.
          </div>

          <button type="button" disabled={kaydediliyor} onClick={() => setAdim(2)} className="w-full rounded-xl border border-purple-200 py-3 font-bold text-purple-700">← Fotoğraflara Dön</button>
          {/* KAYDET */}
          <button
            type="submit"
            disabled={kaydediliyor}
            className={`w-full rounded-xl py-4 font-bold text-white transition disabled:cursor-not-allowed disabled:opacity-60 ${
              acilMi
                ? "bg-orange-600 hover:bg-orange-700"
                : "bg-orange-500 hover:bg-orange-600"
            }`}
          >
            {kaydediliyor
              ? "İlan kaydediliyor..."
              : acilMi
              ? "🚨 Ücretsiz Acil İlan Oluştur"
              : "Ücretsiz İlan Oluştur"}
          </button>
          </div>
        </form>
      </section>
    </main>
  );
}
