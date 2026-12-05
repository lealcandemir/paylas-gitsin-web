import { supabase } from "@/lib/supabase";
import Link from "next/link";
import MesajGonder from "./MesajGonder";
import TelefonGoster from "./TelefonGoster";
import FavoriButonu from "./FavoriButonu";
import SikayetButonu from "./SikayetButonu";
import TeslimNoktasiButonu from "./TeslimNoktasiButonu";
import IlanPaylasButonu from "./IlanPaylasButonu";
import IlanFotograf from "./IlanFotograf";
import EsyaTalepButonu from "./EsyaTalepButonu";


export default async function IlanDetay({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const { data: ilan } = await supabase
    .from("ilanlar")
    .select("*")
    .eq("id", id)
    .eq("durum", "aktif")
    .maybeSingle();

  if (!ilan) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#FAF7FF] px-5 py-16 text-slate-900">
        <div className="w-full max-w-lg rounded-3xl border border-purple-100 bg-white px-7 py-12 text-center shadow-sm">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-purple-50 text-4xl">
            📦
          </div>
          <h1 className="mt-6 text-2xl font-extrabold tracking-tight text-slate-900">
            İlan bulunamadı
          </h1>
          <p className="mt-3 text-sm leading-6 text-slate-500">
            İlan kaldırılmış, teslim edilmiş veya henüz yayına alınmamış olabilir.
          </p>
          <Link
            href="/"
            className="mt-7 inline-flex items-center justify-center rounded-xl bg-purple-700 px-6 py-3 text-sm font-bold text-white transition hover:bg-purple-800"
          >
            Ana sayfaya dön
          </Link>
        </div>
      </main>
    );
  }

  const konum =
    ilan.konum ||
    [ilan.il || ilan.sehir, ilan.ilce].filter(Boolean).join(", ");

  return (
    <main className="min-h-screen bg-[#FAF7FF] px-4 pb-16 pt-7 text-slate-900 sm:px-6 sm:pt-10">
      <div className="mx-auto max-w-6xl">
        <nav aria-label="Sayfa konumu" className="mb-6 flex flex-wrap items-center gap-2 text-sm">
          <Link href="/" className="font-medium text-slate-500 transition hover:text-purple-700">
            Ana Sayfa
          </Link>
          <span className="text-slate-300">/</span>
          <span className="font-semibold text-purple-800">İlan Detayı</span>
        </nav>

        <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1.35fr)_minmax(320px,1fr)]">
          <section className="min-w-0 overflow-hidden rounded-3xl border border-purple-100 bg-white shadow-sm">
          <div className="relative">
  <IlanFotograf
  fotografUrl={ilan.fotograf_url ?? null}
  fotograflar={ilan.fotograflar ?? []}
  baslik={ilan.baslik}
  emoji={ilan.emoji}
/>

  <div className="absolute right-4 top-4 z-20 rounded-2xl border border-white/80 bg-white/95 p-2 shadow-sm sm:right-6 sm:top-6">
    <FavoriButonu ilanId={Number(ilan.id)} />
  </div>
</div>

            <div className="border-t border-slate-100 p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-purple-50 px-3 py-1.5 text-xs font-bold text-purple-700">
                  {ilan.kategori || "Diğer"}
                </span>
                <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
                  Paylaşımda
                </span>
              </div>
              <h1 className="mt-4 break-words text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                {ilan.baslik}
              </h1>
              
<div className="mt-4 flex flex-wrap items-center justify-between gap-3">
  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
    <span>
      <strong>İlan No:</strong> {ilan.id}
    </span>

    {ilan.created_at && (
      <span>
        <strong>Yayın Tarihi:</strong>{" "}
        {new Date(ilan.created_at).toLocaleDateString("tr-TR", {
          day: "2-digit",
          month: "long",
          year: "numeric",
        })}
      </span>
    )}
  </div>

  <IlanPaylasButonu />
</div>

              {konum && (
                <p className="mt-3 flex items-start gap-2 text-sm text-slate-500">
                  <span aria-hidden="true">📍</span>
                  <span>{konum}</span>
                </p>
              )}

              <div className="mt-7 border-t border-slate-100 pt-7">
                <h2 className="text-lg font-bold text-slate-900">Ürün açıklaması</h2>
                <p className="mt-3 whitespace-pre-wrap break-words text-[15px] leading-8 text-slate-600">
                  {ilan.aciklama || "Bu ilan için açıklama eklenmemiş."}
                </p>
              </div>
            </div>
          </section>

          <aside className="min-w-0 space-y-5">
            {ilan.enlem != null &&
  ilan.boylam != null &&
  Number.isFinite(Number(ilan.enlem)) &&
  Number.isFinite(Number(ilan.boylam)) && (
    <TeslimNoktasiButonu
      enlem={Number(ilan.enlem)}
      boylam={Number(ilan.boylam)}
    />
  )}
            <div className="rounded-3xl border border-purple-100 bg-white p-6 shadow-sm sm:p-7">
              <p className="text-xs font-extrabold uppercase tracking-widest text-purple-600">
                Paylaş Gitsin
              </p>
              <h2 className="mt-2 text-xl font-extrabold text-slate-900">
                Bu ürün ücretsiz paylaşılıyor
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                Ürünle ilgili soruların için ilan sahibiyle iletişime geçebilirsin.
              </p>

              {ilan.kullanici_id && (
                <>
                  <Link
                    href={`/kullanici/${ilan.kullanici_id}`}
                    className="mt-6 flex items-center justify-between gap-3 rounded-2xl border border-purple-100 bg-purple-50 p-4 transition hover:border-purple-300 hover:bg-purple-100"
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-xl shadow-sm" aria-hidden="true">
                        👤
                      </span>
                      <span className="min-w-0">
                        <span className="block text-xs font-medium text-slate-500">İlan sahibi</span>
                        <span className="mt-1 block text-sm font-bold text-purple-800">
                          Profili görüntüle
                        </span>
                      </span>
                    </span>
                    <span className="text-lg font-bold text-purple-700" aria-hidden="true">→</span>
                  </Link>

<EsyaTalepButonu
  ilanId={Number(ilan.id)}
  ilanSahibiId={String(ilan.kullanici_id)}
/>

                  <div className="mt-6 space-y-4">
                    <MesajGonder
                      ilanId={String(ilan.id)}
                      aliciId={String(ilan.kullanici_id)}
                    />
   <TelefonGoster
  kullaniciId={String(ilan.kullanici_id)}
  ilanId={Number(ilan.id)}
  telefonPaylasimiAcik={ilan.telefon_goster === true}
/>
                  </div>
                </>
              )}
            </div>

            {ilan.kullanici_id && (
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
                <h2 className="text-sm font-bold text-slate-900">Güvenli paylaşım</h2>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Kişisel bilgilerini paylaşırken dikkatli ol. Şüpheli bir ilanı bize bildirebilirsin.
                </p>
                <div className="mt-4">
                  <SikayetButonu
                    ilanId={Number(ilan.id)}
                    ilanSahibiId={String(ilan.kullanici_id)}
                  />
                </div>
              </div>
            )}

            <Link
              href="/"
              className="flex w-full items-center justify-center rounded-2xl border border-purple-200 bg-white px-5 py-3.5 text-sm font-bold text-purple-700 transition hover:bg-purple-50"
            >
              ← Diğer ilanlara göz at
            </Link>
          </aside>
        </div>
      </div>
    </main>
  );
}
