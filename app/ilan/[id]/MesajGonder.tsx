"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";

export default function MesajGonder({
  ilanId,
  aliciId,
}: {
  ilanId: string;
  aliciId: string;
}) {
  const [mesaj, setMesaj] = useState("");
  const [gonderiliyor, setGonderiliyor] = useState(false);

  async function mesajGonder() {
    if (!mesaj.trim()) {
      alert("Lütfen bir mesaj yaz.");
      return;
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      alert("Mesaj göndermek için giriş yapmalısın.");
      return;
    }

    if (user.id === aliciId) {
      alert("Kendi ilanına mesaj gönderemezsin.");
      return;
    }

    setGonderiliyor(true);

    const { error } = await supabase.from("mesajlar").insert({
      ilan_id: Number(ilanId),
      gonderen_id: user.id,
      alici_id: aliciId,
      mesaj: mesaj.trim(),
      okundu: false,
    });

    setGonderiliyor(false);

    if (error) {
      alert("Mesaj gönderilemedi: " + error.message);
      return;
    }

    alert("Mesaj başarıyla gönderildi!");
    setMesaj("");
  }

  return (
    <div className="mt-4">
      <textarea
        value={mesaj}
        onChange={(e) => setMesaj(e.target.value)}
        placeholder="İlan sahibine mesajını yaz..."
        rows={3}
        maxLength={2000}
        className="w-full rounded-xl border p-3"
      />

      <button
        type="button"
        onClick={mesajGonder}
        disabled={gonderiliyor}
        className="mt-2 w-full rounded-xl bg-purple-600 px-4 py-3 font-semibold text-white disabled:opacity-50"
      >
        {gonderiliyor ? "Gönderiliyor..." : "💬 Mesaj Gönder"}
      </button>
    </div>
  );
}