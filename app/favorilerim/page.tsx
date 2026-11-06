
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Heart, MapPin, ArrowLeft } from "lucide-react";
import { supabase } from "@/lib/supabase";

type FavoriIlan = {
  id: number;
  baslik: string;
  kategori: string | null;
  fotograf_url: string | null;
  konum: string | null;
  sehir: string | null;
  ilce: string | null;
};

export default function Favorilerim() {
  const [ilanlar, setIlanlar] = useState<FavoriIlan[]>([]);
  const [yukleniyor, setYukleniyor] = useState(true);
  const [hata, setHata] = useState("");

  useEffect(() => {
    async function favorileriGetir() {
      const { data: { user } } =
        await supabase.auth.getUser();

      if (!user) {
        setHata("Favorilerini görmek için giriş yapmalısın.");
        setYukleniyor(false);
        return;
      }

      const { data: favoriler, error } = await supabase
        .from("favoriler")
        .select("ilan_id")
        .eq("kullanici_id", user.id)
        .order("olusturulma_tarihi", { ascending: false });

      if (error) {
        console.error(error);
        setHata("Favoriler yüklenemedi.");
        setYukleniyor(false);
        return;
      }

      const ids = (favoriler ?? []).map((f) => f.ilan_id);

      if (ids.length === 0) {
        setYukleniyor(false);
        return;
      }

      const { data, error: ilanHatasi } = await supabase
        .from("ilanlar")
        .select("*")
        .in("id", ids);

      if (ilanHatasi) {
        console.error(ilanHatasi);
        setHata("İlanlar yüklenemedi.");
      } else {
        const sira = new Map(
          ids.map((id, index) => [Number(id), index])
        );

        setIlanlar(
          (data ?? []).sort(
            (a, b) =>
              (sira.get(Number(a.id)) ?? 0) -
              (sira.get(Number(b.id)) ?? 0)
          )
        );
      }

      setYukleniyor(false);
    }

    favorileriGetir();
  }, []);

  async function favoridenKaldir(ilanId: number) {
    const { data: { user } } =
      await supabase.auth.getUser();

    if (!user) return;

    const { error } = await supabase
      .from("favoriler")
      .delete()
      .eq("kullanici_id", user.id)
      .eq("ilan_id", ilanId);

    if (error) {
      alert("Favori kaldırılamadı.");
      return;
    }

    setIlanlar((onceki) =>
      onceki.filter((ilan) => ilan.id !== ilanId)
    );
  }

  return (
    <main className="min-h-screen bg-[#FAF7FF] px-4 py-10 pb-28 text-slate-900">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-semibold text-purple-700 hover:text-purple-900"
        >
          <ArrowLeft size={18} />
          Ana sayfaya dön
        </Link>

        <div className="mb-8 mt-8 flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-500">
            <Heart size={28} fill="currentColor" />
          </div>

          <div>
            <h1 className="text-3xl font-extrabold">
              Favorilerim
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Beğendiğin ilanlar burada saklanır.
            </p>
          </div>
        </div>

        {yukleniyor ? (
          <div className="rounded-3xl bg-white p-12 text-center shadow-sm">
            Favorilerin yükleniyor...
          </div>
        ) : hata ? (
          <div className="rounded-3xl bg-white p-12 text-center shadow-sm">
            <p className="mb-5 text-gray-600">{hata}</p>
            <Link
              href="/giris"
              className="font-bold text-purple-700"
            >
              Giriş yap
            </Link>
          </div>
        ) : ilanlar.length === 0 ? (
          <div className="rounded-3xl bg-white px-6 py-16 text-center shadow-sm">
            <Heart
              size={48}
              className="mx-auto mb-5 text-gray-300"
            />
            <h2 className="text-xl font-bold">
              Henüz favori ilanın yok
            </h2>
            <p className="mt-2 text-gray-500">
              Beğendiğin ilanları kalp simgesiyle kaydedebilirsin.
            </p>
            <Link
              href="/"
              className="mt-6 inline-block rounded-full bg-purple-700 px-7 py-3 font-bold text-white transition hover:bg-purple-800"
            >
              İlanları keşfet
            </Link>
          </div>
        ) : (
          <>
            <p className="mb-5 text-sm font-medium text-gray-500">
              {ilanlar.length} favori ilan
            </p>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {ilanlar.map((ilan) => (
                <div
                  key={ilan.id}
                  className="group overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-xl"
                >
                  <div className="relative h-52 bg-gradient-to-br from-purple-100 to-orange-100">
                    <Link href={`/ilan/${ilan.id}`}>
                      {ilan.fotograf_url ? (
                        <img
                          src={ilan.fotograf_url}
                          alt={ilan.baslik}
                          className="h-full w-full object-contain"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-6xl">
                          📦
                        </div>
                      )}
                    </Link>

                    <button
                      type="button"
                      onClick={() => favoridenKaldir(ilan.id)}
                      title="Favorilerden kaldır"
                      aria-label="Favorilerden kaldır"
                      className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full border border-red-100 bg-white text-red-500 shadow-md transition hover:scale-110 active:scale-95"
                    >
                      <Heart size={22} fill="currentColor" />
                    </button>
                  </div>

                  <div className="p-5">
                    <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-bold text-orange-700">
                      ÜCRETSİZ
                    </span>

                    <Link href={`/ilan/${ilan.id}`}>
                      <h2 className="mt-4 line-clamp-2 text-lg font-bold transition group-hover:text-purple-700">
                        {ilan.baslik}
                      </h2>
                    </Link>

                    <p className="mt-2 text-sm text-purple-700">
                      {ilan.kategori ?? "Diğer"}
                    </p>

                    <div className="mt-3 flex items-center gap-2 text-sm text-gray-500">
                      <MapPin size={16} />
                      <span>
                        {ilan.konum ||
                          [ilan.sehir, ilan.ilce]
                            .filter(Boolean)
                            .join(", ") ||
                          "Konum belirtilmemiş"}
                      </span>
                    </div>

                    <Link
                      href={`/ilan/${ilan.id}`}
                      className="mt-5 block rounded-xl bg-purple-50 py-3 text-center font-bold text-purple-700 transition hover:bg-purple-100"
                    >
                      İlanı İncele
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
