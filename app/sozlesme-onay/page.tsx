
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
export default function SozlesmeOnayPage() {
  const [onaylandi, setOnaylandi] = useState(false);

const [yukleniyor, setYukleniyor] = useState(false);
const [hata, setHata] = useState("");
const router = useRouter();
useEffect(() => {
  let iptal = false;

  async function onayiKontrolEt() {
    const {
      data: { user },
      error: kullaniciHatasi,
    } = await supabase.auth.getUser();

    if (iptal) return;

    if (kullaniciHatasi || !user) {
      router.replace("/giris");
      return;
    }

    const { data, error } = await supabase
      .from("sozlesme_onaylari")
      .select("id")
      .eq("kullanici_id", user.id)
      .eq("sozlesme_surumu", "2026-11-07")
      .limit(1);

    if (iptal) return;

    if (!error && data && data.length > 0) {
      router.replace("/");
    }
  }

  onayiKontrolEt();

  return () => {
    iptal = true;
  };
}, [router]);
async function sozlesmeyiOnayla() {
  if (!onaylandi || yukleniyor) return;

  setYukleniyor(true);
  setHata("");

  const { error } = await supabase.rpc("sozlesmeyi_kabul_et");

  if (error) {
    setHata("Onay kaydedilemedi: " + error.message);
    setYukleniyor(false);
    return;
  }

  router.replace("/");
}

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#FAF7FF] px-5 py-12">
      <div className="w-full max-w-md rounded-2xl border border-purple-100 bg-white p-7 shadow-lg">
        <h1 className="text-2xl font-extrabold text-purple-700">
          Son Bir Adım! 💜
        </h1>

        <p className="mt-3 text-sm leading-6 text-gray-600">
          Paylaş Gitsin'i kullanmaya devam etmek için
          sözleşmelerimizi incelemeni rica ediyoruz.
        </p>

        <div className="mt-6 space-y-3 text-sm">
          <Link
            href="/kullanici-sozlesmesi"
            target="_blank"
            className="block font-semibold text-purple-700 underline"
          >
            Kullanıcı Sözleşmesi
          </Link>

          <Link
            href="/kvkk"
            target="_blank"
            className="block font-semibold text-purple-700 underline"
          >
            KVKK Aydınlatma Metni
          </Link>

          <Link
            href="/gizlilik-politikasi"
            target="_blank"
            className="block font-semibold text-purple-700 underline"
          >
            Gizlilik ve Çerez Politikası
          </Link>
        </div>

        <label className="mt-6 flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            checked={onaylandi}
            onChange={(e) => setOnaylandi(e.target.checked)}
            className="mt-1 h-4 w-4 accent-purple-700"
          />
          <span className="text-sm leading-6 text-gray-700">
            Kullanıcı Sözleşmesi'ni okudum ve kabul ediyorum.
            KVKK Aydınlatma Metni ve Gizlilik Politikası
            hakkında bilgilendirildim.
          </span>
        </label>

       
<button
  type="button"
  onClick={sozlesmeyiOnayla}
  disabled={!onaylandi || yukleniyor}
  className="mt-6 w-full rounded-xl bg-purple-700 p-3.5 font-bold text-white hover:bg-purple-800 disabled:cursor-not-allowed disabled:opacity-50"
>
  {yukleniyor ? "Kaydediliyor..." : "Onayla ve Devam Et"}
</button>

{hata && (
  <p className="mt-3 text-center text-sm text-red-600">
    {hata}
  </p>
)}


        
      </div>
    </main>
  );
}
