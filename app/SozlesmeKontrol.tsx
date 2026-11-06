"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function SozlesmeKontrol() {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    let iptal = false;

    async function kontrolEt() {
      const { data: { user } } = await supabase.auth.getUser();

      if (iptal || !user) return;

      const { data, error } = await supabase
        .from("sozlesme_onaylari")
        .select("id")
        .eq("kullanici_id", user.id)
        .eq("sozlesme_surumu", "2026-10-15")
        .limit(1);

      if (!iptal && !error && (!data || data.length === 0)) {
        router.replace("/sozlesme-onay");
      }
    }

    if (pathname !== "/sozlesme-onay") {
      kontrolEt();
    }

    return () => {
      iptal = true;
    };
  }, [pathname, router]);

  return null;
}