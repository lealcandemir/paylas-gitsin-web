
"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { Turnstile } from "@marsidev/react-turnstile";
import { supabase } from "@/lib/supabase";

export default function GirisPage() {
  const [email, setEmail] = useState("");
  const [sifre, setSifre] = useState("");
  const [mesaj, setMesaj] = useState("");
  const [yukleniyor, setYukleniyor] = useState(false);
  const [hesapSilindi, setHesapSilindi] = useState(false);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [captchaSurum, setCaptchaSurum] = useState(0);

  const captchaSiteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setHesapSilindi(params.get("hesapSilindi") === "1");
  }, []);

  async function girisYap(e: FormEvent<HTMLFormElement>) {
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

    setMesaj("");
    setYukleniyor(true);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: sifre,
        options: {
          captchaToken,
        },
      });

      if (error) {
        setMesaj("Giriş hatası: " + error.message);
        setCaptchaToken(null);
        setCaptchaSurum((v) => v + 1);
      } else {
        window.location.assign("/");
      }
    } catch {
      setMesaj("Bağlantı hatası oluştu. Tekrar dene.");
      setCaptchaToken(null);
      setCaptchaSurum((v) => v + 1);
    } finally {
      setYukleniyor(false);
    }
  }

  async function googleIleGiris() {
    if (yukleniyor) return;

    setMesaj("");
    setYukleniyor(true);

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: window.location.origin,
        },
      });

      if (error) {
        setMesaj("Google ile giriş hatası: " + error.message);
        setYukleniyor(false);
      }
    } catch {
      setMesaj("Google bağlantısı başlatılamadı.");
      setYukleniyor(false);
    }
  }

  async function appleIleGiris() {
    if (yukleniyor) return;

    setMesaj("");
    setYukleniyor(true);

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "apple",
        options: {
          redirectTo: window.location.origin,
        },
      });

      if (error) {
        setMesaj("Apple ile giriş hatası: " + error.message);
        setYukleniyor(false);
      }
    } catch {
      setMesaj("Apple bağlantısı başlatılamadı.");
      setYukleniyor(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#FAF7FF] px-5 py-12 text-slate-900">
      <div className="w-full max-w-md">
        <div className="mb-7 text-center">
          <Link
            href="/"
            className="text-3xl font-extrabold text-purple-700"
          >
            Paylaş Gitsin
            <span className="text-orange-500">.</span>
          </Link>

          <p className="mt-2 text-sm text-gray-500">
            Paylaşmak güzeldir 💜
          </p>
        </div>

        {hesapSilindi && (
          <div
            role="status"
            aria-live="polite"
            className="mb-5 rounded-2xl border border-green-200 bg-green-50 p-5 shadow-sm"
          >
            <div className="flex items-start gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-green-100 text-green-700">
                <CheckCircle2 size={24} aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-bold text-green-900">
                  Hesabın başarıyla silindi
                </h2>
                <p className="mt-1 text-sm leading-6 text-green-800">
                  Paylaş Gitsin hesabın kalıcı olarak silindi. Diğer
                  kullanıcıların sohbet geçmişi korunabilir. Dilersen
                  yeniden ücretsiz üye olabilirsin.
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="rounded-2xl border border-purple-100 bg-white p-7 shadow-lg sm:p-9">
          <h1 className="text-center text-2xl font-bold">
            Tekrar Hoş Geldin!
          </h1>

          <p className="mt-2 text-center text-sm text-gray-500">
            Paylaşmaya kaldığın yerden devam et.
          </p>

          <form onSubmit={girisYap} className="mt-7">
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-semibold"
            >
              E-posta
            </label>

            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ornek@mail.com"
              autoComplete="email"
              className="mb-5 w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-purple-500"
            />

            <label
              htmlFor="sifre"
              className="mb-2 block text-sm font-semibold"
            >
              Şifre
            </label>

            <input
              id="sifre"
              type="password"
              required
              value={sifre}
              onChange={(e) => setSifre(e.target.value)}
              placeholder="Şifreni gir"
              autoComplete="current-password"
              className="w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-purple-500"
            />

            <div className="mt-2 text-right">
              <Link
                href="/sifremi-unuttum"
                className="text-sm font-semibold text-purple-700 transition hover:text-purple-900 hover:underline"
              >
                Şifremi Unuttum?
              </Link>
            </div>

            <div className="mt-5 flex justify-center">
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
              className="mt-6 w-full rounded-xl bg-purple-700 p-3.5 font-bold text-white transition hover:bg-purple-800 disabled:opacity-50"
            >
              {yukleniyor ? "Giriş yapılıyor..." : "Giriş Yap"}
            </button>
          </form>

          {mesaj && (
            <p role="alert" className="mt-4 text-center text-sm text-red-600">
              {mesaj}
            </p>
          )}

          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-gray-200" />
            <span className="text-xs text-gray-400">
              veya
            </span>
            <div className="h-px flex-1 bg-gray-200" />
          </div>

          <div className="space-y-3">
            <button
              type="button"
              onClick={googleIleGiris}
              disabled={yukleniyor}
              className="w-full rounded-xl border border-gray-200 bg-white p-3 font-semibold text-gray-700 transition hover:border-purple-400 hover:bg-purple-50 disabled:opacity-50"
            >
              Google ile devam et
            </button>

            <button
              type="button"
              onClick={appleIleGiris}
              disabled={yukleniyor}
              className="flex w-full items-center justify-center gap-3 rounded-xl bg-black p-3.5 font-semibold text-white transition hover:bg-gray-800 disabled:opacity-50"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="h-5 w-5 fill-current"
              >
                <path d="M17.05 12.54c.02 2.14 1.88 2.85 1.9 2.86-.02.05-.3 1.03-.98 2.04-.59.87-1.21 1.74-2.18 1.76-.96.02-1.27-.57-2.37-.57-1.11 0-1.45.55-2.36.59-.95.03-1.67-.95-2.26-1.82-1.23-1.77-2.17-5-0.91-7.18a3.49 3.49 0 0 1 2.95-1.8c.92-.02 1.79.63 2.37.63.57 0 1.64-.78 2.77-.66.47.02 1.78.19 2.62 1.42-.07.04-1.56.91-1.55 2.73ZM15.23 7.2a3.54 3.54 0 0 0 .81-2.57 3.6 3.6 0 0 0-2.35 1.22 3.38 3.38 0 0 0-.83 2.48 2.98 2.98 0 0 0 2.37-1.13Z" />
              </svg>
              Apple ile devam et
            </button>
          </div>

          <p className="mt-7 text-center text-sm text-gray-600">
            Henüz hesabın yok mu?{" "}
            <Link
              href="/kayit"
              className="font-bold text-purple-700 hover:underline"
            >
              Ücretsiz Üye Ol
            </Link>
          </p>
        </div>

        <p className="mt-5 text-center text-sm">
          <Link
            href="/"
            className="text-purple-700 hover:underline"
          >
            ← Ana Sayfaya Dön
          </Link>
        </p>
      </div>
    </main>
  );
}
