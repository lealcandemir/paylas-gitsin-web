
"use client";

import CevapYaz from "./CevapYaz";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ArrowLeft,
  Ban,
  Check,
  CheckCheck,
  Flag,
  Inbox,
  Loader2,
  MessageCircle,
  Package,
  Search,
  ShieldCheck,
  UserRound,
  X,
} from "lucide-react";
import { supabase } from "@/lib/supabase";

// ==============================
// TİPLER
// ==============================

type Mesaj = {
  id: number;
  ilan_id: number;
  gonderen_id: string;
  alici_id: string;
  mesaj: string;
  olusturulma_tarihi: string;
  okundu: boolean;
};

type Sohbet = {
  anahtar: string;
  ilanId: number;
  digerKisi: string;
  mesajlar: Mesaj[];
  sonMesaj: Mesaj;
  okunmamis: number;
};

type SohbetProfili = {
  gorunen_ad: string;
  profil_fotografi: string | null;
};

type SohbetIlani = {
  baslik: string;
  fotograf_url: string | null;
  durum: string;
};

type EngelDurumu = {
  kisiId: string;
  engelVar: boolean;
  benEngelledim: boolean;
  yukleniyor: boolean;
};

type Sikayet = {
  tur: "kullanici" | "mesaj";
  kisiId: string;
  mesajId: number | null;
  mesajMetni?: string;
};

const SIKAYET_SEBEPLERI = [
  { value: "hakaret", label: "Hakaret veya küfür" },
  { value: "taciz", label: "Taciz veya tehdit" },
  { value: "dolandiricilik", label: "Dolandırıcılık" },
  { value: "spam", label: "Spam veya reklam" },
  { value: "uygunsuz_icerik", label: "Uygunsuz içerik" },
  { value: "diger", label: "Diğer" },
];

// ==============================
// YARDIMCI FONKSİYONLAR
// ==============================

function saatYaz(tarih: string) {
  return new Date(tarih).toLocaleTimeString("tr-TR", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function tarihYaz(tarih: string) {
  return new Date(tarih).toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function gunAnahtari(tarih: string) {
  return new Date(tarih).toLocaleDateString("tr-TR");
}

function kisaTarih(tarih: string) {
  const d = new Date(tarih);

  if (d.toDateString() === new Date().toDateString()) {
    return saatYaz(tarih);
  }

  return d.toLocaleDateString("tr-TR", {
    day: "2-digit",
    month: "2-digit",
  });
}

function durumYaz(durum?: string) {
  switch (durum) {
    case "aktif":
      return "Aktif ilan";
    case "teslim_edildi":
      return "Teslim edildi";
    case "yayindan_kaldirildi":
      return "Yayından kaldırıldı";
    case "onay_bekliyor":
      return "Onay bekliyor";
    case "reddedildi":
      return "Reddedildi";
    default:
      return "İlan";
  }
}

// ==============================
// PROFİL FOTOĞRAFI
// ==============================

function ProfilResmi({
  url,
  boyut = "normal",
}: {
  url?: string | null;
  boyut?: "normal" | "buyuk";
}) {
  const sinif =
    boyut === "buyuk" ? "h-12 w-12" : "h-11 w-11";

  return (
    <div
      className={`${sinif} flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-purple-100 to-orange-100 text-purple-700`}
    >
      {url ? (
        <img
          src={url}
          alt="Profil fotoğrafı"
          className="h-full w-full object-contain"
        />
      ) : (
        <UserRound size={23} />
      )}
    </div>
  );
}

// ==============================
// İLAN FOTOĞRAFI
// ==============================

function IlanResmi({
  url,
  boyut = "normal",
}: {
  url?: string | null;
  boyut?: "normal" | "buyuk";
}) {
  const sinif =
    boyut === "buyuk" ? "h-14 w-14" : "h-12 w-12";

  return (
    <div
      className={`${sinif} flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-purple-100 bg-white`}
    >
      {url ? (
        <img
          src={url}
          alt="İlan fotoğrafı"
          className="h-full w-full object-contain"
        />
      ) : (
        <Package size={22} className="text-purple-300" />
      )}
    </div>
  );
}

// ==============================
// ANA SAYFA
// ==============================

export default function MesajlarSayfasi() {
  const [mesajlar, setMesajlar] = useState<Mesaj[]>([]);

  const [sohbetProfilleri, setSohbetProfilleri] =
    useState<Record<string, SohbetProfili>>({});

  const [sohbetIlanlari, setSohbetIlanlari] =
    useState<Record<number, SohbetIlani>>({});

  const [kullaniciId, setKullaniciId] = useState("");
  const [yukleniyor, setYukleniyor] = useState(true);
  const [hata, setHata] = useState("");
  const [arama, setArama] = useState("");

  const [seciliSohbet, setSeciliSohbet] =
    useState<string | null>(null);

  const [mobilSohbetAcik, setMobilSohbetAcik] =
    useState(false);

  // ENGELLEME

  const [engelDurumu, setEngelDurumu] =
    useState<EngelDurumu | null>(null);

  const [engelIslemde, setEngelIslemde] =
    useState(false);

  // ŞİKÂYET

  const [sikayet, setSikayet] =
    useState<Sikayet | null>(null);

  const [sikayetSebebi, setSikayetSebebi] =
    useState("");

  const [sikayetAciklama, setSikayetAciklama] =
    useState("");

  const [sikayetGonderiliyor, setSikayetGonderiliyor] =
    useState(false);

  const [sikayetHata, setSikayetHata] =
    useState("");

  const [basariMesaji, setBasariMesaji] =
    useState("");

  const mesajAlaniRef = useRef<HTMLDivElement>(null);

  const okunanMesajlarRef = useRef<Set<number>>(
    new Set()
  );

  // ==============================
  // MESAJLARI GETİR
  // ==============================

  const mesajlariGetir = useCallback(async () => {
    const { data, error } = await supabase
      .from("mesajlar")
      .select(
        "id, ilan_id, gonderen_id, alici_id, mesaj, olusturulma_tarihi, okundu"
      )
      .order("olusturulma_tarihi", {
        ascending: true,
      });

    if (error) {
      console.error("Mesaj yükleme hatası:", error);
      setHata("Mesajlar yüklenemedi: " + error.message);
      return;
    }

    setMesajlar((data ?? []) as Mesaj[]);
    setHata("");
  }, []);

  // ==============================
  // OTURUM
  // ==============================

  useEffect(() => {
    let aktif = true;

    async function baslat() {
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser();

      if (!aktif) return;

      if (error || !user) {
        setHata(
          "Mesajlarını görmek için giriş yapmalısın."
        );
        setYukleniyor(false);
        return;
      }

      setKullaniciId(user.id);

      await mesajlariGetir();

      if (aktif) {
        setYukleniyor(false);
      }
    }

    void baslat();

    return () => {
      aktif = false;
    };
  }, [mesajlariGetir]);

  // ==============================
  // CANLI MESAJLAŞMA
  // ==============================

  useEffect(() => {
    if (!kullaniciId) return;

    const kanal = supabase
      .channel(`mesajlar-sayfasi-${kullaniciId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "mesajlar",
        },
        () => {
          void mesajlariGetir();
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(kanal);
    };
  }, [kullaniciId, mesajlariGetir]);

  // ==============================
  // KULLANICI ID LİSTESİ
  // ==============================

  const kullaniciIds = useMemo(() => {
    if (!kullaniciId) return [];

    return [
      ...new Set(
        mesajlar
          .filter(
            (m) =>
              m.gonderen_id === kullaniciId ||
              m.alici_id === kullaniciId
          )
          .map((m) =>
            m.gonderen_id === kullaniciId
              ? m.alici_id
              : m.gonderen_id
          )
      ),
    ].filter((id) => id !== kullaniciId);
  }, [mesajlar, kullaniciId]);

  const kullaniciIdsAnahtari = kullaniciIds.join(",");

  // ==============================
  // SOHBET PROFİLLERİ
  // ==============================

  useEffect(() => {
    if (!kullaniciId || !kullaniciIdsAnahtari) return;

    let iptal = false;
    const ids = kullaniciIdsAnahtari.split(",");

    async function profilleriGetir() {
      const sonuclar = await Promise.all(
        ids.map((id) =>
          supabase.rpc("sohbet_kullanici_profili", {
            p_kullanici_id: id,
          })
        )
      );

      if (iptal) return;

      const yeniProfiller: Record<
        string,
        SohbetProfili
      > = {};

      sonuclar.forEach((sonuc, index) => {
        if (sonuc.error) {
          console.error(
            "Sohbet profili hatası:",
            sonuc.error
          );
          return;
        }

        const profil = sonuc.data?.[0];

        if (profil) {
          yeniProfiller[ids[index]] = {
            gorunen_ad: profil.gorunen_ad,
            profil_fotografi:
              profil.profil_fotografi,
          };
        }
      });

      setSohbetProfilleri(yeniProfiller);
    }

    void profilleriGetir();

    return () => {
      iptal = true;
    };
  }, [kullaniciId, kullaniciIdsAnahtari]);

  // ==============================
  // İLAN ID LİSTESİ
  // ==============================

  const ilanIds = useMemo(() => {
    return [
      ...new Set(mesajlar.map((m) => m.ilan_id)),
    ].sort((a, b) => a - b);
  }, [mesajlar]);

  const ilanIdsAnahtari = ilanIds.join(",");

  // ==============================
  // İLAN BİLGİLERİ
  // ==============================

  useEffect(() => {
    if (!kullaniciId || !ilanIdsAnahtari) return;

    let iptal = false;

    const ids = ilanIdsAnahtari
      .split(",")
      .map(Number);

    async function ilanlariGetir() {
      const sonuclar = await Promise.all(
        ids.map((id) =>
          supabase.rpc("sohbet_ilan_bilgisi", {
            p_ilan_id: id,
          })
        )
      );

      if (iptal) return;

      const yeniIlanlar: Record<
        number,
        SohbetIlani
      > = {};

      sonuclar.forEach((sonuc, index) => {
        if (sonuc.error) {
          console.error(
            "Sohbet ilan bilgisi hatası:",
            sonuc.error
          );
          return;
        }

        const ilan = sonuc.data?.[0];

        if (ilan) {
          yeniIlanlar[ids[index]] = {
            baslik: ilan.baslik,
            fotograf_url: ilan.fotograf_url,
            durum: ilan.durum,
          };
        }
      });

      setSohbetIlanlari(yeniIlanlar);
    }

    void ilanlariGetir();

    return () => {
      iptal = true;
    };
  }, [kullaniciId, ilanIdsAnahtari]);

  // ==============================
  // SOHBETLERİ GRUPLA
  // ==============================

  const sohbetListesi = useMemo(() => {
    const gruplar = new Map<string, Mesaj[]>();

    for (const mesaj of mesajlar) {
      if (
        mesaj.gonderen_id !== kullaniciId &&
        mesaj.alici_id !== kullaniciId
      ) {
        continue;
      }

      const digerKisi =
        mesaj.gonderen_id === kullaniciId
          ? mesaj.alici_id
          : mesaj.gonderen_id;

      const anahtar = `${mesaj.ilan_id}-${digerKisi}`;

      const mevcut = gruplar.get(anahtar) ?? [];

      mevcut.push(mesaj);
      gruplar.set(anahtar, mevcut);
    }

    const liste: Sohbet[] = [];

    for (const [anahtar, konusma] of gruplar) {
      konusma.sort(
        (a, b) =>
          new Date(a.olusturulma_tarihi).getTime() -
          new Date(b.olusturulma_tarihi).getTime()
      );

      const sonMesaj =
        konusma[konusma.length - 1];

      const digerKisi =
        sonMesaj.gonderen_id === kullaniciId
          ? sonMesaj.alici_id
          : sonMesaj.gonderen_id;

      liste.push({
        anahtar,
        ilanId: sonMesaj.ilan_id,
        digerKisi,
        mesajlar: konusma,
        sonMesaj,
        okunmamis: konusma.filter(
          (m) =>
            m.alici_id === kullaniciId &&
            !m.okundu
        ).length,
      });
    }

    return liste.sort(
      (a, b) =>
        new Date(
          b.sonMesaj.olusturulma_tarihi
        ).getTime() -
        new Date(
          a.sonMesaj.olusturulma_tarihi
        ).getTime()
    );
  }, [mesajlar, kullaniciId]);

  // ==============================
  // ARAMA
  // ==============================

  const filtreliSohbetler = useMemo(() => {
    const kelime = arama
      .toLocaleLowerCase("tr-TR")
      .trim();

    if (!kelime) return sohbetListesi;

    return sohbetListesi.filter((sohbet) => {
      const ilanBasligi =
        sohbetIlanlari[sohbet.ilanId]?.baslik ?? "";

      const kullaniciAdi =
        sohbetProfilleri[sohbet.digerKisi]
          ?.gorunen_ad ?? "";

      return (
        String(sohbet.ilanId).includes(kelime) ||
        ilanBasligi
          .toLocaleLowerCase("tr-TR")
          .includes(kelime) ||
        kullaniciAdi
          .toLocaleLowerCase("tr-TR")
          .includes(kelime) ||
        sohbet.mesajlar.some((m) =>
          m.mesaj
            .toLocaleLowerCase("tr-TR")
            .includes(kelime)
        )
      );
    });
  }, [
    sohbetListesi,
    arama,
    sohbetIlanlari,
    sohbetProfilleri,
  ]);

  // ==============================
  // AKTİF SOHBET
  // ==============================

  const aktifSohbet = useMemo(
    () =>
      sohbetListesi.find(
        (s) => s.anahtar === seciliSohbet
      ) ?? null,
    [sohbetListesi, seciliSohbet]
  );

  const toplamOkunmamis = sohbetListesi.reduce(
    (toplam, sohbet) =>
      toplam + sohbet.okunmamis,
    0
  );

  // ==============================
  // ENGEL DURUMUNU KONTROL ET
  // ==============================

  const engelKontrolEt = useCallback(
    async (digerKisi: string) => {
      if (!kullaniciId) return;

      setEngelDurumu({
        kisiId: digerKisi,
        engelVar: true,
        benEngelledim: false,
        yukleniyor: true,
      });

      const [engelSonucu, kendiEngelim] =
        await Promise.all([
          supabase.rpc(
            "kullanicilar_arasinda_engel_var_mi",
            {
              p_birinci_id: kullaniciId,
              p_ikinci_id: digerKisi,
            }
          ),
          supabase
            .from("kullanici_engelleri")
            .select("id")
            .eq("engelleyen_id", kullaniciId)
            .eq("engellenen_id", digerKisi)
            .maybeSingle(),
        ]);

      if (engelSonucu.error || kendiEngelim.error) {
        console.error(
          "Engel kontrol hatası:",
          engelSonucu.error ?? kendiEngelim.error
        );

        setEngelDurumu((onceki) =>
          onceki?.kisiId === digerKisi
            ? {
                ...onceki,
                engelVar: true,
                yukleniyor: false,
              }
            : onceki
        );

        return;
      }

      setEngelDurumu((onceki) =>
        onceki?.kisiId === digerKisi
          ? {
              kisiId: digerKisi,
              engelVar: engelSonucu.data === true,
              benEngelledim: !!kendiEngelim.data,
              yukleniyor: false,
            }
          : onceki
      );
    },
    [kullaniciId]
  );

  // ==============================
  // SOHBET DEĞİŞİNCE ENGEL KONTROLÜ
  // ==============================

  const aktifDigerKisi = aktifSohbet?.digerKisi;

  useEffect(() => {
    if (!aktifDigerKisi || !kullaniciId) return;

    void engelKontrolEt(aktifDigerKisi);

    function pencereyeDonuldu() {
      if (document.visibilityState === "visible") {
        void engelKontrolEt(aktifDigerKisi!);
      }
    }

    document.addEventListener(
      "visibilitychange",
      pencereyeDonuldu
    );

    return () => {
      document.removeEventListener(
        "visibilitychange",
        pencereyeDonuldu
      );
    };
  }, [
    aktifDigerKisi,
    kullaniciId,
    engelKontrolEt,
  ]);

  // ==============================
  // ENGELLE / ENGELİ KALDIR
  // ==============================

  async function engellemeDegistir() {
    if (
      !aktifSohbet ||
      !kullaniciId ||
      engelIslemde ||
      !engelDurumu ||
      engelDurumu.kisiId !== aktifSohbet.digerKisi ||
      engelDurumu.yukleniyor
    ) {
      return;
    }

    const digerKisi = aktifSohbet.digerKisi;
    const benEngelledim = engelDurumu.benEngelledim;

    if (!benEngelledim) {
      const onay = window.confirm(
        "Bu kullanıcıyı engellemek istiyor musun?\n\n" +
        "Engellediğinde aranızda yeni mesaj gönderilemeyecek."
      );

      if (!onay) return;
    }

    setEngelIslemde(true);

    try {
      if (benEngelledim) {
        const { error } = await supabase
          .from("kullanici_engelleri")
          .delete()
          .eq("engelleyen_id", kullaniciId)
          .eq("engellenen_id", digerKisi);

        if (error) throw error;

        alert("Engelin kaldırıldı.");
      } else {
        const { error } = await supabase
          .from("kullanici_engelleri")
          .insert({
            engelleyen_id: kullaniciId,
            engellenen_id: digerKisi,
          });

        if (error) throw error;

        alert("Kullanıcı başarıyla engellendi.");
      }
    } catch (error) {
      console.error("Engelleme hatası:", error);
      alert("İşlem gerçekleştirilemedi.");
    } finally {
      await engelKontrolEt(digerKisi);
      setEngelIslemde(false);
    }
  }

  // ==============================
  // ŞİKÂYET PENCERESİNİ AÇ
  // ==============================

  function sikayetAc(
    tur: "kullanici" | "mesaj",
    kisiId: string,
    mesajId: number | null = null,
    mesajMetni?: string
  ) {
    if (!kullaniciId || kisiId === kullaniciId) {
      return;
    }

    setSikayet({
      tur,
      kisiId,
      mesajId,
      mesajMetni,
    });

    setSikayetSebebi("");
    setSikayetAciklama("");
    setSikayetHata("");
    setBasariMesaji("");
  }

  // ==============================
  // ŞİKÂYET PENCERESİNİ KAPAT
  // ==============================

  function sikayetKapat() {
    if (sikayetGonderiliyor) return;

    setSikayet(null);
    setSikayetSebebi("");
    setSikayetAciklama("");
    setSikayetHata("");
  }

  // ==============================
  // ŞİKÂYET GÖNDER
  // ==============================

  async function sikayetGonder() {
    if (
      !sikayet ||
      !kullaniciId ||
      !sikayetSebebi ||
      sikayetGonderiliyor
    ) {
      return;
    }

    if (
      sikayet.tur === "mesaj" &&
      sikayet.mesajId === null
    ) {
      setSikayetHata(
        "Şikâyet edilecek mesaj bulunamadı."
      );
      return;
    }

    setSikayetGonderiliyor(true);
    setSikayetHata("");

    try {
      const {
        data: { user },
        error: oturumHatasi,
      } = await supabase.auth.getUser();

      if (
        oturumHatasi ||
        !user ||
        user.id !== kullaniciId
      ) {
        throw new Error(
          "Oturum doğrulanamadı. Yeniden giriş yap."
        );
      }

      const { error } = await supabase
        .from("kullanici_sikayetleri")
        .insert({
          sikayet_eden_id: user.id,
          sikayet_edilen_id: sikayet.kisiId,
          mesaj_id:
            sikayet.tur === "mesaj"
              ? sikayet.mesajId
              : null,
          sikayet_turu: sikayet.tur,
          sebep: sikayetSebebi,
          aciklama:
            sikayetAciklama.trim() || null,
          durum: "beklemede",
        });

      if (error) throw error;

      setSikayet(null);
      setSikayetSebebi("");
      setSikayetAciklama("");

      setBasariMesaji(
        "Şikâyetin başarıyla gönderildi. İnceleme için kaydedildi."
      );
    } catch (error) {
      console.error("Şikâyet gönderme hatası:", error);

      setSikayetHata(
        error instanceof Error
          ? error.message
          : "Şikâyet gönderilemedi. Tekrar dene."
      );
    } finally {
      setSikayetGonderiliyor(false);
    }
  }

  // ==============================
  // MESAJLARI OKUNDU YAP
  // ==============================

  const okunduYap = useCallback(
    async (sohbet: Sohbet) => {
      const ids = sohbet.mesajlar
        .filter(
          (m) =>
            m.alici_id === kullaniciId &&
            !m.okundu &&
            !okunanMesajlarRef.current.has(m.id)
        )
        .map((m) => m.id);

      if (ids.length === 0) return;

      ids.forEach((id) =>
        okunanMesajlarRef.current.add(id)
      );

      const sonuclar = await Promise.all(
        ids.map((id) =>
          supabase.rpc("mesaji_okundu_yap", {
            p_mesaj_id: id,
          })
        )
      );

      const basarisizIds = ids.filter(
        (_, index) => sonuclar[index].error
      );

      basarisizIds.forEach((id) =>
        okunanMesajlarRef.current.delete(id)
      );

      if (basarisizIds.length > 0) {
        console.error(
          "Mesaj okundu hatası:",
          sonuclar
            .filter((s) => s.error)
            .map((s) => s.error?.message)
        );
      }

      const basariliIds = new Set(
        ids.filter(
          (_, index) => !sonuclar[index].error
        )
      );

      if (basariliIds.size > 0) {
        setMesajlar((onceki) =>
          onceki.map((m) =>
            basariliIds.has(m.id)
              ? { ...m, okundu: true }
              : m
          )
        );
      }
    },
    [kullaniciId]
  );

  // ==============================
  // SOHBET AÇ
  // ==============================

  function sohbetAc(sohbet: Sohbet) {
    setSeciliSohbet(sohbet.anahtar);
    setMobilSohbetAcik(true);
    setBasariMesaji("");

    setEngelDurumu({
      kisiId: sohbet.digerKisi,
      engelVar: true,
      benEngelledim: false,
      yukleniyor: true,
    });

    void okunduYap(sohbet);
  }

  // ==============================
  // OTOMATİK KAYDIRMA
  // ==============================

  const aktifSohbetId = aktifSohbet?.anahtar;
  const aktifMesajSayisi =
    aktifSohbet?.mesajlar.length;

  const aktifOkunmamis =
    aktifSohbet?.okunmamis ?? 0;

  useEffect(() => {
    if (!aktifSohbetId) return;

    const alan = mesajAlaniRef.current;

    if (alan) {
      alan.scrollTop = alan.scrollHeight;
    }
  }, [aktifSohbetId, aktifMesajSayisi]);

  // ==============================
  // AÇIK SOHBETİ OKUNDU YAP
  // ==============================

  useEffect(() => {
    if (!aktifSohbet || aktifOkunmamis === 0) {
      return;
    }

    void okunduYap(aktifSohbet);
  }, [
    aktifSohbet,
    aktifOkunmamis,
    okunduYap,
  ]);

  // ==============================
  // AKTİF ENGEL DURUMU
  // ==============================

  const gecerliEngelDurumu =
    aktifSohbet &&
    engelDurumu?.kisiId === aktifSohbet.digerKisi
      ? engelDurumu
      : null;

  const engelYukleniyor =
    !gecerliEngelDurumu ||
    gecerliEngelDurumu.yukleniyor;

  const engelVar =
    gecerliEngelDurumu?.engelVar ?? true;

  const benEngelledim =
    gecerliEngelDurumu?.benEngelledim ?? false;

  // ==============================
  // YÜKLENİYOR
  // ==============================

  if (yukleniyor) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-[#FAF7FF]">
        <div className="text-center">
          <MessageCircle
            size={42}
            className="mx-auto mb-4 animate-pulse text-purple-600"
          />
          <p className="font-semibold text-slate-600">
            Mesajların yükleniyor...
          </p>
        </div>
      </main>
    );
  }

  // ==============================
  // SAYFA
  // ==============================

  return (
    <main className="min-h-screen bg-[#FAF7FF] px-3 py-5 text-slate-900 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-7xl">

        {/* BAŞLIK */}

        <div className="mb-6">
          <Link
            href="/"
            className="text-sm font-semibold text-purple-700 hover:text-purple-900"
          >
            ← Ana Sayfa
          </Link>

          <div className="mt-5 flex items-center gap-3">
            <div className="rounded-2xl bg-purple-100 p-3 text-purple-700">
              <MessageCircle size={27} />
            </div>

            <div>
              <h1 className="text-2xl font-extrabold text-purple-950 sm:text-3xl">
                Mesajlarım
              </h1>
              <p className="text-sm text-slate-500">
                Paylaş, konuş, yardımlaş.
              </p>
            </div>

            {toplamOkunmamis > 0 && (
              <span className="ml-auto rounded-full bg-orange-500 px-3 py-1 text-xs font-bold text-white">
                {toplamOkunmamis} yeni
              </span>
            )}
          </div>
        </div>

        {/* HATALAR */}

        {hata && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {hata}
          </div>
        )}

        {/* ŞİKÂYET BAŞARI BİLGİSİ */}

        {basariMesaji && (
          <div
            role="status"
            className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-800"
          >
            <span>{basariMesaji}</span>
            <button
              type="button"
              onClick={() => setBasariMesaji("")}
              aria-label="Bildirimi kapat"
            >
              <X size={18} />
            </button>
          </div>
        )}

        {/* BOŞ MESAJLAR */}

        {sohbetListesi.length === 0 ? (
          <div className="rounded-3xl border border-purple-100 bg-white px-6 py-20 text-center shadow-sm">
            <Inbox
              size={52}
              className="mx-auto mb-5 text-purple-300"
            />

            <h2 className="text-xl font-bold">
              Henüz mesajın bulunmuyor
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
              İlgilendiğin bir ilana mesaj gönderdiğinde
              konuşmaların burada görünecek.
            </p>

            <Link
              href="/"
              className="mt-6 inline-block rounded-xl bg-purple-700 px-6 py-3 font-bold text-white hover:bg-purple-800"
            >
              İlanları Keşfet
            </Link>
          </div>
        ) : (

          // ==============================
          // MESAJLAŞMA PANELİ
          // ==============================

          <div className="grid h-[min(78vh,780px)] min-h-[520px] overflow-hidden rounded-3xl border border-purple-100 bg-white shadow-lg md:grid-cols-[360px_minmax(0,1fr)]">

            {/* SOL PANEL */}

            <aside
              className={`min-h-0 flex-col border-r border-slate-100 bg-white ${
                mobilSohbetAcik
                  ? "hidden md:flex"
                  : "flex"
              }`}
            >

              {/* ARAMA */}

              <div className="border-b border-slate-100 p-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-extrabold text-purple-950">
                    Konuşmalar
                  </h2>

                  <span className="rounded-full bg-purple-100 px-3 py-1 text-xs font-bold text-purple-700">
                    {sohbetListesi.length}
                  </span>
                </div>

                <div className="mt-4 flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3">
                  <Search
                    size={18}
                    className="text-slate-400"
                  />

                  <input
                    value={arama}
                    onChange={(e) =>
                      setArama(e.target.value)
                    }
                    placeholder="Kişi, ilan veya mesaj ara..."
                    className="w-full bg-transparent py-3 text-sm outline-none"
                  />
                </div>
              </div>

              {/* SOHBET LİSTESİ */}

              <div className="min-h-0 flex-1 overflow-y-auto">
                {filtreliSohbetler.length === 0 ? (
                  <p className="p-6 text-center text-sm text-slate-500">
                    Aramana uygun konuşma bulunamadı.
                  </p>
                ) : (
                  filtreliSohbetler.map((sohbet) => {
                    const secili =
                      seciliSohbet === sohbet.anahtar;

                    const sonMesajBenim =
                      sohbet.sonMesaj.gonderen_id ===
                      kullaniciId;

                    const profil =
                      sohbetProfilleri[
                        sohbet.digerKisi
                      ];

                    const ilan =
                      sohbetIlanlari[
                        sohbet.ilanId
                      ];

                    return (
                      <button
                        key={sohbet.anahtar}
                        type="button"
                        onClick={() =>
                          sohbetAc(sohbet)
                        }
                        className={`w-full border-b border-slate-100 p-4 text-left transition hover:bg-purple-50 ${
                          secili
                            ? "bg-purple-50 md:border-l-4 md:border-l-purple-600"
                            : ""
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <ProfilResmi
                            url={profil?.profil_fotografi}
                          />

                          <div className="min-w-0 flex-1">

                            <div className="flex items-center justify-between gap-2">
                              <p className="truncate text-sm font-bold text-slate-900">
                                {profil?.gorunen_ad ??
                                  "Paylaş Gitsin Kullanıcısı"}
                              </p>

                              <span className="shrink-0 text-[11px] text-slate-400">
                                {kisaTarih(
                                  sohbet.sonMesaj
                                    .olusturulma_tarihi
                                )}
                              </span>
                            </div>

                            <div className="mt-2 flex items-center gap-2">
                              <IlanResmi
                                url={ilan?.fotograf_url}
                              />

                              <div className="min-w-0 flex-1">
                                <p className="truncate text-xs font-semibold text-purple-800">
                                  {ilan?.baslik ??
                                    `İlan #${sohbet.ilanId}`}
                                </p>

                                <p className="mt-1 text-[11px] text-slate-400">
                                  {durumYaz(ilan?.durum)}
                                </p>
                              </div>
                            </div>

                            <div className="mt-3 flex items-center justify-between gap-2">
                              <p
                                className={`min-w-0 flex-1 truncate text-xs ${
                                  sohbet.okunmamis > 0
                                    ? "font-bold text-slate-800"
                                    : "text-slate-500"
                                }`}
                              >
                                {sonMesajBenim
                                  ? "Sen: "
                                  : ""}
                                {sohbet.sonMesaj.mesaj}
                              </p>

                              {sohbet.okunmamis > 0 && (
                                <span className="flex h-6 min-w-6 shrink-0 items-center justify-center rounded-full bg-orange-500 px-1.5 text-xs font-bold text-white">
                                  {sohbet.okunmamis}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </aside>

            {/* SAĞ PANEL */}

            <section
              className={`min-h-0 flex-col bg-[#F8F5FF] ${
                mobilSohbetAcik
                  ? "flex"
                  : "hidden md:flex"
              }`}
            >

              {!aktifSohbet ? (
                <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
                  <div className="rounded-full bg-purple-100 p-6 text-purple-600">
                    <MessageCircle size={46} />
                  </div>

                  <h2 className="mt-5 text-xl font-extrabold text-purple-950">
                    Mesajlarına hoş geldin
                  </h2>

                  <p className="mt-2 max-w-sm text-sm text-slate-500">
                    Bir konuşma seçerek mesajlarını
                    görüntüleyebilir ve cevap yazabilirsin.
                  </p>
                </div>
              ) : (
                <>

                  {/* SOHBET BAŞLIĞI */}

                  <header className="border-b border-slate-100 bg-white p-3 sm:p-4">

                    <div className="flex items-center gap-3">

                      <button
                        type="button"
                        onClick={() =>
                          setMobilSohbetAcik(false)
                        }
                        className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
                        aria-label="Konuşmalara dön"
                      >
                        <ArrowLeft size={21} />
                      </button>

                      <ProfilResmi
                        boyut="buyuk"
                        url={
                          sohbetProfilleri[
                            aktifSohbet.digerKisi
                          ]?.profil_fotografi
                        }
                      />

                      <div className="min-w-0 flex-1">
                        <h2 className="truncate text-sm font-bold text-slate-900 sm:text-base">
                          {sohbetProfilleri[
                            aktifSohbet.digerKisi
                          ]?.gorunen_ad ??
                            "Paylaş Gitsin Kullanıcısı"}
                        </h2>

                        <p className="mt-1 truncate text-xs text-purple-700">
                          {sohbetIlanlari[
                            aktifSohbet.ilanId
                          ]?.baslik ??
                            `İlan #${aktifSohbet.ilanId}`}
                        </p>
                      </div>

                      {/* ENGELLE */}

                      <button
                        type="button"
                        onClick={() =>
                          void engellemeDegistir()
                        }
                        disabled={
                          engelYukleniyor ||
                          engelIslemde ||
                          (engelVar && !benEngelledim)
                        }
                        className={`inline-flex shrink-0 items-center gap-1 rounded-xl px-3 py-2 text-xs font-bold transition disabled:opacity-50 ${
                          benEngelledim
                            ? "bg-green-50 text-green-700 hover:bg-green-100"
                            : "bg-red-50 text-red-600 hover:bg-red-100"
                        }`}
                        title={
                          benEngelledim
                            ? "Engeli kaldır"
                            : "Kullanıcıyı engelle"
                        }
                      >
                        {benEngelledim ? (
                          <>
                            <ShieldCheck size={16} />
                            <span className="hidden sm:inline">
                              Engeli Kaldır
                            </span>
                          </>
                        ) : (
                          <>
                            <Ban size={16} />
                            <span className="hidden sm:inline">
                              Engelle
                            </span>
                          </>
                        )}
                      </button>

                      {/* İLANI GÖR */}

                      <Link
                        href={`/ilan/${aktifSohbet.ilanId}`}
                        className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-purple-50 px-3 py-2 text-xs font-bold text-purple-700 hover:bg-purple-100"
                      >
                        <Package size={16} />
                        <span className="hidden sm:inline">
                          İlanı Gör
                        </span>
                      </Link>
                    </div>

                    {/* İLAN ÖZETİ */}

                    <div className="mt-3 flex items-center gap-3 rounded-xl border border-purple-100 bg-[#FAF7FF] p-2">
                      <IlanResmi
                        boyut="buyuk"
                        url={
                          sohbetIlanlari[
                            aktifSohbet.ilanId
                          ]?.fotograf_url
                        }
                      />

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-slate-800">
                          {sohbetIlanlari[
                            aktifSohbet.ilanId
                          ]?.baslik ??
                            `İlan #${aktifSohbet.ilanId}`}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          {durumYaz(
                            sohbetIlanlari[
                              aktifSohbet.ilanId
                            ]?.durum
                          )}
                        </p>
                      </div>
                    </div>

                    {/* KULLANICI ŞİKÂYETİ */}

                    <div className="mt-2 flex justify-end">
                      <button
                        type="button"
                        onClick={() =>
                          sikayetAc(
                            "kullanici",
                            aktifSohbet.digerKisi
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-500 transition hover:bg-red-50 hover:text-red-600"
                      >
                        <Flag size={14} />
                        Kullanıcıyı Şikâyet Et
                      </button>
                    </div>
                  </header>

                  {/* MESAJLAR */}

                  <div
                    ref={mesajAlaniRef}
                    className="min-h-0 flex-1 overflow-y-auto px-3 py-5 sm:px-6"
                  >
                    <div className="flex flex-col gap-3">
                      {aktifSohbet.mesajlar.map(
                        (mesaj, index) => {
                          const benimMesajim =
                            mesaj.gonderen_id ===
                            kullaniciId;

                          const onceki =
                            aktifSohbet.mesajlar[
                              index - 1
                            ];

                          const yeniGun =
                            !onceki ||
                            gunAnahtari(
                              onceki.olusturulma_tarihi
                            ) !==
                              gunAnahtari(
                                mesaj.olusturulma_tarihi
                              );

                          return (
                            <div key={mesaj.id}>

                              {/* TARİH AYRIMI */}

                              {yeniGun && (
                                <div className="my-5 flex justify-center">
                                  <span className="rounded-full bg-white px-4 py-1.5 text-xs font-medium text-slate-500 shadow-sm">
                                    {tarihYaz(
                                      mesaj.olusturulma_tarihi
                                    )}
                                  </span>
                                </div>
                              )}

                              {/* MESAJ BALONCUĞU */}

                              <div
                                className={`flex ${
                                  benimMesajim
                                    ? "justify-end"
                                    : "justify-start"
                                }`}
                              >
                                <div
                                  className={`max-w-[85%] rounded-2xl px-4 py-3 shadow-sm sm:max-w-[75%] ${
                                    benimMesajim
                                      ? "rounded-br-md bg-purple-700 text-white"
                                      : "rounded-bl-md border border-slate-100 bg-white text-slate-800"
                                  }`}
                                >
                                  <p className="whitespace-pre-wrap break-words text-sm leading-6">
                                    {mesaj.mesaj}
                                  </p>

                                  <div
                                    className={`mt-1.5 flex items-center justify-end gap-1 text-[11px] ${
                                      benimMesajim
                                        ? "text-purple-200"
                                        : "text-slate-400"
                                    }`}
                                  >
                                    <span>
                                      {saatYaz(
                                        mesaj.olusturulma_tarihi
                                      )}
                                    </span>

                                    {benimMesajim &&
                                      (mesaj.okundu ? (
                                        <CheckCheck size={14} />
                                      ) : (
                                        <Check size={14} />
                                      ))}
                                  </div>
                                </div>
                              </div>

                              {/* GELEN MESAJI ŞİKÂYET ET */}

                              {!benimMesajim && (
                                <div className="mt-1 flex justify-start pl-2">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      sikayetAc(
                                        "mesaj",
                                        mesaj.gonderen_id,
                                        mesaj.id,
                                        mesaj.mesaj
                                      )
                                    }
                                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                                    title="Bu mesajı şikâyet et"
                                  >
                                    <Flag size={12} />
                                    Mesajı Şikâyet Et
                                  </button>
                                </div>
                              )}
                            </div>
                          );
                        }
                      )}
                    </div>
                  </div>

                  {/* MESAJ YAZMA ALANI */}

                  <div className="border-t border-purple-100 bg-white p-3 sm:p-4">
                    {engelYukleniyor ? (
                      <div className="rounded-xl bg-gray-50 p-4 text-center text-sm text-gray-500">
                        Mesajlaşma durumu kontrol ediliyor...
                      </div>
                    ) : engelVar ? (
                      <div className="rounded-xl border border-red-100 bg-red-50 p-4 text-center text-sm font-medium text-red-700">
                        <Ban
                          size={22}
                          className="mx-auto mb-2"
                        />

                        {benEngelledim
                          ? "Bu kullanıcıyı engelledin. Mesaj göndermek için engeli kaldırmalısın."
                          : "Bu konuşmada mesajlaşma kullanılamıyor."}
                      </div>
                    ) : (
                      <CevapYaz
                        key={aktifSohbet.anahtar}
                        ilanId={aktifSohbet.ilanId}
                        aliciId={aktifSohbet.digerKisi}
                      />
                    )}
                  </div>
                </>
              )}
            </section>
          </div>
        )}
      </div>

      {/* ============================== */}
      {/* ŞİKÂYET PENCERESİ */}
      {/* ============================== */}

      {sikayet && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              sikayetKapat();
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="sikayet-baslik"
            className="w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-2xl"
          >

            {/* PENCERE BAŞLIĞI */}

            <div className="flex items-start justify-between border-b border-slate-100 p-5 sm:p-6">
              <div className="flex items-start gap-3">
                <div className="rounded-2xl bg-red-50 p-3 text-red-600">
                  <Flag size={23} />
                </div>

                <div>
                  <h2
                    id="sikayet-baslik"
                    className="text-lg font-extrabold text-slate-900"
                  >
                    {sikayet.tur === "mesaj"
                      ? "Mesajı Şikâyet Et"
                      : "Kullanıcıyı Şikâyet Et"}
                  </h2>

                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    Şikâyetin inceleme için kaydedilecektir.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={sikayetKapat}
                disabled={sikayetGonderiliyor}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                aria-label="Pencereyi kapat"
              >
                <X size={20} />
              </button>
            </div>

            {/* FORM */}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void sikayetGonder();
              }}
              className="space-y-5 p-5 sm:p-6"
            >

              {/* ŞİKÂYET EDİLEN MESAJ */}

              {sikayet.tur === "mesaj" && (
                <div className="rounded-xl border border-purple-100 bg-purple-50 p-4">
                  <p className="mb-2 text-xs font-bold text-purple-700">
                    Şikâyet edilen mesaj
                  </p>

                  <p className="max-h-28 overflow-y-auto whitespace-pre-wrap break-words text-sm leading-6 text-slate-700">
                    {sikayet.mesajMetni}
                  </p>
                </div>
              )}

              {/* SEBEP */}

              <div>
                <label
                  htmlFor="sikayet-sebebi"
                  className="mb-2 block text-sm font-bold text-slate-800"
                >
                  Şikâyet nedeni
                  <span className="ml-1 text-red-500">*</span>
                </label>

                <select
                  id="sikayet-sebebi"
                  required
                  value={sikayetSebebi}
                  onChange={(e) =>
                    setSikayetSebebi(e.target.value)
                  }
                  disabled={sikayetGonderiliyor}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
                >
                  <option value="">
                    Bir neden seç
                  </option>

                  {SIKAYET_SEBEPLERI.map((sebep) => (
                    <option
                      key={sebep.value}
                      value={sebep.value}
                    >
                      {sebep.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* AÇIKLAMA */}

              <div>
                <label
                  htmlFor="sikayet-aciklama"
                  className="mb-2 block text-sm font-bold text-slate-800"
                >
                  Açıklama
                  <span className="ml-2 text-xs font-normal text-slate-400">
                    İsteğe bağlı
                  </span>
                </label>

                <textarea
                  id="sikayet-aciklama"
                  value={sikayetAciklama}
                  onChange={(e) =>
                    setSikayetAciklama(e.target.value)
                  }
                  maxLength={2000}
                  rows={4}
                  disabled={sikayetGonderiliyor}
                  placeholder="Yaşadığın durumu kısaca anlatabilirsin..."
                  className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
                />

                <p className="mt-1 text-right text-xs text-slate-400">
                  {sikayetAciklama.length}/2000
                </p>
              </div>

              {/* HATA */}

              {sikayetHata && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                >
                  {sikayetHata}
                </div>
              )}

              {/* BİLGİ */}

              <p className="text-xs leading-5 text-slate-500">
                Şikâyet göndermek kullanıcıyı otomatik
                olarak engellemez. İstersen sohbet
                ekranından ayrıca engelleyebilirsin.
              </p>

              {/* BUTONLAR */}

              <div className="flex gap-3 pt-1">
                <button
                  type="button"
                  onClick={sikayetKapat}
                  disabled={sikayetGonderiliyor}
                  className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                >
                  Vazgeç
                </button>

                <button
                  type="submit"
                  disabled={
                    !sikayetSebebi ||
                    sikayetGonderiliyor
                  }
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-purple-700 px-4 py-3 text-sm font-bold text-white transition hover:bg-purple-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {sikayetGonderiliyor ? (
                    <>
                      <Loader2
                        size={17}
                        className="animate-spin"
                      />
                      Gönderiliyor
                    </>
                  ) : (
                    <>
                      <Flag size={17} />
                      Şikâyeti Gönder
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
