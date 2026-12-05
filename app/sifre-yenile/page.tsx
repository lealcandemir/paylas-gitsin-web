
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export default function SifreYenile() {
  const [sifre, setSifre] = useState("");
  const [sifreTekrar, setSifreTekrar] = useState("");
  const [mesaj, setMesaj] = useState("");
  const [yukleniyor, setYukleniyor] = useState(false);
  const [yetkili, setYetkili] = useState(false);
  const [kontrolEdiliyor, setKontrolEdiliyor] = useState(true);
  const [basarili, setBasarili] = useState(false);

  useEffect(() => {
    const { data: { subscription } } =
      supabase.auth.onAuthStateChange((event) => {
        if (event === "PASSWORD_RECOVERY") {
          setYetkili(true);
          setKontrolEdiliyor(false);
        }
      });

    async function kontrolEt() {
      const params = new URLSearchParams(window.location.search);
      const tokenHash = params.get("token_hash");
      const type = params.get("type");

      if (tokenHash && type === "recovery") {
        const { error } = await supabase.auth.verifyOtp({
          token_hash: tokenHash,
          type: "recovery",
        });

        if (error) {
          setMesaj("Bağlantı geçersiz veya süresi dolmuş.");
        } else {
          setYetkili(true);
        }
      } else {
        const hash = new URLSearchParams(
          window.location.hash.substring(1)
        );

        if (hash.get("type") === "recovery") {
          const { error } = await supabase.auth.getSession();

          if (!error) {
            setYetkili(true);
          }
        }
      }

      setKontrolEdiliyor(false);
    }

    kontrolEt();

    return () => subscription.unsubscribe();
  }, []);

  async function sifreyiGuncelle(e: React.FormEvent) {
    e.preventDefault();
    setMesaj("");

    if (!yetkili) {
      setMesaj("Şifre yenileme bağlantısını tekrar açmalısın.");
      return;
    }

    if (sifre.length < 8) {
      setMesaj("Şifren en az 8 karakter olmalı.");
      return;
    }

    if (sifre !== sifreTekrar) {
      setMesaj("Şifreler birbiriyle eşleşmiyor.");
      return;
    }

    setYukleniyor(true);

    const { error } = await supabase.auth.updateUser({
      password: sifre,
    });

    if (error) {
      setMesaj("Şifre güncellenemedi: " + error.message);
    } else {
      setBasarili(true);
      setMesaj("Şifren başarıyla güncellendi!");
    }

    setYukleniyor(false);
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#FAF7FF] px-5 py-12">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-lg">
        <h1 className="text-center text-3xl font-bold text-purple-800">
          Yeni Şifre Belirle
        </h1>

        {kontrolEdiliyor ? (
          <p className="mt-6 text-center text-gray-500">
            Bağlantı kontrol ediliyor...
          </p>
        ) : !yetkili ? (
          <div className="mt-6 text-center">
            <p className="text-sm text-red-600">
              {mesaj || "Geçerli bir şifre sıfırlama bağlantısı gerekli."}
            </p>
            <Link
              href="/sifremi-unuttum"
              className="mt-5 inline-block font-semibold text-purple-700"
            >
              Yeni bağlantı iste
            </Link>
          </div>
        ) : basarili ? (
          <div className="mt-6 text-center">
            <p className="font-semibold text-green-700">{mesaj}</p>
            <Link
              href="/giris"
              className="mt-5 inline-block font-semibold text-purple-700"
            >
              Giriş Yap
            </Link>
          </div>
        ) : (
          <form onSubmit={sifreyiGuncelle} className="mt-8 space-y-5">
            <input
              type="password"
              required
              minLength={8}
              value={sifre}
              onChange={(e) => setSifre(e.target.value)}
              placeholder="Yeni şifren"
              autoComplete="new-password"
              className="w-full rounded-xl border border-gray-200 p-4"
            />

            <input
              type="password"
              required
              minLength={8}
              value={sifreTekrar}
              onChange={(e) => setSifreTekrar(e.target.value)}
              placeholder="Yeni şifreni tekrar yaz"
              autoComplete="new-password"
              className="w-full rounded-xl border border-gray-200 p-4"
            />

            <button
              type="submit"
              disabled={yukleniyor}
              className="w-full rounded-xl bg-purple-700 p-4 font-bold text-white hover:bg-purple-800 disabled:opacity-50"
            >
              {yukleniyor ? "Güncelleniyor..." : "Şifremi Güncelle"}
            </button>

            {mesaj && (
              <p className="text-center text-sm text-red-600">{mesaj}</p>
            )}
          </form>
        )}
      </div>
    </main>
  );
}
