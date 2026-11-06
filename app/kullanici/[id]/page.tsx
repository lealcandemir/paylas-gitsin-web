
"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  UserRound,
  CalendarDays,
  Package,
  CheckCircle2,
  MapPin,
  ArrowLeft,
  ShieldCheck,
} from "lucide-react";
import { supabase } from "@/lib/supabase";

type Profil = {
  kullanici_adi?: string | null;
  ad_soyad?: string | null;
  profil_fotografi?: string | null;
  uyelik_yili?: number | null;
};

type EkBilgiler = {
  biyografi: string | null;
  uyelik_tarihi: string | null;
  teslim_edilen_sayisi: number;
};

type Ilan = {
  id: number;
  baslik: string;
  kategori: string | null;
  fotograf_url: string | null;
  sehir: string | null;
  il: string | null;
  ilce: string | null;
};

export default function KullaniciProfilPage() {
  const params = useParams();
  const kullaniciId = params.id as string;

  const [profil, setProfil] =
    useState<Profil | null>(null);

  const [ekBilgiler, setEkBilgiler] =
    useState<EkBilgiler | null>(null);

  const [ilanlar, setIlanlar] =
    useState<Ilan[]>([]);

  const [yukleniyor, setYukleniyor] =
    useState(true);

  const [hata, setHata] = useState("");

  useEffect(() => {
    let aktif = true;

    async function getir() {
      setYukleniyor(true);
      setHata("");

      try {
        const uuidKontrol =
          /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

        if (!uuidKontrol.test(kullaniciId)) {
          throw new Error(
            "Geçersiz kullanıcı bağlantısı."
          );
        }

        const [
          profilSonuc,
          ekBilgiSonuc,
          ilanSonuc,
        ] = await Promise.all([
          supabase
            .rpc("herkese_acik_profil", {
              profil_id: kullaniciId,
            })
            .maybeSingle(),

          supabase
            .rpc(
              "herkese_acik_profil_ek_bilgiler",
              {
                profil_id: kullaniciId,
              }
            )
            .maybeSingle(),

          supabase
            .from("ilanlar")
            .select(
              "id, baslik, kategori, fotograf_url, sehir, il, ilce"
            )
            .eq("kullanici_id", kullaniciId)
            .eq("durum", "aktif"),
        ]);

        if (!aktif) return;

        if (profilSonuc.error) {
          throw profilSonuc.error;
        }

        if (ekBilgiSonuc.error) {
          throw ekBilgiSonuc.error;
        }

        if (ilanSonuc.error) {
          throw ilanSonuc.error;
        }

        setProfil(
          (profilSonuc.data as Profil | null) ??
            null
        );

        setEkBilgiler(
          (ekBilgiSonuc.data as EkBilgiler | null) ??
            null
        );

        setIlanlar(ilanSonuc.data ?? []);
      } catch (err) {
        if (!aktif) return;

        setHata(
          err instanceof Error
            ? err.message
            : "Profil yüklenirken hata oluştu."
        );
      } finally {
        if (aktif) {
          setYukleniyor(false);
        }
      }
    }

    void getir();

    return () => {
      aktif = false;
    };
  }, [kullaniciId]);

  if (yukleniyor) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#FAF7FF]">
        <p className="font-semibold text-purple-700">
          Profil yükleniyor...
        </p>
      </main>
    );
  }

  if (hata || !profil) {
    return (
      <main className="min-h-screen bg-[#FAF7FF] px-4 py-16">
        <div className="mx-auto max-w-md rounded-3xl bg-white p-8 text-center shadow-sm">
          <UserRound
            size={48}
            className="mx-auto text-purple-300"
          />

          <h1 className="mt-5 text-2xl font-extrabold">
            Profil görüntülenemedi
          </h1>

          <p className="mt-3 text-sm text-gray-500">
            {hata || "Kullanıcı bulunamadı."}
          </p>

          <Link
            href="/"
            className="mt-6 inline-block rounded-xl bg-purple-700 px-6 py-3 font-bold text-white"
          >
            Ana Sayfaya Dön
          </Link>
        </div>
      </main>
    );
  }

  const ad =
    profil.ad_soyad ||
    "Paylaş Gitsin Kullanıcısı";

  const uyelikYili =
    profil.uyelik_yili ??
    (ekBilgiler?.uyelik_tarihi
      ? new Date(
          ekBilgiler.uyelik_tarihi
        ).getFullYear()
      : null);

  const teslimEdilen =
    Number(
      ekBilgiler?.teslim_edilen_sayisi ?? 0
    );

  return (
    <main className="min-h-screen bg-[#FAF7FF] px-4 pb-16 pt-8 text-slate-900 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-semibold text-purple-700 hover:text-purple-900"
        >
          <ArrowLeft size={18} />
          Ana Sayfaya Dön
        </Link>

        {/* PROFİL KARTI */}
        <section className="mt-7 overflow-hidden rounded-3xl border border-purple-100 bg-white shadow-sm">
          <div className="h-28 bg-gradient-to-r from-purple-800 via-violet-600 to-orange-400 sm:h-36" />

          <div className="px-5 pb-7 sm:px-9">
            <div className="-mt-12 flex flex-col gap-5 sm:flex-row sm:items-end">
              <div className="flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-purple-100 text-purple-700 shadow-lg">
                {profil.profil_fotografi ? (
                  <img
                    src={profil.profil_fotografi}
                    alt="Profil fotoğrafı"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <UserRound
                    size={50}
                    strokeWidth={1.5}
                  />
                )}
              </div>

              <div className="pb-1">
                <h1 className="break-words text-2xl font-extrabold sm:text-3xl">
                  {ad}
                </h1>

                {profil.kullanici_adi && (
                  <p className="mt-2 font-semibold text-purple-700">
                    @{profil.kullanici_adi}
                  </p>
                )}

                <p className="mt-2 flex items-center gap-2 text-xs font-medium text-slate-500">
                  <ShieldCheck size={16} />
                  Paylaş Gitsin Üyesi
                </p>
              </div>
            </div>

            {/* BİYOGRAFİ */}
            {ekBilgiler?.biyografi && (
              <div className="mt-7 rounded-2xl bg-purple-50 p-5">
                <h2 className="font-bold text-purple-900">
                  Hakkımda
                </h2>

                <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-7 text-slate-600">
                  {ekBilgiler.biyografi}
                </p>
              </div>
            )}

            {/* ÜYELİK */}
            {uyelikYili && (
              <div className="mt-6 flex items-center gap-2 text-sm text-slate-500">
                <CalendarDays size={17} />

                <span>
                  {uyelikYili} yılından beri üye
                </span>
              </div>
            )}
          </div>
        </section>

        {/* İSTATİSTİKLER */}
        <section className="mt-6 grid grid-cols-2 gap-4">
          <div className="rounded-2xl border border-purple-100 bg-white p-5 shadow-sm">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-100 text-purple-700">
              <Package size={24} />
            </div>

            <p className="mt-4 text-3xl font-extrabold">
              {ilanlar.length}
            </p>

            <p className="mt-1 text-sm text-slate-500">
              Aktif İlan
            </p>
          </div>

          <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-100 text-orange-700">
              <CheckCircle2 size={24} />
            </div>

            <p className="mt-4 text-3xl font-extrabold">
              {teslimEdilen}
            </p>

            <p className="mt-1 text-sm text-slate-500">
              Teslim Edilen Eşya
            </p>
          </div>
        </section>

        {/* KULLANICININ İLANLARI */}
        <section className="mt-10">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-extrabold text-purple-900">
                Kullanıcının İlanları
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Kullanıcının şu anda ücretsiz
                paylaştığı eşyalar.
              </p>
            </div>

            <span className="rounded-full bg-purple-100 px-4 py-2 text-sm font-bold text-purple-700">
              {ilanlar.length} ilan
            </span>
          </div>

          {ilanlar.length === 0 ? (
            <div className="rounded-3xl border border-purple-100 bg-white px-6 py-12 text-center shadow-sm">
              <Package
                size={44}
                className="mx-auto text-purple-300"
              />

              <h3 className="mt-4 text-lg font-bold">
                Henüz aktif ilan yok
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Bu kullanıcının şu anda yayında
                olan ilanı bulunmuyor.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {ilanlar.map((ilan) => {
                const konum = [
                  ilan.il || ilan.sehir,
                  ilan.ilce,
                ]
                  .filter(Boolean)
                  .join(", ");

                return (
                  <Link
                    key={ilan.id}
                    href={`/ilan/${ilan.id}`}
                    className="group overflow-hidden rounded-2xl border border-purple-100 bg-white shadow-sm transition hover:-translate-y-1 hover:border-purple-300 hover:shadow-md"
                  >
                    <div className="flex h-48 items-center justify-center overflow-hidden bg-purple-50">
                      {ilan.fotograf_url ? (
                        <img
                          src={ilan.fotograf_url}
                          alt={ilan.baslik}
                          className="h-full w-full object-contain transition duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <Package
                          size={50}
                          className="text-purple-300"
                        />
                      )}
                    </div>

                    <div className="p-5">
                      <span className="inline-block rounded-full bg-purple-50 px-3 py-1 text-xs font-bold text-purple-700">
                        {ilan.kategori || "Diğer"}
                      </span>

                      <h3 className="mt-3 line-clamp-2 text-lg font-extrabold group-hover:text-purple-700">
                        {ilan.baslik}
                      </h3>

                      {konum && (
                        <p className="mt-3 flex items-center gap-2 text-sm text-gray-500">
                          <MapPin size={16} />
                          {konum}
                        </p>
                      )}

                      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                        <span className="font-extrabold text-green-700">
                          Ücretsiz
                        </span>

                        <span className="text-sm font-bold text-purple-700">
                          İncele →
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        <div className="mt-10 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl border border-purple-200 bg-white px-6 py-3 font-bold text-purple-700 hover:bg-purple-50"
          >
            <ArrowLeft size={18} />
            Diğer İlanları Keşfet
          </Link>
        </div>
      </div>
    </main>
  );
}
