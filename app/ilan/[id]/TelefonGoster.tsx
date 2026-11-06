
"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";

export default function TelefonGoster({
  kullaniciId,
}: {
  kullaniciId: string;
}) {
  const [telefon, setTelefon] = useState("");
  const [mesaj, setMesaj] = useState("");
  const [yukleniyor, setYukleniyor] = useState(false);

  async function telefonuGoster() {
    setYukleniyor(true);
    setMesaj("");

    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      setMesaj("Telefon numarasını görmek için giriş yapmalısın.");
      setYukleniyor(false);
      return;
    }

    const { data, error } = await supabase.rpc(
      "paylasilan_telefon",
      { profil_id: kullaniciId }
    );

    if (error) {
      setMesaj("Telefon numarası alınamadı.");
    } else if (data) {
      setTelefon(data);
    } else {
      setMesaj("Bu kullanıcı telefon numarasını paylaşmıyor.");
    }

    setYukleniyor(false);
  }

  return (
    <div className="mt-4">
      {telefon ? (
        <a
          href={`tel:${telefon}`}
          className="font-semibold text-purple-700"
        >
          📞 {telefon}
        </a>
      ) : (
        <button
          type="button"
          onClick={telefonuGoster}
          disabled={yukleniyor}
          className="rounded-xl bg-purple-700 px-5 py-3 font-semibold text-white hover:bg-purple-800 disabled:opacity-50"
        >
          {yukleniyor ? "Yükleniyor..." : "📞 Telefon Numarasını Göster"}
        </button>
      )}

      {mesaj && (
        <p className="mt-2 text-sm text-gray-500">{mesaj}</p>
      )}
    </div>
  );
}
