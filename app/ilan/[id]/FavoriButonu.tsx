
"use client";

import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { supabase } from "@/lib/supabase";

export default function FavoriButonu({
  ilanId,
}: {
  ilanId: number;
}) {
  const [favori, setFavori] = useState(false);
  const [yukleniyor, setYukleniyor] = useState(true);
  const [islemde, setIslemde] = useState(false);

  useEffect(() => {
    let aktif = true;

    async function kontrolEt() {
      const { data: { user } } =
        await supabase.auth.getUser();

      if (!user) {
        if (aktif) setYukleniyor(false);
        return;
      }

      const { data } = await supabase
        .from("favoriler")
        .select("id")
        .eq("kullanici_id", user.id)
        .eq("ilan_id", ilanId)
        .maybeSingle();

      if (aktif) {
        setFavori(!!data);
        setYukleniyor(false);
      }
    }

    kontrolEt();

    return () => {
      aktif = false;
    };
  }, [ilanId]);

  async function favoriDegistir() {
    if (islemde) return;

    setIslemde(true);

    try {
      const { data: { user } } =
        await supabase.auth.getUser();

      if (!user) {
        alert("Favorilere eklemek için giriş yapmalısın.");
        window.location.href = "/giris";
        return;
      }

      if (favori) {
        const { error } = await supabase
          .from("favoriler")
          .delete()
          .eq("kullanici_id", user.id)
          .eq("ilan_id", ilanId);

        if (error) throw error;
        setFavori(false);
      } else {
        const { error } = await supabase
          .from("favoriler")
          .insert({
            kullanici_id: user.id,
            ilan_id: ilanId,
          });

        if (error) throw error;
        setFavori(true);
      }
    } catch (error) {
      console.error(error);
      alert("Favori işlemi sırasında hata oluştu.");
    } finally {
      setIslemde(false);
    }
  }

  return (
    <button
      type="button"
      onClick={favoriDegistir}
      disabled={yukleniyor || islemde}
      aria-label={
        favori ? "Favorilerden kaldır" : "Favorilere ekle"
      }
      aria-pressed={favori}
      title={
        favori ? "Favorilerden kaldır" : "Favorilere ekle"
      }
      className={`group flex h-11 w-11 items-center justify-center
        rounded-full border shadow-sm transition-all duration-200
        hover:scale-110 active:scale-95
        disabled:cursor-wait disabled:opacity-50
        ${
          favori
            ? "border-red-200 bg-red-50 text-red-500"
            : "border-gray-200 bg-white text-gray-500 hover:border-red-200 hover:text-red-500"
        }`}
    >
      <Heart
        size={22}
        strokeWidth={2}
        className={`transition-all duration-200 ${
          favori
            ? "fill-red-500 text-red-500"
            : "fill-transparent group-hover:scale-110"
        }`}
      />
    </button>
  );
}
