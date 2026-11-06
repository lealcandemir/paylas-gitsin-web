
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export default function KayitPage() {
  const [email, setEmail] = useState("");
  const [sifre, setSifre] = useState("");
  const [mesaj, setMesaj] = useState("");
  const [yukleniyor, setYukleniyor] = useState(false);
  const [sozlesmeOnay, setSozlesmeOnay] = useState(false);

  async function kayitOl(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!sozlesmeOnay) {
  setMesaj("Üye olmak için Kullanıcı Sözleşmesi'ni kabul etmelisin.");
  return;
}
if (!sozlesmeOnay) {
  setMesaj("Google ile devam etmek için Kullanıcı Sözleşmesi'ni kabul etmelisin.");
  return;
}
    setMesaj("");
    setYukleniyor(true);

    

const { data, error } = await supabase.auth.signUp({
  email,
  password: sifre,
});



    if (error) {
      setMesaj("Hata: " + error.message);
    } else if (data.session) {
      setMesaj("Hesabın oluşturuldu ve giriş yaptın!");
    } else {
      setMesaj("E-postanı kontrol et ve hesabını doğrula.");
    }

    setYukleniyor(false);
  }

  async function googleIleGiris() {
    setMesaj("");
    setYukleniyor(true);

   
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
      setMesaj("Google ile giriş hatası: " + error.message);
      setYukleniyor(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#FAF7FF] px-5 py-12 text-slate-900">
      <div className="w-full max-w-md">
        <div className="mb-7 text-center">
          <Link href="/" className="text-3xl font-extrabold text-purple-700">
            Paylaş Gitsin<span className="text-orange-500">.</span>
          </Link>
          <p className="mt-2 text-sm text-gray-500">
            Paylaşmak güzeldir 💜
          </p>
        </div>

        <div className="rounded-2xl border border-purple-100 bg-white p-7 shadow-lg sm:p-9">
          <h1 className="text-center text-2xl font-bold">
            Ücretsiz Üye Ol
          </h1>
          <p className="mt-2 text-center text-sm text-gray-500">
            Paylaşmaya hemen başla!
          </p>

          <form onSubmit={kayitOl} className="mt-7">
            <label className="mb-2 block text-sm font-semibold">
              E-posta
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ornek@mail.com"
              className="mb-5 w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-purple-500"
            />

            <label className="mb-2 block text-sm font-semibold">
              Şifre
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={sifre}
              onChange={(e) => setSifre(e.target.value)}
              placeholder="En az 6 karakter"
              className="w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-purple-500"
            />

<div className="mt-5 rounded-xl border border-purple-100 bg-purple-50 p-4">
  <label className="flex cursor-pointer items-start gap-3">
    <input
      type="checkbox"
      checked={sozlesmeOnay}
      onChange={(e) => setSozlesmeOnay(e.target.checked)}
      className="mt-1 h-4 w-4 accent-purple-700"
    />
    <span className="text-sm leading-6 text-gray-700">
      <Link
        href="/kullanici-sozlesmesi"
        target="_blank"
        className="font-semibold text-purple-700 underline"
      >
        Kullanıcı Sözleşmesi
      </Link>
      {" "}metnini okudum ve kabul ediyorum.
      {" "}
      <Link
        href="/gizlilik-politikasi"
        target="_blank"
        className="font-semibold text-purple-700 underline"
      >
        Gizlilik Politikası
      </Link>
      {" "}ve{" "}
      <Link
        href="/kvkk"
        target="_blank"
        className="font-semibold text-purple-700 underline"
      >
        KVKK Aydınlatma Metni
      </Link>
      {" "}hakkında bilgilendirildim.
    </span>
  </label>
</div>

            <button
              type="submit"
              disabled={yukleniyor || !sozlesmeOnay}
              className="mt-6 w-full rounded-xl bg-purple-700 p-3.5 font-bold text-white hover:bg-purple-800 disabled:opacity-50"
            >
              {yukleniyor ? "Kaydediliyor..." : "E-posta ile Üye Ol"}
            </button>
          </form>

          {mesaj && (
            <p className="mt-4 text-center text-sm text-purple-700">
              {mesaj}
            </p>
          )}

          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-gray-200" />
            <span className="text-xs text-gray-400">veya</span>
            <div className="h-px flex-1 bg-gray-200" />
          </div>

<button
  type="button"
  onClick={googleIleGiris}
  disabled={yukleniyor || !sozlesmeOnay}
  className="mb-3 w-full rounded-xl border border-gray-200 bg-white p-3 font-semibold text-gray-700 transition hover:border-purple-400 hover:bg-purple-50 disabled:opacity-50"
>
  Google ile devam et
</button>


          <button
            type="button"
            disabled
            className="w-full rounded-xl border border-gray-200 p-3 font-semibold text-gray-500 opacity-60"
          >
            Apple ile devam et (yakında)
          </button>

          <p className="mt-7 text-center text-sm text-gray-600">
            Zaten hesabın var mı?{" "}
            <Link href="/giris" className="font-bold text-purple-700">
              Giriş Yap
            </Link>
          </p>
        </div>

        <p className="mt-5 text-center text-sm">
          <Link href="/" className="text-purple-700 hover:underline">
            ← Ana Sayfaya Dön
          </Link>
        </p>
      </div>
    </main>
  );
}
