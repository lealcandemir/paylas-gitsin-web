
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Turnstile } from "@marsidev/react-turnstile";
import { supabase } from "@/lib/supabase";

export default function SifremiUnuttum() {
  const [email, setEmail] = useState("");
  const [mesaj, setMesaj] = useState("");
  const [yukleniyor, setYukleniyor] = useState(false);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [captchaSurum, setCaptchaSurum] = useState(0);
  const [basarili, setBasarili] = useState(false);

  const captchaSiteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  async function sifreSifirla(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (yukleniyor) return;

    if (!captchaSiteKey) {
      setMesaj("Güvenlik doğrulaması yapılandırılmamış.");
      return;
    }

    if (!captchaToken) {
      setMesaj("Lütfen güvenlik doğrulamasını tamamla.");
      return;
    }

    setYukleniyor(true);
    setMesaj("");

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(
        email.trim(),
        {
          redirectTo: `${window.location.origin}/sifre-yenile`,
          captchaToken,
        }
      );

      if (error) {
        setMesaj("Bir hata oluştu: " + error.message);
        setCaptchaToken(null);
        setCaptchaSurum((v) => v + 1);
      } else {
        setBasarili(true);
        setMesaj(
          "Şifre sıfırlama isteğin alındı. E-posta kutunu ve spam klasörünü kontrol et."
        );
      }
    } catch {
      setMesaj("Bağlantı hatası oluştu. Lütfen tekrar dene.");
      setCaptchaToken(null);
      setCaptchaSurum((v) => v + 1);
    } finally {
      setYukleniyor(false);
    }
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

        {!basarili && (
          <form onSubmit={sifreSifirla} className="mt-8 space-y-5">
            <div>
              <label
                htmlFor="sifirlama-email"
                className="mb-2 block text-sm font-semibold"
              >
                E-posta Adresi
              </label>

              <input
                id="sifirlama-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ornek@gmail.com"
                autoComplete="email"
                className="w-full rounded-xl border border-gray-200 p-4 outline-none focus:border-purple-500"
              />
            </div>

            <div className="flex justify-center">
              {captchaSiteKey && (
                <Turnstile
                  key={captchaSurum}
                  siteKey={captchaSiteKey}
                  options={{ theme: "light" }}
                  onSuccess={(token) => setCaptchaToken(token)}
                  onExpire={() => setCaptchaToken(null)}
                  onError={() => setCaptchaToken(null)}
                />
              )}
            </div>

            <button
              type="submit"
              disabled={yukleniyor || !captchaSiteKey || !captchaToken}
              className="w-full rounded-xl bg-purple-700 p-4 font-bold text-white hover:bg-purple-800 disabled:opacity-50"
            >
              {yukleniyor
                ? "Gönderiliyor..."
                : "Sıfırlama Bağlantısı Gönder"}
            </button>
          </form>
        )}

        {mesaj && (
          <p
            role="status"
            aria-live="polite"
            className={`mt-5 text-center text-sm ${
              basarili ? "text-green-700" : "text-red-600"
            }`}
          >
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
