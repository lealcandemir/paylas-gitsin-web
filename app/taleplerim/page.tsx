
"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  ClipboardList,
  Clock3,
  CheckCircle2,
  XCircle,
  PackageCheck,
  LoaderCircle,
  AlertCircle,
  RefreshCw,
  Inbox,
  MapPin,
  CalendarDays,
  Gift,
} from "lucide-react";
import { supabase } from "@/lib/supabase";

type TalepDurumu =
  | "bekliyor"
  | "kabul_edildi"
  | "reddedildi"
  | "iptal_edildi"
  | "tamamlandi";

type Talep = {
  id: number;
  ilan_id: number;
  durum: TalepDurumu;
  created_at: string;
  ilan?: {
    baslik: string;
    fotograf_url: string | null;
    il: string | null;
    sehir: string | null;
    ilce: string | null;
    durum: string;
    kullanici_id: string;
  } | null;
};

const durumlar = {
  bekliyor: {
    ad: "Yanıt bekleniyor",
    aciklama: "İlan sahibi talebini değerlendiriyor.",
    ikon: Clock3,
    renk: "text-amber-700",
    zemin: "bg-amber-50",
    cerceve: "border-amber-200",
  },
  kabul_edildi: {
    ad: "Talebin kabul edildi",
    aciklama: "Eşya sana ayrıldı. Teslimat için ilan sahibiyle iletişime geçebilirsin.",
    ikon: CheckCircle2,
    renk: "text-emerald-700",
    zemin: "bg-emerald-50",
    cerceve: "border-emerald-200",
  },
  reddedildi: {
    ad: "Talebin reddedildi",
    aciklama: "İlan sahibi bu talebini kabul etmedi.",
    ikon: XCircle,
    renk: "text-rose-700",
    zemin: "bg-rose-50",
    cerceve: "border-rose-200",
  },
  iptal_edildi: {
    ad: "Talep iptal edildi",
    aciklama: "Bu talep iptal edilmiş.",
    ikon: XCircle,
    renk: "text-slate-600",
    zemin: "bg-slate-100",
    cerceve: "border-slate-200",
  },
  tamamlandi: {
    ad: "Teslimat tamamlandı",
    aciklama: "Bu paylaşım başarıyla tamamlandı.",
    ikon: PackageCheck,
    renk: "text-violet-700",
    zemin: "bg-violet-50",
    cerceve: "border-violet-200",
  },
};

type Filtre = "tumu" | TalepDurumu;

function TaleplerimIcerik() {
  const searchParams = useSearchParams();
  const vurgulananIlan = searchParams.get("ilan");

  const [talepler, setTalepler] = useState<Talep[]>([]);
  const [filtre, setFiltre] = useState<Filtre>("tumu");
  const [yukleniyor, setYukleniyor] = useState(true);
  const [yenileniyor, setYenileniyor] = useState(false);
  const [hata, setHata] = useState("");

  const talepleriGetir = useCallback(async (ilk = false) => {
    if (ilk) setYukleniyor(true);
    else setYenileniyor(true);

    setHata("");

    try {
      const {
        data: { user },
        error: authHatasi,
      } = await supabase.auth.getUser();

      if (authHatasi) throw authHatasi;

      if (!user) {
        window.location.assign("/giris");
        return;
      }

      const { data, error } = await supabase
        .from("ilan_talepleri")
        .select("id, ilan_id, durum, created_at")
        .eq("talep_eden_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;

      const kayitlar = data ?? [];

      const ilanIds = [...new Set(kayitlar.map((t) => t.ilan_id))];

      const { data: ilanlar, error: ilanHatasi } =
        ilanIds.length > 0
          ? await supabase
              .from("ilanlar")
              .select(
                "id, baslik, fotograf_url, il, sehir, ilce, durum, kullanici_id"
              )
              .in("id", ilanIds)
          : { data: [], error: null };

      if (ilanHatasi) {
        console.error("İlan bilgileri:", ilanHatasi.message);
      }

      const ilanHaritasi = new Map(
        (ilanlar ?? []).map((ilan) => [
          Number(ilan.id),
          ilan,
        ])
      );

      const sonuc: Talep[] = kayitlar.map((talep) => ({
        id: talep.id,
        ilan_id: talep.ilan_id,
        durum: talep.durum as TalepDurumu,
        created_at: talep.created_at,
        ilan: ilanHaritasi.get(Number(talep.ilan_id)) ?? null,
      }));

      setTalepler(sonuc);
    } catch (err) {
      setHata(
        err instanceof Error
          ? err.message
          : "Taleplerin yüklenemedi."
      );
    } finally {
      setYukleniyor(false);
      setYenileniyor(false);
    }
  }, []);

  useEffect(() => {
    void talepleriGetir(true);
  }, [talepleriGetir]);

  const filtreler: { id: Filtre; ad: string }[] = [
    { id: "tumu", ad: "Tümü" },
    { id: "bekliyor", ad: "Bekleyen" },
    { id: "kabul_edildi", ad: "Kabul edilen" },
    { id: "reddedildi", ad: "Reddedilen" },
    { id: "tamamlandi", ad: "Tamamlanan" },
    { id: "iptal_edildi", ad: "İptal edilen" },
  ];

  const gosterilen = talepler.filter(
    (talep) => filtre === "tumu" || talep.durum === filtre
  );

  return (
    <main className="min-h-screen bg-[#FAF7FF] px-4 pb-20 pt-8 text-slate-900 sm:px-6 sm:pt-12">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-violet-700"
        >
          <ArrowLeft size={17} />
          Ana sayfaya dön
        </Link>

        <div className="mt-8 flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-violet-100 text-violet-700">
            <ClipboardList size={30} />
          </div>
          <div>
            <p className="text-xs font-extrabold uppercase tracking-widest text-violet-600">
              Paylaş Gitsin
            </p>
            <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">
              Talep Geçmişim
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              İstediğin eşyaların durumlarını takip et.
            </p>
          </div>
        </div>

        {!yukleniyor && !hata && (
          <div className="mt-8 grid grid-cols-3 gap-3">
            {[
              {
                ad: "Toplam talep",
                deger: talepler.length,
                ikon: ClipboardList,
              },
              {
                ad: "Bekleyen",
                deger: talepler.filter(
                  (t) => t.durum === "bekliyor"
                ).length,
                ikon: Clock3,
              },
              {
                ad: "Tamamlanan",
                deger: talepler.filter(
                  (t) => t.durum === "tamamlandi"
                ).length,
                ikon: PackageCheck,
              },
            ].map((kart) => {
              const Ikon = kart.ikon;
              return (
                <div
                  key={kart.ad}
                  className="rounded-2xl border border-violet-100 bg-white p-4 shadow-sm"
                >
                  <Ikon size={20} className="text-violet-600" />
                  <p className="mt-3 text-2xl font-extrabold">
                    {kart.deger}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {kart.ad}
                  </p>
                </div>
              );
            })}
          </div>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-extrabold">
            Gönderdiğim Talepler
          </h2>
          <button
            type="button"
            onClick={() => void talepleriGetir()}
            disabled={yukleniyor || yenileniyor}
            className="inline-flex items-center gap-2 rounded-xl border border-violet-200 bg-white px-4 py-2.5 text-sm font-bold text-violet-700 hover:bg-violet-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={yenileniyor ? "animate-spin" : ""}
            />
            Yenile
          </button>
        </div>

        <div className="mt-4 flex gap-2 overflow-x-auto pb-3">
          {filtreler.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFiltre(item.id)}
              className={`shrink-0 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                filtre === item.id
                  ? "bg-violet-700 text-white"
                  : "border border-violet-100 bg-white text-slate-600 hover:bg-violet-50"
              }`}
            >
              {item.ad}
            </button>
          ))}
        </div>

        {hata && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
          >
            <AlertCircle size={20} />
            {hata}
          </div>
        )}

        {yukleniyor ? (
          <div className="mt-6 flex items-center justify-center gap-3 rounded-2xl bg-white p-12 text-violet-700">
            <LoaderCircle size={22} className="animate-spin" />
            Taleplerin yükleniyor...
          </div>
        ) : gosterilen.length === 0 && !hata ? (
          <div className="mt-6 rounded-3xl border border-dashed border-violet-200 bg-white px-6 py-16 text-center">
            <Inbox size={36} className="mx-auto text-violet-300" />
            <h3 className="mt-4 text-lg font-extrabold">
              {talepler.length === 0
                ? "Henüz eşya talebin yok"
                : "Bu durumda talep bulunamadı"}
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              Eşya taleplerin burada listelenecek.
            </p>
            <Link
              href="/"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-violet-700 px-5 py-3 text-sm font-bold text-white"
            >
              <Gift size={17} />
              Eşyaları keşfet
            </Link>
          </div>
        ) : (
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {gosterilen.map((talep) => {
              const durum = durumlar[talep.durum];
              const DurumIkon = durum.ikon;
              const konum = talep.ilan
                ? [
                    talep.ilan.il || talep.ilan.sehir,
                    talep.ilan.ilce,
                  ]
                    .filter(Boolean)
                    .join(", ")
                : "";

              return (
                <article
                  key={talep.id}
                  id={`ilan-${talep.ilan_id}`}
                  className={`overflow-hidden rounded-3xl border bg-white shadow-sm ${
                    vurgulananIlan === String(talep.ilan_id)
                      ? "border-orange-400 ring-2 ring-orange-100"
                      : "border-violet-100"
                  }`}
                >
                  <div className="flex gap-4 p-5">
                    <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-violet-50">
                      {talep.ilan?.fotograf_url ? (
                        <img
                          src={talep.ilan.fotograf_url}
                          alt={talep.ilan.baslik}
                          className="h-full w-full object-contain"
                        />
                      ) : (
                        <Gift
                          size={34}
                          className="text-violet-300"
                        />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-violet-600">
                        Talep #{talep.id}
                      </p>
                      <h3 className="mt-1 line-clamp-2 text-base font-extrabold text-slate-900">
                        {talep.ilan?.baslik ||
                          `İlan #${talep.ilan_id}`}
                      </h3>
                      {konum && (
                        <p className="mt-2 flex items-center gap-1 text-xs text-slate-500">
                          <MapPin size={14} />
                          {konum}
                        </p>
                      )}
                      <p className="mt-2 flex items-center gap-1 text-xs text-slate-400">
                        <CalendarDays size={14} />
                        {new Date(
                          talep.created_at
                        ).toLocaleDateString("tr-TR")}
                      </p>
                    </div>
                  </div>

                  <div
                    className={`mx-5 flex items-start gap-3 rounded-xl border p-3 ${durum.zemin} ${durum.cerceve}`}
                  >
                    <DurumIkon
                      size={20}
                      className={`shrink-0 ${durum.renk}`}
                    />
                    <div>
                      <p
                        className={`text-sm font-extrabold ${durum.renk}`}
                      >
                        {durum.ad}
                      </p>
                      <p className="mt-1 text-xs leading-5 text-slate-600">
                        {durum.aciklama}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 p-5">
                    {talep.ilan?.durum === "aktif" && (
                      <Link
                        href={`/ilan/${talep.ilan_id}`}
                        className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-violet-700 px-4 py-3 text-xs font-bold text-white"
                      >
                        İlanı görüntüle
                        <ArrowUpRight size={15} />
                      </Link>
                    )}

                    {talep.ilan?.kullanici_id && (
                      <Link
                        href={`/kullanici/${talep.ilan.kullanici_id}`}
                        className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-violet-200 px-4 py-3 text-xs font-bold text-violet-700"
                      >
                        İlan sahibi
                        <ArrowUpRight size={15} />
                      </Link>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}

export default function TaleplerimPage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-[#FAF7FF] px-4 py-12 text-center text-violet-700">Taleplerin yükleniyor...</main>}>
      <TaleplerimIcerik />
    </Suspense>
  );
}
