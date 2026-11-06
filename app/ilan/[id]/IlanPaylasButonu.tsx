
"use client";

import { useState } from "react";

export default function IlanPaylasButonu() {
  const [kopyalandi, setKopyalandi] = useState(false);

  async function paylas() {
    const adres = window.location.href;

    try {
      if (navigator.share) {
        await navigator.share({
          title: document.title,
          url: adres,
        });
      } else {
        await navigator.clipboard.writeText(adres);
        setKopyalandi(true);
        window.setTimeout(() => setKopyalandi(false), 2500);
      }
    } catch (hata) {
      if (
        hata instanceof DOMException &&
        hata.name === "AbortError"
      ) {
        return;
      }

      alert("İlan bağlantısı paylaşılamadı.");
    }
  }

  return (
    <button
      type="button"
      onClick={paylas}
      className="inline-flex items-center justify-center gap-2 rounded-xl border border-purple-200 bg-white px-4 py-2.5 text-sm font-bold text-purple-700 transition hover:bg-purple-50"
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="18" cy="5" r="3" />
        <circle cx="6" cy="12" r="3" />
        <circle cx="18" cy="19" r="3" />
        <path d="m8.7 13.5 6.6 4M15.3 6.5l-6.6 4" />
      </svg>
      {kopyalandi ? "Bağlantı Kopyalandı" : "İlanı Paylaş"}
    </button>
  );
}
