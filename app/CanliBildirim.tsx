
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { BellRing, MessageCircle, X } from "lucide-react";
import { supabase } from "@/lib/supabase";

type Bildirim = {
  id: number;
  kullanici_id: string;
  ilan_id: number | null;
  tur: string;
  baslik: string;
  icerik: string | null;
};

function bildirimAdresi(bildirim: Bildirim): string {
  const ilanId = bildirim.ilan_id;

  switch (bildirim.tur) {
    case "mesaj":
      return "/mesajlar";

    case "talep_geldi":
      return ilanId ? `/ilan/${ilanId}` : "/ilanlarim";

    case "talep_kabul_edildi":
    case "talep_reddedildi":
    case "teslimat_tamamlandi":
      return ilanId
        ? `/taleplerim?ilan=${ilanId}`
        : "/taleplerim";

    case "ilan_onaylandi":
      return ilanId ? `/ilan/${ilanId}` : "/ilanlarim";

    case "ilan_reddedildi":
      return "/ilanlarim";

    default:
      return "/bildirimler";
  }
}

export default function CanliBildirim() {
  const router = useRouter();

  const [bildirim, setBildirim] = useState<Bildirim | null>(null);

  useEffect(() => {
    let kapatildi = false;
    let aktifKullanici: string | null = null;

    let kanal: ReturnType<typeof supabase.channel> | null = null;

    function kullaniciyaBaglan(kullaniciId: string | null) {
      if (kapatildi || aktifKullanici === kullaniciId) {
        return;
      }

      if (kanal) {
        void supabase.removeChannel(kanal);
        kanal = null;
      }

      aktifKullanici = kullaniciId;
      setBildirim(null);

      if (!kullaniciId) return;

      kanal = supabase
        .channel(`bildirim-toast-${kullaniciId}`)
        .on(
          "postgres_changes",
          {
            event: "INSERT",
            schema: "public",
            table: "bildirimler",
            filter: `kullanici_id=eq.${kullaniciId}`,
          },
          (payload) => {
            if (kapatildi) return;

            const yeni = payload.new as Bildirim;

            if (!yeni || yeni.kullanici_id !== kullaniciId) {
              return;
            }

            setBildirim(yeni);
          }
        )
        .subscribe((durum, hata) => {
          if (kapatildi) return;

          if (durum === "SUBSCRIBED") {
            console.info(
              "Paylaş Gitsin: Anlık bildirim bağlantısı aktif."
            );
          }

          if (
            durum === "CHANNEL_ERROR" ||
            durum === "TIMED_OUT"
          ) {
            console.warn(
              "Paylaş Gitsin: Anlık bildirim bağlantısında sorun:",
              durum,
              hata?.message ?? ""
            );
          }
        });
    }

    const { data: abonelik } =
      supabase.auth.onAuthStateChange((_olay, session) => {
        kullaniciyaBaglan(session?.user?.id ?? null);
      });

    // Sayfa ilk açıldığında mevcut oturumu kontrol et.
    void supabase.auth.getSession().then(
      ({ data: { session } }) => {
        if (!kapatildi) {
          kullaniciyaBaglan(session?.user?.id ?? null);
        }
      },
      (hata) => {
        console.warn(
          "Paylaş Gitsin: Oturum kontrolü başarısız:",
          hata
        );
      }
    );

    return () => {
      kapatildi = true;

      abonelik.subscription.unsubscribe();

      if (kanal) {
        void supabase.removeChannel(kanal);
        kanal = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!bildirim) return;

    const zamanlayici = window.setTimeout(() => {
      setBildirim(null);
    }, 8000);

    return () => {
      window.clearTimeout(zamanlayici);
    };
  }, [bildirim]);

  if (!bildirim) return null;

  const mesajMi = bildirim.tur === "mesaj";
  const Ikon = mesajMi ? MessageCircle : BellRing;

  function bildirimeGit() {
    if (!bildirim) return;

    const adres = bildirimAdresi(bildirim);

    setBildirim(null);
    router.push(adres);
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed right-3 top-20 z-[100] w-[calc(100%-1.5rem)] max-w-sm sm:right-6 sm:top-24"
    >
      <div className="overflow-hidden rounded-2xl border border-purple-200 bg-white shadow-[0_16px_50px_rgba(42,16,82,0.23)]">
        <div className="h-1 bg-gradient-to-r from-purple-700 via-fuchsia-500 to-orange-400" />

        <div className="flex items-start gap-3 p-4">
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
              mesajMi
                ? "bg-orange-100 text-orange-600"
                : "bg-purple-100 text-purple-700"
            }`}
          >
            <Ikon size={22} />
          </div>

          <button
            type="button"
            onClick={bildirimeGit}
            className="min-w-0 flex-1 text-left"
          >
            <p className="text-[11px] font-extrabold uppercase tracking-widest text-purple-600">
              Paylaş Gitsin
            </p>

            <p className="mt-1 text-sm font-extrabold text-slate-900">
              {bildirim.baslik}
            </p>

            {bildirim.icerik && (
              <p className="mt-1 line-clamp-3 break-words text-xs leading-5 text-slate-600">
                {bildirim.icerik}
              </p>
            )}

            <p className="mt-2 text-xs font-bold text-orange-600">
              Görüntülemek için dokun →
            </p>
          </button>

          <button
            type="button"
            aria-label="Bildirimi kapat"
            onClick={() => setBildirim(null)}
            className="shrink-0 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
