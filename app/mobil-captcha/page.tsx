"use client";

import { useEffect, useState } from "react";
import { Turnstile } from "@marsidev/react-turnstile";

const CALLBACK = "paylasgitsin://captcha/callback";

export default function MobilCaptchaPage() {
  const [state, setState] = useState("");
  const [hata, setHata] = useState("");
  const [basarili, setBasarili] = useState(false);
  const [donusUrl, setDonusUrl] = useState("");
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  useEffect(() => {
    setState(new URLSearchParams(window.location.search).get("state") || "");
  }, []);

  const stateGecerli = /^[a-f0-9]{48}$/.test(state);

  return (
    <main className="min-h-screen bg-[#FAF7FF] px-5 py-12 text-center text-slate-900">
      <h1 className="mb-4 text-2xl font-bold text-purple-700">Paylaş Gitsin</h1>
      <p className="mb-6 text-sm">Güvenli giriş için doğrulama yapılıyor.</p>
      {stateGecerli && siteKey ? (
        <div className="flex justify-center">
          <Turnstile
            siteKey={siteKey}
            options={{ theme: "light", appearance: "interaction-only" }}
            onSuccess={(token) => {
              setHata("");
              setBasarili(true);
              const fragment = new URLSearchParams({ state, token }).toString();
              const url = `${CALLBACK}#${fragment}`;
              setDonusUrl(url);
              window.location.assign(url);
            }}
            onExpire={() => { setBasarili(false); setHata("Doğrulamanın süresi doldu. Yeniden dene."); }}
            onError={(code) => {
              setBasarili(false);
              setHata(`Doğrulama başarısız. Hata kodu: ${code ?? "bilinmiyor"}`);
            }}
          />
        </div>
      ) : !siteKey ? (
        <p className="text-red-700">Turnstile Site Key tanımlı değil.</p>
      ) : state ? (
        <p className="text-red-700">Geçersiz doğrulama isteği. Uygulamadan tekrar başlat.</p>
      ) : null}
      {basarili && (
        <div className="mt-5 text-sm text-green-700">
          <p>Doğrulama başarılı. Uygulamaya dönülüyor...</p>
          {donusUrl && <a href={donusUrl} className="mt-4 inline-block font-bold underline">Uygulamaya dön</a>}
        </div>
      )}
      {hata && <p className="mt-5 text-sm text-red-700">{hata}</p>}
    </main>
  );
}
