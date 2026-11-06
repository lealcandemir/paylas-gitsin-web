
"use client";

import { useEffect } from "react";
import { MapContainer } from "react-leaflet/MapContainer";
import { TileLayer } from "react-leaflet/TileLayer";
import { Marker } from "react-leaflet/Marker";
import { Popup } from "react-leaflet/Popup";
import { useMap } from "react-leaflet/hooks";
import { divIcon } from "leaflet";
import "leaflet/dist/leaflet.css";

type Ilan = {
  id: string | number;
  baslik: string;
  il?: string | null;
  sehir?: string | null;
  konum?: string | null;
  enlem?: number | string | null;
  boylam?: number | string | null;
};

type Props = {
  ilanlar: Ilan[];
};

type IlanGrubu = {
  anahtar: string;
  konum: [number, number];
  sehir: string;
  ilanlar: Ilan[];
};

const sehirKoordinatlari: Record<string, [number, number]> = {
  İstanbul: [41.0082, 28.9784],
  Ankara: [39.9334, 32.8597],
  İzmir: [38.4237, 27.1428],
  Bursa: [40.1885, 29.061],
  Antalya: [36.8969, 30.7133],
  Konya: [37.8746, 32.4932],
  Adana: [37, 35.3213],
  Muğla: [37.2153, 28.3636],
  Manisa: [38.6191, 27.4289],
  Aydın: [37.856, 27.8416],
  Denizli: [37.7765, 29.0864],
  Balıkesir: [39.6484, 27.8826],
  Eskişehir: [39.7767, 30.5206],
  Kocaeli: [40.7654, 29.9408],
  Sakarya: [40.7569, 30.3781],
  Tekirdağ: [40.978, 27.511],
  Çanakkale: [40.1467, 26.4086],
  Mersin: [36.8121, 34.6415],
  Gaziantep: [37.0662, 37.3833],
  Kayseri: [38.7312, 35.4787],
  Samsun: [41.2867, 36.33],
  Trabzon: [41.0027, 39.7168],
  Diyarbakır: [37.9144, 40.2306],
  Şanlıurfa: [37.1674, 38.7955],
  Erzurum: [39.9043, 41.2679],
  Van: [38.4942, 43.38],
  Malatya: [38.3552, 38.3095],
  Hatay: [36.2021, 36.1606],
};

function normalize(deger: string) {
  return deger
    .toLocaleLowerCase("tr-TR")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ı/g, "i")
    .trim();
}

function ilanSehriniBul(ilan: Ilan): string | null {
  const alanlar = [ilan.il, ilan.sehir, ilan.konum];

  for (const alan of alanlar) {
    if (!alan) continue;

    const parcalar = alan.split(",").map(normalize);

    const eslesen = Object.keys(sehirKoordinatlari).find(
      (sehir) => parcalar.includes(normalize(sehir))
    );

    if (eslesen) return eslesen;
  }

  return null;
}

function gercekKonumuBul(
  ilan: Ilan
): [number, number] | null {
  if (
    ilan.enlem === null ||
    ilan.enlem === undefined ||
    ilan.boylam === null ||
    ilan.boylam === undefined ||
    ilan.enlem === "" ||
    ilan.boylam === ""
  ) {
    return null;
  }

  const enlem = Number(ilan.enlem);
  const boylam = Number(ilan.boylam);

  if (
    !Number.isFinite(enlem) ||
    !Number.isFinite(boylam)
  ) {
    return null;
  }

  // Türkiye sınırları dışındaki koordinatları kullanma.
  if (
    enlem < 35.5 ||
    enlem > 42.7 ||
    boylam < 25.5 ||
    boylam > 45
  ) {
    return null;
  }

  return [enlem, boylam];
}

function sayiliIsaretOlustur(sayi: number) {
  return divIcon({
    className: "",
    html: `
      <div style="
        width:42px;
        height:42px;
        border-radius:50%;
        background:#7e22ce;
        border:3px solid white;
        color:white;
        display:flex;
        align-items:center;
        justify-content:center;
        font-size:16px;
        font-weight:800;
        box-shadow:0 3px 12px rgba(0,0,0,0.3);
      ">
        ${sayi}
      </div>
    `,
    iconSize: [42, 42],
    iconAnchor: [21, 21],
    popupAnchor: [0, -22],
  });
}

// Harita açıldığında boyutunu doğru hesaplar.
function HaritaBoyutDuzelt() {
  const map = useMap();

  useEffect(() => {
    const duzelt = () => {
      map.invalidateSize({
        pan: false,
        animate: false,
      });
    };

    const zamanlayici = window.setTimeout(duzelt, 200);

    const observer = new ResizeObserver(duzelt);
    observer.observe(map.getContainer());

    return () => {
      window.clearTimeout(zamanlayici);
      observer.disconnect();
    };
  }, [map]);

  return null;
}

export default function HaritaIcerik({ ilanlar }: Props) {
  const grupHaritasi = new Map<string, IlanGrubu>();

  for (const ilan of ilanlar) {
    const gercekKonum = gercekKonumuBul(ilan);
    const sehir = ilanSehriniBul(ilan);

    let anahtar: string;
    let konum: [number, number];

    if (gercekKonum) {
      konum = gercekKonum;

      // Aynı koordinattaki ilanları birleştir.
      anahtar = `konum-${konum[0].toFixed(6)}-${konum[1].toFixed(6)}`;
    } else if (sehir) {
      konum = sehirKoordinatlari[sehir];
      anahtar = `sehir-${sehir}`;
    } else {
      continue;
    }

    const mevcutGrup = grupHaritasi.get(anahtar);

    if (mevcutGrup) {
      mevcutGrup.ilanlar.push(ilan);
    } else {
      grupHaritasi.set(anahtar, {
        anahtar,
        konum,
        sehir: sehir || "Konum",
        ilanlar: [ilan],
      });
    }
  }

  const gruplar = Array.from(grupHaritasi.values());

  const toplamIlan = gruplar.reduce(
    (toplam, grup) => toplam + grup.ilanlar.length,
    0
  );

  const sehirSayisi = new Set(
    gruplar
      .map((grup) => grup.sehir)
      .filter((sehir) => sehir !== "Konum")
  ).size;

  return (
    <div className="relative h-full w-full">
      <MapContainer
        center={[39, 35]}
        zoom={6}
        scrollWheelZoom={true}
        className="h-full w-full rounded-xl"
        style={{
          height: "100%",
          width: "100%",
        }}
      >
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <HaritaBoyutDuzelt />

        {gruplar.map((grup) => (
          <Marker
            key={grup.anahtar}
            position={grup.konum}
            icon={sayiliIsaretOlustur(grup.ilanlar.length)}
          >
            <Popup>
              <div className="min-w-44">
                <strong className="text-base">
                  📍 {grup.sehir}
                </strong>

                <p className="font-bold text-purple-700">
                  {grup.ilanlar.length} ücretsiz ilan
                </p>

                {grup.ilanlar.map((ilan) => (
                  <a
                    key={ilan.id}
                    href={`/ilan/${ilan.id}`}
                    className="my-2 block text-purple-700 underline"
                  >
                    {ilan.baslik}
                  </a>
                ))}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      <div className="pointer-events-none absolute bottom-4 left-4 z-[500] rounded-xl bg-white/95 px-4 py-2 text-sm font-bold text-purple-800 shadow-lg">
        🗺️ {sehirSayisi} şehirde {toplamIlan} ilan
      </div>
    </div>
  );
}
