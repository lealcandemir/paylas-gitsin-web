
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

const SOZLESME_SURUMU = "2026-12-05";

export default function SozlesmeOnayPage() {
  const router = useRouter();

  const [onaylandi, setOnaylandi] = useState(false);
  const [yasOnayi, setYasOnayi] = useState(false);
  const [yukleniyor, setYukleniyor] = useState(false);
  const [kontrolEdiliyor, setKontrolEdiliyor] = useState(true);
  const [hata, setHata] = useState("");
  const [hesapIslemi, setHesapIslemi] = useState(false);

  useEffect(() => {
    let iptal = false;

    async function kontrolEt() {
      try {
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
          .eq("sozlesme_surumu", SOZLESME_SURUMU)
          .eq("kvkk_surumu", SOZLESME_SURUMU)
          .eq("gizlilik_surumu", SOZLESME_SURUMU)
          .not("yas_onay_tarihi", "is", null)
          .limit(1);

        if (iptal) return;

        if (error) {
          setHata("Sözleşme kontrol edilemedi: " + error.message);
          return;
        }

        if (data && data.length > 0) {
          router.replace("/");
          return;
        }
      } catch {
        if (!iptal) {
          setHata("Sözleşme kontrolü sırasında beklenmeyen bir hata oluştu.");
        }
      } finally {
        if (!iptal) setKontrolEdiliyor(false);
      }
    }

    void kontrolEt();

    return () => {
      iptal = true;
    };
  }, [router]);

  async function cikisYap() {
    if (hesapIslemi || yukleniyor) return;

    setHesapIslemi(true);
    setHata("");

    try {
      const { error } = await supabase.auth.signOut();

      if (error) throw error;

      window.location.replace("/giris");
    } catch (err) {
      setHata(err instanceof Error ? err.message : "Çıkış yapılamadı.");
    } finally {
      setHesapIslemi(false);
    }
  }

  async function hesabiKaliciSil() {
    if (hesapIslemi || yukleniyor) return;

    setHesapIslemi(true);
    setHata("");

    try {
      const { data: { user }, error: userError } =
        await supabase.auth.getUser();

      if (userError || !user) {
        throw new Error("Oturum doğrulanamadı.");
      }

      if (!window.confirm(
        "Hesabın, profilin ve ilanların kalıcı olarak silinecek. Diğer kullanıcıların geçmiş sohbetlerinde anonimleştirilmiş mesajlar kalabilir. Devam etmek istiyor musun?"
      )) return;

      const onay = window.prompt(
        "Bu işlem geri alınamaz. Onaylamak için HESABIMI SİL yaz."
      );

      if (onay !== "HESABIMI SİL") return;

      const { data: { session }, error: sessionError } =
        await supabase.auth.getSession();

      if (sessionError || !session || session.user.id !== user.id) {
        throw new Error("Oturum değişti. Lütfen yeniden giriş yap.");
      }

      const { data, error } = await supabase.functions.invoke(
        "hesap-sil",
        { method: "POST" }
      );

      if (error || !data?.success) {
        if (data?.recoveryRequired) {
          throw new Error("Silme işleminin sonucu kontrol edilmeli. Destek ekibiyle iletişime geç.");
        }

        if (data?.error === "ISLEM_DEVAM_EDIYOR") {
          throw new Error("Hesap silme işlemi devam ediyor.");
        }

        throw new Error(
          data?.error || error?.message || "Hesap silinemedi."
        );
      }

      await supabase.auth.signOut({ scope: "local" });

      window.location.replace("/giris?hesapSilindi=1");
    } catch (err) {
      setHata(
        err instanceof Error ? err.message : "Hesap silinemedi."
      );
    } finally {
      setHesapIslemi(false);
    }
  }

  async function sozlesmeyiOnayla() {
    if (!onaylandi || !yasOnayi || yukleniyor || kontrolEdiliyor || hesapIslemi) return;

    setYukleniyor(true);
    setHata("");

    try {
      const {
        data: { user },
        error: kullaniciHatasi,
      } = await supabase.auth.getUser();

      if (kullaniciHatasi || !user) {
        setHata("Oturum bulunamadı. Lütfen yeniden giriş yap.");
        return;
      }

      const { error: rpcHatasi } = await supabase.rpc(
        "sozlesmeyi_kabul_et_v3", { p_surum: SOZLESME_SURUMU, p_yas_onayi: yasOnayi }
      );

      if (rpcHatasi) {
        setHata("Onay kaydedilemedi: " + rpcHatasi.message);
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

      if (error) {
        setHata("Onay doğrulanamadı: " + error.message);
        return;
      }

      if (!data || data.length === 0) {
        setHata(
          "Onay işlemi tamamlandı ancak kayıt doğrulanamadı. Lütfen tekrar dene."
        );
        return;
      }

      router.replace("/");
    } catch {
      setHata("Beklenmeyen bir hata oluştu. Lütfen tekrar dene.");
    } finally {
      setYukleniyor(false);
    }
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
            href="/hukuki/2026-12-05/kullanici-sozlesmesi"
            target="_blank"
            className="block font-semibold text-purple-700 underline"
          >
            Kullanıcı Sözleşmesi
          </Link>

          <Link
            href="/hukuki/2026-12-05/kvkk"
            target="_blank"
            className="block font-semibold text-purple-700 underline"
          >
            KVKK Aydınlatma Metni
          </Link>

          <Link
            href="/hukuki/2026-12-05/gizlilik-politikasi"
            target="_blank"
            className="block font-semibold text-purple-700 underline"
          >
            Gizlilik ve Çerez Politikası
          </Link>
        </div>

        <label className="mt-6 flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            checked={yasOnayi}
            onChange={(e) => setYasOnayi(e.target.checked)}
            className="mt-1 h-4 w-4 accent-purple-700"
          />
          <span className="text-sm leading-6 text-gray-700">
            18 yaşımı doldurduğumu beyan ediyorum.
          </span>
        </label>

        <label className="mt-6 flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            checked={onaylandi}
            onChange={(e) => setOnaylandi(e.target.checked)}
            className="mt-1 h-4 w-4 accent-purple-700"
          />
          <span className="text-sm leading-6 text-gray-700">
            <Link
              href="/hukuki/2026-12-05/kullanici-sozlesmesi"
              target="_blank"
              className="font-semibold text-purple-700 underline"
            >
              Kullanıcı Sözleşmesi
            </Link>{" "}
            metnini okudum ve kabul ediyorum.
          </span>
        </label>

        <p className="mt-4 text-sm leading-6 text-gray-600">
          Kişisel verileriniz hakkında{" "}
          <Link
            href="/hukuki/2026-12-05/kvkk"
            target="_blank"
            className="font-semibold text-purple-700 underline"
          >
            KVKK Aydınlatma Metni
          </Link>{" "}
          ve{" "}
          <Link
            href="/hukuki/2026-12-05/gizlilik-politikasi"
            target="_blank"
            className="font-semibold text-purple-700 underline"
          >
            Gizlilik ve Çerez Politikası
          </Link>{" "}
          üzerinden bilgilendirme yapılmaktadır. Bu bilgilendirme açık
          rıza talebi değildir.
        </p>

        <button
          type="button"
          onClick={sozlesmeyiOnayla}
          disabled={!onaylandi || !yasOnayi || yukleniyor || kontrolEdiliyor || hesapIslemi}
          className="mt-6 w-full rounded-xl bg-purple-700 p-3.5 font-bold text-white hover:bg-purple-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {yukleniyor
            ? "Kaydediliyor..."
            : kontrolEdiliyor
              ? "Kontrol ediliyor..."
              : "Onayla ve Devam Et"}
        </button>

        <div className="mt-5 space-y-3 border-t border-purple-100 pt-5">
          <p className="text-center text-xs leading-5 text-gray-500">
            Yaş şartını karşılamıyorsan veya sözleşmeyi kabul etmek
            istemiyorsan hesabından çıkabilir ya da hesabını silebilirsin.
          </p>

          <button
            type="button"
            onClick={cikisYap}
            disabled={hesapIslemi || yukleniyor}
            className="w-full rounded-xl border border-gray-200 p-3 font-semibold text-gray-600 disabled:opacity-50"
          >
            Çıkış Yap
          </button>

          <button
            type="button"
            onClick={hesabiKaliciSil}
            disabled={hesapIslemi || yukleniyor}
            className="w-full rounded-xl border border-red-200 p-3 font-semibold text-red-600 disabled:opacity-50"
          >
            {hesapIslemi ? "İşlem yapılıyor..." : "Hesabımı Kalıcı Sil"}
          </button>
        </div>

        <Link
          href="/destek"
          target="_blank"
          className="mt-5 block text-center text-sm font-semibold text-purple-700 underline"
        >
          Yardıma mı ihtiyacın var? Destek ve İletişim
        </Link>

        {hata && (
          <p className="mt-3 text-center text-sm text-red-600">
            {hata}
          </p>
        )}
      </div>
    </main>
  );
}
