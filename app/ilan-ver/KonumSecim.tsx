
"use client";

import { useEffect, useRef, useState } from "react";

type Props = {
  etiket: string;
  deger: string;
  secenekler: string[];
  placeholder: string;
  onChange: (deger: string) => void;
  disabled?: boolean;
};

function normalize(metin: string) {
  return metin
    .toLocaleLowerCase("tr-TR")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ı/g, "i");
}

export default function KonumSecim({
  etiket,
  deger,
  secenekler,
  placeholder,
  onChange,
  disabled = false,
}: Props) {
  const [acik, setAcik] = useState(false);
  const [arama, setArama] = useState("");
  const kutuRef = useRef<HTMLDivElement>(null);
  const aramaRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function disariTiklama(event: MouseEvent) {
      if (
        kutuRef.current &&
        !kutuRef.current.contains(event.target as Node)
      ) {
        setAcik(false);
      }
    }

    document.addEventListener("mousedown", disariTiklama);

    return () => {
      document.removeEventListener(
        "mousedown",
        disariTiklama
      );
    };
  }, []);

  useEffect(() => {
    if (acik) {
      aramaRef.current?.focus();
    } else {
      setArama("");
    }
  }, [acik]);

  const filtreli = secenekler.filter((secenek) =>
    normalize(secenek).includes(normalize(arama))
  );

  return (
    <div ref={kutuRef} className="relative">
      <label className="mb-2 block font-semibold text-slate-800">
        {etiket}
      </label>

      <button
        type="button"
        disabled={disabled}
        onClick={() => setAcik(!acik)}
        aria-expanded={acik}
        className={`flex w-full items-center justify-between rounded-2xl border bg-white px-4 py-4 text-left shadow-sm transition
          ${
            acik
              ? "border-purple-500 ring-4 ring-purple-100"
              : "border-purple-100 hover:border-purple-300"
          }
          ${
            disabled
              ? "cursor-not-allowed bg-gray-100 opacity-60"
              : "cursor-pointer"
          }`}
      >
        <span className="flex items-center">
          

          <span
            className={
              deger
                ? "font-semibold text-slate-900"
                : "text-gray-400"
            }
          >
            {deger || placeholder}
          </span>
        </span>

        <span
          className={`text-purple-600 transition-transform ${
            acik ? "rotate-180" : ""
          }`}
        >
          ▼
        </span>
      </button>

      {acik && !disabled && (
        <div className="absolute left-0 top-full z-[1000] mt-2 w-full overflow-hidden rounded-2xl border border-purple-100 bg-white shadow-2xl">
          <div className="border-b border-purple-100 p-3">
            <div className="flex items-center gap-2 rounded-xl bg-purple-50 px-3">
              <span className="text-purple-600">⌕</span>

              <input
                ref={aramaRef}
                type="text"
                value={arama}
                onChange={(e) => setArama(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    setAcik(false);
                  }
                }}
                placeholder={`${etiket} ara...`}
                className="w-full bg-transparent py-3 text-sm outline-none"
              />
            </div>
          </div>

          <div className="max-h-60 overflow-y-auto p-2">
            {filtreli.length === 0 ? (
              <p className="p-4 text-center text-sm text-gray-500">
                Sonuç bulunamadı.
              </p>
            ) : (
              filtreli.map((secenek) => (
                <button
                  key={secenek}
                  type="button"
                  onClick={() => {
                    onChange(secenek);
                    setAcik(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-xl px-4 py-3 text-left text-sm transition ${
                    deger === secenek
                      ? "bg-purple-100 font-bold text-purple-800"
                      : "text-slate-700 hover:bg-purple-50"
                  }`}
                >
                  <span>{secenek}</span>

                  {deger === secenek && (
                    <span className="text-purple-700">
                      ✓
                    </span>
                  )}
                </button>
              ))
            )}
          </div>

          <div className="border-t border-purple-100 bg-purple-50 px-4 py-2 text-xs text-purple-700">
            {filtreli.length} seçenek
          </div>
        </div>
      )}
    </div>
  );
}
