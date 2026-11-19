
"use client";

type Reklam = {
  id: string;
  baslik: string;
  aciklama: string;
  hedef: string;
  buton: string;
  emoji: string;
  gorsel?: string;
  sponsorlu?: boolean;
};

const kartReklamlari: Reklam[] = [
  {
    id: "paylas-gitsin-kart",
    baslik: "Kullanmadığın eşyalar yeni sahibini bekliyor!",
    aciklama:
      "Eşyalarını ücretsiz paylaş, ihtiyacı olan birine ulaştır. Paylaşmanın dijital hali!",
    hedef: "/ilan-ver",
    buton: "Ücretsiz ilan ver",
    emoji: "🎁",
  },
  {
    id: "paylas-gitsin-kesfet",
    baslik: "Birinin paylaşımı senin ihtiyacın olabilir!",
    aciklama:
      "Türkiye genelindeki ücretsiz eşyaları keşfet. Beğendiğin ilanı incele ve paylaşan kişiyle iletişime geç.",
    hedef: "/#ilanlar",
    buton: "İlanları keşfet",
    emoji: "📦",
  },
];

const bannerReklamlari: Record<"ust" | "alt", Reklam | null> = {
  ust: {
    id: "paylas-gitsin-banner-ust",
    baslik: "Paylaşmanın Dijital Hali",
    aciklama:
      "Kullanmadığın eşyalar çöpe gitmesin. Paylaş Gitsin ile ücretsiz ilan oluştur!",
    hedef: "/ilan-ver",
    buton: "Hemen paylaş",
    emoji: "💜",
  },
  alt: {
    id: "paylas-gitsin-banner-alt",
    baslik: "İyilik Paylaştıkça Çoğalır",
    aciklama:
      "Binlerce eşyanın yeni bir hikâyesi olabilir. Sen de paylaşımın bir parçası ol!",
    hedef: "/#ilanlar",
    buton: "Paylaşımları keşfet",
    emoji: "🧡",
  },
};

function guvenliHedef(hedef: string): string | null {
  if (hedef.startsWith("/") && !hedef.startsWith("//")) {
    return hedef;
  }

  try {
    const url = new URL(hedef);

    if (url.protocol === "https:" || url.protocol === "http:") {
      return url.href;
    }

    return null;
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
    <article className="flex h-full flex-col overflow-hidden rounded-[1.6rem] border border-purple-200 bg-white shadow-[0_8px_28px_rgba(41,21,79,.07)]">
      <div className="relative flex h-64 items-center justify-center overflow-hidden bg-gradient-to-br from-[#32135f] via-purple-700 to-orange-500 p-6">
        {reklam.gorsel ? (
          <img
            src={reklam.gorsel}
            alt={reklam.baslik}
            loading="lazy"
            className="h-full w-full object-contain"
          />
        ) : (
          <div className="text-center text-white">
            <div className="text-7xl">{reklam.emoji}</div>
            <p className="mt-5 text-2xl font-black">
              Paylaş Gitsin
              <span className="text-orange-300">.</span>
            </p>
            <p className="mt-1 text-sm font-semibold text-white/80">
              Paylaşmanın Dijital Hali
            </p>
          </div>
        )}

        <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-purple-800">
          {reklam.sponsorlu ? "Reklam" : "Paylaş Gitsin"}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <p className="text-xs font-extrabold uppercase tracking-widest text-orange-500">
          Paylaşmanın Dijital Hali
        </p>

        <h3 className="mt-3 text-xl font-black leading-snug text-slate-900">
          {reklam.baslik}
        </h3>

        <p className="mt-3 text-sm leading-6 text-slate-600">
          {reklam.aciklama}
        </p>

        <a
          href={hedef}
          target={hedef.startsWith("/") ? undefined : "_blank"}
          rel={hedef.startsWith("/") ? undefined : "noopener noreferrer sponsored"}
          className="mt-auto inline-flex justify-center rounded-xl bg-orange-500 px-4 py-3 text-sm font-bold text-white transition hover:bg-orange-600"
        >
          {reklam.buton}
        </a>
      </div>
    </article>
  );
}

export function ReklamBanner({
  konum,
}: {
  konum: "ust" | "alt";
}) {
  const reklam = bannerReklamlari[konum];

  if (!reklam) return null;

  const hedef = guvenliHedef(reklam.hedef);

  if (!hedef) return null;

  return (
    <section
      aria-label={reklam.sponsorlu ? "Sponsorlu reklam" : "Paylaş Gitsin tanıtımı"}
      className="pt-10 sm:pt-14"
    >
      <div className="mb-2 text-right text-xs font-semibold text-slate-500">
        {reklam.sponsorlu ? "Reklam" : "Paylaş Gitsin'den"}
      </div>

      <a
        href={hedef}
        target={hedef.startsWith("/") ? undefined : "_blank"}
        rel={hedef.startsWith("/") ? undefined : "noopener noreferrer sponsored"}
        className="group block overflow-hidden rounded-[1.75rem] border border-purple-200 bg-gradient-to-r from-[#32135f] via-purple-700 to-orange-500 shadow-[0_15px_40px_rgba(60,25,110,.15)] transition hover:shadow-xl"
      >
        {reklam.gorsel ? (
          <img
            src={reklam.gorsel}
            alt={reklam.baslik}
            loading="lazy"
            className="max-h-64 w-full object-contain"
          />
        ) : (
          <div className="flex flex-col items-center justify-between gap-6 p-7 text-center text-white sm:flex-row sm:p-10 sm:text-left">
            <div className="flex flex-col items-center gap-5 sm:flex-row">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl bg-white/15 text-5xl">
                {reklam.emoji}
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-orange-200">
                  Paylaş Gitsin
                </p>

                <h3 className="mt-2 text-2xl font-black sm:text-3xl">
                  {reklam.baslik}
                </h3>

                <p className="mt-3 max-w-xl text-sm leading-6 text-white/85">
                  {reklam.aciklama}
                </p>
              </div>
            </div>

            <span className="shrink-0 rounded-xl bg-white px-6 py-3.5 text-sm font-extrabold text-purple-800 transition group-hover:bg-orange-50">
              {reklam.buton}
            </span>
          </div>
        )}
      </a>
    </section>
  );
}
