
"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

const SOZLESME_SURUMU = "2026-12-05";

const SERBEST_SAYFALAR = [
  "/destek",
  "/sozlesme-onay",
  "/giris",
  "/kayit",
  "/sifremi-unuttum",
  "/sifre-yenile",
  "/kvkk",
  "/gizlilik-politikasi",
  "/kullanici-sozlesmesi",
  "/hukuki/2026-12-05/kvkk",
  "/hukuki/2026-12-05/gizlilik-politikasi",
  "/hukuki/2026-12-05/kullanici-sozlesmesi",
];

export default function SozlesmeKontrol() {
  const pathname = usePathname();
  const router = useRouter();
  const kontrolNo = useRef(0);

  useEffect(() => {
    if (!pathname || SERBEST_SAYFALAR.includes(pathname)) {
      return;
    }

    let aktif = true;
    const mevcutKontrol = ++kontrolNo.current;

    async function kontrolEt() {
      try {
        const {
          data: { user },
          error: kullaniciHatasi,
        } = await supabase.auth.getUser();

        if (!aktif || mevcutKontrol !== kontrolNo.current) return;

        if (kullaniciHatasi || !user) {
          return;
        }

        const { data, error } = await supabase
          .from("sozlesme_onaylari")
          .select("id")
          .eq("kullanici_id", user.id)
          .eq("sozlesme_surumu", SOZLESME_SURUMU)
          .eq("kvkk_surumu", SOZLESME_SURUMU)
          .eq("gizlilik_surumu", SOZLESME_SURUMU)
          .not("yas_onay_tarihi", "is", null)
          .limit(1);

        if (!aktif || mevcutKontrol !== kontrolNo.current) return;

        if (error) {
          console.error("Sözleşme kontrol hatası:", error.message);
          return;
        }

        if (data && data.length > 0) {
          return;
        }

        // Sorgu başarılı ve güncel onay bulunamadı.
        // Yönlendirmeden önce oturumun değişmediğini doğrula.
        const {
          data: { user: guncelUser },
          error: oturumHatasi,
        } = await supabase.auth.getUser();

        if (!aktif || mevcutKontrol !== kontrolNo.current) return;

        if (oturumHatasi || !guncelUser || guncelUser.id !== user.id) {
          return;
        }

        router.replace("/sozlesme-onay");
      } catch (error) {
        console.error("Sözleşme kontrolü beklenmeyen hata:", error);
      }
    }

    void kontrolEt();

    return () => {
      aktif = false;
      kontrolNo.current++;
    };
  }, [pathname, router]);

  return null;
}
