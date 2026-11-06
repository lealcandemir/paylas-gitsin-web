
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Gift,
  LockKeyhole,
  CheckCircle2,
  Clock3,
  LogIn,
  LoaderCircle,
  AlertCircle,
  XCircle,
  RefreshCw,
} from "lucide-react";
import { supabase } from "@/lib/supabase";

type Props = {
  ilanId: number;
  ilanSahibiId: string;
};

type RezervasyonBilgisi = {
  rezerve_edildi: boolean;
  bana_ayrildi: boolean;
  kendi_talep_durumum: string | null;
};

export default function EsyaTalepButonu({
  ilanId,
  ilanSahibiId,
}: Props) {
  const [kullaniciId, setKullaniciId] =
    useState<string | null>(null);
  const [bilgi, setBilgi] =
    useState<RezervasyonBilgisi | null>(null);
  const [yukleniyor, setYukleniyor] = useState(true);
  const [gonderiliyor, setGonderiliyor] = useState(false);
  const [hata, setHata] = useState("");
  const [basari, setBasari] = useState("");

  const bilgileriGetir = useCallback(async () => {
    setYukleniyor(true);
    setHata("");

    try {
      const {
        data: { user },
        error: authHatasi,
      } = await supabase.auth.getUser();

      if (authHatasi) throw authHatasi;

      setKullaniciId(user?.id ?? null);

      const { data, error } = await supabase.rpc(
        "ilan_rezervasyon_bilgisi",
        { p_ilan_id: ilanId }
      );

      if (error) throw error;

      const sonuc = (
        Array.isArray(data) ? data[0] : data
      ) as RezervasyonBilgisi | undefined;

      if (!sonuc) {
        throw new Error(
          "Rezervasyon bilgisi bulunamadı."
        );
      }

      setBilgi(sonuc);
    } catch (err) {
      setBilgi(null);
      setHata(
        err instanceof Error
          ? err.message
          : "Rezervasyon bilgisi alınamadı."
      );
    } finally {
      setYukleniyor(false);
    }
  }, [ilanId]);

  useEffect(() => {
    void bilgileriGetir();
  }, [bilgileriGetir]);

  async function talepGonder() {
    if (gonderiliyor || yukleniyor || !bilgi) return;

    setGonderiliyor(true);
    setHata("");
    setBasari("");

    try {
      const { error } = await supabase.rpc(
        "ilan_talep_et",
        { p_ilan_id: ilanId }
      );

      if (error) throw error;

      setBilgi((onceki) =>
        onceki
          ? {
              ...onceki,
              kendi_talep_durumum: "bekliyor",
            }
          : onceki
      );

      setBasari(
        "Talebin başarıyla gönderildi. İlan sahibinin yanıtını bekleyebilirsin."
      );
    } catch (err) {
      setHata(
        err instanceof Error
          ? err.message
          : "Talep gönderilemedi."
      );
    } finally {
      setGonderiliyor(false);
    }
  }

  if (yukleniyor) {
    return (
      <div
        role="status"
        className="mt-5 flex items-center gap-3 rounded-2xl border border-violet-100 bg-violet-50 p-4 text-sm font-medium text-violet-700"
      >
        <LoaderCircle
          size={19}
          className="animate-spin"
        />
        Rezervasyon durumu kontrol ediliyor...
      </div>
    );
  }

  if (hata || !bilgi) {
    return (
      <div
        role="alert"
        className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 p-4"
      >
        <div className="flex items-start gap-2 text-sm text-rose-700">
          <AlertCircle
            size={19}
            className="shrink-0"
          />
          <span>
            {hata || "Rezervasyon durumu alınamadı."}
          </span>
        </div>

        <button
          type="button"
          onClick={() => void bilgileriGetir()}
          className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-rose-700"
        >
          <RefreshCw size={16} />
          Tekrar dene
        </button>
      </div>
    );
  }

  if (kullaniciId === ilanSahibiId) {
    return (
      <div className="mt-5 rounded-2xl border border-violet-100 bg-violet-50 p-4">
        <p className="flex items-center gap-2 text-sm font-bold text-violet-800">
          <Gift size={19} />
          Bu ilan sana ait
        </p>
        <p className="mt-2 text-xs leading-5 text-violet-600">
          Gelen talepleri İlanlarım sayfasından
          yönetebilirsin.
        </p>
        <Link
          href="/ilanlarim"
          className="mt-3 inline-flex text-sm font-bold text-violet-700 hover:underline"
        >
          İlanlarımı yönet →
        </Link>
      </div>
    );
  }

  if (bilgi.bana_ayrildi) {
    return (
      <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
        <div className="flex items-start gap-3">
          <CheckCircle2
            size={24}
            className="shrink-0 text-emerald-600"
          />
          <div>
            <h3 className="text-sm font-extrabold text-emerald-900">
              Bu eşya sana ayrıldı!
            </h3>
            <p className="mt-2 text-sm leading-6 text-emerald-800">
              Talebin kabul edildi. Teslimat için
              ilan sahibiyle iletişime geçebilirsin.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (bilgi.rezerve_edildi) {
    return (
      <div className="mt-5 rounded-2xl border border-orange-200 bg-orange-50 p-5">
        <div className="flex items-start gap-3">
          <LockKeyhole
            size={23}
            className="shrink-0 text-orange-600"
          />
          <div>
            <h3 className="text-sm font-extrabold text-orange-900">
              Bu eşya rezerve edildi
            </h3>
            <p className="mt-2 text-sm leading-6 text-orange-800">
              İlan sahibi bu eşyayı başka bir
              kullanıcıya ayırdı. Yeni talepler
              kabul edilmiyor.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (bilgi.kendi_talep_durumum === "bekliyor") {
    return (
      <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-5">
        <div className="flex items-start gap-3">
          <Clock3
            size={23}
            className="shrink-0 text-amber-600"
          />
          <div>
            <h3 className="text-sm font-extrabold text-amber-900">
              Talebin değerlendirme aşamasında
            </h3>
            <p className="mt-2 text-sm leading-6 text-amber-800">
              Talebin ilan sahibine iletildi.
              Yanıt bekleniyor.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (
    bilgi.kendi_talep_durumum === "reddedildi" ||
    bilgi.kendi_talep_durumum === "iptal_edildi"
  ) {
    return (
      <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-5">
        <div className="flex items-start gap-3">
          <XCircle
            size={22}
            className="shrink-0 text-slate-500"
          />
          <div>
            <h3 className="text-sm font-extrabold text-slate-800">
              Talebin sonuçlandı
            </h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              {bilgi.kendi_talep_durumum === "reddedildi"
                ? "Bu ilan için talebin kabul edilmedi."
                : "Bu ilan için talebin iptal edildi."}
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!kullaniciId) {
    return (
      <Link
        href="/giris"
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-violet-700 px-5 py-4 text-sm font-extrabold text-white shadow-sm transition hover:bg-violet-800"
      >
        <LogIn size={19} />
        Bu Eşyayı İstemek İçin Giriş Yap
      </Link>
    );
  }

  return (
    <div className="mt-5">
      <button
        type="button"
        onClick={() => void talepGonder()}
        disabled={gonderiliyor}
        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-violet-700 to-orange-500 px-5 py-4 text-sm font-extrabold text-white shadow-sm transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {gonderiliyor ? (
          <>
            <LoaderCircle
              size={19}
              className="animate-spin"
            />
            Talep gönderiliyor...
          </>
        ) : (
          <>
            <Gift size={20} />
            Bu Eşyayı İstiyorum
          </>
        )}
      </button>

      <p className="mt-3 text-center text-xs leading-5 text-slate-500">
        Talebin ilan sahibine iletilecek.
        Eşyanın teslimatı karşılıklı anlaşmayla
        gerçekleştirilecek.
      </p>

      {basari && (
        <p
          role="status"
          className="mt-3 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800"
        >
          {basari}
        </p>
      )}
    </div>
  );
}
