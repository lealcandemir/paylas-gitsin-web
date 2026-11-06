
"use client";

import { useEffect, useRef, useState } from "react";

type Props = {
  fotografUrl: string | null;
  fotograflar?: string[] | null;
  baslik: string;
  emoji?: string | null;
};

export default function IlanFotograf({
  fotografUrl,
  fotograflar,
  baslik,
  emoji,
}: Props) {
  const liste = Array.from(
    new Set(
      [fotografUrl, ...(Array.isArray(fotograflar) ? fotograflar : [])]
        .filter((url): url is string => typeof url === "string" && url.length > 0)
    )
  );

  const [aktif, setAktif] = useState(0);
  const [acik, setAcik] = useState(false);
  const [olcek, setOlcek] = useState(1);
  const [konum, setKonum] = useState({ x: 0, y: 0 });

  const dokunmaX = useRef<number | null>(null);
  const surukleme = useRef<{
    x: number;
    y: number;
    baslangicX: number;
    baslangicY: number;
  } | null>(null);

  const toplam = liste.length;
  const mevcutFoto = liste[aktif] ?? liste[0];

  function sifirla() {
    setOlcek(1);
    setKonum({ x: 0, y: 0 });
    surukleme.current = null;
  }

  function fotografDegistir(yon: number) {
    if (toplam <= 1) return;

    setAktif((onceki) => (onceki + yon + toplam) % toplam);
    sifirla();
  }

  function kapat() {
    setAcik(false);
    sifirla();
  }

  useEffect(() => {
    if (!acik) return;

    const eskiOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function tusKontrol(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setAcik(false);
        setOlcek(1);
        setKonum({ x: 0, y: 0 });
      }

      if (event.key === "ArrowRight" && toplam > 1) {
        setAktif((onceki) => (onceki + 1) % toplam);
        setOlcek(1);
        setKonum({ x: 0, y: 0 });
      }

      if (event.key === "ArrowLeft" && toplam > 1) {
        setAktif((onceki) => (onceki - 1 + toplam) % toplam);
        setOlcek(1);
        setKonum({ x: 0, y: 0 });
      }
    }

    document.addEventListener("keydown", tusKontrol);

    return () => {
      document.body.style.overflow = eskiOverflow;
      document.removeEventListener("keydown", tusKontrol);
    };
  }, [acik, toplam]);

  function dokunmaBasladi(event: React.TouchEvent) {
    dokunmaX.current = event.touches[0]?.clientX ?? null;
  }

  function dokunmaBitti(event: React.TouchEvent) {
    if (dokunmaX.current === null || olcek > 1) return;

    const bitisX = event.changedTouches[0]?.clientX;

    if (bitisX === undefined) return;

    const fark = dokunmaX.current - bitisX;
    dokunmaX.current = null;

    if (Math.abs(fark) < 50) return;

    fotografDegistir(fark > 0 ? 1 : -1);
  }

  return (
    <>
      <div className="relative">
        <div
          className="relative flex h-72 items-center justify-center overflow-hidden bg-gradient-to-br from-purple-50 via-white to-orange-50 sm:h-[430px]"
          onTouchStart={dokunmaBasladi}
          onTouchEnd={dokunmaBitti}
        >
          <span className="pointer-events-none absolute left-4 top-4 z-10 rounded-full bg-orange-500 px-4 py-2 text-xs font-extrabold tracking-wide text-white shadow-sm sm:left-6 sm:top-6">
            ÜCRETSİZ
          </span>

          {mevcutFoto ? (
            <button
              type="button"
              onClick={() => {
                sifirla();
                setAcik(true);
              }}
              aria-label="Fotoğrafı büyüt"
              className="flex h-full w-full cursor-zoom-in items-center justify-center"
            >
              <img
                src={mevcutFoto}
                alt={`${baslik} - Fotoğraf ${aktif + 1}`}
                draggable={false}
                className="h-full w-full select-none object-contain p-5 sm:p-8"
              />
            </button>
          ) : (
            <span
              className="text-8xl"
              role="img"
              aria-label="İlan görseli yok"
            >
              {emoji || "📦"}
            </span>
          )}

          {toplam > 1 && (
            <>
              <button
                type="button"
                onClick={() => fotografDegistir(-1)}
                aria-label="Önceki fotoğraf"
                className="absolute left-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-2xl font-bold text-purple-800 shadow-md transition hover:bg-white sm:left-5"
              >
                ‹
              </button>

              <button
                type="button"
                onClick={() => fotografDegistir(1)}
                aria-label="Sonraki fotoğraf"
                className="absolute right-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-2xl font-bold text-purple-800 shadow-md transition hover:bg-white sm:right-5"
              >
                ›
              </button>

              <span className="pointer-events-none absolute bottom-4 right-4 rounded-full bg-black/65 px-3 py-1.5 text-xs font-bold text-white">
                {aktif + 1} / {toplam}
              </span>
            </>
          )}
        </div>

        {toplam > 1 && (
          <div className="flex items-center justify-center gap-2 border-t border-purple-50 px-4 py-3">
            {liste.map((_, index) => (
              <button
                key={index}
                type="button"
                onClick={() => {
                  setAktif(index);
                  sifirla();
                }}
                aria-label={`${index + 1}. fotoğrafı göster`}
                aria-current={aktif === index ? "true" : undefined}
                className={`h-2 rounded-full transition-all ${
                  aktif === index
                    ? "w-6 bg-purple-700"
                    : "w-2 bg-purple-200 hover:bg-purple-400"
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {acik && mevcutFoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="İlan fotoğraf galerisi"
          className="fixed inset-0 z-[99999] flex flex-col bg-black/95"
        >
          <div className="z-10 flex items-center justify-between border-b border-white/15 px-4 py-3">
            <span className="max-w-[60%] truncate text-sm font-semibold text-white">
              {baslik}
            </span>

            <button
              type="button"
              onClick={kapat}
              className="rounded-xl bg-white/15 px-4 py-2 text-sm font-bold text-white hover:bg-white/25"
            >
              Kapat ✕
            </button>
          </div>

          <div
            className="relative flex min-h-0 flex-1 touch-none items-center justify-center overflow-hidden"
            onPointerDown={(event) => {
              if (olcek <= 1) {
                dokunmaX.current = event.clientX;
                return;
              }

              event.currentTarget.setPointerCapture(event.pointerId);

              surukleme.current = {
                x: event.clientX,
                y: event.clientY,
                baslangicX: konum.x,
                baslangicY: konum.y,
              };
            }}
            onPointerMove={(event) => {
              if (!surukleme.current || olcek <= 1) return;

              setKonum({
                x:
                  surukleme.current.baslangicX +
                  event.clientX -
                  surukleme.current.x,
                y:
                  surukleme.current.baslangicY +
                  event.clientY -
                  surukleme.current.y,
              });
            }}
            onPointerUp={(event) => {
              if (surukleme.current) {
                surukleme.current = null;
                return;
              }

              if (dokunmaX.current === null) return;

              const fark = dokunmaX.current - event.clientX;
              dokunmaX.current = null;

              if (Math.abs(fark) > 50 && olcek === 1) {
                fotografDegistir(fark > 0 ? 1 : -1);
              }
            }}
            onPointerCancel={() => {
              surukleme.current = null;
              dokunmaX.current = null;
            }}
          >
            <img
              src={mevcutFoto}
              alt={`${baslik} - Fotoğraf ${aktif + 1}`}
              draggable={false}
              className="max-h-full max-w-full select-none object-contain"
              style={{
                transform: `translate(${konum.x}px, ${konum.y}px) scale(${olcek})`,
              }}
            />

            {toplam > 1 && olcek === 1 && (
              <>
                <button
                  type="button"
                  onClick={() => fotografDegistir(-1)}
                  aria-label="Önceki fotoğraf"
                  className="absolute left-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/20 text-3xl text-white hover:bg-white/30"
                >
                  ‹
                </button>

                <button
                  type="button"
                  onClick={() => fotografDegistir(1)}
                  aria-label="Sonraki fotoğraf"
                  className="absolute right-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/20 text-3xl text-white hover:bg-white/30"
                >
                  ›
                </button>
              </>
            )}
          </div>

          <div className="z-10 flex flex-wrap items-center justify-center gap-3 border-t border-white/15 px-3 py-4">
            {toplam > 1 && (
              <span className="mr-2 text-sm font-bold text-white">
                {aktif + 1} / {toplam}
              </span>
            )}

            <button
              type="button"
              onClick={() => {
                setOlcek((onceki) => {
                  const yeni = Math.max(1, onceki - 0.5);
                  if (yeni === 1) setKonum({ x: 0, y: 0 });
                  return yeni;
                });
              }}
              disabled={olcek <= 1}
              className="h-11 w-11 rounded-xl bg-white/15 text-2xl text-white disabled:opacity-40"
            >
              −
            </button>

            <span className="min-w-14 text-center text-sm font-bold text-white">
              %{Math.round(olcek * 100)}
            </span>

            <button
              type="button"
              onClick={() => setOlcek((onceki) => Math.min(4, onceki + 0.5))}
              disabled={olcek >= 4}
              className="h-11 w-11 rounded-xl bg-white/15 text-2xl text-white disabled:opacity-40"
            >
              +
            </button>

            <button
              type="button"
              onClick={sifirla}
              className="rounded-xl bg-purple-600 px-4 py-3 text-sm font-semibold text-white"
            >
              Sıfırla
            </button>
          </div>
        </div>
      )}
    </>
  );
}
