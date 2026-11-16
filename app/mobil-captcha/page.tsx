
"use client";

import { useState } from "react";
import { Turnstile } from "@marsidev/react-turnstile";

export default function MobilCaptchaPage() {
  const [hata, setHata] = useState("");

  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  const ilet = (data: object) => {
    const bridge = window as Window & {
      ReactNativeWebView?: {
        postMessage: (message: string) => void;
      };
    };

    bridge.ReactNativeWebView?.postMessage(JSON.stringify(data));
  };

  return (
    <main className="min-h-screen bg-[#FAF7FF] px-5 py-12 text-center text-slate-900">
      <h1 className="mb-4 text-xl font-bold text-purple-700">
        Paylaş Gitsin
      </h1>

      <p className="mb-6 text-sm">
        Devam etmek için güvenlik doğrulamasını tamamla.
      </p>

      {siteKey ? (
        <div className="flex justify-center">
          <Turnstile
            siteKey={siteKey}
            options={{ theme: "light" }}
            onSuccess={(token) => {
              ilet({ type: "success", token });
            }}
            onExpire={() => {
              ilet({ type: "expired" });
            }}
            onError={(errorCode) => {
              console.error("TURNSTILE HATA KODU:", errorCode);
              setHata(`Doğrulama başarısız oldu. Hata kodu: ${errorCode ?? "bilinmiyor"}`);
              ilet({ type: "error", errorCode });
            }}
          />
        </div>
      ) : (
        <p className="text-red-700">
          Turnstile Site Key tanımlı değil.
        </p>
      )}

      {hata && (
        <p className="mt-4 text-sm text-red-700">
          {hata}
        </p>
      )}
    </main>
  );
}
