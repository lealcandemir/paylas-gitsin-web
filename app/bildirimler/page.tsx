
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bell,
  BellRing,
  Heart,
  MessageCircle,
  CheckCircle2,
  XCircle,
  PackageCheck,
  Gift,
  ClipboardList,
  ShieldCheck,
  AlertCircle,
  LoaderCircle,
  CheckCheck,
  ArrowLeft,
  ArrowUpRight,
  Inbox,
  RefreshCw,
  Clock3,
  type LucideIcon,
} from "lucide-react";
import { supabase } from "@/lib/supabase";

type BildirimTuru =
  | "mesaj"
  | "favori"
  | "ilan_reddedildi"
  | "ilan_onaylandi"
  | "talep_geldi"
  | "talep_kabul_edildi"
  | "talep_reddedildi"
  | "teslimat_tamamlandi";

type Bildirim = {
  id: number;
  tur: BildirimTuru;
  baslik: string;
  icerik: string | null;
  ilan_id: number | null;
  gonderen_id: string | null;
  okundu: boolean;
  olusturulma_tarihi: string;
};

type BildirimGorunumu = {
  ikon: LucideIcon;
  ikonRengi: string;
  ikonZemini: string;
  kategori: string;
};

const bildirimGorunumleri: Record<
  BildirimTuru,
  BildirimGorunumu
> = {
  mesaj: {
    ikon: MessageCircle,
    ikonRengi: "text-violet-700",
    ikonZemini: "bg-violet-100",
    kategori: "Mesaj",
  },
  favori: {
    ikon: Heart,
    ikonRengi: "text-rose-600",
    ikonZemini: "bg-rose-100",
    kategori: "Favori",
  },
  ilan_reddedildi: {
    ikon: XCircle,
    ikonRengi: "text-rose-600",
    ikonZemini: "bg-rose-100",
    kategori: "İlan yönetimi",
  },
  ilan_onaylandi: {
    ikon: ShieldCheck,
    ikonRengi: "text-emerald-700",
    ikonZemini: "bg-emerald-100",
    kategori: "İlan yönetimi",
  },
  talep_geldi: {
    ikon: ClipboardList,
    ikonRengi: "text-orange-600",
    ikonZemini: "bg-orange-100",
    kategori: "Yeni talep",
  },
  talep_kabul_edildi: {
    ikon: Gift,
    ikonRengi: "text-emerald-700",
    ikonZemini: "bg-emerald-100",
    kategori: "Talep kabul edildi",
  },
  talep_reddedildi: {
    ikon: XCircle,
    ikonRengi: "text-rose-600",
    ikonZemini: "bg-rose-100",
    kategori: "Talep sonucu",
  },
  teslimat_tamamlandi: {
    ikon: PackageCheck,
    ikonRengi: "text-violet-700",
    ikonZemini: "bg-violet-100",
    kategori: "Teslimat",
  },
};

function gorunumuGetir(tur: string): BildirimGorunumu {
  return (
    bildirimGorunumleri[tur as BildirimTuru] ?? {
      ikon: Bell,
      ikonRengi: "text-slate-700",
      ikonZemini: "bg-slate-100",
      kategori: "Bildirim",
    }
  );
}

function hedefiGetir(bildirim: Bildirim): string {
  switch (bildirim.tur) {
    case "mesaj":
      return "/mesajlar";

    case "talep_geldi":
      return "/ilanlarim";

    case "ilan_reddedildi":
    case "ilan_onaylandi":
      return "/ilanlarim";

    case "talep_kabul_edildi":
    case "talep_reddedildi":
    case "teslimat_tamamlandi":
      return bildirim.ilan_id
        ? `/taleplerim?ilan=${bildirim.ilan_id}`
        : "/taleplerim";

    case "favori":
      return bildirim.ilan_id
        ? `/ilan/${bildirim.ilan_id}`
        : "/";

    default:
      return "/";
  }
}

function tarihFormatla(tarih: string): string {
  const deger = new Date(tarih);

  if (Number.isNaN(deger.getTime())) {
    return "Tarih bilinmiyor";
  }

  return deger.toLocaleString("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function BildirimlerPage() {
  const router = useRouter();

  const [bildirimler, setBildirimler] = useState<Bildirim[]>(
    []
  );

  const [kullaniciId, setKullaniciId] = useState<
    string | null
  >(null);

  const [yukleniyor, setYukleniyor] = useState(true);
  const [yenileniyor, setYenileniyor] = useState(false);
  const [tumunuIsliyor, setTumunuIsliyor] = useState(false);
  const [islenenId, setIslenenId] = useState<number | null>(
    null
  );

  const [hata, setHata] = useState("");
  const [basari, setBasari] = useState("");

  const bildirimleriGetir = useCallback(
    async (ilkYukleme = false) => {
      if (ilkYukleme) {
        setYukleniyor(true);
      } else {
        setYenileniyor(true);
      }

      setHata("");

      try {
        const {
          data: { user },
          error: authHatasi,
        } = await supabase.auth.getUser();

        if (!user) {
          setKullaniciId(null);
          setBildirimler([]);
          window.location.replace("/giris?next=%2Fbildirimler");
          return;
        }

        if (authHatasi) throw authHatasi;

        setKullaniciId(user.id);

        const { data, error } = await supabase
          .from("bildirimler")
          .select(
            "id, tur, baslik, icerik, ilan_id, gonderen_id, okundu, olusturulma_tarihi"
          )
          .eq("kullanici_id", user.id)
          .order("olusturulma_tarihi", {
            ascending: false,
          });

        if (error) throw error;

        setBildirimler((data ?? []) as Bildirim[]);
      } catch (err) {
        console.error("Bildirimler yüklenemedi:", err);

        setHata(
          err instanceof Error
            ? err.message
            : "Bildirimler yüklenemedi."
        );
      } finally {
        setYukleniyor(false);
        setYenileniyor(false);
      }
    },
    []
  );

  useEffect(() => {
    void bildirimleriGetir(true);
  }, [bildirimleriGetir]);

  async function bildirimeTikla(bildirim: Bildirim) {
    if (islenenId !== null || tumunuIsliyor) return;

    setHata("");
    setBasari("");

    if (!bildirim.okundu) {
      setIslenenId(bildirim.id);

      try {
        if (!kullaniciId) {
          throw new Error("Oturum bulunamadı.");
        }

        const { data, error } = await supabase
          .from("bildirimler")
          .update({ okundu: true })
          .eq("id", bildirim.id)
          .eq("kullanici_id", kullaniciId)
          .select("id");

        if (error) throw error;

        if (!data || data.length === 0) {
          throw new Error(
            "Bildirim güncellenemedi. Lütfen tekrar dene."
          );
        }

        setBildirimler((onceki) =>
          onceki.map((item) =>
            item.id === bildirim.id
              ? { ...item, okundu: true }
              : item
          )
        );
      } catch (err) {
        setHata(
          err instanceof Error
            ? err.message
            : "Bildirim güncellenemedi."
        );

        setIslenenId(null);
        return;
      }

      setIslenenId(null);
    }

    router.push(hedefiGetir(bildirim));
  }

  async function tumunuOkunduYap() {
    if (
      !kullaniciId ||
      tumunuIsliyor ||
      okunmamisSayisi === 0
    ) {
      return;
    }

    setTumunuIsliyor(true);
    setHata("");
    setBasari("");

    try {
      const { error } = await supabase
        .from("bildirimler")
        .update({ okundu: true })
        .eq("kullanici_id", kullaniciId)
        .eq("okundu", false);

      if (error) throw error;

      setBildirimler((onceki) =>
        onceki.map((item) => ({
          ...item,
          okundu: true,
        }))
      );

      setBasari(
        "Tüm bildirimlerin okundu olarak işaretlendi."
      );
    } catch (err) {
      setHata(
        err instanceof Error
          ? err.message
          : "Bildirimler güncellenemedi."
      );
    } finally {
      setTumunuIsliyor(false);
    }
  }

  const okunmamisSayisi = bildirimler.filter(
    (bildirim) => !bildirim.okundu
  ).length;

  const okunmusSayisi =
    bildirimler.length - okunmamisSayisi;

  const yeniBildirimler = bildirimler.filter(
    (bildirim) => !bildirim.okundu
  );

  const eskiBildirimler = bildirimler.filter(
    (bildirim) => bildirim.okundu
  );

  function bildirimKarti(bildirim: Bildirim) {
    const gorunum = gorunumuGetir(bildirim.tur);
    const Ikon = gorunum.ikon;
    const isleniyor = islenenId === bildirim.id;

    return (
      <button
        key={bildirim.id}
        type="button"
        onClick={() => void bildirimeTikla(bildirim)}
        disabled={islenenId !== null || tumunuIsliyor}
        className={`group flex w-full items-start gap-4 rounded-2xl border p-4 text-left shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md disabled:cursor-wait disabled:opacity-70 sm:p-5 ${
          bildirim.okundu
            ? "border-slate-100 bg-white"
            : "border-violet-200 bg-violet-50/70"
        }`}
      >
        <span
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${gorunum.ikonZemini} ${gorunum.ikonRengi}`}
        >
          {isleniyor ? (
            <LoaderCircle
              size={22}
              className="animate-spin"
            />
          ) : (
            <Ikon size={22} strokeWidth={2} />
          )}
        </span>

        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-violet-700">
              {gorunum.kategori}
            </span>

            {!bildirim.okundu && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-100 px-2.5 py-1 text-[11px] font-bold text-orange-700">
                <span className="h-1.5 w-1.5 rounded-full bg-orange-500" />
                Yeni
              </span>
            )}
          </span>

          <span className="mt-2 block break-words text-sm font-extrabold leading-6 text-slate-900 sm:text-base">
            {bildirim.baslik}
          </span>

          {bildirim.icerik && (
            <span className="mt-1.5 block whitespace-pre-wrap break-words text-sm leading-6 text-slate-600">
              {bildirim.icerik}
            </span>
          )}

          <span className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
              <Clock3 size={14} />
              {tarihFormatla(
                bildirim.olusturulma_tarihi
              )}
            </span>

            <span className="inline-flex items-center gap-1 text-xs font-bold text-violet-700 transition group-hover:gap-2">
              Görüntüle
              <ArrowUpRight size={15} />
            </span>
          </span>
        </span>
      </button>
    );
  }

  if (!kullaniciId) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#FAF7FF] px-4">
        <div className="text-center text-violet-700">
          <p className="font-semibold">Oturum kontrol ediliyor...</p>
          {hata && <p className="mt-3 text-sm text-rose-700">{hata}</p>}
          {hata && <Link className="mt-3 inline-block underline" href="/giris?next=%2Fbildirimler">Giriş yap</Link>}
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#FAF7FF] px-4 pb-20 pt-8 text-slate-900 sm:px-6 sm:pt-12">
      <div className="mx-auto max-w-4xl">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-violet-700 transition hover:text-violet-900"
        >
          <ArrowLeft size={17} />
          Ana sayfaya dön
        </Link>

        <div className="mt-8 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-violet-100 text-violet-700">
              <BellRing size={30} />

              {okunmamisSayisi > 0 && (
                <span className="absolute -right-1 -top-1 flex h-6 min-w-6 items-center justify-center rounded-full border-2 border-[#FAF7FF] bg-orange-500 px-1 text-[11px] font-extrabold text-white">
                  {okunmamisSayisi > 99
                    ? "99+"
                    : okunmamisSayisi}
                </span>
              )}
            </div>

            <div>
              <p className="text-xs font-extrabold uppercase tracking-widest text-violet-600">
                Paylaş Gitsin
              </p>

              <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
                Bildirimlerim
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Paylaşımlarınla ilgili gelişmeleri
                buradan takip edebilirsin.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void bildirimleriGetir()}
            disabled={yukleniyor || yenileniyor}
            className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-violet-200 bg-white px-4 py-3 text-sm font-bold text-violet-700 transition hover:bg-violet-50 disabled:opacity-50"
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

        {!yukleniyor && kullaniciId && (
          <div className="mt-8 grid grid-cols-3 gap-3">
            {[
              {
                ad: "Toplam",
                deger: bildirimler.length,
                ikon: Inbox,
                renk: "text-violet-700",
                zemin: "bg-violet-100",
              },
              {
                ad: "Okunmamış",
                deger: okunmamisSayisi,
                ikon: BellRing,
                renk: "text-orange-700",
                zemin: "bg-orange-100",
              },
              {
                ad: "Okunmuş",
                deger: okunmusSayisi,
                ikon: CheckCheck,
                renk: "text-emerald-700",
                zemin: "bg-emerald-100",
              },
            ].map((kart) => {
              const KartIkon = kart.ikon;

              return (
                <div
                  key={kart.ad}
                  className="rounded-2xl border border-slate-100 bg-white p-3 shadow-sm sm:p-5"
                >
                  <span
                    className={`flex h-9 w-9 items-center justify-center rounded-xl ${kart.zemin} ${kart.renk}`}
                  >
                    <KartIkon size={18} />
                  </span>

                  <p className="mt-4 text-2xl font-extrabold text-slate-950 sm:text-3xl">
                    {kart.deger}
                  </p>

                  <p className="mt-1 text-xs font-medium text-slate-500 sm:text-sm">
                    {kart.ad}
                  </p>
                </div>
              );
            })}
          </div>
        )}

        {!yukleniyor &&
          kullaniciId &&
          okunmamisSayisi > 0 && (
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => void tumunuOkunduYap()}
                disabled={tumunuIsliyor}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-violet-800 disabled:opacity-50"
              >
                {tumunuIsliyor ? (
                  <LoaderCircle
                    size={18}
                    className="animate-spin"
                  />
                ) : (
                  <CheckCheck size={18} />
                )}
                Tümünü okundu işaretle
              </button>
            </div>
          )}

        {hata && (
          <div
            role="alert"
            className="mt-6 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
          >
            <AlertCircle
              size={20}
              className="shrink-0"
            />

            <span className="flex-1">{hata}</span>

            {!kullaniciId && (
              <Link
                href="/giris"
                className="shrink-0 font-bold underline"
              >
                Giriş yap
              </Link>
            )}
          </div>
        )}

        {basari && (
          <div
            role="status"
            className="mt-6 flex items-start gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800"
          >
            <CheckCircle2
              size={19}
              className="shrink-0"
            />
            {basari}
          </div>
        )}

        {yukleniyor && (
          <div
            role="status"
            className="mt-8 flex items-center justify-center gap-3 rounded-2xl border border-violet-100 bg-white px-6 py-16 text-sm font-medium text-violet-700 shadow-sm"
          >
            <LoaderCircle
              size={22}
              className="animate-spin"
            />
            Bildirimler yükleniyor...
          </div>
        )}

        {!yukleniyor &&
          kullaniciId &&
          bildirimler.length === 0 &&
          !hata && (
            <div className="mt-8 rounded-3xl border border-dashed border-violet-200 bg-white px-6 py-16 text-center shadow-sm">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-violet-50 text-violet-400">
                <Bell size={36} />
              </div>

              <h2 className="mt-5 text-xl font-extrabold text-slate-900">
                Henüz bildirimin bulunmuyor
              </h2>

              <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-500">
                Yeni mesajlar, favoriler, eşya
                talepleri ve teslimat gelişmeleri
                burada görüntülenecek.
              </p>

              <Link
                href="/"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-violet-700 px-5 py-3 text-sm font-bold text-white hover:bg-violet-800"
              >
                Paylaşımları keşfet
                <ArrowUpRight size={17} />
              </Link>
            </div>
          )}

        {!yukleniyor &&
          kullaniciId &&
          bildirimler.length > 0 && (
            <div className="mt-8 space-y-9">
              {yeniBildirimler.length > 0 && (
                <section>
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
                      <BellRing
                        size={19}
                        className="text-orange-500"
                      />
                      Yeni bildirimler
                    </h2>

                    <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-bold text-orange-700">
                      {yeniBildirimler.length}
                    </span>
                  </div>

                  <div className="space-y-3">
                    {yeniBildirimler.map(bildirimKarti)}
                  </div>
                </section>
              )}

              {eskiBildirimler.length > 0 && (
                <section>
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
                      <CheckCheck
                        size={19}
                        className="text-violet-600"
                      />
                      Önceki bildirimler
                    </h2>

                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">
                      {eskiBildirimler.length}
                    </span>
                  </div>

                  <div className="space-y-3">
                    {eskiBildirimler.map(bildirimKarti)}
                  </div>
                </section>
              )}
            </div>
          )}
      </div>
    </main>
  );
}
