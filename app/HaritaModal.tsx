
"use client";

import HaritaIkon from "./HaritaIkon";
import { useState } from "react";
import dynamic from "next/dynamic";

type Ilan = {
  id: string | number;
  baslik: string;
  il?: string | null;
  sehir?: string | null;
  konum?: string | null;
  enlem?: number | string | null;
  boylam?: number | string | null;
};

type HaritaModalProps = {
  ilanlar: Ilan[];
};

const HaritaIcerik = dynamic(
  () =>
    import("./HaritaIcerik").then(
      (modul) => modul.default
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full items-center justify-center">
        Harita yükleniyor...
      </div>
    ),
  }
);

export default function HaritaModal({
  ilanlar,
}: HaritaModalProps) {
  const [haritaAcik, setHaritaAcik] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setHaritaAcik(true)}
        className="rounded-xl bg-purple-600 px-6 py-3 font-bold text-white hover:bg-purple-700"
      >
        <span className="flex items-center justify-center gap-2">
          <HaritaIkon size={19} />
          Haritayı Aç
        </span>
      </button>

      {haritaAcik && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 p-4">
          <div className="flex h-[85vh] w-full max-w-5xl flex-col rounded-2xl bg-white p-4 shadow-xl">

            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-xl font-bold text-purple-700">
                <HaritaIkon size={23} />
                İlan Haritası
              </h2>

              <button
                type="button"
                onClick={() => setHaritaAcik(false)}
                className="rounded-lg bg-red-500 px-4 py-2 text-white"
              >
                Kapat ✕
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-hidden rounded-xl">
              <HaritaIcerik ilanlar={ilanlar} />
            </div>

          </div>
        </div>
      )}
    </>
  );
}
