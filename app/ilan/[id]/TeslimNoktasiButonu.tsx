
"use client";

import { useState } from "react";
import dynamic from "next/dynamic";

const TeslimNoktasiHaritasi = dynamic(
  () => import("./TeslimNoktasiHaritasi"),
  { ssr: false }
);

type Props = {
  enlem: number;
  boylam: number;
};

export default function TeslimNoktasiButonu({
  enlem,
  boylam,
}: Props) {
  const [acik, setAcik] = useState(false);

  const yolTarifiLinki =
    "https://www.google.com/maps/dir/?api=1&destination=" +
    encodeURIComponent(`${enlem},${boylam}`);

  return (
    <>
      <button
        type="button"
        onClick={() => setAcik(true)}
        className="mt-4 w-full rounded-xl bg-purple-600 px-5 py-3 font-bold text-white transition hover:bg-purple-700"
      >
        Teslim Noktasını Haritada Gör
      </button>

      {acik && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Teslim noktası haritası"
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 p-4"
        >
          <div className="w-full max-w-3xl rounded-2xl bg-white p-4 shadow-xl">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-purple-800">
                Teslim Noktası
              </h2>

              <button
                type="button"
                onClick={() => setAcik(false)}
                className="rounded-lg bg-red-500 px-4 py-2 font-semibold text-white"
              >
                Kapat ✕
              </button>
            </div>

            <TeslimNoktasiHaritasi
              enlem={enlem}
              boylam={boylam}
            />

            <a
              href={yolTarifiLinki}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-3 font-bold text-white transition hover:bg-orange-600"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="m3 11 19-9-9 19-2-8-8-2Z" />
              </svg>
              Yol Tarifi Al
            </a>
          </div>
        </div>
      )}
    </>
  );
}
