
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  Clock3,
  Flag,
  Loader2,
  MessageCircle,
  Package,
  RefreshCw,
  ShieldCheck,
  UserRound,
  XCircle,
  ShieldAlert,
} from "lucide-react";

type Ilan = {
  id: number;
  baslik: string;
  aciklama: string | null;
  kategori: string | null;
  fotograf_url: string | null;
  fotograflar: string[] | null;
  durum: string;
  sehir: string | null;
  il: string | null;
  ilce: string | null;
  enlem: number | null;
  boylam: number | null;
  created_at: string | null;
};

type IlanSikayeti = {
  id: number;
  ilan_id: number;
  sebep: string;
  aciklama: string | null;
  durum: string;
  olusturulma_tarihi: string;
};

type KullaniciSikayeti = {
  id: number;
  sikayet_eden_id: string;
  sikayet_edilen_id: string;
  mesaj_id: number | null;
  sikayet_turu: "kullanici" | "mesaj";
  sebep: string;
  aciklama: string | null;
  durum: string;
  olusturulma_tarihi: string;
};

type SikayetDetayi = {
  sikayet_id: number;
  sikayet_eden_ad: string | null;
  sikayet_eden_kullanici_adi: string | null;
  sikayet_eden_fotograf: string | null;
  sikayet_edilen_ad: string | null;
  sikayet_edilen_kullanici_adi: string | null;
  sikayet_edilen_fotograf: string | null;
  sikayet_edilen_mesaj: string | null;
};

type DetaySonucu = {
  veri: SikayetDetayi | null;
  hata: string | null;
};

type SikayetDurumu =
  | "beklemede"
  | "inceleniyor"
  | "sonuclandirildi"
  | "reddedildi";

type Filtre = "tumu" | SikayetDurumu;

type Bolum =
  | "ilanlar"
  | "ilan-sikayetleri"
  | "kullanici-sikayetleri";

const DURUMLAR: Record<string, string> = {
  beklemede: "Beklemede",
  inceleniyor: "İnceleniyor",
  sonuclandirildi: "Sonuçlandırıldı",
  reddedildi: "Reddedildi",
  incelendi: "İncelendi",
};

const SEBEPLER: Record<string, string> = {
  hakaret: "Hakaret veya küfür",
  taciz: "Taciz veya tehdit",
  dolandiricilik: "Dolandırıcılık",
  spam: "Spam veya reklam",
  uygunsuz_icerik: "Uygunsuz içerik",
  diger: "Diğer",
};

function tarihYaz(tarih: string) {
  return new Date(tarih).toLocaleString("tr-TR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function DurumEtiketi({ durum }: { durum: string }) {
  let renk = "bg-orange-100 text-orange-700";

  if (durum === "inceleniyor") {
    renk = "bg-blue-100 text-blue-700";
  } else if (
    durum === "sonuclandirildi" ||
    durum === "incelendi"
  ) {
    renk = "bg-green-100 text-green-700";
  } else if (durum === "reddedildi") {
    renk = "bg-red-100 text-red-700";
  }

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-bold ${renk}`}
    >
      {DURUMLAR[durum] || durum}
    </span>
  );
}

function KullaniciKarti({
  baslik,
  id,
  ad,
  kullaniciAdi,
  fotograf,
  sikayetEdilen = false,
}: {
  baslik: string;
  id: string;
  ad?: string | null;
  kullaniciAdi?: string | null;
  fotograf?: string | null;
  sikayetEdilen?: boolean;
}) {
  const isim =
    ad?.trim() ||
    kullaniciAdi?.trim() ||
    "İsim belirtilmemiş";

  return (
    <div
      className={`min-w-0 rounded-xl p-4 ${
        sikayetEdilen ? "bg-red-50" : "bg-slate-50"
      }`}
    >
      <p
        className={`text-xs font-bold ${
          sikayetEdilen
            ? "text-red-600"
            : "text-slate-500"
        }`}
      >
        {baslik}
      </p>

      <div className="mt-3 flex items-center gap-3">
        {fotograf ? (
          <img
            src={fotograf}
            alt={`${isim} profil fotoğrafı`}
            referrerPolicy="no-referrer"
            className="h-12 w-12 shrink-0 rounded-full bg-white object-cover"
          />
        ) : (
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-purple-700">
            <UserRound size={24} />
          </div>
        )}

        <div className="min-w-0">
          <p className="break-words text-sm font-bold text-slate-900">
            {isim}
          </p>

          {kullaniciAdi && (
            <p className="break-words text-xs text-slate-500">
              @{kullaniciAdi}
            </p>
          )}
        </div>
      </div>

      <p className="mt-3 break-all font-mono text-[10px] text-slate-500">
        ID: {id}
      </p>

      <Link
        href={`/kullanici/${id}`}
        className="mt-3 inline-block text-xs font-bold text-purple-700 hover:underline"
      >
        Profili Gör →
      </Link>
    </div>
  );
}

function IlanGalerisi({ ilan }: { ilan: Ilan }) {
  const [aktif, setAktif] = useState(0);

  const fotograflar = Array.from(
    new Set(
      [
        ilan.fotograf_url,
        ...(Array.isArray(ilan.fotograflar)
          ? ilan.fotograflar
          : []),
      ].filter(
        (url): url is string =>
          typeof url === "string" && url.length > 0
      )
    )
  );

  if (!fotograflar.length) {
    return (
      <div className="mt-4 flex h-56 items-center justify-center rounded-xl bg-purple-50 text-gray-500">
        Fotoğraf bulunmuyor.
      </div>
    );
  }

  const aktifIndex = Math.min(
    aktif,
    fotograflar.length - 1
  );

  function fotografDegistir(yon: number) {
    setAktif(
      (onceki) =>
        (onceki + yon + fotograflar.length) %
        fotograflar.length
    );
  }

  return (
    <div className="mt-4">
      <div className="relative overflow-hidden rounded-xl bg-gray-100">
        <img
          src={fotograflar[aktifIndex]}
          alt={ilan.baslik}
          className="h-72 w-full object-contain"
        />

        {fotograflar.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => fotografDegistir(-1)}
              className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white px-3 py-2 text-xl font-bold shadow"
            >
              ‹
            </button>

            <button
              type="button"
              onClick={() => fotografDegistir(1)}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white px-3 py-2 text-xl font-bold shadow"
            >
              ›
            </button>
          </>
        )}

        <span className="absolute bottom-3 right-3 rounded-full bg-black/70 px-3 py-1 text-xs text-white">
          {aktifIndex + 1} / {fotograflar.length}
        </span>
      </div>

      {fotograflar.length > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto">
          {fotograflar.map((url, index) => (
            <button
              key={`${url}-${index}`}
              type="button"
              onClick={() => setAktif(index)}
              className={`shrink-0 overflow-hidden rounded-lg border-2 ${
                index === aktifIndex
                  ? "border-purple-600"
                  : "border-gray-200"
              }`}
            >
              <img
                src={url}
                alt={`Fotoğraf ${index + 1}`}
                className="h-16 w-20 object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function AdminSayfasi() {
  const [yetkili, setYetkili] =
    useState<boolean | null>(null);

  const [yukleniyor, setYukleniyor] = useState(true);
  const [yenileniyor, setYenileniyor] = useState(false);
  const [hata, setHata] = useState("");

  const [aktifBolum, setAktifBolum] =
    useState<Bolum>("ilanlar");

  const [bekleyenIlanlar, setBekleyenIlanlar] =
    useState<Ilan[]>([]);

  const [ilanSikayetleri, setIlanSikayetleri] =
    useState<IlanSikayeti[]>([]);

  const [kullaniciSikayetleri, setKullaniciSikayetleri] =
    useState<KullaniciSikayeti[]>([]);

  const [detaylar, setDetaylar] =
    useState<Record<number, DetaySonucu>>({});

  const [filtre, setFiltre] = useState<Filtre>("tumu");

  const [islemdekiIlan, setIslemdekiIlan] =
    useState<number | null>(null);

  const [
    islemdekiIlanSikayeti,
    setIslemdekiIlanSikayeti,
  ] = useState<number | null>(null);

  const [
    islemdekiKullaniciSikayeti,
    setIslemdekiKullaniciSikayeti,
  ] = useState<number | null>(null);

  const [retNedeniIlan, setRetNedeniIlan] =
    useState<number | null>(null);

  const [retNedeni, setRetNedeni] = useState("");
  const [uyariSikayetId, setUyariSikayetId] = useState<number | null>(null);
  const [uyariGerekcesi, setUyariGerekcesi] = useState("");
  const [uyariKaydediliyor, setUyariKaydediliyor] = useState(false);
  const [uyariKayitlari, setUyariKayitlari] = useState<Record<number, {
    id: number; sebep: string; olusturulma_tarihi: string; gecerlilik_bitis_tarihi: string;
  }>>({});

  const verileriGetir = useCallback(async () => {
    const { data: yonetici, error: yetkiHatasi } =
      await supabase.rpc("yonetici_mi");

    if (yetkiHatasi || yonetici !== true) {
      setYetkili(false);
      setHata(
        yetkiHatasi
          ? "Yönetici yetkisi kontrol edilemedi."
          : ""
      );
      return;
    }

    setYetkili(true);

    const [
      ilanSonuc,
      ilanSikayetSonuc,
      kullaniciSikayetSonuc,
    ] = await Promise.all([
      supabase
        .from("ilanlar")
        .select(
          "id, baslik, aciklama, kategori, fotograf_url, fotograflar, durum, sehir, il, ilce, enlem, boylam, created_at"
        )
        .eq("durum", "onay_bekliyor")
        .order("id", { ascending: false }),

      supabase
        .from("ilan_sikayetleri")
        .select(
          "id, ilan_id, sebep, aciklama, durum, olusturulma_tarihi"
        )
        .order("olusturulma_tarihi", {
          ascending: false,
        }),

      supabase
        .from("kullanici_sikayetleri")
        .select(
          "id, sikayet_eden_id, sikayet_edilen_id, mesaj_id, sikayet_turu, sebep, aciklama, durum, olusturulma_tarihi"
        )
        .order("olusturulma_tarihi", {
          ascending: false,
        }),
    ]);

    const hatalar: string[] = [];

    if (ilanSonuc.error) {
      hatalar.push(
        "İlanlar: " + ilanSonuc.error.message
      );
    } else {
      setBekleyenIlanlar(ilanSonuc.data ?? []);
    }

    if (ilanSikayetSonuc.error) {
      hatalar.push(
        "İlan şikâyetleri: " +
          ilanSikayetSonuc.error.message
      );
    } else {
      setIlanSikayetleri(
        (ilanSikayetSonuc.data ?? []) as IlanSikayeti[]
      );
    }

    if (kullaniciSikayetSonuc.error) {
      hatalar.push(
        "Kullanıcı şikâyetleri: " +
          kullaniciSikayetSonuc.error.message
      );
    } else {
      const sikayetler =
        (kullaniciSikayetSonuc.data ??
          []) as KullaniciSikayeti[];

      setKullaniciSikayetleri(sikayetler);

      if (sikayetler.length > 0) {
        const detaySonuclari = await Promise.all(
          sikayetler.map(async (sikayet) => {
            const { data, error } = await supabase.rpc(
              "yonetici_sikayet_detayi",
              { p_sikayet_id: sikayet.id }
            );

            return {
              id: sikayet.id,
              sonuc: {
                veri: error
                  ? null
                  : ((data?.[0] ?? null) as SikayetDetayi | null),
                hata: error ? error.message : null,
              } as DetaySonucu,
            };
          })
        );

        const yeniDetaylar: Record<
          number,
          DetaySonucu
        > = {};

        for (const kayit of detaySonuclari) {
          yeniDetaylar[kayit.id] = kayit.sonuc;
        }

        setDetaylar(yeniDetaylar);
      } else {
        setDetaylar({});
      }
    }

    const { data: uyarilar, error: uyariHatasi } = await supabase
      .from("kullanici_uyarilari")
      .select("id, sikayet_id, sebep, olusturulma_tarihi, gecerlilik_bitis_tarihi")
      .not("sikayet_id", "is", null);
    if (uyariHatasi) {
      hatalar.push("Uyarı kayıtları: " + uyariHatasi.message);
    } else {
      const kayitlar: Record<number, {
        id: number; sebep: string; olusturulma_tarihi: string; gecerlilik_bitis_tarihi: string;
      }> = {};
      for (const uyari of uyarilar ?? []) {
        if (uyari.sikayet_id !== null) kayitlar[uyari.sikayet_id] = uyari;
      }
      setUyariKayitlari(kayitlar);
    }
    setHata(hatalar.join("\n"));
  }, []);

  useEffect(() => {
    let aktif = true;

    async function yukle() {
      try {
        await verileriGetir();
      } catch (error) {
        console.error(error);
        if (aktif) {
          setHata("Yönetici paneli yüklenemedi.");
        }
      } finally {
        if (aktif) {
          setYukleniyor(false);
        }
      }
    }

    void yukle();

    return () => {
      aktif = false;
    };
  }, [verileriGetir]);

  async function yenile() {
    if (yenileniyor) return;

    setYenileniyor(true);

    try {
      await verileriGetir();
    } catch (error) {
      console.error(error);
      setHata("Veriler yenilenemedi.");
    } finally {
      setYenileniyor(false);
    }
  }

  async function ilanOnayla(id: number) {
    if (islemdekiIlan !== null) return;

    if (
      !window.confirm(
        "Bu ilanı onaylayıp yayına almak istiyor musun?"
      )
    ) {
      return;
    }

    setIslemdekiIlan(id);

    try {
      const { data, error } = await supabase.rpc(
        "ilani_onayla",
        { p_ilan_id: id }
      );

      if (error || data !== true) {
        throw new Error(
          error?.message || "İlan onaylanamadı."
        );
      }

      setBekleyenIlanlar((onceki) =>
        onceki.filter((ilan) => ilan.id !== id)
      );

      alert("İlan onaylandı ve yayına alındı.");
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "İşlem başarısız."
      );
    } finally {
      setIslemdekiIlan(null);
    }
  }

  async function ilanReddet(id: number) {
    if (islemdekiIlan !== null) return;

    const neden = retNedeni.trim();

    if (neden.length < 5 || neden.length > 1000) {
      alert(
        "Ret nedeni 5 ile 1000 karakter arasında olmalıdır."
      );
      return;
    }

    if (
      !window.confirm(
        "Bu ilanı belirtilen nedenle reddetmek istiyor musun?"
      )
    ) {
      return;
    }

    setIslemdekiIlan(id);

    try {
      const { data, error } = await supabase.rpc(
        "ilani_reddet",
        {
          p_ilan_id: id,
          p_ret_nedeni: neden,
        }
      );

      if (error || data !== true) {
        throw new Error(
          error?.message || "İlan reddedilemedi."
        );
      }

      setBekleyenIlanlar((onceki) =>
        onceki.filter((ilan) => ilan.id !== id)
      );

      setRetNedeniIlan(null);
      setRetNedeni("");

      alert("İlan reddedildi. Ret nedeni kaydedildi.");
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "İşlem başarısız."
      );
    } finally {
      setIslemdekiIlan(null);
    }
  }

  async function ilanSikayetiGuncelle(
    id: number,
    durum: "incelendi" | "reddedildi"
  ) {
    if (islemdekiIlanSikayeti !== null) return;

    setIslemdekiIlanSikayeti(id);

    try {
      const { data, error } = await supabase
        .from("ilan_sikayetleri")
        .update({ durum })
        .eq("id", id)
        .select("id");

      if (error || !data?.length) {
        throw new Error(
          error?.message || "Şikâyet güncellenemedi."
        );
      }

      setIlanSikayetleri((onceki) =>
        onceki.map((sikayet) =>
          sikayet.id === id
            ? { ...sikayet, durum }
            : sikayet
        )
      );
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "İşlem başarısız."
      );
    } finally {
      setIslemdekiIlanSikayeti(null);
    }
  }

  async function yayiniDegistir(
    sikayetId: number,
    ilanId: number,
    islem: "kaldir" | "geri_al"
  ) {
    if (islemdekiIlanSikayeti !== null) return;

    if (
      !window.confirm(
        islem === "kaldir"
          ? "Bu ilanı yayından kaldırmak istiyor musun?"
          : "Bu ilanı yeniden yayına almak istiyor musun?"
      )
    ) {
      return;
    }

    setIslemdekiIlanSikayeti(sikayetId);

    try {
      const { data, error } = await supabase.rpc(
        islem === "kaldir"
          ? "ilani_yayindan_kaldir"
          : "ilani_yayina_geri_al",
        { p_ilan_id: ilanId }
      );

      if (error) {
        throw new Error(error.message);
      }

      if (data !== true) {
        alert(
          "İşlem yapılamadı. İlanın durumu değişmiş olabilir."
        );
        return;
      }

      alert(
        islem === "kaldir"
          ? "İlan yayından kaldırıldı."
          : "İlan yeniden yayına alındı."
      );
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "İşlem başarısız."
      );
    } finally {
      setIslemdekiIlanSikayeti(null);
    }
  }

  async function kullaniciSikayetiGuncelle(
    id: number,
    yeniDurum: SikayetDurumu
  ) {
    if (islemdekiKullaniciSikayeti !== null) return;

    const mevcut = kullaniciSikayetleri.find(
      (sikayet) => sikayet.id === id
    );

    if (!mevcut || mevcut.durum === yeniDurum) {
      return;
    }

    if (
      !window.confirm(
        `Şikâyet #${id} durumunu "${
          DURUMLAR[yeniDurum]
        }" olarak değiştirmek istiyor musun?`
      )
    ) {
      return;
    }

    setIslemdekiKullaniciSikayeti(id);

    try {
      const { data, error } = await supabase
        .from("kullanici_sikayetleri")
        .update({ durum: yeniDurum })
        .eq("id", id)
        .select("id, durum")
        .single();

      if (error || !data) {
        throw new Error(
          error?.message || "Şikâyet güncellenemedi."
        );
      }

      setKullaniciSikayetleri((onceki) =>
        onceki.map((sikayet) =>
          sikayet.id === id
            ? { ...sikayet, durum: data.durum }
            : sikayet
        )
      );
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "Şikâyet güncellenemedi."
      );
    } finally {
      setIslemdekiKullaniciSikayeti(null);
    }
  }

  async function uyariVerVeSonuclandir() {
    if (uyariSikayetId === null || uyariKaydediliyor || islemdekiKullaniciSikayeti !== null) return;
    const gerekce = uyariGerekcesi.trim();
    if (gerekce.length < 5 || gerekce.length > 1000) {
      alert("Uyarı gerekçesi 5–1000 karakter olmalıdır.");
      return;
    }
    const id = uyariSikayetId;
    if (!window.confirm(`Şikâyet #${id} için 7 günlük uyarı kaydedilip şikâyet sonuçlandırılsın mı?`)) return;
    setUyariKaydediliyor(true);
    setIslemdekiKullaniciSikayeti(id);
    try {
      // Tek veritabanı işlemi: uyarı ve şikâyet durumu birlikte kaydedilir.
      const { data, error } = await supabase.rpc("yonetici_uyari_ver_ve_sonuclandir", {
        p_sikayet_id: id,
        p_gerekce: gerekce,
      });
      if (error || !data) throw new Error(error?.message || "Uyarı kaydedilemedi.");
      setKullaniciSikayetleri((onceki) => onceki.map((kayit) =>
        kayit.id === id ? { ...kayit, durum: "sonuclandirildi" } : kayit
      ));
      setUyariSikayetId(null);
      setUyariGerekcesi("");
      await verileriGetir();
      alert("7 günlük kullanıcı uyarısı kaydedildi ve şikâyet sonuçlandırıldı.");
    } catch (error) {
      alert(error instanceof Error ? error.message : "Uyarı işlemi başarısız.");
    } finally {
      setUyariKaydediliyor(false);
      setIslemdekiKullaniciSikayeti(null);
    }
  }

  const bekleyenSikayetSayisi =
    kullaniciSikayetleri.filter(
      (sikayet) => sikayet.durum === "beklemede"
    ).length;

  const filtreliSikayetler =
    filtre === "tumu"
      ? kullaniciSikayetleri
      : kullaniciSikayetleri.filter(
          (sikayet) => sikayet.durum === filtre
        );

  if (yukleniyor) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-[#FAF7FF]">
        <div className="text-center">
          <Loader2
            size={36}
            className="mx-auto mb-3 animate-spin text-purple-700"
          />
          <p className="font-semibold text-gray-600">
            Yönetici paneli yükleniyor...
          </p>
        </div>
      </main>
    );
  }

  if (!yetkili) {
    return (
      <main className="min-h-screen bg-purple-50 p-8 text-center">
        <ShieldCheck
          size={48}
          className="mx-auto text-purple-700"
        />

        <h1 className="mt-4 text-2xl font-bold">
          Erişim Engellendi
        </h1>

        <p className="mt-3 text-gray-600">
          Bu sayfaya yalnızca yöneticiler erişebilir.
        </p>

        {hata && (
          <p className="mt-3 text-sm text-red-600">
            {hata}
          </p>
        )}

        <Link
          href="/"
          className="mt-5 inline-block font-semibold text-purple-700"
        >
          Ana sayfaya dön
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#FAF7FF] px-3 py-8 text-slate-900 sm:px-6 sm:py-10">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/"
          className="text-sm font-semibold text-purple-700 hover:text-purple-900"
        >
          ← Ana sayfaya dön
        </Link>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-purple-100 p-3 text-purple-700">
              <ShieldCheck size={30} />
            </div>

            <div>
              <h1 className="text-2xl font-extrabold text-purple-950 sm:text-3xl">
                Paylaş Gitsin Yönetici Paneli
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                İlanları ve gelen şikâyetleri yönet.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void yenile()}
            disabled={yenileniyor}
            className="inline-flex items-center gap-2 rounded-xl border border-purple-200 bg-white px-4 py-3 text-sm font-bold text-purple-700 hover:bg-purple-50 disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={
                yenileniyor ? "animate-spin" : ""
              }
            />
            Yenile
          </button>
        </div>

        {hata && (
          <div
            role="alert"
            className="mt-6 whitespace-pre-wrap rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            {hata}
          </div>
        )}

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              ad: "Onay Bekleyen İlanlar",
              sayi: bekleyenIlanlar.length,
              ikon: Package,
              renk: "text-purple-600",
            },
            {
              ad: "İlan Şikâyetleri",
              sayi: ilanSikayetleri.length,
              ikon: Flag,
              renk: "text-orange-600",
            },
            {
              ad: "Kullanıcı / Mesaj Şikâyetleri",
              sayi: kullaniciSikayetleri.length,
              ikon: MessageCircle,
              renk: "text-purple-600",
            },
            {
              ad: "İnceleme Bekleyen",
              sayi: bekleyenSikayetSayisi,
              ikon: Clock3,
              renk: "text-orange-600",
            },
          ].map((kart) => {
            const Ikon = kart.ikon;

            return (
              <div
                key={kart.ad}
                className="rounded-2xl border border-purple-100 bg-white p-5 shadow-sm"
              >
                <Ikon
                  size={23}
                  className={kart.renk}
                />

                <p className="mt-3 text-sm text-gray-500">
                  {kart.ad}
                </p>

                <p className="mt-2 text-3xl font-extrabold text-purple-800">
                  {kart.sayi}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-8 flex flex-wrap gap-2 border-b border-purple-100 pb-3">
          <button
            type="button"
            onClick={() => setAktifBolum("ilanlar")}
            className={`rounded-xl px-4 py-3 text-sm font-bold ${
              aktifBolum === "ilanlar"
                ? "bg-purple-700 text-white"
                : "bg-white text-purple-700"
            }`}
          >
            İlan Onayları ({bekleyenIlanlar.length})
          </button>

          <button
            type="button"
            onClick={() =>
              setAktifBolum("ilan-sikayetleri")
            }
            className={`rounded-xl px-4 py-3 text-sm font-bold ${
              aktifBolum === "ilan-sikayetleri"
                ? "bg-purple-700 text-white"
                : "bg-white text-purple-700"
            }`}
          >
            İlan Şikâyetleri ({ilanSikayetleri.length})
          </button>

          <button
            type="button"
            onClick={() =>
              setAktifBolum("kullanici-sikayetleri")
            }
            className={`rounded-xl px-4 py-3 text-sm font-bold ${
              aktifBolum === "kullanici-sikayetleri"
                ? "bg-purple-700 text-white"
                : "bg-white text-purple-700"
            }`}
          >
            Kullanıcı / Mesaj Şikâyetleri (
            {kullaniciSikayetleri.length})
          </button>
        </div>

        {aktifBolum === "ilanlar" && (
          <section className="mt-6 rounded-2xl bg-white p-5 shadow-sm sm:p-6">
            <h2 className="flex items-center gap-2 text-xl font-bold text-purple-800">
              <ClipboardList size={23} />
              Onay Bekleyen İlanlar (
              {bekleyenIlanlar.length})
            </h2>

            {bekleyenIlanlar.length === 0 ? (
              <p className="mt-5 rounded-xl bg-purple-50 p-5 text-gray-500">
                Şu anda onay bekleyen ilan yok.
              </p>
            ) : (
              <div className="mt-5 space-y-6">
                {bekleyenIlanlar.map((ilan) => {
                  const enlem = Number(ilan.enlem);
                  const boylam = Number(ilan.boylam);

                  const konumVar =
                    ilan.enlem != null &&
                    ilan.boylam != null &&
                    Number.isFinite(enlem) &&
                    Number.isFinite(boylam);

                  return (
                    <article
                      key={ilan.id}
                      className="rounded-2xl border border-purple-100 p-4 sm:p-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="text-xs text-gray-500">
                            İlan #{ilan.id}
                          </p>

                          <h3 className="mt-1 text-xl font-bold">
                            {ilan.baslik}
                          </h3>
                        </div>

                        <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-bold text-orange-700">
                          Onay bekliyor
                        </span>
                      </div>

                      <IlanGalerisi ilan={ilan} />

                      <div className="mt-5 space-y-3 text-sm text-gray-700">
                        <p>
                          <strong>Kategori:</strong>{" "}
                          {ilan.kategori || "Belirtilmemiş"}
                        </p>

                        <p>
                          <strong>Konum:</strong>{" "}
                          {ilan.sehir ||
                            ilan.il ||
                            "Belirtilmemiş"}
                          {ilan.ilce
                            ? ` / ${ilan.ilce}`
                            : ""}
                        </p>

                        {ilan.created_at && (
                          <p>
                            <strong>İlan tarihi:</strong>{" "}
                            {tarihYaz(ilan.created_at)}
                          </p>
                        )}

                        <div>
                          <strong>Açıklama:</strong>
                          <p className="mt-1 whitespace-pre-wrap break-words text-gray-600">
                            {ilan.aciklama ||
                              "Açıklama bulunmuyor."}
                          </p>
                        </div>
                      </div>

                      <div className="mt-5 rounded-xl border border-purple-100 bg-purple-50 p-4">
                        <h4 className="font-semibold text-purple-800">
                          Teslimat Konumu
                        </h4>

                        {konumVar ? (
                          <>
                            <p className="mt-2 text-sm text-gray-600">
                              Koordinatlar:{" "}
                              {enlem.toFixed(5)},{" "}
                              {boylam.toFixed(5)}
                            </p>

                            <a
                              href={`https://www.google.com/maps?q=${enlem},${boylam}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-3 inline-block rounded-xl bg-purple-700 px-4 py-2 text-sm font-semibold text-white"
                            >
                              Haritada Gör
                            </a>
                          </>
                        ) : (
                          <p className="mt-2 text-sm text-gray-500">
                            Bu ilanın kayıtlı harita konumu yok.
                          </p>
                        )}
                      </div>

                      <div className="mt-5 flex flex-wrap gap-3">
                        <button
                          type="button"
                          onClick={() =>
                            void ilanOnayla(ilan.id)
                          }
                          disabled={
                            islemdekiIlan !== null
                          }
                          className="rounded-xl bg-green-600 px-5 py-3 font-semibold text-white disabled:opacity-50"
                        >
                          {islemdekiIlan === ilan.id
                            ? "İşleniyor..."
                            : "İlanı Onayla"}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setRetNedeniIlan(
                              retNedeniIlan === ilan.id
                                ? null
                                : ilan.id
                            );
                            setRetNedeni("");
                          }}
                          disabled={
                            islemdekiIlan !== null
                          }
                          className="rounded-xl bg-red-600 px-5 py-3 font-semibold text-white disabled:opacity-50"
                        >
                          İlanı Reddet
                        </button>
                      </div>

                      {retNedeniIlan === ilan.id && (
                        <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4">
                          <label
                            htmlFor={`ret-${ilan.id}`}
                            className="block font-semibold text-red-800"
                          >
                            Ret nedeni (zorunlu)
                          </label>

                          <textarea
                            id={`ret-${ilan.id}`}
                            value={retNedeni}
                            onChange={(e) =>
                              setRetNedeni(e.target.value)
                            }
                            maxLength={1000}
                            rows={4}
                            placeholder="Ret nedenini yaz..."
                            className="mt-2 w-full rounded-xl border border-red-200 bg-white p-3"
                          />

                          <p className="mt-1 text-xs text-gray-600">
                            {retNedeni.trim().length} / 1000
                            karakter (en az 5)
                          </p>

                          <div className="mt-3 flex flex-wrap gap-3">
                            <button
                              type="button"
                              onClick={() =>
                                void ilanReddet(ilan.id)
                              }
                              disabled={
                                islemdekiIlan !== null ||
                                retNedeni.trim().length < 5
                              }
                              className="rounded-xl bg-red-700 px-4 py-2 font-semibold text-white disabled:opacity-50"
                            >
                              Ret Nedenini Kaydet ve Reddet
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setRetNedeniIlan(null);
                                setRetNedeni("");
                              }}
                              disabled={
                                islemdekiIlan !== null
                              }
                              className="rounded-xl border border-gray-300 bg-white px-4 py-2"
                            >
                              Vazgeç
                            </button>
                          </div>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {aktifBolum === "ilan-sikayetleri" && (
          <section className="mt-6">
            <h2 className="mb-4 flex items-center gap-2 text-xl font-bold text-purple-800">
              <Flag size={23} />
              Gelen İlan Şikâyetleri (
              {ilanSikayetleri.length})
            </h2>

            <div className="space-y-4">
              {ilanSikayetleri.length === 0 && (
                <p className="rounded-2xl bg-white p-6 text-gray-500">
                  Henüz ilan şikâyeti yok.
                </p>
              )}

              {ilanSikayetleri.map((sikayet) => (
                <article
                  key={sikayet.id}
                  className="rounded-2xl border border-purple-100 bg-white p-5 shadow-sm sm:p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="font-bold">
                      Şikâyet #{sikayet.id}
                    </h3>

                    <DurumEtiketi
                      durum={sikayet.durum}
                    />
                  </div>

                  <p className="mt-4">
                    <strong>İlan:</strong>{" "}
                    #{sikayet.ilan_id}
                  </p>

                  <p className="mt-2">
                    <strong>Sebep:</strong>{" "}
                    {sikayet.sebep}
                  </p>

                  {sikayet.aciklama && (
                    <p className="mt-2 whitespace-pre-wrap break-words">
                      <strong>Açıklama:</strong>{" "}
                      {sikayet.aciklama}
                    </p>
                  )}

                  <p className="mt-2 text-sm text-gray-500">
                    Tarih:{" "}
                    {tarihYaz(
                      sikayet.olusturulma_tarihi
                    )}
                  </p>

                  <div className="mt-5 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        void ilanSikayetiGuncelle(
                          sikayet.id,
                          "incelendi"
                        )
                      }
                      disabled={
                        sikayet.durum === "incelendi" ||
                        islemdekiIlanSikayeti !== null
                      }
                      className="rounded-xl bg-green-600 px-4 py-2 font-semibold text-white disabled:opacity-40"
                    >
                      İncelendi
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        void ilanSikayetiGuncelle(
                          sikayet.id,
                          "reddedildi"
                        )
                      }
                      disabled={
                        sikayet.durum === "reddedildi" ||
                        islemdekiIlanSikayeti !== null
                      }
                      className="rounded-xl bg-red-600 px-4 py-2 font-semibold text-white disabled:opacity-40"
                    >
                      Reddedildi
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        void yayiniDegistir(
                          sikayet.id,
                          sikayet.ilan_id,
                          "kaldir"
                        )
                      }
                      disabled={
                        islemdekiIlanSikayeti !== null
                      }
                      className="rounded-xl bg-gray-800 px-4 py-2 font-semibold text-white disabled:opacity-40"
                    >
                      Yayından Kaldır
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        void yayiniDegistir(
                          sikayet.id,
                          sikayet.ilan_id,
                          "geri_al"
                        )
                      }
                      disabled={
                        islemdekiIlanSikayeti !== null
                      }
                      className="rounded-xl bg-purple-700 px-4 py-2 font-semibold text-white disabled:opacity-40"
                    >
                      Yayına Geri Al
                    </button>
                  </div>

                  <Link
                    href={`/ilan/${sikayet.ilan_id}`}
                    className="mt-4 inline-block font-semibold text-purple-700 hover:underline"
                  >
                    İlanı Gör →
                  </Link>
                </article>
              ))}
            </div>
          </section>
        )}

        {aktifBolum === "kullanici-sikayetleri" && (
          <section className="mt-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="flex items-center gap-2 text-xl font-bold text-purple-800">
                  <ShieldCheck size={23} />
                  Kullanıcı ve Mesaj Şikâyetleri
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  Gelen şikâyetleri inceleyebilir ve
                  durumlarını güncelleyebilirsin.
                </p>
              </div>

              <span className="rounded-full bg-orange-100 px-3 py-2 text-xs font-bold text-orange-700">
                {bekleyenSikayetSayisi} bekleyen
              </span>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {(
                [
                  "tumu",
                  "beklemede",
                  "inceleniyor",
                  "sonuclandirildi",
                  "reddedildi",
                ] as Filtre[]
              ).map((secenek) => (
                <button
                  key={secenek}
                  type="button"
                  onClick={() => setFiltre(secenek)}
                  className={`rounded-xl px-4 py-2 text-xs font-bold ${
                    filtre === secenek
                      ? "bg-purple-700 text-white"
                      : "border border-purple-100 bg-white text-purple-700"
                  }`}
                >
                  {secenek === "tumu"
                    ? "Tümü"
                    : DURUMLAR[secenek]}
                </button>
              ))}
            </div>

            <div className="mt-5 space-y-4">
              {filtreliSikayetler.length === 0 && (
                <div className="rounded-2xl border border-purple-100 bg-white p-8 text-center">
                  <CheckCircle2
                    size={40}
                    className="mx-auto text-purple-300"
                  />

                  <p className="mt-3 font-semibold text-gray-700">
                    Bu filtreye uygun şikâyet bulunmuyor.
                  </p>
                </div>
              )}

              {filtreliSikayetler.map((sikayet) => {
                const mesajSikayeti =
                  sikayet.sikayet_turu === "mesaj";

                const detaySonucu =
                  detaylar[sikayet.id];

                const detay = detaySonucu?.veri;

                const islemde =
                  islemdekiKullaniciSikayeti ===
                  sikayet.id;

                return (
                  <article
                    key={sikayet.id}
                    className="overflow-hidden rounded-2xl border border-purple-100 bg-white shadow-sm"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
                      <div className="flex items-center gap-3">
                        <div
                          className={`rounded-xl p-3 ${
                            mesajSikayeti
                              ? "bg-orange-50 text-orange-600"
                              : "bg-purple-50 text-purple-700"
                          }`}
                        >
                          {mesajSikayeti ? (
                            <MessageCircle size={21} />
                          ) : (
                            <UserRound size={21} />
                          )}
                        </div>

                        <div>
                          <h3 className="font-extrabold text-slate-900">
                            Şikâyet #{sikayet.id}
                          </h3>

                          <p className="mt-1 text-xs text-slate-500">
                            {mesajSikayeti
                              ? "Mesaj Şikâyeti"
                              : "Kullanıcı Şikâyeti"}
                          </p>
                        </div>
                      </div>

                      <DurumEtiketi
                        durum={sikayet.durum}
                      />
                    </div>

                    <div className="space-y-4 p-5">
                      {detaySonucu?.hata && (
                        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                          Kullanıcı detayları alınamadı:{" "}
                          {detaySonucu.hata}
                        </div>
                      )}

                      <div className="grid gap-3 sm:grid-cols-2">
                        <KullaniciKarti
                          baslik="Şikâyet Eden Kullanıcı"
                          id={sikayet.sikayet_eden_id}
                          ad={detay?.sikayet_eden_ad}
                          kullaniciAdi={
                            detay?.sikayet_eden_kullanici_adi
                          }
                          fotograf={
                            detay?.sikayet_eden_fotograf
                          }
                        />

                        <KullaniciKarti
                          baslik="Şikâyet Edilen Kullanıcı"
                          id={sikayet.sikayet_edilen_id}
                          ad={detay?.sikayet_edilen_ad}
                          kullaniciAdi={
                            detay?.sikayet_edilen_kullanici_adi
                          }
                          fotograf={
                            detay?.sikayet_edilen_fotograf
                          }
                          sikayetEdilen
                        />
                      </div>

                      {mesajSikayeti && (
                        <div className="rounded-xl border border-orange-100 bg-orange-50 p-4">
                          <p className="flex items-center gap-2 text-sm font-bold text-orange-800">
                            <MessageCircle size={17} />
                            Şikâyet Edilen Mesaj
                          </p>

                          <p className="mt-2 text-xs text-orange-700">
                            Mesaj ID:{" "}
                            {sikayet.mesaj_id ?? "Yok"}
                          </p>

                          <p className="mt-3 whitespace-pre-wrap break-words rounded-xl bg-white p-4 text-sm leading-6 text-slate-800">
                            {detaySonucu?.hata
                              ? "Mesaj içeriği alınamadı."
                              : detay?.sikayet_edilen_mesaj ??
                                "Mesaj bulunamadı veya bu şikâyetle eşleşmiyor."}
                          </p>
                        </div>
                      )}

                      <div>
                        <p className="text-sm font-bold text-slate-800">
                          Şikâyet Nedeni
                        </p>

                        <p className="mt-2 inline-flex rounded-lg bg-purple-50 px-3 py-2 text-sm font-semibold text-purple-700">
                          {SEBEPLER[sikayet.sebep] ??
                            sikayet.sebep}
                        </p>
                      </div>

                      <div>
                        <p className="text-sm font-bold text-slate-800">
                          Kullanıcının Açıklaması
                        </p>

                        <p className="mt-2 whitespace-pre-wrap break-words rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-700">
                          {sikayet.aciklama ||
                            "Ek açıklama belirtilmemiş."}
                        </p>
                      </div>

                      <p className="text-xs text-slate-500">
                        Gönderilme tarihi:{" "}
                        {tarihYaz(
                          sikayet.olusturulma_tarihi
                        )}
                      </p>

                      <div className="border-t border-slate-100 pt-4">
                        <p className="mb-3 text-sm font-bold text-slate-800">
                          Şikâyet İşlemleri
                        </p>

                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              void kullaniciSikayetiGuncelle(
                                sikayet.id,
                                "inceleniyor"
                              )
                            }
                            disabled={
                              islemdekiKullaniciSikayeti !==
                                null ||
                              sikayet.durum === "inceleniyor"
                            }
                            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white disabled:opacity-40"
                          >
                            <Clock3 size={16} />
                            İnceleniyor
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setUyariSikayetId(sikayet.id);
                              setUyariGerekcesi("");
                            }}
                            disabled={
                              islemdekiKullaniciSikayeti !==
                                null ||
                              sikayet.durum ===
                                "sonuclandirildi"
                            }
                            className="inline-flex items-center gap-2 rounded-xl bg-green-600 px-4 py-2.5 text-xs font-bold text-white disabled:opacity-40"
                          >
                            <CheckCircle2 size={16} />
                            Uyarı Ver ve Sonuçlandır
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              void kullaniciSikayetiGuncelle(
                                sikayet.id,
                                "reddedildi"
                              )
                            }
                            disabled={
                              islemdekiKullaniciSikayeti !==
                                null ||
                              sikayet.durum === "reddedildi"
                            }
                            className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-xs font-bold text-white disabled:opacity-40"
                          >
                            <XCircle size={16} />
                            Reddet
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              void kullaniciSikayetiGuncelle(
                                sikayet.id,
                                "beklemede"
                              )
                            }
                            disabled={
                              islemdekiKullaniciSikayeti !==
                                null ||
                              sikayet.durum === "beklemede"
                            }
                            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-600 disabled:opacity-40"
                          >
                            <RefreshCw size={15} />
                            Beklemeye Al
                          </button>
                        </div>

                        {uyariKayitlari[sikayet.id] && (
                          <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
                            <p className="flex items-center gap-2 font-bold"><ShieldAlert size={17} /> Uyarı uygulandı</p>
                            <p className="mt-2">Gerekçe: {uyariKayitlari[sikayet.id].sebep}</p>
                            <p className="mt-1">Bitiş: {tarihYaz(uyariKayitlari[sikayet.id].gecerlilik_bitis_tarihi)}</p>
                            <p className="mt-1 text-xs">Uyarı geçmişi kalıcıdır; bu işlem mesajlaşmayı veya ilan vermeyi kısıtlamaz.</p>
                          </div>
                        )}

                        {uyariSikayetId === sikayet.id && !uyariKayitlari[sikayet.id] && (
                          <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4">
                            <p className="flex items-center gap-2 font-bold text-amber-900"><ShieldAlert size={18} /> Kullanıcıya uyarı ver</p>
                            <p className="mt-2 text-xs text-amber-800">Uyarı 7 gün geçerli olacak. İşlem kaydedilince şikâyet sonuçlandırılacak.</p>
                            <label htmlFor={`uyari-${sikayet.id}`} className="mt-3 block text-sm font-semibold text-amber-900">Yönetici gerekçesi (zorunlu)</label>
                            <textarea
                              id={`uyari-${sikayet.id}`}
                              value={uyariGerekcesi}
                              onChange={(e) => setUyariGerekcesi(e.target.value)}
                              maxLength={1000}
                              rows={3}
                              placeholder="İhlal gerekçesini yaz..."
                              className="mt-2 w-full rounded-xl border border-amber-200 bg-white p-3 text-sm"
                            />
                            <div className="mt-3 flex flex-wrap gap-2">
                              <button type="button" onClick={() => void uyariVerVeSonuclandir()}
                                disabled={uyariKaydediliyor || uyariGerekcesi.trim().length < 5}
                                className="rounded-xl bg-amber-700 px-4 py-2 text-sm font-bold text-white disabled:opacity-40">
                                {uyariKaydediliyor ? "Kaydediliyor..." : "7 Günlük Uyarıyı Kaydet"}
                              </button>
                              <button type="button" onClick={() => { setUyariSikayetId(null); setUyariGerekcesi(""); }}
                                disabled={uyariKaydediliyor}
                                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold">
                                Vazgeç
                              </button>
                            </div>
                          </div>
                        )}

                        {islemde && (
                          <p className="mt-3 flex items-center gap-2 text-xs font-semibold text-purple-700">
                            <Loader2
                              size={15}
                              className="animate-spin"
                            />
                            İşlem kaydediliyor...
                          </p>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="mt-6 flex items-start gap-3 rounded-xl border border-orange-100 bg-orange-50 p-4">
              <AlertTriangle
                size={20}
                className="shrink-0 text-orange-600"
              />

              <p className="text-xs leading-6 text-orange-900">
                Şikâyeti sonuçlandırmak veya reddetmek
                kullanıcıyı otomatik olarak engellemez.
                Hesaba yaptırım uygulamak için ayrı bir
                güvenli yönetici işlemi gerekir.
              </p>
            </div>
          </section>
        )}

        <div className="mt-10 flex items-center justify-center gap-2 text-xs text-slate-400">
          <ShieldCheck size={15} />
          Paylaş Gitsin Yönetim Sistemi
        </div>
      </div>
    </main>
  );
}
