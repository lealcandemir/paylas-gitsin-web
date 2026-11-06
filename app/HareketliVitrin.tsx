
"use client";

import Link from "next/link";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Gift,
  MapPin,
} from "lucide-react";

type VitrinIlani = {
  id: string | number;
  baslik: string;
  kategori?: string | null;
  fotograf_url?: string | null;
  emoji?: string | null;
  konum?: string | null;
  il?: string | null;
  sehir?: string | null;
  ilce?: string | null;
};

type Props = {
  ilan: VitrinIlani | undefined;
  index: number;
  toplam: number;
  onceki: () => void;
  sonraki: () => void;
};

export default function HareketliVitrin({
  ilan,
  index,
  toplam,
  onceki,
  sonraki,
}: Props) {
  const konum =
    ilan?.konum ||
    [ilan?.il || ilan?.sehir, ilan?.ilce]
      .filter(Boolean)
      .join(", ");

  return (
    <div className="relative mx-auto w-full max-w-[510px]">
      <div className="pointer-events-none absolute -inset-8 rounded-full bg-fuchsia-400/20 blur-[65px]" />

      <div className="relative overflow-hidden rounded-[2rem] border border-white/25 bg-white/10 p-4 shadow-2xl backdrop-blur-2xl">
        <div className="mb-4 flex items-center justify-between gap-2">
          <span className="flex items-center gap-2 text-xs font-bold tracking-wider text-white">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-orange-300 opacity-60" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-orange-300" />
            </span>
            PAYLAŞIM VİTRİNİ
          </span>

          <span className="rounded-full bg-white/15 px-3 py-1 text-xs text-white/90">
            Tamamen ücretsiz
          </span>
        </div>

        {ilan ? (
          <div
            key={String(ilan.id)}
            className="vitrin-giris overflow-hidden rounded-3xl bg-white text-slate-900 shadow-xl"
          >
            <div className="relative flex h-56 items-center justify-center overflow-hidden bg-gradient-to-br from-purple-100 via-white to-orange-100 sm:h-64">
              {ilan.fotograf_url ? (
                <img
                  src={ilan.fotograf_url}
                  alt={ilan.baslik}
                  className="h-full w-full object-contain p-3"
                />
              ) : (
                <span className="text-7xl">
                  {ilan.emoji || "📦"}
                </span>
              )}

              <span className="absolute left-4 top-4 rounded-full bg-orange-500 px-3 py-1.5 text-xs font-extrabold text-white">
                ÜCRETSİZ
              </span>
            </div>

            <div className="p-5 sm:p-6">
              <p className="text-xs font-bold uppercase tracking-widest text-purple-600">
                {ilan.kategori || "Paylaşım"}
              </p>

              <h3 className="mt-2 line-clamp-2 min-h-14 text-xl font-black leading-7 sm:text-2xl">
                {ilan.baslik}
              </h3>

              <div className="mt-5 flex items-center justify-between gap-3">
                <span className="flex min-w-0 items-center gap-1.5 text-sm text-slate-500">
                  <MapPin
                    size={16}
                    className="shrink-0 text-purple-600"
                  />
                  <span className="truncate">
                    {konum || "Konum belirtilmedi"}
                  </span>
                </span>

                <Link
                  href={`/ilan/${ilan.id}`}
                  className="flex shrink-0 items-center gap-1 rounded-xl bg-purple-700 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-purple-800"
                >
                  İncele
                  <ArrowRight size={15} />
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex min-h-[380px] flex-col items-center justify-center rounded-3xl bg-gradient-to-br from-white via-purple-50 to-orange-50 p-8 text-center text-slate-900">
            <div className="vitrin-hediye flex h-28 w-28 items-center justify-center rounded-3xl bg-gradient-to-br from-purple-600 to-orange-400 text-white shadow-xl">
              <Gift size={58} strokeWidth={1.5} />
            </div>

            <h3 className="mt-7 text-2xl font-black">
              Bir eşya, yeni bir başlangıç.
            </h3>

            <p className="mt-3 text-sm leading-6 text-slate-500">
              Paylaşılan eşyalar burada sırayla gösterilecek.
            </p>
          </div>
        )}

        <div className="mt-4 flex items-center justify-between">
          <span className="text-xs font-medium text-white/80">
            {toplam > 0
              ? `${(index % toplam) + 1} / ${toplam} paylaşım`
              : "Paylaşımlar burada görünecek"}
          </span>

          {toplam > 1 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onceki}
                aria-label="Önceki ilan"
                className="rounded-full border border-white/25 bg-white/10 p-2 text-white transition hover:bg-white/25"
              >
                <ChevronLeft size={18} />
              </button>

              <button
                type="button"
                onClick={sonraki}
                aria-label="Sonraki ilan"
                className="rounded-full border border-white/25 bg-white/10 p-2 text-white transition hover:bg-white/25"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          )}
        </div>

        {toplam > 1 && (
          <div
            key={index}
            className="vitrin-ilerleme mt-3 h-1 origin-left rounded-full bg-gradient-to-r from-orange-300 via-fuchsia-300 to-purple-300"
          />
        )}
      </div>

      <style jsx>{`
        @keyframes kartGiris {
          from {
            opacity: 0;
            transform: translateY(20px) scale(0.97);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes ilerleme {
          from { transform: scaleX(0); }
          to { transform: scaleX(1); }
        }

        @keyframes hediyeHareket {
          0%, 100% { transform: translateY(0) rotate(-4deg); }
          50% { transform: translateY(-12px) rotate(4deg); }
        }

        .vitrin-giris {
          animation: kartGiris 0.65s ease-out both;
        }

        .vitrin-ilerleme {
          animation: ilerleme 4.8s linear both;
        }

        .vitrin-hediye {
          animation: hediyeHareket 5s ease-in-out infinite;
        }

        @media (prefers-reduced-motion: reduce) {
          .vitrin-giris,
          .vitrin-ilerleme,
          .vitrin-hediye {
            animation: none;
          }
        }
      `}</style>
    </div>
  );
}
