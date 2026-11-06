"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function DuzenlemeButonu({ ilanId }: { ilanId: string }) {
  const [ilanSahibiMi, setIlanSahibiMi] = useState(false);

  useEffect(() => {
    async function kontrolEt() {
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

    kontrolEt();
  }, [ilanId]);

  if (!ilanSahibiMi) return null;

  return (
    <Link
      href={`/ilan-duzenle/${ilanId}`}
      className="mt-3 block w-full rounded-xl bg-purple-600 px-4 py-3 text-center font-semibold text-white hover:bg-purple-700"
    >
      ✏️ İlanı Düzenle
    </Link>
  );
}