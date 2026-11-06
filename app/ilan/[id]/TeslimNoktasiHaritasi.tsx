
"use client";

import { MapContainer } from "react-leaflet/MapContainer";
import { TileLayer } from "react-leaflet/TileLayer";
import { Marker } from "react-leaflet/Marker";
import { divIcon } from "leaflet";
import "leaflet/dist/leaflet.css";

type Props = {
  enlem: number;
  boylam: number;
};

const isaret = divIcon({
  className: "",
  html: `
    <div style="
      width:40px;
      height:40px;
      border-radius:50%;
      background:#7e22ce;
      border:3px solid white;
      box-shadow:0 3px 12px rgba(0,0,0,.3);
      display:flex;
      align-items:center;
      justify-content:center;
    ">
      <div style="
        width:12px;
        height:12px;
        border-radius:50%;
        background:#fb923c;
      "></div>
    </div>
  `,
  iconSize: [40, 40],
  iconAnchor: [20, 20],
});

export default function TeslimNoktasiHaritasi({
  enlem,
  boylam,
}: Props) {
  return (
    <div className="h-[420px] w-full overflow-hidden rounded-xl">
      <MapContainer
        center={[enlem, boylam]}
        zoom={16}
        scrollWheelZoom={true}
        className="h-full w-full"
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Marker position={[enlem, boylam]} icon={isaret} />
      </MapContainer>
    </div>
  );
}
