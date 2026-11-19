
"use client";

import { useState } from "react";
import { Smartphone, X, Apple } from "lucide-react";

export default function UygulamayiIndir() {
  const [acik, setAcik] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setAcik(true)}
        className="fixed bottom-24 left-3 z-40 flex items-center gap-2 rounded-full bg-gradient-to-r from-purple-800 to-orange-500 px-4 py-3 text-sm font-bold text-white shadow-xl transition hover:scale-105 sm:bottom-6 sm:left-6"
      >
        <Smartphone size={19} />
        <span>Uygulamayı İndir</span>
      </button>

      {acik && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="mobil-baslik"
            className="relative w-full max-w-md rounded-3xl bg-white p-7 text-center shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setAcik(false)}
              aria-label="Kapat"
              className="absolute right-4 top-4 rounded-full p-2 text-gray-500 hover:bg-gray-100"
            >
              <X size={22} />
            </button>

            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-purple-700 to-orange-500 text-white">
              <Smartphone size={40} />
            </div>

            <h2
              id="mobil-baslik"
              className="mt-5 text-2xl font-black text-purple-900"
            >
              Paylaşmak artık cebinde!
            </h2>

            <p className="mt-3 text-sm leading-6 text-gray-600">
              Paylaş Gitsin mobil uygulaması çok yakında
              App Store ve Google Play'de!
            </p>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-purple-100 bg-purple-50 p-4">
                <Apple className="mx-auto text-purple-800" size={30} />
                <p className="mt-2 font-bold text-gray-900">
                  App Store
                </p>
                <p className="text-xs text-orange-600">
                  Çok yakında
                </p>
              </div>

              <div className="rounded-2xl border border-purple-100 bg-purple-50 p-4">
                <Smartphone
                  className="mx-auto text-purple-800"
                  size={30}
                />
                <p className="mt-2 font-bold text-gray-900">
                  Google Play
                </p>
                <p className="text-xs text-orange-600">
                  Çok yakında
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setAcik(false)}
              className="mt-6 w-full rounded-xl bg-orange-500 py-3 font-bold text-white hover:bg-orange-600"
            >
              Şimdilik webden devam et
            </button>
          </div>
        </div>
      )}
    </>
  );
}
