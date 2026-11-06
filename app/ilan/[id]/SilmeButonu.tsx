"use client";

import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
export default function SilmeButonu({ ilanId }: { ilanId: string }) {
  const router = useRouter();
const [ilanSahibiMi, setIlanSahibiMi] = useState(false);

useEffect(() => {
  async function sahipligiKontrolEt() {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return;

    const { data: ilan } = await supabase
      .from("ilanlar")
      .select("kullanici_id")
      .eq("id", ilanId)
      .maybeSingle();

    setIlanSahibiMi(ilan?.kullanici_id === user.id);
  }

  sahipligiKontrolEt();
}, [ilanId]);
  async function ilaniSil() {
    const onay = window.confirm(
      "Bu ilanı kalıcı olarak silmek istediğine emin misin?"
    );

    if (!onay) return;

    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      alert("İlan silmek için giriş yapmalısın.");
      return;
    }

    const { data, error } = await supabase
      .from("ilanlar")
      .delete()
      .eq("id", ilanId)
      .eq("kullanici_id", user.id)
      .select("id");

    if (error) {
      alert("İlan silinemedi: " + error.message);
      return;
    }

    if (!data || data.length === 0) {
      alert("Bu ilanı silme yetkin yok veya ilan bulunamadı.");
      return;
    }

    alert("İlan başarıyla silindi!");
    router.push("/ilanlarim");
    router.refresh();
  }
if (!ilanSahibiMi) {
  return null;
}
  return (
    <button
      type="button"
      onClick={ilaniSil}
      className="mt-4 w-full rounded-xl bg-red-600 px-4 py-3 font-semibold text-white hover:bg-red-700"
    >
      🗑️ İlanı Sil
    </button>
  );
}