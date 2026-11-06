"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";

export default function SikayetButonu({
  ilanId,
  ilanSahibiId,
}: {
  ilanId: number;
  ilanSahibiId: string;
}) {
  const [acik, setAcik] = useState(false);
  const [sebep, setSebep] = useState("");
  const [aciklama, setAciklama] = useState("");
  const [yukleniyor, setYukleniyor] = useState(false);
  const [mesaj, setMesaj] = useState("");

  async function sikayetGonder() {
    if (!sebep || yukleniyor) return;

    setYukleniyor(true);
    setMesaj("");

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setMesaj("Şikâyet göndermek için giriş yapmalısın.");
      setYukleniyor(false);
      return;
    }

    if (user.id === ilanSahibiId) {
      setMesaj("Kendi ilanını şikâyet edemezsin.");
      setYukleniyor(false);
      return;
    }

    const { error } = await supabase.from("ilan_sikayetleri").insert({
      ilan_id: ilanId,
      sikayet_eden_id: user.id,
      sebep,
      aciklama: aciklama.trim() || null,
    });

    if (error) {
      setMesaj(
        error.code === "23505"
          ? "Bu ilanı daha önce şikâyet ettin."
          : "Şikâyet gönderilemedi: " + error.message
      );
    } else {
      setMesaj("Şikâyetin alındı. Teşekkür ederiz! 💜");
      setSebep("");
      setAciklama("");
    }

    setYukleniyor(false);
  }

  return (
    <div className="mt-5">
      <button
        type="button"
        onClick={() => setAcik(!acik)}
        className="text-sm font-semibold text-red-600 hover:underline"
      >
        🚩 İlanı Şikâyet Et
      </button>

      {acik && (
        <div className="mt-4 rounded-2xl border border-red-100 bg-red-50 p-5">
          <h3 className="font-bold text-gray-800">
            İlanı Şikâyet Et
          </h3>

          <select
            value={sebep}
            onChange={(e) => setSebep(e.target.value)}
            className="mt-4 w-full rounded-xl border border-gray-200 bg-white p-3"
          >
            <option value="">Şikâyet sebebini seç</option>
            <option value="Sahte veya yanıltıcı ilan">
              Sahte veya yanıltıcı ilan
            </option>
            <option value="Ücret talep ediliyor">
              Ücret talep ediliyor
            </option>
            <option value="Uygunsuz içerik">
              Uygunsuz içerik
            </option>
            <option value="Yasaklı ürün">
              Yasaklı ürün
            </option>
            <option value="Diğer">Diğer</option>
          </select>

          <textarea
            value={aciklama}
            onChange={(e) => setAciklama(e.target.value)}
            placeholder="Şikâyetini açıklayabilirsin (isteğe bağlı)"
            maxLength={1000}
            rows={3}
            className="mt-3 w-full rounded-xl border border-gray-200 bg-white p-3"
          />

          <button
            type="button"
            onClick={sikayetGonder}
            disabled={!sebep || yukleniyor}
            className="mt-3 w-full rounded-xl bg-red-600 p-3 font-bold text-white disabled:opacity-50"
          >
            {yukleniyor ? "Gönderiliyor..." : "Şikâyeti Gönder"}
          </button>

          {mesaj && (
            <p className="mt-3 text-sm text-gray-700">{mesaj}</p>
          )}
        </div>
      )}
    </div>
  );
}