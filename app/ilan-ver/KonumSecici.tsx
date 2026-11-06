
"use client";

import { useEffect, useState } from "react";
import { MapContainer } from "react-leaflet/MapContainer";
import { TileLayer } from "react-leaflet/TileLayer";
import { Marker } from "react-leaflet/Marker";
import { useMap, useMapEvents } from "react-leaflet/hooks";
import { divIcon, latLngBounds } from "leaflet";
import "leaflet/dist/leaflet.css";

type Konum = {
  enlem: number;
  boylam: number;
};

type Props = {
  konum: Konum | null;
  onKonumSec: (konum: Konum) => void;
  sehir: string;
  ilce: string;
};

const TURKIYE_SINIRLARI = latLngBounds(
  [35.5, 25.5],
  [42.7, 45]
);

const konumIkonu = divIcon({
  className: "",
  html: `
    <div style="
      width:44px;
      height:54px;
      filter:drop-shadow(0 5px 6px rgba(0,0,0,0.25));
    ">
      <svg
        width="44"
        height="54"
        viewBox="0 0 44 54"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M22 2C10.95 2 2 10.95 2 22
             C2 36 22 52 22 52
             S42 36 42 22
             C42 10.95 33.05 2 22 2Z"
          fill="#7e22ce"
          stroke="white"
          stroke-width="2.5"
        />
        <circle cx="22" cy="22" r="10" fill="white" />
        <circle cx="22" cy="22" r="5" fill="#f97316" />
      </svg>
    </div>
  `,
  iconSize: [44, 54],
  iconAnchor: [22, 52],
});

function HaritaBoyutDuzelt() {
  const map = useMap();

  useEffect(() => {
    const element = map.getContainer();

    const duzelt = () => {
      map.invalidateSize({
        pan: false,
        animate: false,
      });
    };

    const zamanlayici = window.setTimeout(duzelt, 200);

    const observer = new ResizeObserver(duzelt);
    observer.observe(element);

    return () => {
      window.clearTimeout(zamanlayici);
      observer.disconnect();
    };
  }, [map]);

  return null;
}

function HaritaTiklama({
  onKonumSec,
}: {
  onKonumSec: (konum: Konum) => void;
}) {
  useMapEvents({
    click(event) {
      if (!TURKIYE_SINIRLARI.contains(event.latlng)) {
        return;
      }

      onKonumSec({
        enlem: event.latlng.lat,
        boylam: event.latlng.lng,
      });
    },
  });

  return null;
}

function HaritaOdaklama({
  sehir,
  ilce,
  onYukleniyor,
  onHata,
}: {
  sehir: string;
  ilce: string;
  onYukleniyor: (durum: boolean) => void;
  onHata: (mesaj: string) => void;
}) {
  const map = useMap();

  useEffect(() => {
    const controller = new AbortController();

    if (!sehir) {
      map.fitBounds(TURKIYE_SINIRLARI, {
        padding: [15, 15],
        animate: true,
      });
      onYukleniyor(false);
      onHata("");

      return () => controller.abort();
    }

    const zamanlayici = window.setTimeout(async () => {
      onYukleniyor(true);
      onHata("");

      try {
        const arama = ilce
          ? `${ilce}, ${sehir}, Türkiye`
          : `${sehir}, Türkiye`;

        const url =
          "https://nominatim.openstreetmap.org/search?" +
          new URLSearchParams({
            q: arama,
            format: "json",
            limit: "1",
            countrycodes: "tr",
          }).toString();

        const cevap = await fetch(url, {
          signal: controller.signal,
          headers: {
            Accept: "application/json",
          },
        });

        if (!cevap.ok) {
          throw new Error("Konum bulunamadı.");
        }

        const sonuc = await cevap.json();

        if (controller.signal.aborted) return;

        if (sonuc.length === 0) {
          onHata("Seçilen konum bulunamadı.");
          return;
        }

        const enlem = Number(sonuc[0].lat);
        const boylam = Number(sonuc[0].lon);

        if (
          !Number.isFinite(enlem) ||
          !Number.isFinite(boylam) ||
          !TURKIYE_SINIRLARI.contains([enlem, boylam])
        ) {
          onHata("Seçilen konum bulunamadı.");
          return;
        }

        map.flyTo(
          [enlem, boylam],
          ilce ? 13 : 10,
          {
            animate: true,
            duration: 1.2,
          }
        );
      } catch {
        if (!controller.signal.aborted) {
          onHata(
            "Konum yüklenemedi. Haritadan elle seçebilirsin."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          onYukleniyor(false);
        }
      }
    }, 900);

    return () => {
      window.clearTimeout(zamanlayici);
      controller.abort();
    };
  }, [sehir, ilce, map, onYukleniyor, onHata]);

  return null;
}

export default function KonumSecici({
  konum,
  onKonumSec,
  sehir,
  ilce,
}: Props) {
  const [yukleniyor, setYukleniyor] = useState(false);
  const [hata, setHata] = useState("");

  return (
    <div className="w-full min-w-0 overflow-hidden rounded-2xl border border-purple-200 bg-white shadow-sm">

      <div className="border-b border-purple-100 bg-purple-50 px-5 py-4">
        <h3 className="text-lg font-bold text-purple-800">
          Teslim Noktasını Belirle
        </h3>

        <p className="mt-1 text-sm text-gray-600">
          {ilce && sehir
            ? `${sehir} / ${ilce}`
            : sehir || "Türkiye"}
        </p>
      </div>

      <div
        className="relative w-full overflow-hidden"
        style={{
          height: "420px",
          width: "100%",
        }}
      >
        <MapContainer
          center={[39, 35]}
          zoom={6}
          minZoom={6}
          maxZoom={19}
          maxBounds={TURKIYE_SINIRLARI}
          maxBoundsViscosity={1}
          scrollWheelZoom={true}
          zoomControl={true}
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

          <HaritaTiklama onKonumSec={onKonumSec} />

          <HaritaOdaklama
            sehir={sehir}
            ilce={ilce}
            onYukleniyor={setYukleniyor}
            onHata={setHata}
          />

          {konum && (
            <Marker
              position={[konum.enlem, konum.boylam]}
              icon={konumIkonu}
            />
          )}
        </MapContainer>

        {yukleniyor && (
          <div className="pointer-events-none absolute left-1/2 top-4 z-[500] -translate-x-1/2 rounded-full bg-white px-4 py-2 text-xs font-semibold text-purple-800 shadow">
            Konum aranıyor...
          </div>
        )}

        <div className="pointer-events-none absolute bottom-4 left-1/2 z-[500] w-max max-w-[90%] -translate-x-1/2 rounded-xl bg-white/95 px-4 py-2 text-center text-xs font-semibold text-purple-800 shadow">
          Haritaya tıklayarak teslim noktasını seç
        </div>
      </div>

      <div className="p-4">
        {hata && (
          <p className="mb-3 rounded-xl bg-orange-50 p-3 text-sm text-orange-800">
            {hata}
          </p>
        )}

        {konum ? (
          <div className="rounded-xl border border-green-200 bg-green-50 p-4">
            <p className="font-semibold text-green-800">
              ✓ Teslim noktası seçildi
            </p>

            <p className="mt-2 text-sm text-gray-600">
              Enlem: {konum.enlem.toFixed(6)}
            </p>

            <p className="text-sm text-gray-600">
              Boylam: {konum.boylam.toFixed(6)}
            </p>

            <p className="mt-2 text-sm text-gray-500">
              Konumu değiştirmek için haritaya tekrar tıkla.
            </p>
          </div>
        ) : (
          <p className="text-sm text-gray-500">
            Haritadan henüz bir nokta seçilmedi.
          </p>
        )}
      </div>
    </div>
  );
}
