import veri from "./hierarchy.json";

export const turkiyeKonumlari: Record<string, string[]> =
  Object.fromEntries(
    veri.data.map((il) => [
      il.name.local,
      il.district.map((ilce) => ilce.name.local),
    ])
  );