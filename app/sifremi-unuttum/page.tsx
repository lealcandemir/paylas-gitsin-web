
"use client";

import { useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export default function SifremiUnuttum() {
  const [email, setEmail] = useState("");
  const [mesaj, setMesaj] = useState("");
  const [yukleniyor, setYukleniyor] = useState(false);

  async function sifreSifirla(e: React.FormEvent) {
    e.preventDefault();
    setYukleniyor(true);
    setMesaj("");

    const { error } = await supabase.auth.resetPasswordForEmail(
      email.trim(),
      {
        redirectTo: `${window.location.origin}/sifre-yenile`,
      }
    );

    if (error) {
      setMesaj("Bir hata oluştu: " + error.message);
    } else {
      setMesaj(
        "Şifre sıfırlama bağlantısı gönderildi. E-posta kutunu kontrol et."
      );
    }

    setYukleniyor(false);
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#FAF7FF] px-5 py-12">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-lg">
        <h1 className="text-center text-3xl font-bold text-purple-800">
          Şifremi Unuttum
        </h1>

        <p className="mt-3 text-center text-sm text-gray-500">
          E-posta adresini gir, sana şifre sıfırlama bağlantısı gönderelim.
        </p>

        <form onSubmit={sifreSifirla} className="mt-8 space-y-5">
          <div>
            <label className="mb-2 block text-sm font-semibold">
              E-posta Adresi
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ornek@gmail.com"
              className="w-full rounded-xl border border-gray-200 p-4 outline-none focus:border-purple-500"
            />
          </div>

          <button
            type="submit"
            disabled={yukleniyor}
            className="w-full rounded-xl bg-purple-700 p-4 font-bold text-white hover:bg-purple-800 disabled:opacity-50"
          >
            {yukleniyor ? "Gönderiliyor..." : "Sıfırlama Bağlantısı Gönder"}
          </button>
        </form>

        {mesaj && (
          <p className="mt-5 text-center text-sm text-purple-700">
            {mesaj}
          </p>
        )}

        <Link
          href="/giris"
          className="mt-6 block text-center text-sm font-semibold text-purple-700"
        >
          ← Giriş Yap'a Dön
        </Link>
      </div>
    </main>
  );
}
