
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { Turnstile } from "@marsidev/react-turnstile";

function GoogleLogo() {
  return (
    <svg width="21" height="21" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.25 5.48-4.76 7.18l7.73 6C44.42 38.03 46.98 31.88 46.98 24.55z"/>
      <path fill="#FBBC05" d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.77-4.59l-7.98-6.2A23.9 23.9 0 0 0 0 24c0 3.87.93 7.52 2.56 10.78l7.97-6.19z"/>
      <path fill="#34A853" d="M24 48c6.48 0 11.92-2.13 15.89-5.8l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
    </svg>
  );
}

function AppleLogo() {
  return (
    <svg width="21" height="23" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.05 12.54c.03 3.14 2.75 4.19 2.78 4.2-.02.07-.43 1.49-1.43 2.96-.86 1.27-1.76 2.53-3.17 2.56-1.39.03-1.84-.83-3.43-.83-1.6 0-2.1.8-3.42.86-1.37.05-2.41-1.38-3.28-2.64-1.78-2.57-3.14-7.27-1.31-10.44A5.08 5.08 0 0 1 8.65 6.7c1.34-.03 2.61.91 3.43.91.81 0 2.34-1.13 3.95-.96.67.03 2.54.27 3.74 2.03-.1.06-2.74 1.6-2.72 3.86zM14.97 4.95A5 5 0 0 0 16.12 1a5.08 5.08 0 0 0-3.29 1.87 4.8 4.8 0 0 0-1.18 3.83c1.25.1 2.53-.64 3.32-1.75z"/>
    </svg>
  );
}

export default function KayitPage() {
  const [email, setEmail] = useState("");
  const [sifre, setSifre] = useState("");
  const [sifreGoster, setSifreGoster] = useState(false);
  const [mesaj, setMesaj] = useState("");
  const [hataMi, setHataMi] = useState(false);
  const [yukleniyor, setYukleniyor] = useState(false);
  const [sozlesmeOnay, setSozlesmeOnay] = useState(false);
  const [yasOnayi, setYasOnayi] = useState(false);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [captchaSurum, setCaptchaSurum] = useState(0);
  const captchaSiteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  function bildirim(metin: string, hata = false) {
    setMesaj(metin);
    setHataMi(hata);
  }

  async function kayitOl(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sifre.length < 8) {
      bildirim("Şifren en az 8 karakter olmalıdır.", true);
      return;
    }
    if (!yasOnayi) { bildirim("Üye olmak için 18 yaşını doldurmuş olmalısın.", true); return; }
    if (!sozlesmeOnay) {
      bildirim("Üye olmak için Kullanıcı Sözleşmesi'ni kabul etmelisin.", true);
      return;
    }

    if (!captchaSiteKey) {
      bildirim("Güvenlik doğrulaması yapılandırılmamış. Lütfen daha sonra tekrar dene.", true);
      return;
    }

    if (!captchaToken) {
      bildirim("Lütfen güvenlik doğrulamasının tamamlanmasını bekle.", true);
      return;
    }

    bildirim("");
    setYukleniyor(true);

    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password: sifre,
        options: { captchaToken },
      });

      if (error) {
        const captchaHatasi = error.message.toLowerCase().includes("captcha");
        bildirim(
          captchaHatasi
            ? "Güvenlik doğrulaması geçersiz veya süresi dolmuş. Lütfen tekrar doğrula."
            : "Kayıt hatası: " + error.message,
          true
        );
        setCaptchaToken(null);
        setCaptchaSurum((v) => v + 1);
      } else if (data.session) {
        bildirim("Hesabın oluşturuldu ve giriş yaptın!");
      } else {
        bildirim("Kayıt talebin alındı. E-postanı kontrol ederek hesabını doğrula.");
      }
    } catch {
      bildirim("Beklenmeyen bir hata oluştu. Lütfen tekrar dene.", true);
      setCaptchaToken(null);
      setCaptchaSurum((v) => v + 1);
    } finally {
      setYukleniyor(false);
    }
  }

  async function googleIleGiris() {
    if (!yasOnayi) { bildirim("Üye olmak için 18 yaşını doldurmuş olmalısın.", true); return; }
    if (!sozlesmeOnay) {
      bildirim("Google ile devam etmek için Kullanıcı Sözleşmesi'ni kabul etmelisin.", true);
      return;
    }

    bildirim("");
    setYukleniyor(true);

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: window.location.origin,
          queryParams: {
            prompt: "select_account",
          },
        },
      });

      if (error) {
        bildirim("Google ile giriş hatası: " + error.message, true);
      }
    } catch {
      bildirim("Google bağlantısı kurulamadı. Tekrar dene.", true);
    } finally {
      setYukleniyor(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#FAF8FF] px-4 py-10 text-slate-900 sm:px-6">
      <div className="pointer-events-none absolute -left-32 top-12 h-80 w-80 rounded-full bg-purple-200/40 blur-3xl" />
      <div className="pointer-events-none absolute -right-32 bottom-12 h-80 w-80 rounded-full bg-orange-100/60 blur-3xl" />

      <div className="relative z-10 w-full max-w-[460px]">
        <div className="mb-7 text-center">
          <Link href="/" className="inline-flex items-center gap-1 text-3xl font-black tracking-tight text-[#6D28D9]">
            Paylaş Gitsin<span className="text-orange-500">.</span>
          </Link>
          <p className="mt-2 text-sm font-medium text-slate-500">
            Paylaşmanın yeni adresi
          </p>
        </div>

        <div className="rounded-[28px] border border-purple-100 bg-white p-6 shadow-[0_20px_65px_-25px_rgba(109,40,217,0.24)] sm:p-9">
          <div className="text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-600 to-violet-500 text-2xl text-white shadow-lg shadow-purple-200">
              ♡
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
              Aramıza katıl!
            </h1>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Ücretsiz hesabını oluştur, paylaşmaya başla.
            </p>
          </div>

          <form onSubmit={kayitOl} className="mt-7 space-y-5">
            <div>
              <label htmlFor="kayit-email" className="mb-2 block text-sm font-semibold text-slate-700">
                E-posta adresi
              </label>
              <input
                id="kayit-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ornek@eposta.com"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-purple-500 focus:bg-white focus:ring-4 focus:ring-purple-100"
              />
            </div>

            <div>
              <label htmlFor="kayit-sifre" className="mb-2 block text-sm font-semibold text-slate-700">
                Şifre
              </label>
              <div className="relative">
                <input
                  id="kayit-sifre"
                  type={sifreGoster ? "text" : "password"}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={sifre}
                  onChange={(e) => setSifre(e.target.value)}
                  placeholder="En az 8 karakter"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 pr-24 text-sm outline-none transition placeholder:text-slate-400 focus:border-purple-500 focus:bg-white focus:ring-4 focus:ring-purple-100"
                />
                <button
                  type="button"
                  onClick={() => setSifreGoster(!sifreGoster)}
                  aria-label={sifreGoster ? "Şifreyi gizle" : "Şifreyi göster"}
                  className="absolute inset-y-0 right-3 px-2 text-xs font-semibold text-purple-700 hover:text-purple-900"
                >
                  {sifreGoster ? "Gizle" : "Göster"}
                </button>
              </div>
              <p className="mt-2 text-xs text-slate-400">
                Güvenliğin için en az 8 karakter kullan.
              </p>
            </div>

            <div className="space-y-3 rounded-2xl border border-purple-100 bg-[#FAF7FF] p-4">
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={yasOnayi}
                  onChange={(e) => setYasOnayi(e.target.checked)}
                  className="mt-1 h-4 w-4 shrink-0 accent-purple-700"
                />
                <span className="text-xs leading-6 text-slate-700 sm:text-sm">
                  18 yaşımı doldurduğumu beyan ediyorum.
                </span>
              </label>

              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={sozlesmeOnay}
                  onChange={(e) => setSozlesmeOnay(e.target.checked)}
                  className="mt-1 h-4 w-4 shrink-0 accent-purple-700"
                />
                <span className="text-xs leading-6 text-slate-700 sm:text-sm">
                  <Link
                    href="/hukuki/2026-12-05/kullanici-sozlesmesi"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bold text-purple-700 underline underline-offset-2"
                  >
                    Kullanıcı Sözleşmesi
                  </Link>{" "}
                  metnini okudum ve kabul ediyorum.
                </span>
              </label>

              <div className="border-t border-purple-100 pt-3">
                <p className="text-xs leading-6 text-slate-600">
                  Kişisel verilerinizin işlenmesi hakkında{" "}
                  <Link href="/hukuki/2026-12-05/kvkk" target="_blank" rel="noopener noreferrer" className="font-semibold text-purple-700 underline underline-offset-2">
                    KVKK Aydınlatma Metni
                  </Link>{" "}
                  ve{" "}
                  <Link href="/hukuki/2026-12-05/gizlilik-politikasi" target="_blank" rel="noopener noreferrer" className="font-semibold text-purple-700 underline underline-offset-2">
                    Gizlilik ve Çerez Politikası
                  </Link>{" "}
                  üzerinden bilgi alabilirsiniz. Bu bilgilendirme açık rıza talebi değildir.
                </p>
              </div>
            </div>

            {!captchaSiteKey && (
              <p className="text-center text-sm text-red-600">
                Güvenlik doğrulaması yapılandırılmamış. Lütfen daha sonra tekrar dene.
              </p>
            )}

            {captchaSiteKey && (
              <div className="flex justify-center">
                <Turnstile
                  key={captchaSurum}
                  siteKey={captchaSiteKey}
                  options={{ theme: "light" }}
                  onSuccess={(token) => setCaptchaToken(token)}
                  onExpire={() => setCaptchaToken(null)}
                  onError={() => setCaptchaToken(null)}
                />
              </div>
            )}

            <button
              type="submit"
              disabled={yukleniyor || !yasOnayi || !sozlesmeOnay || !captchaSiteKey || !captchaToken}
              className="w-full rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#9333EA] px-4 py-3.5 text-sm font-bold text-white shadow-lg shadow-purple-200 transition hover:from-[#6D28D9] hover:to-[#7E22CE] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {yukleniyor ? "Hesabın oluşturuluyor..." : "Ücretsiz hesap oluştur"}
            </button>
          </form>

          {mesaj && (
            <div
              role="status"
              aria-live="polite"
              className={`mt-5 rounded-xl border px-4 py-3 text-sm ${
                hataMi
                  ? "border-red-200 bg-red-50 text-red-700"
                  : "border-emerald-200 bg-emerald-50 text-emerald-700"
              }`}
            >
              {mesaj}
            </div>
          )}

          <div className="my-6 flex items-center gap-4">
            <div className="h-px flex-1 bg-slate-200" />
            <span className="text-xs font-medium text-slate-400">veya şununla devam et</span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          <div className="space-y-3">
            <button
              type="button"
              onClick={googleIleGiris}
              disabled={yukleniyor || !yasOnayi || !sozlesmeOnay}
              className="flex w-full items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm font-semibold text-slate-800 transition hover:border-purple-300 hover:bg-purple-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <GoogleLogo />
              Google ile devam et
            </button>

            <button
              type="button"
              disabled
              title="Apple ile giriş yakında kullanıma açılacak"
              className="flex w-full cursor-not-allowed items-center justify-center gap-3 rounded-xl bg-[#181818] px-4 py-3.5 text-sm font-semibold text-white opacity-65"
            >
              <AppleLogo />
              Apple ile devam et · Yakında
            </button>
          </div>

          <p className="mt-7 text-center text-sm text-slate-600">
            Zaten hesabın var mı?{" "}
            <Link href="/giris" className="font-bold text-purple-700 hover:underline">
              Giriş yap
            </Link>
          </p>
        </div>

        <p className="mt-6 text-center text-sm">
          <Link href="/" className="font-medium text-purple-700 hover:underline">
            ← Ana sayfaya dön
          </Link>
        </p>
      </div>
    </main>
  );
}
