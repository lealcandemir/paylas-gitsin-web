"use client";
import UygulamayiIndir from "./UygulamayiIndir";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import HareketliVitrin from "./HareketliVitrin";
import HaritaModal from "./HaritaModal";
import { ReklamKarti, ReklamBanner } from "./ReklamAlanlari";
import {
  UserRound,
  ChevronDown,
  Mail,
  Bell,
  Plus,
  Package,
  Search,
  MapPin,
  ArrowRight,
  Heart,
  ShieldCheck,
  ClipboardList,
  LayoutGrid,
  Sofa,
  Smartphone,
  Shirt,
  Baby,
  BookOpen,
  CookingPot,
  Dumbbell,
  Wrench,
  Gamepad2,
  Sprout,
  PawPrint,
  Bike,
  Flame,
  Clock3,
  Zap,
  X,
  SlidersHorizontal,
  Apple,
  Play,
} from "lucide-react";
import { useState, useEffect } from "react";
import { turkiyeKonumlari } from "../lib/turkiye-konumlari";

// Uygulamalar mağazalarda yayınlandığında gerçek adreslerini buraya ekleyin.
// Bağlantı boşken butonlar "Çok yakında" durumunda kalır.
const APP_STORE_URL = "";
const GOOGLE_PLAY_URL = "";

function MagazaBaglantisi({
  tur,
  url,
}: {
  tur: "apple" | "google";
  url: string;
}) {
  const yayinlandi = url.startsWith("https://");
  const apple = tur === "apple";
  const Icon = apple ? Apple : Play;
  const ad = apple ? "App Store" : "Google Play";
  const stil = "inline-flex min-w-0 flex-1 items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/15 px-3 py-2.5 text-white transition sm:flex-none sm:px-5";
  const icerik = (
    <>
      <Icon size={21} className="shrink-0" aria-hidden="true" />
      <span className="flex flex-col items-start leading-tight">
        <span className="text-[10px] font-medium text-white/80">
          {yayinlandi ? "Şimdi indir" : "Çok yakında"}
        </span>
        <span className="text-xs font-extrabold sm:text-sm">{ad}</span>
      </span>
    </>
  );

  return yayinlandi ? (
    <a href={url} target="_blank" rel="noopener noreferrer" className={`${stil} hover:bg-white/25`} aria-label={`${ad} üzerinden Paylaş Gitsin'i indir`}>
      {icerik}
    </a>
  ) : (
    <span className={`${stil} cursor-default opacity-90`} aria-label={`${ad} uygulaması çok yakında`}>
      {icerik}
    </span>
  );
}

const kategoriler = [
  "Tümü",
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

type Ilan = {
  id: string;
  baslik: string;
  aciklama?: string | null;
  kategori?: string | null;
  fotograf_url?: string | null;
  konum?: string | null;
  sehir?: string | null;
  il?: string | null;
  ilce?: string | null;
  emoji?: string | null;
  acil_mi?: boolean | null;
  acil_bitis_tarihi?: string | null;
  created_at?: string | null;
  olusturulma_tarihi?: string | null;
};

function kalanSureHesapla(
  bitis: string | null | undefined,
  simdi: number
) {
  if (!bitis) return null;

  const tarih = new Date(bitis).getTime();

  if (!Number.isFinite(tarih)) return null;

  const fark = Math.max(
    0,
    Math.floor((tarih - simdi) / 1000)
  );

  const gun = Math.floor(fark / 86400);
  const saat = Math.floor((fark % 86400) / 3600);
  const dakika = Math.floor((fark % 3600) / 60);
  const saniye = fark % 60;

  const ikiHane = (sayi: number) =>
    String(sayi).padStart(2, "0");

  return {
    bitti: fark <= 0,
    metin:
      gun > 0
        ? `${gun} gün ${ikiHane(saat)}:${ikiHane(
            dakika
          )}:${ikiHane(saniye)}`
        : `${ikiHane(saat)}:${ikiHane(
            dakika
          )}:${ikiHane(saniye)}`,
  };
}

function ilanAcilMi(ilan: Ilan, simdi: number) {
  if (!ilan.acil_mi || !ilan.acil_bitis_tarihi) {
    return false;
  }

  const bitis = new Date(
    ilan.acil_bitis_tarihi
  ).getTime();

  return Number.isFinite(bitis) && bitis > simdi;
}

function AcilIlanKarti({
  ilan,
  simdi,
}: {
  ilan: Ilan;
  simdi: number;
}) {
  const kalan = kalanSureHesapla(
    ilan.acil_bitis_tarihi,
    simdi
  );

  if (!kalan || kalan.bitti) return null;

  const konum =
    ilan.konum ||
    [ilan.sehir || ilan.il, ilan.ilce]
      .filter(Boolean)
      .join(" / ") ||
    "Konum belirtilmedi";

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[1.7rem] border border-orange-200 bg-white shadow-[0_12px_35px_rgba(234,88,12,.10)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_50px_rgba(234,88,12,.17)]">
      <a
        href={`/ilan/${ilan.id}`}
        className="relative flex h-56 items-center justify-center overflow-hidden bg-gradient-to-br from-orange-50 to-purple-50"
        aria-label={`${ilan.baslik} acil ilanını incele`}
      >
        {ilan.fotograf_url ? (
          <img
            src={ilan.fotograf_url}
            alt={ilan.baslik}
            loading="lazy"
            className="h-full w-full object-contain p-3 transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <span className="text-7xl">
            {ilan.emoji || "📦"}
          </span>
        )}

        <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-orange-600 px-3 py-2 text-xs font-black text-white shadow-lg">
          <Flame size={15} />
          ACİL İLAN
        </span>

        <span className="absolute right-4 top-4 rounded-full bg-white/95 px-3 py-2 text-xs font-black text-purple-800 shadow-sm">
          ÜCRETSİZ
        </span>
      </a>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-[11px] font-extrabold uppercase tracking-widest text-orange-600">
          {ilan.kategori || "Paylaşım"}
        </p>

        <h3 className="mt-2 line-clamp-2 text-xl font-black text-slate-900">
          {ilan.baslik}
        </h3>

        <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-500">
          {ilan.aciklama ||
            "Bu eşya acil olarak ücretsiz paylaşılıyor."}
        </p>

        <p className="mt-4 flex items-center gap-2 text-xs font-medium text-slate-500">
          <MapPin
            size={15}
            className="shrink-0 text-orange-500"
          />
          <span className="truncate">{konum}</span>
        </p>

        <div className="mt-auto pt-5">
          <div className="rounded-2xl border border-orange-100 bg-orange-50 p-4">
            <p className="flex items-center gap-2 text-xs font-bold text-orange-800">
              <Clock3 size={15} />
              Acil sürenin bitmesine
            </p>

            <p
              className="mt-2 text-2xl font-black tracking-wider text-orange-700 tabular-nums"
              aria-label={`Kalan süre ${kalan.metin}`}
            >
              {kalan.metin}
            </p>
          </div>

          <a
            href={`/ilan/${ilan.id}`}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 py-3.5 text-sm font-extrabold text-white transition hover:bg-orange-600"
          >
            Hemen İncele
            <ArrowRight size={17} />
          </a>
        </div>
      </div>
    </article>
  );
}

export default function Home() {

  const [
    okunmamisBildirimSayisi,
    setOkunmamisBildirimSayisi,
  ] = useState(0);

  const [
    okunmamisMesajSayisi,
    setOkunmamisMesajSayisi,
  ] = useState(0);

  const [gercekIlanlar, setGercekIlanlar] =
    useState<Ilan[]>([]);

  const [seciliIl, setSeciliIl] = useState("");
  const [seciliIlce, setSeciliIlce] = useState("");
  const [girisYapildi, setGirisYapildi] =
    useState(false);
  const [arama, setArama] = useState("");
  const [kategori, setKategori] = useState("Tümü");
  const [siralama, setSiralama] = useState<"yeni" | "eski" | "az">("yeni");
  const [aramaOdak, setAramaOdak] = useState(false);
  const [vitrinIndex, setVitrinIndex] = useState(0);

  // Canlı geri sayım için her saniye güncellenir.
  const [simdi, setSimdi] = useState(0);

  useEffect(() => {
    const guncelle = () => setSimdi(Date.now());

    guncelle();

    const zamanlayici = window.setInterval(
      guncelle,
      1000
    );

    return () => window.clearInterval(zamanlayici);
  }, []);

  // Sözleşme kontrolü, onay sayfasıyla çakışan yönlendirme döngüsünü
  // önlemek için burada çalıştırılmaz. Koruma tek bir merkezi akışa taşınmalıdır.

  // Bildirim sayısı
  useEffect(() => {
    let aktif = true;

    async function bildirimSayisiniGetir() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        if (aktif) {
          setOkunmamisBildirimSayisi(0);
        }
        return;
      }

      const { count, error } = await supabase
        .from("bildirimler")
        .select("*", {
          count: "exact",
          head: true,
        })
        .eq("kullanici_id", user.id)
        .eq("okundu", false);

      if (!error && aktif) {
        setOkunmamisBildirimSayisi(count ?? 0);
      }
    }

    void bildirimSayisiniGetir();

    const yenile = () => {
      if (document.visibilityState === "visible") {
        void bildirimSayisiniGetir();
      }
    };

    window.addEventListener("focus", yenile);

    const bildirimKanali = supabase
      .channel("canli-bildirimler")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "bildirimler",
        },
        () => {
          void bildirimSayisiniGetir();
        }
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "bildirimler",
        },
        () => {
          void bildirimSayisiniGetir();
        }
      )
      .subscribe();

    return () => {
      aktif = false;
      window.removeEventListener("focus", yenile);
      void supabase.removeChannel(bildirimKanali);
    };
  }, []);

  // Mesaj bildirim sayısı
  useEffect(() => {
    let aktif = true;

    async function mesajBildirimleriniGetir() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        if (aktif) setOkunmamisMesajSayisi(0);
        return;
      }

      const { count, error } = await supabase
        .from("mesajlar")
        .select("*", {
          count: "exact",
          head: true,
        })
        .eq("alici_id", user.id)
        .eq("okundu", false);

      if (!error && aktif) {
        setOkunmamisMesajSayisi(count ?? 0);
      }
    }

    void mesajBildirimleriniGetir();

    const kanal = supabase
      .channel("canli-mesaj-bildirimi")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "mesajlar",
        },
        () => {
          void mesajBildirimleriniGetir();
        }
      )
      .subscribe();

    return () => {
      aktif = false;
      void supabase.removeChannel(kanal);
    };
  }, []);

  // İlanları getir
  useEffect(() => {
    let aktif = true;

    async function ilanlariGetir() {
      const { data, error } = await supabase
        .from("ilanlar")
        .select("*")
        .eq("durum", "aktif");

      if (!aktif) return;

      if (error) {
        console.error(
          "İlanlar yüklenemedi:",
          error.message
        );
      } else {
        setGercekIlanlar((data ?? []) as Ilan[]);
      }
    }

    void ilanlariGetir();

    return () => {
      aktif = false;
    };
  }, []);

  // Oturum durumu
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setGirisYapildi(!!data.user);
    });

    const { data: abonelik } =
      supabase.auth.onAuthStateChange(
        (_event, session) => {
          setGirisYapildi(!!session?.user);
        }
      );

    return () => {
      abonelik.subscription.unsubscribe();
    };
  }, []);

  const vitrinIlanlari = gercekIlanlar.slice(0, 6);

  useEffect(() => {
    if (vitrinIlanlari.length < 2) return;

    const zamanlayici = window.setInterval(() => {
      setVitrinIndex(
        (onceki) =>
          (onceki + 1) % vitrinIlanlari.length
      );
    }, 4800);

    return () => window.clearInterval(zamanlayici);
  }, [vitrinIlanlari.length]);

  const aktifVitrin =
    vitrinIlanlari[
      vitrinIndex % Math.max(1, vitrinIlanlari.length)
    ];

  const vitrinDegistir = (yon: number) => {
    if (vitrinIlanlari.length === 0) return;

    setVitrinIndex(
      (onceki) =>
        (onceki + yon + vitrinIlanlari.length) %
        vitrinIlanlari.length
    );
  };

  const tumIlanlar = gercekIlanlar.map((ilan) => ({
    ...ilan,
    konum:
      ilan.konum ??
      `${ilan.sehir ?? ""}, ${ilan.ilce ?? ""}`,
    emoji: ilan.emoji ?? "📦",
  }));

  const normalize = (deger: unknown) =>
    String(deger ?? "")
      .toLocaleLowerCase("tr-TR")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/ı/g, "i")
      .trim();

  const aramaMetni = normalize(arama);
  const filtrelenmisIlanlar = tumIlanlar
    .filter((ilan) => {
      const aranabilir = normalize(
        [ilan.baslik, ilan.aciklama, ilan.kategori, ilan.konum, ilan.il, ilan.sehir, ilan.ilce].join(" ")
      );
      const aramaUyuyor = !aramaMetni || aranabilir.includes(aramaMetni);
      const kategoriUyuyor = kategori === "Tümü" || ilan.kategori === kategori;
      const ilUyuyor = !seciliIl ||
        [ilan.il, ilan.sehir, ilan.konum?.split(",")[0]].some(
          (deger) => normalize(deger) === normalize(seciliIl)
        );
      const ilceUyuyor = !seciliIlce ||
        normalize(ilan.ilce) === normalize(seciliIlce) ||
        normalize(ilan.konum).includes(normalize(seciliIlce));
      return aramaUyuyor && kategoriUyuyor && ilUyuyor && ilceUyuyor;
    })
    .sort((a, b) => {
      if (siralama === "az") return a.baslik.localeCompare(b.baslik, "tr");
      const aTarih = new Date(a.created_at || a.olusturulma_tarihi || 0).getTime() || 0;
      const bTarih = new Date(b.created_at || b.olusturulma_tarihi || 0).getTime() || 0;
      return siralama === "yeni" ? bTarih - aTarih : aTarih - bTarih;
    });

  const aramaOnerileri = aramaMetni
    ? tumIlanlar
        .filter((ilan) =>
          normalize([ilan.baslik, ilan.aciklama, ilan.kategori].join(" ")).includes(aramaMetni)
        )
        .slice(0, 5)
    : [];

  const filtreleriTemizle = () => {
    setArama("");
    setKategori("Tümü");
    setSeciliIl("");
    setSeciliIlce("");
    setSiralama("yeni");
    setAramaOdak(false);
  };

  // Sadece aktif ve süresi dolmamış acil ilanlar.
  // Mevcut arama, kategori ve konum filtrelerine uyar.
  const acilIlanlar = filtrelenmisIlanlar
    .filter((ilan) => ilanAcilMi(ilan, simdi))
    .sort(
      (a, b) =>
        new Date(
          a.acil_bitis_tarihi || 0
        ).getTime() -
        new Date(
          b.acil_bitis_tarihi || 0
        ).getTime()
    );

  return (
    <main className="min-h-screen bg-[#FAF8FF] text-slate-900">
      {/* UYGULAMA MAĞAZALARI DUYURU BANDI */}
      <section aria-label="Mobil uygulama duyurusu" className="bg-gradient-to-r from-[#4c168c] via-[#7022a4] to-[#a44767] px-3 py-3 text-white sm:px-6">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 sm:flex-row">
          <div className="flex items-center gap-2.5 text-center sm:text-left">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15">
              <Smartphone size={20} aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-extrabold leading-tight">Paylaş Gitsin cebine geliyor!</p>
              <p className="mt-0.5 text-[11px] font-medium text-white/80">iOS ve Android uygulamamız çok yakında.</p>
            </div>
          </div>
          <div className="flex w-full max-w-sm gap-2 sm:w-auto sm:max-w-none">
            <MagazaBaglantisi tur="apple" url={APP_STORE_URL} />
            <MagazaBaglantisi tur="google" url={GOOGLE_PLAY_URL} />
          </div>
        </div>
      </section>

      {/* ÜST MENÜ */}
      <header className="sticky top-0 z-40 border-b border-purple-100 bg-white/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <a
            href="/"
            className="group shrink-0"
            aria-label="Paylaş Gitsin ana sayfa"
          >
            <span className="block text-xl font-black tracking-tight text-purple-800 sm:text-2xl">
              Paylaş Gitsin
              <span className="text-orange-500">.</span>
            </span>
            <span className="block text-[10px] font-semibold tracking-wide text-slate-500 sm:text-xs">
              Paylaşmak güzeldir
            </span>
          </a>

          <nav
            className="hidden items-center gap-2 md:flex"
            aria-label="Ana menü"
          >
            {girisYapildi ? (
              <>
                <details className="group relative">
                  <summary className="flex cursor-pointer list-none items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-purple-800 transition hover:bg-purple-50">
                    <UserRound size={19} />
                    Hesabım
                    <ChevronDown size={15} />
                  </summary>

                  <div className="absolute right-0 top-full z-50 mt-2 w-52 rounded-2xl border border-purple-100 bg-white p-2 shadow-xl">
                    <a
                      href="/profil"
                      className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-bold text-purple-800 transition hover:bg-purple-50"
                    >
                      <UserRound
                        size={17}
                        className="text-orange-500"
                      />
                      Profilim
                    </a>

                    <a
                      href="/ilanlarim"
                      className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-bold text-purple-800 transition hover:bg-purple-50"
                    >
                      <Package
                        size={17}
                        className="text-orange-500"
                      />
                      İlanlarım
                    </a>

                    <a
                      href="/taleplerim"
                      className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-bold text-purple-800 transition hover:bg-purple-50"
                    >
                      <ClipboardList
                        size={17}
                        className="text-orange-500"
                      />
                      Taleplerim
                    </a>

                    <a
                      href="/favorilerim"
                      className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-bold text-purple-800 transition hover:bg-purple-50"
                    >
                      <Heart
                        size={17}
                        className="text-orange-500"
                      />
                      Favorilerim
                    </a>
                  </div>
                </details>

                <Link
                  href="/mesajlar"
                  aria-label="Mesajlarım"
                  title="Mesajlarım"
                  className="relative rounded-xl p-2.5 text-purple-800 hover:bg-purple-50"
                >
                  <Mail size={21} />
                  {okunmamisMesajSayisi > 0 && (
                    <span className="absolute -right-1 -top-1 flex min-h-5 min-w-5 items-center justify-center rounded-full bg-orange-500 px-1 text-[10px] font-bold text-white">
                      {okunmamisMesajSayisi > 99
                        ? "99+"
                        : okunmamisMesajSayisi}
                    </span>
                  )}
                </Link>

                <a
                  href="/bildirimler"
                  aria-label="Bildirimlerim"
                  title="Bildirimlerim"
                  className="relative rounded-xl p-2.5 text-purple-800 hover:bg-purple-50"
                >
                  <Bell size={21} />
                  {okunmamisBildirimSayisi > 0 && (
                    <span className="absolute -right-1 -top-1 flex min-h-5 min-w-5 items-center justify-center rounded-full bg-orange-500 px-1 text-[10px] font-bold text-white">
                      {okunmamisBildirimSayisi > 99
                        ? "99+"
                        : okunmamisBildirimSayisi}
                    </span>
                  )}
                </a>
              </>
            ) : (
              <>
                <a
                  href="/giris"
                  className="rounded-xl px-4 py-2.5 text-sm font-semibold text-purple-800 hover:bg-purple-50"
                >
                  Giriş Yap
                </a>

                <a
                  href="/kayit"
                  className="rounded-xl border border-purple-200 px-4 py-2.5 text-sm font-semibold text-purple-800 hover:bg-purple-50"
                >
                  Üye Ol
                </a>
              </>
            )}

            <a
              href="/ilan-ver"
              className="ml-1 inline-flex items-center gap-2 rounded-xl bg-orange-500 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-orange-600"
            >
              <Plus size={18} />
              Ücretsiz İlan Ver
            </a>
          </nav>

          {/* MOBİL MENÜ */}
          <nav
            className="flex items-center gap-1 sm:gap-2 md:hidden"
            aria-label="Mobil menü"
          >
            {girisYapildi ? (
              <>
                <a
                  href="/taleplerim"
                  aria-label="Taleplerim"
                  title="Taleplerim"
                  className="rounded-xl p-2 text-purple-800 hover:bg-purple-50"
                >
                  <ClipboardList size={21} />
                </a>

                <Link
                  href="/mesajlar"
                  aria-label="Mesajlarım"
                  className="relative rounded-xl p-2 text-purple-800 hover:bg-purple-50"
                >
                  <Mail size={21} />
                  {okunmamisMesajSayisi > 0 && (
                    <span className="absolute -right-1 -top-1 rounded-full bg-orange-500 px-1.5 text-[10px] font-bold text-white">
                      {okunmamisMesajSayisi > 99
                        ? "99+"
                        : okunmamisMesajSayisi}
                    </span>
                  )}
                </Link>

                <a
                  href="/bildirimler"
                  aria-label="Bildirimlerim"
                  className="relative rounded-xl p-2 text-purple-800 hover:bg-purple-50"
                >
                  <Bell size={21} />
                  {okunmamisBildirimSayisi > 0 && (
                    <span className="absolute -right-1 -top-1 rounded-full bg-orange-500 px-1.5 text-[10px] font-bold text-white">
                      {okunmamisBildirimSayisi > 99
                        ? "99+"
                        : okunmamisBildirimSayisi}
                    </span>
                  )}
                </a>

                <a
                  href="/profil"
                  aria-label="Profilim"
                  className="rounded-xl p-2 text-purple-800 hover:bg-purple-50"
                >
                  <UserRound size={21} />
                </a>
              </>
            ) : (
              <a
                href="/giris"
                className="rounded-xl px-3 py-2 text-sm font-semibold text-purple-800"
              >
                Giriş Yap
              </a>
            )}

            <a
              href="/ilan-ver"
              aria-label="Ücretsiz ilan ver"
              className="rounded-xl bg-orange-500 p-2.5 text-white"
            >
              <Plus size={20} />
            </a>
          </nav>
        </div>
      </header>

      {/* HERO */}
      <section className="relative isolate overflow-hidden bg-[#120824] px-4 pb-24 pt-16 text-white sm:px-6 sm:pb-28 sm:pt-24">
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(125deg,#120824_0%,#29105a_32%,#5a209b_66%,#241048_100%)]" />
        <div className="hero-orb hero-orb-one pointer-events-none absolute -left-40 -top-40 h-[540px] w-[540px] rounded-full bg-fuchsia-500/40 blur-[110px]" />
        <div className="hero-orb hero-orb-two pointer-events-none absolute -right-40 top-[-90px] h-[620px] w-[620px] rounded-full bg-orange-400/30 blur-[120px]" />
        <div className="hero-orb hero-orb-three pointer-events-none absolute bottom-[-280px] left-[35%] h-[560px] w-[560px] rounded-full bg-indigo-500/40 blur-[110px]" />
        <div className="pointer-events-none absolute inset-0 opacity-[0.13] [background-image:linear-gradient(rgba(255,255,255,.22)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.22)_1px,transparent_1px)] [background-size:72px_72px] [mask-image:linear-gradient(to_bottom,black,transparent_95%)]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#1a0b32]/50 to-transparent" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1.06fr_.94fr] lg:gap-16">
          <div className="text-center lg:text-left">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.09] px-4 py-2 text-xs font-semibold tracking-wide text-white/90 shadow-[inset_0_1px_0_rgba(255,255,255,.12)] backdrop-blur-xl sm:text-sm">
              <span className="h-2 w-2 rounded-full bg-orange-300 shadow-[0_0_14px_rgba(253,186,116,.85)]" />
              Paylaşmanın yeni adresi
              <ArrowRight
                size={15}
                className="text-orange-200"
              />
            </div>

            <h1 className="mt-8 max-w-3xl text-[clamp(2.6rem,5.1vw,5rem)] font-black leading-[1.09] tracking-[-0.045em]">
              Eşyalar değişsin.{" "}
              <span className="bg-gradient-to-r from-[#ffc78c] via-[#ff9c65] to-[#ffd8a8] bg-clip-text text-transparent">
                Hayatlar güzelleşsin.
              </span>
            </h1>

            <p className="mx-auto mt-6 max-w-xl text-base leading-8 text-white/75 sm:text-lg lg:mx-0">
              Kullanmadığın eşyalar, bir başkasının ihtiyacı
              olabilir. Ücretsiz paylaş, yakınındaki
              paylaşımları keşfet.
            </p>

            <div className="relative mx-auto mt-9 max-w-xl rounded-[1.4rem] border border-white/20 bg-white/[0.12] p-1.5 shadow-[0_25px_70px_rgba(9,2,28,.35)] backdrop-blur-2xl lg:mx-0">
              <div className="flex items-center gap-2 rounded-[1.05rem] bg-white p-1.5 text-slate-900">
                <Search
                  size={21}
                  className="ml-3 shrink-0 text-purple-600"
                />

                <input
                  type="search"
                  value={arama}
                  onChange={(e) => setArama(e.target.value)}
                  onFocus={() => setAramaOdak(true)}
                  onBlur={() => window.setTimeout(() => setAramaOdak(false), 150)}
                  placeholder="Hangi eşyayı arıyorsun?"
                  aria-label="İlan ara"
                  className="min-w-0 flex-1 bg-transparent px-1 py-3 text-sm outline-none placeholder:text-slate-400 sm:text-base"
                />

                <a
                  href="#ilanlar"
                  onClick={() => setAramaOdak(false)}
                  className="shrink-0 rounded-xl bg-gradient-to-r from-orange-500 to-[#ff844a] px-4 py-3 text-sm font-extrabold text-white shadow-lg shadow-orange-500/20 transition hover:brightness-110 sm:px-6"
                >
                  Keşfet
                </a>
              </div>
              {aramaOdak && aramaMetni && (
                <div className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-2xl border border-purple-100 bg-white p-2 text-left shadow-2xl">
                  <p className="px-3 py-2 text-xs font-bold text-purple-700">
                    {aramaOnerileri.length ? "İlan önerileri" : "Eşleşen öneri bulunamadı"}
                  </p>
                  {aramaOnerileri.map((ilan) => (
                    <a key={ilan.id} href={`/ilan/${ilan.id}`}
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-800 hover:bg-purple-50">
                      <Search size={15} className="shrink-0 text-purple-600" />
                      <span className="min-w-0 flex-1 truncate font-semibold">{ilan.baslik}</span>
                      <ArrowRight size={15} className="text-orange-500" />
                    </a>
                  ))}
                  <a href="#ilanlar" onClick={() => setAramaOdak(false)}
                    className="block rounded-xl bg-purple-50 px-3 py-2.5 text-center text-xs font-bold text-purple-700">
                    Tüm sonuçları gör ({filtrelenmisIlanlar.length})
                  </a>
                </div>
              )}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
              <a
                href="/ilan-ver"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3.5 text-sm font-extrabold text-[#32115c] shadow-[0_10px_30px_rgba(0,0,0,.15)] transition hover:-translate-y-0.5 hover:bg-orange-50"
              >
                <Plus size={19} />
                Ücretsiz İlan Ver
                <ArrowRight size={17} />
              </a>

              <a
                href="#kategori-baslik"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/[0.08] px-5 py-3.5 text-sm font-bold text-white backdrop-blur-md transition hover:bg-white/15"
              >
                Kategorileri İncele
                <ArrowRight size={17} />
              </a>
            </div>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-xs font-medium text-white/70 sm:text-sm lg:justify-start">
              <span className="inline-flex items-center gap-2">
                <ShieldCheck
                  size={17}
                  className="text-orange-300"
                />
                Ücretsiz paylaşım
              </span>

              <span className="inline-flex items-center gap-2">
                <Heart
                  size={17}
                  className="text-orange-300"
                />
                Dayanışma topluluğu
              </span>

              <span className="inline-flex items-center gap-2">
                <MapPin
                  size={17}
                  className="text-orange-300"
                />
                Konumuna göre keşfet
              </span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[510px]">
            <HareketliVitrin
              ilan={aktifVitrin}
              index={vitrinIndex}
              toplam={vitrinIlanlari.length}
              onceki={() => vitrinDegistir(-1)}
              sonraki={() => vitrinDegistir(1)}
            />
          </div>
        </div>

        <style jsx>{`
          @keyframes heroFloatA {
            0%, 100% {
              transform: translate3d(0,0,0) scale(1);
            }
            50% {
              transform: translate3d(80px,50px,0) scale(1.12);
            }
          }
          @keyframes heroFloatB {
            0%, 100% {
              transform: translate3d(0,0,0) scale(1);
            }
            50% {
              transform: translate3d(-90px,70px,0) scale(1.14);
            }
          }
          @keyframes heroFloatC {
            0%, 100% {
              transform: translate3d(0,0,0) scale(1);
            }
            50% {
              transform: translate3d(30px,-65px,0) scale(1.1);
            }
          }
          .hero-orb-one {
            animation: heroFloatA 18s ease-in-out infinite;
          }
          .hero-orb-two {
            animation: heroFloatB 22s ease-in-out infinite;
          }
          .hero-orb-three {
            animation: heroFloatC 20s ease-in-out infinite;
          }
          @media (prefers-reduced-motion: reduce) {
            .hero-orb {
              animation: none !important;
            }
          }
        `}</style>
      </section>

      <div className="relative bg-[radial-gradient(ellipse_at_8%_8%,rgba(233,213,255,.42),transparent_34%),radial-gradient(ellipse_at_95%_42%,rgba(255,237,213,.45),transparent_35%),#faf9ff]">
        <div className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
          {/* KONUM FİLTRELERİ */}
          <section
            aria-label="Konuma göre filtrele"
            className="relative z-10 -mt-9 overflow-hidden rounded-[1.75rem] border border-white bg-white p-5 shadow-[0_24px_70px_rgba(52,22,100,.12)] sm:p-7"
          >
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-violet-700 via-fuchsia-500 to-orange-400" />

            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex items-start gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-700 to-fuchsia-600 text-white shadow-lg shadow-purple-200">
                  <MapPin size={24} />
                </span>

                <div>
                  <p className="text-[11px] font-extrabold uppercase tracking-[.2em] text-orange-500">
                    SANA YAKIN PAYLAŞIMLAR
                  </p>

                  <h2 className="mt-1 text-xl font-black tracking-tight text-slate-900 sm:text-2xl">
                    Yakınındaki iyilikleri keşfet
                  </h2>

                  <p className="mt-1 text-sm leading-6 text-slate-500">
                    Şehrini ve ilçeni seç, ücretsiz
                    paylaşımları bul.
                  </p>
                </div>
              </div>

              <div className="grid w-full gap-3 sm:grid-cols-2 lg:max-w-[510px]">
                <label className="block">
                  <span className="mb-2 block text-xs font-bold text-slate-600">
                    İl
                  </span>

                  <select
                    aria-label="İl seç"
                    value={seciliIl}
                    onChange={(e) => {
                      setSeciliIl(e.target.value);
                      setSeciliIlce("");
                    }}
                    className="w-full rounded-2xl border border-purple-100 bg-[#f8f5ff] px-4 py-3.5 text-sm font-semibold text-slate-800 outline-none transition focus:border-purple-500 focus:ring-4 focus:ring-purple-100"
                  >
                    <option value="">
                      Türkiye genelinde
                    </option>

                    {Object.keys(turkiyeKonumlari).map(
                      (il) => (
                        <option key={il} value={il}>
                          {il}
                        </option>
                      )
                    )}
                  </select>
                </label>

                <label className="block">
                  <span className="mb-2 block text-xs font-bold text-slate-600">
                    İlçe
                  </span>

                  <select
                    aria-label="İlçe seç"
                    value={seciliIlce}
                    onChange={(e) =>
                      setSeciliIlce(e.target.value)
                    }
                    disabled={!seciliIl}
                    className="w-full rounded-2xl border border-purple-100 bg-[#f8f5ff] px-4 py-3.5 text-sm font-semibold text-slate-800 outline-none transition focus:border-purple-500 focus:ring-4 focus:ring-purple-100 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <option value="">
                      Tüm ilçeler
                    </option>

                    {(
                      turkiyeKonumlari[seciliIl] || []
                    ).map((ilce) => (
                      <option
                        key={ilce}
                        value={ilce}
                      >
                        {ilce}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>

            {(seciliIl || seciliIlce) && (
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-purple-50 pt-4">
                <p className="text-sm font-medium text-purple-700">
                  <MapPin
                    size={15}
                    className="mr-1 inline"
                  />
                  {seciliIl}
                  {seciliIlce
                    ? ` / ${seciliIlce}`
                    : ""}{" "}
                  için sonuçlar gösteriliyor
                </p>

                <button
                  type="button"
                  onClick={() => {
                    setSeciliIl("");
                    setSeciliIlce("");
                  }}
                  className="text-sm font-bold text-purple-700 hover:underline"
                >
                  Konumu temizle
                </button>
              </div>
            )}
          </section>

          {/* HARİTA */}
          <section className="pt-8">
            <div className="flex flex-col items-center justify-between gap-4 rounded-3xl border border-purple-100 bg-white p-6 shadow-sm sm:flex-row">
              <div>
                <h2 className="text-xl font-black text-purple-800">
                  Haritadan İlan Keşfet
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Türkiye genelindeki ücretsiz ilanları
                  haritada incele.
                </p>
              </div>

              <HaritaModal ilanlar={gercekIlanlar} />
            </div>
          </section>

          {/* YENİ: ACİL İLANLAR */}
          <section
            id="acil-ilanlar"
            aria-labelledby="acil-ilanlar-baslik"
            className="scroll-mt-24 pt-14 sm:pt-20"
          >
            <div className="overflow-hidden rounded-[2rem] border border-orange-200 bg-gradient-to-br from-[#fff7ed] via-white to-[#faf5ff] p-5 shadow-[0_15px_50px_rgba(234,88,12,.06)] sm:p-8">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="inline-flex items-center gap-2 rounded-full bg-orange-100 px-3 py-1.5 text-xs font-black text-orange-700">
                    <Zap size={15} />
                    HIZLI PAYLAŞIM
                  </div>

                  <h2
                    id="acil-ilanlar-baslik"
                    className="mt-4 flex flex-wrap items-center gap-3 text-3xl font-black tracking-tight text-[#231334] sm:text-4xl"
                  >
                    <Flame
                      size={34}
                      className="text-orange-500"
                    />
                    Acil İlanlar
                    <span className="text-orange-500">
                      .
                    </span>
                  </h2>

                  <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base">
                    Bir an önce yeni sahibine ulaşması
                    gereken eşyalar burada. İlgilendiğin
                    ilanı incele ve hemen talep et.
                  </p>
                </div>

                <a
                  href="/ilan-ver"
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl bg-orange-500 px-5 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-orange-100 transition hover:bg-orange-600"
                >
                  <Plus size={19} />
                  Acil İlan Ver
                </a>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white px-4 py-2 text-xs font-bold text-orange-800">
                  <Clock3 size={15} />
                  Canlı geri sayım
                </span>

                <span className="inline-flex items-center gap-2 rounded-full border border-purple-100 bg-white px-4 py-2 text-xs font-bold text-purple-800">
                  <ShieldCheck size={15} />
                  Tamamen ücretsiz
                </span>

                <span className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white px-4 py-2 text-xs font-bold text-orange-800">
                  <Flame size={15} />
                  {acilIlanlar.length} aktif acil ilan
                </span>
              </div>

              {acilIlanlar.length > 0 ? (
                <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {acilIlanlar.map((ilan) => (
                    <AcilIlanKarti
                      key={ilan.id}
                      ilan={ilan}
                      simdi={simdi}
                    />
                  ))}
                </div>
              ) : (
                <div className="mt-8 rounded-3xl border border-dashed border-orange-200 bg-white/90 px-6 py-12 text-center">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-100 text-orange-600">
                    <Flame size={32} />
                  </div>

                  <h3 className="mt-5 text-xl font-black text-slate-900">
                    Şu anda aktif acil ilan bulunmuyor
                  </h3>

                  <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-500">
                    Acil paylaşmak istediğin bir eşyan
                    varsa ücretsiz ilan oluşturabilirsin.
                    Yeni acil ilanlar onaylandıktan sonra
                    burada görüntülenecek.
                  </p>

                  <a
                    href="/ilan-ver"
                    className="mt-6 inline-flex items-center gap-2 rounded-xl bg-orange-500 px-5 py-3 text-sm font-bold text-white transition hover:bg-orange-600"
                  >
                    <Plus size={18} />
                    Ücretsiz Acil İlan Oluştur
                  </a>
                </div>
              )}
            </div>
          </section>

          {/* KATEGORİLER */}
          <section
            className="pt-14 sm:pt-20"
            aria-labelledby="kategori-baslik"
          >
            <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[.22em] text-orange-500">
                  ARADIĞINI KOLAYCA BUL
                </p>

                <h2
                  id="kategori-baslik"
                  className="mt-2 text-3xl font-black tracking-[-.035em] text-[#231334] sm:text-4xl"
                >
                  Kategorilere göz at
                  <span className="text-orange-500">
                    .
                  </span>
                </h2>

                <p className="mt-2 text-sm text-slate-500 sm:text-base">
                  İhtiyacın olan eşyaya birkaç
                  dokunuşla ulaş.
                </p>
              </div>

              {kategori !== "Tümü" && (
                <button
                  type="button"
                  onClick={() =>
                    setKategori("Tümü")
                  }
                  className="rounded-full border border-purple-200 bg-white px-4 py-2 text-sm font-bold text-purple-700 transition hover:bg-purple-50"
                >
                  Tüm kategorileri göster
                </button>
              )}
            </div>

            <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-4 [scrollbar-width:thin]">
              {kategoriler.map((item) => {
                const ikonlar = {
                  Tümü: LayoutGrid,
                  Mobilya: Sofa,
                  Elektronik: Smartphone,
                  "Giyim & Aksesuar": Shirt,
                  "Bebek & Çocuk": Baby,
                  "Kitap & Kırtasiye": BookOpen,
                  "Ev & Mutfak": CookingPot,
                  "Spor & Outdoor": Dumbbell,
                  "Yapı & Tamirat": Wrench,
                  "Oyuncak & Oyun": Gamepad2,
                  "Bahçe & Bitki": Sprout,
                  "Evcil Hayvan Ürünleri":
                    PawPrint,
                  "Araç & Bisiklet": Bike,
                  Diğer: Package,
                };

                const Ikon =
                  ikonlar[
                    item as keyof typeof ikonlar
                  ] ?? Package;

                const secili = kategori === item;

                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() =>
                      setKategori(item)
                    }
                    aria-pressed={secili}
                    className={`group flex shrink-0 snap-start items-center gap-3 rounded-2xl border px-4 py-3.5 text-sm font-bold shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
                      secili
                        ? "border-purple-700 bg-purple-700 text-white shadow-purple-200"
                        : "border-purple-100 bg-white text-slate-700 hover:border-purple-300 hover:text-purple-700"
                    }`}
                  >
                    <span
                      className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                        secili
                          ? "bg-white/15"
                          : "bg-purple-50 text-purple-700"
                      }`}
                    >
                      <Ikon
                        size={19}
                        strokeWidth={1.9}
                      />
                    </span>

                    <span className="whitespace-nowrap">
                      {item}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <ReklamBanner konum="ust" />

          {/* NORMAL İLANLAR */}
          <section
            id="ilanlar"
            className="scroll-mt-24 pt-12 sm:pt-16"
            aria-labelledby="ilanlar-baslik"
          >
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[.22em] text-orange-500">
                  YENİ BİR HİKÂYEYE YER AÇ
                </p>

                <h2
                  id="ilanlar-baslik"
                  className="mt-2 text-3xl font-black tracking-[-.035em] text-[#231334] sm:text-4xl"
                >
                  Paylaşılmayı bekleyenler
                  <span className="text-orange-500">
                    .
                  </span>
                </h2>

                <p className="mt-2 text-sm text-slate-500 sm:text-base">
                  Gerçek kişilerden, tamamen ücretsiz
                  paylaşımlar.
                </p>
              </div>

              <div className="flex items-center gap-2 rounded-full border border-purple-100 bg-white px-4 py-2.5 shadow-sm">
                <span className="h-2 w-2 rounded-full bg-orange-400" />

                <span className="text-sm font-extrabold text-purple-800">
                  {filtrelenmisIlanlar.length} ilan
                </span>
              </div>
            </div>

            <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-purple-100 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-purple-800">
                <SlidersHorizontal size={18} />
                <span>{filtrelenmisIlanlar.length} sonuç bulundu</span>
                {(arama || kategori !== "Tümü" || seciliIl || seciliIlce || siralama !== "yeni") && (
                  <button type="button" onClick={filtreleriTemizle}
                    className="ml-2 inline-flex items-center gap-1 rounded-lg bg-purple-50 px-3 py-1.5 text-xs font-bold text-purple-700 hover:bg-purple-100">
                    <X size={14} /> Filtreleri temizle
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                <select aria-label="Kategori filtrele" value={kategori} onChange={(e) => setKategori(e.target.value)}
                  className="min-w-0 flex-1 rounded-xl border border-purple-100 bg-[#f8f5ff] px-3 py-2.5 text-sm font-semibold text-slate-800 sm:flex-none">
                  {kategoriler.map((item) => <option key={item} value={item}>{item === "Tümü" ? "Tüm kategoriler" : item}</option>)}
                </select>
                <select aria-label="İlanları sırala" value={siralama} onChange={(e) => setSiralama(e.target.value as "yeni" | "eski" | "az")}
                  className="min-w-0 flex-1 rounded-xl border border-purple-100 bg-[#f8f5ff] px-3 py-2.5 text-sm font-semibold text-slate-800 sm:flex-none">
                  <option value="yeni">En yeni</option>
                  <option value="eski">En eski</option>
                  <option value="az">Ada göre (A-Z)</option>
                </select>
              </div>
            </div>

            {filtrelenmisIlanlar.length === 0 ? (
              <div className="rounded-[2rem] border border-purple-100 bg-white px-6 py-16 text-center shadow-[0_18px_50px_rgba(44,21,83,.05)]">
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-purple-100 to-orange-100 text-4xl">
                  📦
                </div>

                <h3 className="mt-6 text-xl font-black text-slate-900">
                  Henüz eşleşen bir ilan yok
                </h3>

                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                  Başka bir kategori veya konum
                  seçerek yeni paylaşımları
                  keşfedebilirsin.
                </p>

                <button
                  type="button"
                  onClick={filtreleriTemizle}
                  className="mt-6 rounded-2xl bg-purple-700 px-6 py-3 text-sm font-extrabold text-white transition hover:bg-purple-800"
                >
                  Tüm ilanları göster
                </button>
              </div>
            ) : (
              <div
                className={`grid gap-6 ${
                  filtrelenmisIlanlar.length === 1
                    ? "mx-auto max-w-[410px] grid-cols-1"
                    : filtrelenmisIlanlar.length === 2
                    ? "mx-auto max-w-[850px] grid-cols-1 sm:grid-cols-2"
                    : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
                }`}
              >
                {filtrelenmisIlanlar.map(
                  (ilan, index) => {
                    const acil = ilanAcilMi(
                      ilan,
                      simdi
                    );

                    return (
                      <div key={ilan.id} className="contents">
                      <article
                        key={ilan.id}
                        className="group flex h-full flex-col overflow-hidden rounded-[1.6rem] border border-purple-100/80 bg-white shadow-[0_8px_28px_rgba(41,21,79,.05)] transition-all duration-300 hover:-translate-y-1.5 hover:border-purple-200 hover:shadow-[0_22px_55px_rgba(64,28,120,.13)]"
                      >
                        <a
                          href={`/ilan/${ilan.id}`}
                          aria-label={`${ilan.baslik} ilanını incele`}
                          className="relative flex h-64 items-center justify-center overflow-hidden bg-gradient-to-br from-[#f6f0ff] via-[#fbf9ff] to-[#fff1e7]"
                        >
                          {ilan.fotograf_url ? (
                            <img
                              src={ilan.fotograf_url}
                              alt={ilan.baslik}
                              loading="lazy"
                              className="h-full w-full object-contain p-3 transition-transform duration-500 group-hover:scale-105"
                            />
                          ) : (
                            <span className="text-7xl transition-transform duration-500 group-hover:scale-110">
                              {ilan.emoji}
                            </span>
                          )}

                          <span
                            className={`absolute left-4 top-4 rounded-full px-3 py-1.5 text-[10px] font-black uppercase tracking-wider shadow-sm ${
                              acil
                                ? "bg-orange-600 text-white"
                                : "border border-white/80 bg-white/95 text-purple-800"
                            }`}
                          >
                            {acil
                              ? "🚨 ACİL • ÜCRETSİZ"
                              : "🟠 ÜCRETSİZ"}
                          </span>

                          <span className="absolute bottom-4 right-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-purple-700 shadow-md transition group-hover:bg-purple-700 group-hover:text-white">
                            <ArrowRight size={17} />
                          </span>
                        </a>

                        <div className="flex flex-1 flex-col p-6">
                          <p className="text-[11px] font-extrabold uppercase tracking-[.12em] text-purple-600">
                            {ilan.kategori ||
                              "Paylaşım"}
                          </p>

                          <h3 className="mt-2 line-clamp-2 min-h-[3.25rem] text-xl font-black leading-snug tracking-tight text-slate-900">
                            {ilan.baslik}
                          </h3>

                          <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-slate-500">
                            {ilan.aciklama ||
                              "Bu eşya ücretsiz olarak paylaşılıyor."}
                          </p>

                          {acil && (
                            <p className="mt-3 inline-flex items-center gap-2 text-xs font-bold text-orange-700">
                              <Clock3 size={15} />
                              Acil paylaşım
                            </p>
                          )}

                          <div className="mt-auto border-t border-slate-100 pt-4">
                            <p className="flex items-center gap-2 text-xs font-medium text-slate-500">
                              <MapPin
                                size={15}
                                className="shrink-0 text-orange-500"
                              />

                              <span className="truncate">
                                {ilan.konum ||
                                  "Konum belirtilmedi"}
                              </span>
                            </p>

                            <a
                              href={`/ilan/${ilan.id}`}
                              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#32135f] px-4 py-3 text-sm font-extrabold text-white transition hover:bg-purple-700"
                            >
                              Paylaşımı incele
                              <ArrowRight
                                size={16}
                              />
                            </a>
                          </div>
                        </div>
                      </article>
                      {(index + 1) % 4 === 0 && (
                        <ReklamKarti sira={Math.floor(index / 4)} />
                      )}
                      </div>
                    );
                  }
                )}
              </div>
            )}
          </section>

          <ReklamBanner konum="alt" />

          {/* NASIL ÇALIŞIR */}
          <section
            className="pt-20 sm:pt-24"
            aria-labelledby="nasil-calisir-baslik"
          >
            <div className="overflow-hidden rounded-[2rem] border border-purple-100 bg-white p-6 shadow-[0_18px_60px_rgba(53,20,100,.06)] sm:p-10">
              <div className="text-center">
                <p className="text-xs font-extrabold uppercase tracking-[.2em] text-orange-500">
                  KOLAY, ÜCRETSİZ, ANLAMLI
                </p>

                <h2
                  id="nasil-calisir-baslik"
                  className="mt-3 text-3xl font-black tracking-tight text-[#231334] sm:text-4xl"
                >
                  Paylaşmak bu kadar kolay
                  <span className="text-orange-500">
                    .
                  </span>
                </h2>

                <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-500 sm:text-base">
                  Kullanmadığın bir eşya, başka birinin
                  ihtiyacını karşılayabilir.
                </p>
              </div>

              <div className="mt-10 grid gap-5 md:grid-cols-3">
                <div className="rounded-3xl border border-purple-100 bg-[#faf7ff] p-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-700 text-white">
                    <Plus size={24} />
                  </div>

                  <p className="mt-5 text-xs font-black tracking-widest text-orange-500">
                    01 / PAYLAŞ
                  </p>

                  <h3 className="mt-2 text-lg font-black text-slate-900">
                    İlanını oluştur
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    Kullanmadığın eşyanın fotoğrafını
                    ve açıklamasını ekle.
                  </p>
                </div>

                <div className="rounded-3xl border border-purple-100 bg-[#faf7ff] p-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-700 text-white">
                    <Mail size={23} />
                  </div>

                  <p className="mt-5 text-xs font-black tracking-widest text-orange-500">
                    02 / İLETİŞİM
                  </p>

                  <h3 className="mt-2 text-lg font-black text-slate-900">
                    Mesajlaş
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    İlgilenen kişilerle platform
                    üzerinden iletişim kur.
                  </p>
                </div>

                <div className="rounded-3xl border border-purple-100 bg-[#faf7ff] p-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-700 text-white">
                    <Heart size={23} />
                  </div>

                  <p className="mt-5 text-xs font-black tracking-widest text-orange-500">
                    03 / İYİLİK
                  </p>

                  <h3 className="mt-2 text-lg font-black text-slate-900">
                    İyiliği çoğalt
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    Teslimat detaylarını karşılıklı
                    belirleyerek eşyanı paylaş.
                  </p>
                </div>
              </div>

              <div className="mt-8 text-center">
                <a
                  href="/ilan-ver"
                  className="inline-flex items-center gap-2 rounded-2xl bg-orange-500 px-6 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-orange-100 transition hover:bg-orange-600"
                >
                  <Plus size={18} />
                  Hemen ücretsiz ilan ver
                  <ArrowRight size={17} />
                </a>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* ALT BİLGİ */}
      <UygulamayiIndir />
      <footer className="border-t border-purple-100 bg-white px-4 py-9">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
          <div>
            <p className="text-lg font-black text-purple-800">
              Paylaş Gitsin
              <span className="text-orange-500">
                .
              </span>
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Kullanmadığını paylaş, iyiliği çoğalt.
            </p>
          </div>

          <p className="text-xs text-slate-400">
            Ücretsiz paylaşım, daha güçlü bir topluluk.
          </p>
        </div>
        <div className="mx-auto mt-6 flex max-w-7xl flex-wrap justify-center gap-x-6 gap-y-3 border-t border-purple-100 pt-5 text-xs font-semibold text-purple-700">
    <a href="/destek">Destek ve İletişim</a>
    <a href="/hukuki/2026-12-05/kullanici-sozlesmesi">Kullanıcı Sözleşmesi</a>
    <a href="/hukuki/2026-12-05/gizlilik-politikasi">Gizlilik Politikası</a>
    <a href="/hukuki/2026-12-05/kvkk">KVKK Aydınlatma Metni</a>
  </div>
</footer>
    </main>
  );
}
