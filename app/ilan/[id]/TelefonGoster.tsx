"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Props = {
  kullaniciId: string;
  ilanId: number;
  telefonPaylasimiAcik: boolean;
};

export default function TelefonGoster({
  kullaniciId,
  ilanId,
  telefonPaylasimiAcik,
}: Props) {
  const [telefon, setTelefon] = useState("");
  const [mesaj, setMesaj] = useState("");
  const [yukleniyor, setYukleniyor] = useState(false);

  useEffect(() => {
    setTelefon("");
    setMesaj("");
  }, [kullaniciId, ilanId, telefonPaylasimiAcik]);

  async function telefonuGoster() {
    if (yukleniyor || !telefonPaylasimiAcik) return;

    setYukleniyor(true);
    setTelefon("");
    setMesaj("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        setMesaj("Telefon numarasını görmek için giriş yapmalısın.");
        return;
      }

      const { data, error } = await supabase.rpc(
        "paylasilan_telefon",
        {
          profil_id: kullaniciId,
          p_ilan_id: ilanId,
        }
      );

      if (error) {
        console.error("Telefon görüntüleme hatası:", error);
        setMesaj("Telefon numarası alınamadı. Lütfen tekrar dene.");
        return;
      }

      if (typeof data === "string" && data.trim()) {
        setTelefon(data.trim());
      } else {
        setMesaj(
          "Telefon numarası yalnızca bu ilan üzerinden iletişim kurmuş, engellenmemiş kullanıcılara gösterilir. İlan sahibinin paylaşım izinleri de açık olmalıdır."
        );
      }
    } catch (error) {
      console.error("Telefon görüntüleme hatası:", error);
      setMesaj("Bir hata oluştu. Lütfen tekrar dene.");
    } finally {
      setYukleniyor(false);
    }
  }

  if (!telefonPaylasimiAcik) {
    return null;
  }

  return (
    <div className="mt-4">
      {telefon ? (
        <a
          href={`tel:${telefon.replace(/[^+\d]/g, "")}`}
          className="flex w-full items-center justify-center rounded-xl border border-purple-200 bg-purple-50 px-5 py-3 font-bold text-purple-800"
        >
          📞 {telefon}
        </a>
      ) : (
        <button
          type="button"
          onClick={telefonuGoster}
          disabled={yukleniyor}
          className="w-full rounded-xl bg-purple-700 px-5 py-3 font-semibold text-white transition hover:bg-purple-800 disabled:opacity-60"
        >
          {yukleniyor
            ? "Telefon numarası getiriliyor..."
            : "📞 Telefon Numarasını Göster"}
        </button>
      )}

      {mesaj && (
        <p role="status" className="mt-2 text-sm text-slate-600">
          {mesaj}
        </p>
      )}
    </div>
  );
}