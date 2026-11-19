"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import GelenTalepler from "./GelenTalepler";


type Ilan = {
  id: string | number;
  baslik: string;
  kategori: string;
  fotograf_url: string | null;
  fotograflar: string[] | null;
  il: string | null;
  sehir: string | null;
  ilce: string | null;
  durum: string;
  ret_nedeni: string | null;
};

const durumFiltreleri = [
  { id: "tumu", ad: "Tüm ilanlar" },
  { id: "aktif", ad: "Yayında" },
  { id: "onay_bekliyor", ad: "Onay bekliyor" },
  { id: "teslim_edildi", ad: "Teslim edildi" },
  { id: "reddedildi", ad: "Reddedildi" },
  { id: "yayindan_kaldirildi", ad: "Yayından kaldırıldı" },
];

function durumBilgisi(durum: string) {
  switch (durum) {
    case "aktif":
      return { ad: "Yayında", renk: "bg-emerald-50 text-emerald-700 ring-emerald-200", nokta: "bg-emerald-500" };
    case "onay_bekliyor":
      return { ad: "Onay bekliyor", renk: "bg-amber-50 text-amber-800 ring-amber-200", nokta: "bg-amber-500" };
    case "teslim_edildi":
      return { ad: "Teslim edildi", renk: "bg-violet-50 text-violet-700 ring-violet-200", nokta: "bg-violet-500" };
    case "reddedildi":
      return { ad: "Reddedildi", renk: "bg-rose-50 text-rose-700 ring-rose-200", nokta: "bg-rose-500" };
    case "yayindan_kaldirildi":
      return { ad: "Yayından kaldırıldı", renk: "bg-slate-100 text-slate-700 ring-slate-200", nokta: "bg-slate-500" };
    default:
      return { ad: durum, renk: "bg-slate-100 text-slate-700 ring-slate-200", nokta: "bg-slate-500" };
  }
}

// Yalnızca bu kullanıcının ilan bucket'ındaki URL'lerini Storage yoluna çevir.
function ilanFotografiYolu(url: string, kullaniciId: string): string | null {
  try {
    const parsed = new URL(url);
    const prefix = "/storage/v1/object/public/ilan-fotograflari/";
    if (!parsed.pathname.startsWith(prefix)) return null;
    const path = decodeURIComponent(parsed.pathname.slice(prefix.length));
    return path.startsWith(`${kullaniciId}/`) && !path.includes("..") ? path : null;
  } catch {
    return null;
  }
}

export default function Ilanlarim() {
  const [ilanlar, setIlanlar] = useState<Ilan[]>([]);
  const [yukleniyor, setYukleniyor] = useState(true);
  const [seciliDurum, setSeciliDurum] = useState("tumu");
  const [silinenId, setSilinenId] = useState<string | null>(null);
  const [teslimEdilenId, setTeslimEdilenId] = useState<string | null>(null);
  const [hata, setHata] = useState("");
  const [oturumDogrulandi, setOturumDogrulandi] = useState(false);

  useEffect(() => {
    let aktif = true;

    async function getir() {
      try {
        const { data: { user }, error: kullaniciHatasi } = await supabase.auth.getUser();
        if (!aktif) return;
        if (!user) {
          window.location.replace("/giris?next=%2Filanlarim");
          return;
        }
        if (kullaniciHatasi) throw kullaniciHatasi;
        setOturumDogrulandi(true);

        const { data, error } = await supabase
          .from("ilanlar")
          .select("id, baslik, kategori, fotograf_url, fotograflar, il, sehir, ilce, durum, ret_nedeni")
          .eq("kullanici_id", user.id);
        if (!aktif) return;
        if (error) throw error;
        setIlanlar(data ?? []);
      } catch (err) {
        console.error("İlanlar yüklenemedi:", err);
        if (aktif) setHata("İlanların yüklenemedi. Sayfayı yenileyerek tekrar deneyebilirsin.");
      } finally {
        if (aktif) setYukleniyor(false);
      }
    }

    getir();
    return () => { aktif = false; };
  }, []);


async function teslimEdildiYap(ilan: Ilan) {
  if (
    teslimEdilenId !== null ||
    silinenId !== null ||
    ilan.durum !== "aktif"
  ) {
    return;
  }

  const onay = window.confirm(
    `"${ilan.baslik}" ilanının teslimatını tamamlamak istiyor musun?\n\n` +
    "Rezervasyon varsa eşya kabul edilen kullanıcıya teslim edilmiş olarak kaydedilecek.\n\n" +
    "İlan yayından kaldırılacak ve bu işlem geri alınamayacak."
  );

  if (!onay) return;

  const id = String(ilan.id);

  setTeslimEdilenId(id);

  try {
    const {
      data: { user },
      error: kullaniciHatasi,
    } = await supabase.auth.getUser();

    if (kullaniciHatasi || !user) {
      alert("İşlem için giriş yapmalısın.");
      return;
    }

    const { data, error } = await supabase.rpc(
      "ilan_teslimatini_tamamla",
      {
        p_ilan_id: Number(ilan.id),
      }
    );

    if (error) {
      alert("Teslimat tamamlanamadı: " + error.message);
      return;
    }

    if (data !== true) {
      alert("Teslimat doğrulanamadı. Lütfen tekrar kontrol et.");
      return;
    }

    setIlanlar((onceki) =>
      onceki.map((item) =>
        String(item.id) === id
          ? { ...item, durum: "teslim_edildi" }
          : item
      )
    );

    alert(
      "Teslimat başarıyla tamamlandı! İlan yayından kaldırıldı."
    );
  } catch (err) {
    console.error("Teslimat işlemi hatası:", err);

    alert(
      "Teslimat sırasında beklenmeyen bir hata oluştu."
    );
  } finally {
    setTeslimEdilenId(null);
  }
}


  async function ilaniSil(ilan: Ilan) {
    if (silinenId !== null || teslimEdilenId !== null) return;
    const onay = window.confirm(
      `"${ilan.baslik}" ilanını kalıcı olarak silmek istediğine emin misin? Bu işlem geri alınamaz.`
    );
    if (!onay) return;

    const id = String(ilan.id);
    setSilinenId(id);
    try {
      const { data: { user }, error: kullaniciHatasi } = await supabase.auth.getUser();
      if (kullaniciHatasi || !user) {
        alert("İlanı silmek için tekrar giriş yapmalısın.");
        return;
      }
      const { data: silinecekIlan, error: okumaHatasi } = await supabase
        .from("ilanlar")
        .select("fotograf_url, fotograflar")
        .eq("id", ilan.id)
        .eq("kullanici_id", user.id)
        .maybeSingle();
      if (okumaHatasi || !silinecekIlan) {
        alert("İlan fotoğrafları okunamadı; silme işlemi yapılmadı.");
        return;
      }
      const { data, error } = await supabase
        .from("ilanlar")
        .delete()
        .eq("id", ilan.id)
        .eq("kullanici_id", user.id)
        .select("id");
      if (error) {
        alert("İlan silinemedi: " + error.message);
        return;
      }
      if (!data || data.length === 0) {
        alert("İlan bulunamadı veya silme yetkin yok.");
        return;
      }
      setIlanlar((onceki) => onceki.filter((item) => String(item.id) !== id));

      // Veritabanı kaydı silindikten sonra Storage dosyalarını temizle.
      const eskiUrlListesi = [silinecekIlan.fotograf_url, ...(silinecekIlan.fotograflar ?? [])]
        .filter((url): url is string => typeof url === "string");
      const yollar = [...new Set(eskiUrlListesi
        .map((url) => ilanFotografiYolu(url, user.id))
        .filter((yol): yol is string => !!yol))];
      if (yollar.length > 0) {
        try {
          const { error: temizlemeHatasi } = await supabase.storage
            .from("ilan-fotograflari")
            .remove(yollar);
          if (temizlemeHatasi) console.warn("İlan fotoğrafları temizlenemedi:", temizlemeHatasi);
        } catch (temizlemeHatasi) {
          console.warn("İlan fotoğrafları temizlenemedi:", temizlemeHatasi);
        }
      }
      alert("İlan başarıyla silindi.");
    } catch (err) {
      console.error("İlan silme hatası:", err);
      alert("İlan silinirken beklenmeyen bir hata oluştu.");
    } finally {
      setSilinenId(null);
    }
  }

  const sayi = (durum: string) => ilanlar.filter((ilan) => ilan.durum === durum).length;
  const filtrelenmisIlanlar = seciliDurum === "tumu"
    ? ilanlar
    : ilanlar.filter((ilan) => ilan.durum === seciliDurum);
  const islemSuruyor = silinenId !== null || teslimEdilenId !== null;

  if (!oturumDogrulandi) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F8F7FC] px-4">
        <div className="text-center text-violet-700">
          <p className="font-semibold">Oturum kontrol ediliyor...</p>
          {hata && <p className="mt-3 text-sm text-rose-700">{hata}</p>}
          {hata && <a className="mt-3 inline-block underline" href="/giris?next=%2Filanlarim">Giriş yap</a>}
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F8F7FC] px-4 pb-20 pt-8 text-slate-900 sm:px-6 sm:pt-12">
      <div className="mx-auto max-w-6xl">
        <a href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-violet-700 transition hover:text-violet-900">
          <span aria-hidden="true">←</span> Ana sayfaya dön
        </a>

        <div className="mt-7 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-violet-100 px-3 py-1 text-xs font-bold tracking-wide text-violet-700">
              PAYLAŞ GİTSİN <span className="h-1 w-1 rounded-full bg-violet-400" /> İLAN YÖNETİMİ
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">İlanlarım</h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500 sm:text-base">
              Paylaştığın eşyaları, başvuruların durumunu ve tamamlanan paylaşımlarını tek yerden yönet.
            </p>
          </div>
          <a
            href="/ilan-ver"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl bg-orange-500 px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-orange-600"
          >
            <span className="text-lg leading-none">+</span> Yeni ilan oluştur
          </a>
        </div>

        {!yukleniyor && !hata && (
          <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[
              { ad: "Toplam ilan", deger: ilanlar.length, ikon: "▦", renk: "text-violet-700", zemin: "bg-violet-100" },
              { ad: "Yayında", deger: sayi("aktif"), ikon: "↗", renk: "text-emerald-700", zemin: "bg-emerald-100" },
              { ad: "Onay bekliyor", deger: sayi("onay_bekliyor"), ikon: "◷", renk: "text-amber-700", zemin: "bg-amber-100" },
              { ad: "Teslim edildi", deger: sayi("teslim_edildi"), ikon: "✓", renk: "text-orange-700", zemin: "bg-orange-100" },
            ].map((kart) => (
              <div key={kart.ad} className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-5">
                <div className={`flex h-9 w-9 items-center justify-center rounded-xl text-xl font-bold ${kart.zemin} ${kart.renk}`} aria-hidden="true">
                  {kart.ikon}
                </div>
                <p className="mt-4 text-3xl font-extrabold tracking-tight text-slate-950">{kart.deger}</p>
                <p className="mt-1 text-sm font-medium text-slate-500">{kart.ad}</p>
              </div>
            ))}
          </div>
        )}

        {yukleniyor ? (
          <div className="mt-8 rounded-2xl border border-slate-100 bg-white px-6 py-16 text-center text-slate-500" role="status">
            İlanların yükleniyor...
          </div>
        ) : hata ? (
          <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 px-6 py-8 text-center text-red-700" role="alert">
            {hata}
          </div>
        ) : ilanlar.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-dashed border-violet-200 bg-white px-6 py-16 text-center shadow-sm">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-50 text-3xl" aria-hidden="true">📦</div>
            <h2 className="mt-5 text-xl font-bold text-slate-900">Henüz bir ilan oluşturmadın</h2>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">Kullanmadığın bir eşyayı paylaşarak ilk ilanını oluşturabilirsin.</p>
            <a href="/ilan-ver" className="mt-6 inline-flex rounded-xl bg-orange-500 px-5 py-3 text-sm font-bold text-white transition hover:bg-orange-600">
              İlk ilanımı oluştur
            </a>
          </div>
        ) : (
          <section className="mt-9" aria-label="İlan listesi">
            <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900">İlan listesi</h2>
                <p className="mt-1 text-sm text-slate-500">Durum seçerek ilanlarını filtreleyebilirsin.</p>
              </div>
              <p className="text-sm font-medium text-slate-500">{filtrelenmisIlanlar.length} ilan gösteriliyor</p>
            </div>

            <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-4 sm:mx-0 sm:px-0" aria-label="Duruma göre filtrele">
              {durumFiltreleri.map((filtre) => {
                const secili = seciliDurum === filtre.id;
                const adet = filtre.id === "tumu" ? ilanlar.length : sayi(filtre.id);
                return (
                  <button
                    key={filtre.id}
                    type="button"
                    onClick={() => setSeciliDurum(filtre.id)}
                    aria-pressed={secili}
                    className={`shrink-0 whitespace-nowrap rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
                      secili
                        ? "border-violet-700 bg-violet-700 text-white shadow-sm"
                        : "border-slate-200 bg-white text-slate-600 hover:border-violet-300 hover:bg-violet-50"
                    }`}
                  >
                    {filtre.ad}
                    <span className={`ml-2 rounded-md px-1.5 py-0.5 text-xs ${secili ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500"}`}>
                      {adet}
                    </span>
                  </button>
                );
              })}
            </div>

            {filtrelenmisIlanlar.length === 0 ? (
              <div className="mt-3 rounded-3xl border border-dashed border-violet-200 bg-white px-6 py-14 text-center">
                <div className="text-4xl" aria-hidden="true">📭</div>
                <h3 className="mt-4 text-lg font-bold text-slate-900">Bu durumda ilan bulunamadı</h3>
                <p className="mt-2 text-sm text-slate-500">Diğer ilanlarını görmek için tüm ilanlara dönebilirsin.</p>
                <button type="button" onClick={() => setSeciliDurum("tumu")} className="mt-5 rounded-xl bg-violet-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-violet-800">
                  Tüm ilanları göster
                </button>
              </div>
            ) : (
              <div className="mt-3 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {filtrelenmisIlanlar.map((ilan) => {
                  const durum = durumBilgisi(ilan.durum);
                  const konum = [ilan.il || ilan.sehir, ilan.ilce].filter(Boolean).join(", ");
                  return (
                    <article key={ilan.id} className="flex h-full flex-col overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                      <div className="relative flex h-52 items-center justify-center overflow-hidden bg-[#F3F0F9]">
                        {ilan.fotograf_url ? (
                          // Supabase'den gelen ilan görselinin tamamı görünür; kırpılmaz.
                          <img src={ilan.fotograf_url} alt={ilan.baslik} className="h-full w-full object-contain" />
                        ) : (
                          <div className="flex flex-col items-center gap-2 text-violet-300">
                            <span className="text-6xl" aria-hidden="true">📦</span>
                            <span className="text-xs font-semibold">Fotoğraf eklenmemiş</span>
                          </div>
                        )}
                        <span className={`absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold shadow-sm ring-1 ring-inset ${durum.renk}`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${durum.nokta}`} aria-hidden="true" />
                          {durum.ad}
                        </span>
                      </div>

                      <div className="flex flex-1 flex-col p-5">
                        <p className="text-xs font-bold uppercase tracking-wide text-violet-600">{ilan.kategori}</p>
                        <h3 className="mt-2 line-clamp-2 text-lg font-bold leading-6 text-slate-900">{ilan.baslik}</h3>
                        <p className="mt-3 text-sm text-slate-500">📍 {konum || "Konum belirtilmedi"}</p>

                        {ilan.durum === "onay_bekliyor" && (
                          <p className="mt-4 rounded-xl bg-amber-50 px-3 py-2.5 text-xs leading-5 text-amber-800">İlanın yönetici onayını bekliyor.</p>
                        )}
                        {ilan.durum === "reddedildi" && (
                          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3 py-3 text-sm leading-6 text-rose-800">
                            <p className="font-bold">❌ İlanın yönetici tarafından reddedildi.</p>
                            <p className="mt-2 font-semibold">Ret nedeni:</p>
                            <p className="whitespace-pre-wrap break-words">
                              {ilan.ret_nedeni?.trim() || "Bu ilan için henüz bir ret açıklaması bulunmuyor."}
                            </p>
                            <p className="mt-2 text-xs text-rose-700">
                              İlanını düzenleyip kaydettiğinde yeniden yönetici onayına gönderilir.
                            </p>
                          </div>
                        )}
                        {ilan.durum === "teslim_edildi" && (
                          <p className="mt-4 rounded-xl bg-violet-50 px-3 py-2.5 text-xs leading-5 text-violet-700">Bu paylaşım tamamlandı. İlan artık yayında değil.</p>
                        )}
                        {ilan.durum === "yayindan_kaldirildi" && (
                          <p className="mt-4 rounded-xl bg-slate-100 px-3 py-2.5 text-xs leading-5 text-slate-600">Bu ilan yayından kaldırıldı.</p>
                        )}

{ilan.durum === "aktif" && (
  <GelenTalepler ilanId={Number(ilan.id)} />
)}

                        <div className="mt-auto space-y-2 pt-6">
                          {ilan.durum === "aktif" && (
                            <>
                              <a href={`/ilan/${ilan.id}`} className="flex w-full items-center justify-center rounded-xl bg-violet-700 px-4 py-3 text-sm font-bold text-white transition hover:bg-violet-800">
                                İlanı görüntüle <span className="ml-2" aria-hidden="true">↗</span>
                              </a>
                              <button
                                type="button"
                                onClick={() => teslimEdildiYap(ilan)}
                                disabled={islemSuruyor}
                                className="flex w-full items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-800 transition hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                               
{teslimEdilenId === String(ilan.id)
  ? "Teslimat tamamlanıyor..."
  : "✓ Teslimatı Tamamla"}

                              </button>
                            </>
                          )}
                          {ilan.durum !== "teslim_edildi" && (
                            <a href={`/ilan-duzenle/${ilan.id}`} className="flex w-full items-center justify-center rounded-xl border border-violet-200 bg-white px-4 py-3 text-sm font-semibold text-violet-700 transition hover:bg-violet-50">
                              {ilan.durum === "reddedildi" ? "✎ İlanı Düzenle ve Tekrar Gönder" : "✎ İlanı düzenle"}
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => ilaniSil(ilan)}
                            disabled={islemSuruyor}
                            className="flex w-full items-center justify-center rounded-xl px-4 py-3 text-sm font-semibold text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {silinenId === String(ilan.id) ? "Siliniyor..." : "İlanı sil"}
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}
      </div>
    </main>
  );
}
