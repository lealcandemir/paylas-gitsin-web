"use client";

// Sponsor anlaşması yapıldığında reklam bilgilerini buraya ekleyin.
// Boş bırakılan alanlar sayfada görünmez.
// Görsel adresleri kendi /public/reklamlar/ klasörünüzden verilebilir.

type Reklam = {
  id: string;
  baslik: string;
  gorsel: string;
  hedef: string;
  aciklama?: string;
};

const kartReklamlari: Reklam[] = [
  // { id: "sponsor-1", baslik: "Sponsor marka", gorsel: "/reklamlar/sponsor-kart.webp", hedef: "https://ornek.com", aciklama: "Sponsor mesajı" },
];

const bannerReklamlari: Record<"ust" | "alt", Reklam | null> = {
  ust: null,
  alt: null,
  // ust: { id: "banner-ust", baslik: "Sponsor", gorsel: "/reklamlar/banner-ust.webp", hedef: "https://ornek.com" },
};

function guvenliHedef(hedef: string): string | null {
  try {
    const url = new URL(hedef);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
}

export function ReklamKarti({ sira }: { sira: number }) {
  if (kartReklamlari.length === 0) return null;
  const reklam = kartReklamlari[sira % kartReklamlari.length];
  const hedef = guvenliHedef(reklam.hedef);
  if (!hedef) return null;
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-[1.6rem] border border-orange-200 bg-white shadow-sm">
      <div className="relative flex h-64 items-center justify-center bg-orange-50">
        <img src={reklam.gorsel} alt={reklam.baslik} loading="lazy" className="h-full w-full object-contain" />
        <span className="absolute left-4 top-4 rounded-full bg-slate-900 px-3 py-1.5 text-xs font-bold text-white">Reklam</span>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="text-xl font-black text-slate-900">{reklam.baslik}</h3>
        {reklam.aciklama && <p className="mt-2 text-sm text-slate-600">{reklam.aciklama}</p>}
        <a href={hedef} target="_blank" rel="noopener noreferrer sponsored" className="mt-auto inline-flex justify-center rounded-xl bg-orange-500 px-4 py-3 text-sm font-bold text-white hover:bg-orange-600">Reklamı incele</a>
      </div>
    </article>
  );
}

export function ReklamBanner({ konum }: { konum: "ust" | "alt" }) {
  const reklam = bannerReklamlari[konum];
  if (!reklam) return null;
  const hedef = guvenliHedef(reklam.hedef);
  if (!hedef) return null;
  return (
    <section aria-label="Sponsorlu reklam" className="pt-10 sm:pt-14">
      <div className="mb-2 text-right text-xs font-semibold text-slate-500">Reklam</div>
      <a href={hedef} target="_blank" rel="noopener noreferrer sponsored" aria-label={`${reklam.baslik} reklamı`} className="block overflow-hidden rounded-2xl border border-purple-100 bg-white shadow-sm">
        <img src={reklam.gorsel} alt={reklam.baslik} loading="lazy" className="h-auto max-h-64 w-full object-contain" />
      </a>
    </section>
  );
}
