
"use client";

import { useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { supabase } from "@/lib/supabase";
import { turkiyeKonumlari } from "../../../lib/turkiye-konumlari";

type Fotograf = {
  id: string;
  url: string;
  dosya?: File;
};

type Konum = {
  enlem: number;
  boylam: number;
};

const KonumSecici = dynamic(
  () => import("../../ilan-ver/KonumSecici"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[420px] items-center justify-center rounded-2xl border border-purple-200 bg-purple-50 text-purple-700">
        Harita yükleniyor...
      </div>
    ),
  }
);

// Yalnızca bu kullanıcının ilan bucket'ındaki URL'lerini Storage yoluna çevir.
function ilanFotografiYolu(url: string, kullaniciId: string): string | null {
  try {
    const parsed = new URL(url);
    const prefix = "/storage/v1/object/public/ilan-fotograflari/";
    if (!parsed.pathname.startsWith(prefix)) return null;
    const path = decodeURIComponent(parsed.pathname.slice(prefix.length));
    return path.startsWith(`${kullaniciId}/`) && !path.includes("..") ? path : null;
  } catch {
    return null;
  }
}

export default function IlanDuzenle() {
  const params = useParams();
  const ilanId = String(params.id);

  const [baslik, setBaslik] = useState("");
  const [aciklama, setAciklama] = useState("");
  const [kategori, setKategori] = useState("");
  const [sehir, setSehir] = useState("");
  const [ilce, setIlce] = useState("");

  const [konum, setKonum] = useState<Konum | null>(null);
  const [ilkKonum, setIlkKonum] = useState<Konum | null>(null);

  // Kapak fotoğrafı dizinin ilk elemanıdır.
  const [fotograflar, setFotograflar] = useState<Fotograf[]>([]);
  const [ilkFotograflar, setIlkFotograflar] = useState<string[]>([]);
  const fotografInputRef = useRef<HTMLInputElement>(null);
  const geciciUrlListesi = useRef<string[]>([]);

  useEffect(() => {
    return () => {
      geciciUrlListesi.current.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  function fotografEkle(dosyalar: FileList | null) {
    if (!dosyalar?.length) return;

    const secilenler = Array.from(dosyalar);
    if (fotograflar.length + secilenler.length > 10) {
      alert("Bir ilanda en fazla 10 fotoğraf olabilir.");
      if (fotografInputRef.current) fotografInputRef.current.value = "";
      return;
    }

    for (const dosya of secilenler) {
      if (!["image/jpeg", "image/png", "image/webp"].includes(dosya.type)) {
        alert("Yalnızca JPG, PNG veya WebP fotoğraf yükleyebilirsin.");
        if (fotografInputRef.current) fotografInputRef.current.value = "";
        return;
      }
      if (dosya.size > 5 * 1024 * 1024) {
        alert("Her fotoğraf en fazla 5 MB olabilir.");
        if (fotografInputRef.current) fotografInputRef.current.value = "";
        return;
      }
    }

    const yeniler = secilenler.map((dosya) => {
      const url = URL.createObjectURL(dosya);
      geciciUrlListesi.current.push(url);
      return { id: crypto.randomUUID(), url, dosya };
    });
    setFotograflar((onceki) => [...onceki, ...yeniler]);
    if (fotografInputRef.current) fotografInputRef.current.value = "";
  }

  function fotografKaldir(id: string) {
    setFotograflar((onceki) => onceki.filter((foto) => foto.id !== id));
  }

  function kapakSec(id: string) {
    setFotograflar((onceki) => {
      const index = onceki.findIndex((foto) => foto.id === id);
      if (index <= 0) return onceki;
      const kopya = [...onceki];
      const [secilen] = kopya.splice(index, 1);
      return [secilen, ...kopya];
    });
  }

  const [yukleniyor, setYukleniyor] = useState(true);
  const [yetkiliMi, setYetkiliMi] = useState(false);
  const [kaydediliyor, setKaydediliyor] = useState(false);

  const [ilkBilgiler, setIlkBilgiler] = useState({
    baslik: "",
    aciklama: "",
    kategori: "",
    sehir: "",
    ilce: "",
  });

  useEffect(() => {
    let aktif = true;

    async function ilaniGetir() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      const { data, error } = await supabase
        .from("ilanlar")
        .select(
          "baslik, aciklama, kategori, sehir, ilce, kullanici_id, fotograf_url, fotograflar, enlem, boylam"
        )
        .eq("id", ilanId)
        .maybeSingle();

      if (!aktif) return;

      if (error) {
        console.error("İlan yüklenemedi:", error.message);
      }

      const yetkili = !!user && data?.kullanici_id === user.id;
      setYetkiliMi(yetkili);

      if (data && yetkili) {
        setBaslik(data.baslik ?? "");
        setAciklama(data.aciklama ?? "");
        setKategori(data.kategori ?? "");
        setSehir(data.sehir ?? "");
        setIlce(data.ilce ?? "");

        setIlkBilgiler({
          baslik: data.baslik ?? "",
          aciklama: data.aciklama ?? "",
          kategori: data.kategori ?? "",
          sehir: data.sehir ?? "",
          ilce: data.ilce ?? "",
        });

        const kayitliFotograflar = Array.from(
          new Set(
            [data.fotograf_url, ...(Array.isArray(data.fotograflar) ? data.fotograflar : [])]
              .filter((url): url is string => typeof url === "string" && url.length > 0)
          )
        );
        setFotograflar(kayitliFotograflar.map((url) => ({ id: url, url })));
        setIlkFotograflar(kayitliFotograflar);

        const enlem = Number(data.enlem);
        const boylam = Number(data.boylam);

        const kayitliKonum: Konum | null =
          data.enlem !== null &&
          data.boylam !== null &&
          Number.isFinite(enlem) &&
          Number.isFinite(boylam)
            ? { enlem, boylam }
            : null;

        setKonum(kayitliKonum);
        setIlkKonum(kayitliKonum);
      }

      setYukleniyor(false);
    }

    ilaniGetir();

    return () => {
      aktif = false;
    };
  }, [ilanId]);

  async function degisiklikleriKaydet() {
    if (kaydediliyor) return;

    const konumDegisti =
      konum?.enlem !== ilkKonum?.enlem ||
      konum?.boylam !== ilkKonum?.boylam;

    const fotograflarDegisti =
      fotograflar.some((foto) => !!foto.dosya) ||
      JSON.stringify(fotograflar.map((foto) => foto.url)) !==
        JSON.stringify(ilkFotograflar);

    const degisiklikVar =
      baslik.trim() !== ilkBilgiler.baslik.trim() ||
      aciklama.trim() !== ilkBilgiler.aciklama.trim() ||
      kategori !== ilkBilgiler.kategori ||
      sehir !== ilkBilgiler.sehir ||
      ilce !== ilkBilgiler.ilce ||
      konumDegisti ||
      fotograflarDegisti;

    if (!degisiklikVar) {
      alert("İlanda herhangi bir değişiklik yapmadınız.");
      return;
    }

    if (!baslik.trim() || !aciklama.trim()) {
      alert("İlan başlığı ve açıklaması boş bırakılamaz.");
      return;
    }

    if (!kategori || !sehir || !ilce) {
      alert("Lütfen kategori, il ve ilçe seçiniz.");
      return;
    }

    setKaydediliyor(true);

    try {
      const {
        data: { user },
        error: kullaniciHatasi,
      } = await supabase.auth.getUser();

      if (kullaniciHatasi || !user || !yetkiliMi) {
        throw new Error("Bu ilanı düzenleme yetkin yok.");
      }

      const yeniYuklenenYollar: string[] = [];
      const kaydedilecekUrlListesi: string[] = [];

      try {
        for (const foto of fotograflar) {
          if (!foto.dosya) {
            kaydedilecekUrlListesi.push(foto.url);
            continue;
          }

          const dosyaYolu = `${user.id}/${crypto.randomUUID()}`;
          const { error: yuklemeHatasi } = await supabase.storage
            .from("ilan-fotograflari")
            .upload(dosyaYolu, foto.dosya, { contentType: foto.dosya.type });

          if (yuklemeHatasi) {
            throw new Error("Fotoğraf yüklenemedi: " + yuklemeHatasi.message);
          }

          yeniYuklenenYollar.push(dosyaYolu);
          const url = supabase.storage
            .from("ilan-fotograflari")
            .getPublicUrl(dosyaYolu).data.publicUrl;
          kaydedilecekUrlListesi.push(url);
        }

      const { data, error } = await supabase
        .from("ilanlar")
        .update({
          durum: "onay_bekliyor",
          baslik: baslik.trim(),
          aciklama: aciklama.trim(),
          kategori,
          sehir,
          il: sehir,
          ilce,
          enlem: konum?.enlem ?? null,
          boylam: konum?.boylam ?? null,
          fotograf_url: kaydedilecekUrlListesi[0] ?? null,
          fotograflar: kaydedilecekUrlListesi,
        })
        .eq("id", ilanId)
        .eq("kullanici_id", user.id)
        .select("id");

      if (error) {
        throw new Error(error.message);
      }

      if (!data || data.length === 0) {
        throw new Error("İlan güncellenemedi.");
      }

      // Önce ilan kaydı güncellenir; yalnızca artık kullanılmayan eski dosyalar silinir.
      const yeniUrlSeti = new Set(kaydedilecekUrlListesi);
      const eskiYollar = [...new Set(ilkFotograflar
        .filter((url) => !yeniUrlSeti.has(url))
        .map((url) => ilanFotografiYolu(url, user.id))
        .filter((yol): yol is string => !!yol))];
      if (eskiYollar.length > 0) {
        try {
          const { error: temizlemeHatasi } = await supabase.storage
            .from("ilan-fotograflari")
            .remove(eskiYollar);
          if (temizlemeHatasi) console.warn("Eski fotoğraflar temizlenemedi:", temizlemeHatasi);
        } catch (temizlemeHatasi) {
          console.warn("Eski fotoğraflar temizlenemedi:", temizlemeHatasi);
        }
      }

        alert("Değişikliklerin kaydedildi! İlanın yönetici onayından sonra yeniden yayınlanacak.");
        window.location.assign("/ilanlarim");
      } catch (kayitHatasi) {
        // Başarısız kayıtta yeni yüklenen dosyaları temizlemeyi dene.
        if (yeniYuklenenYollar.length > 0) {
          await supabase.storage.from("ilan-fotograflari").remove(yeniYuklenenYollar);
        }
        throw kayitHatasi;
      }
    } catch (hata) {
      const mesaj =
        hata instanceof Error
          ? hata.message
          : "Beklenmeyen bir hata oluştu.";

      alert("Hata: " + mesaj);
    } finally {
      setKaydediliyor(false);
    }
  }

  if (yukleniyor) {
    return <p className="p-10">İlan yükleniyor...</p>;
  }

  if (!yetkiliMi) {
    return (
      <p className="p-10 text-center">
        Bu ilanı düzenleme yetkin yok.
      </p>
    );
  }

  return (
    <main className="mx-auto max-w-2xl p-6">
      <h1 className="mb-6 text-3xl font-bold">
        ✏️ İlanı Düzenle
      </h1>

      <label className="mb-2 block">
        İlan Başlığı
      </label>

      <input
        value={baslik}
        onChange={(e) => setBaslik(e.target.value)}
        className="mb-5 w-full rounded-xl border p-3"
      />

      <label className="mb-2 block">
        Açıklama
      </label>

      <textarea
        value={aciklama}
        onChange={(e) => setAciklama(e.target.value)}
        rows={5}
        className="w-full rounded-xl border p-3"
      />

      <label className="mb-2 mt-5 block font-semibold">
        Kategori
      </label>

      <select
        value={kategori}
        onChange={(e) => setKategori(e.target.value)}
        className="mb-5 w-full rounded-xl border p-3"
        required
      >
        <option value="">Kategori seç</option>
        <option value="Mobilya">Mobilya</option>
        <option value="Elektronik">Elektronik</option>
        <option value="Giyim & Aksesuar">Giyim & Aksesuar</option>
        <option value="Bebek & Çocuk">Bebek & Çocuk</option>
        <option value="Kitap & Kırtasiye">Kitap & Kırtasiye</option>
        <option value="Ev & Mutfak">Ev & Mutfak</option>
        <option value="Spor & Outdoor">Spor & Outdoor</option>
        <option value="Yapı & Tamirat">Yapı & Tamirat</option>
        <option value="Oyuncak & Oyun">Oyuncak & Oyun</option>
        <option value="Bahçe & Bitki">Bahçe & Bitki</option>
        <option value="Evcil Hayvan Ürünleri">
          Evcil Hayvan Ürünleri
        </option>
        <option value="Araç & Bisiklet">Araç & Bisiklet</option>
        <option value="Diğer">Diğer</option>
      </select>

      <label className="mb-2 block font-semibold">
        İl
      </label>

      <select
        value={sehir}
        onChange={(e) => {
          setSehir(e.target.value);
          setIlce("");
          setKonum(null);
        }}
        className="mb-5 w-full rounded-xl border p-3"
        required
      >
        <option value="">İl seçiniz</option>
        {Object.keys(turkiyeKonumlari).map((il) => (
          <option key={il} value={il}>
            {il}
          </option>
        ))}
      </select>

      <label className="mb-2 block font-semibold">
        İlçe
      </label>

      <select
        value={ilce}
        onChange={(e) => {
          setIlce(e.target.value);
          setKonum(null);
        }}
        className="mb-5 w-full rounded-xl border p-3"
        required
      >
        <option value="">İlçe seçiniz</option>
        {(turkiyeKonumlari[sehir] || []).map((ilceAdi) => (
          <option key={ilceAdi} value={ilceAdi}>
            {ilceAdi}
          </option>
        ))}
      </select>

      <div className="mt-6 w-full min-w-0">
        <h2 className="mb-2 text-lg font-bold text-purple-800">
          İlanın Harita Konumu
        </h2>

        <p className="mb-4 text-sm text-gray-600">
          Haritadan eşyanın teslim edilebileceği noktayı
          seçebilirsin. Mevcut konumu değiştirmek
          istemiyorsan olduğu gibi bırak.
        </p>

        <KonumSecici
          konum={konum}
          onKonumSec={setKonum}
          sehir={sehir}
          ilce={ilce}
        />

        <div className="mt-3 rounded-xl border border-orange-200 bg-orange-50 p-4 text-sm text-orange-900">
          <strong>Gizlilik uyarısı:</strong>{" "}
          Seçtiğin konum ilan yayınlandığında herkes
          tarafından görülebilir. Ev adresin yerine
          güvenli bir buluşma noktası seçmeni öneriyoruz.
        </div>
      </div>

      <section className="mt-6 rounded-2xl border border-purple-100 bg-purple-50/40 p-4 sm:p-5">
        <h2 className="text-lg font-bold text-purple-800">📸 İlan Fotoğrafları</h2>
        <p className="mt-1 text-sm text-gray-600">
          En fazla 10 fotoğraf ekleyebilirsin. İlk fotoğraf ilan kapağıdır.
          Kapak yapmak istediğin fotoğraftaki butona basabilirsin.
        </p>

        {fotograflar.length > 0 && (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {fotograflar.map((foto, index) => (
              <div key={foto.id} className="overflow-hidden rounded-xl border border-purple-100 bg-white p-2">
                <div className="relative h-32 overflow-hidden rounded-lg bg-gray-50">
                  <img src={foto.url} alt={`İlan fotoğrafı ${index + 1}`} className="h-full w-full object-contain" />
                  {index === 0 && (
                    <span className="absolute left-1 top-1 rounded-md bg-orange-500 px-2 py-1 text-[11px] font-bold text-white">
                      Kapak
                    </span>
                  )}
                </div>
                <div className="mt-2 flex flex-col gap-2">
                  {index !== 0 && (
                    <button
                      type="button"
                      onClick={() => kapakSec(foto.id)}
                      disabled={kaydediliyor}
                      className="rounded-lg bg-purple-100 px-2 py-2 text-xs font-bold text-purple-800 hover:bg-purple-200 disabled:opacity-50"
                    >
                      Kapak Yap
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => fotografKaldir(foto.id)}
                    disabled={kaydediliyor}
                    className="rounded-lg bg-red-50 px-2 py-2 text-xs font-bold text-red-700 hover:bg-red-100 disabled:opacity-50"
                  >
                    Kaldır
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <label htmlFor="yeni-fotograflar" className="mb-2 mt-5 block font-semibold">
          Yeni Fotoğraf Ekle ({fotograflar.length}/10)
        </label>
        <input
          id="yeni-fotograflar"
          type="file"
          ref={fotografInputRef}
          multiple
          accept="image/jpeg,image/png,image/webp"
          disabled={kaydediliyor || fotograflar.length >= 10}
          onChange={(e) => fotografEkle(e.target.files)}
          className="w-full rounded-xl border border-dashed border-purple-300 bg-white p-3 disabled:opacity-50"
        />
        <p className="mt-2 text-xs text-gray-500">
          JPG, PNG veya WebP; fotoğraf başına en fazla 5 MB. Kaldırma ve kapak değişiklikleri
          yalnızca “Değişiklikleri Kaydet” butonuna bastığında kalıcı olur.
        </p>
      </section>

      <button
        type="button"
        onClick={degisiklikleriKaydet}
        disabled={kaydediliyor}
        className="mt-5 w-full rounded-xl bg-purple-600 px-4 py-3 font-semibold text-white hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {kaydediliyor
          ? "⏳ Değişiklikler Kaydediliyor..."
          : "💾 Değişiklikleri Kaydet"}
      </button>
    </main>
  );
}
