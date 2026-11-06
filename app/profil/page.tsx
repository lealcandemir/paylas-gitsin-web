"use client";

import {
  useEffect,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import Link from "next/link";
import {
  UserRound,
  Camera,
  Package,
  CheckCircle2,
  Clock3,
  CalendarDays,
  LogOut,
  Save,
  ShieldCheck,
  ShieldAlert,
  Pencil,
  RefreshCw,
} from "lucide-react";
import { supabase } from "@/lib/supabase";

type IlanDurumu = {
  id: number | string;
  durum: string;
};

type KullaniciUyarisi = {
  id: number;
  sebep: string;
  aciklama: string | null;
  olusturulma_tarihi: string;
  gecerlilik_bitis_tarihi: string;
};

function tarihYaz(tarih: string) {
  return new Date(tarih).toLocaleString("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function Profil() {
  const [kullaniciId, setKullaniciId] = useState("");
  const [email, setEmail] = useState("");

  const [adSoyad, setAdSoyad] = useState("");
  const [kullaniciAdi, setKullaniciAdi] = useState("");
  const [biyografi, setBiyografi] = useState("");

  const [telefon, setTelefon] = useState("");
  const [telefonGoster, setTelefonGoster] = useState(false);

  const [fotograf, setFotograf] = useState("");
  const [uyelikTarihi, setUyelikTarihi] = useState("");

  const [ilanlar, setIlanlar] = useState<IlanDurumu[]>([]);

  const [uyarilar, setUyarilar] = useState<KullaniciUyarisi[]>([]);
  const [uyariYukleniyor, setUyariYukleniyor] = useState(false);
  const [uyariHatasi, setUyariHatasi] = useState("");

  const [mesaj, setMesaj] = useState("");
  const [hata, setHata] = useState(false);

  const [yukleniyor, setYukleniyor] = useState(true);
  const [kaydediliyor, setKaydediliyor] = useState(false);

  const toplamIlan = ilanlar.length;
  const yayindakiIlan = ilanlar.filter(
    (ilan) => ilan.durum === "aktif"
  ).length;
  const teslimEdilen = ilanlar.filter(
    (ilan) => ilan.durum === "teslim_edildi"
  ).length;
  const onayBekleyen = ilanlar.filter(
    (ilan) => ilan.durum === "onay_bekliyor"
  ).length;

  async function uyarilariGetir(id: string) {
    if (!id) return;

    setUyariYukleniyor(true);
    setUyariHatasi("");

    try {
      const { data, error } = await supabase
        .from("kullanici_uyarilari")
        .select(
          "id, sebep, aciklama, olusturulma_tarihi, gecerlilik_bitis_tarihi"
        )
        .eq("kullanici_id", id)
        .order("olusturulma_tarihi", {
          ascending: false,
        });

      if (error) throw error;

      setUyarilar((data ?? []) as KullaniciUyarisi[]);
    } catch (err) {
      console.error("Uyarılar alınamadı:", err);
      setUyariHatasi(
        err instanceof Error
          ? err.message
          : "Hesap uyarıları yüklenemedi."
      );
    } finally {
      setUyariYukleniyor(false);
    }
  }

  useEffect(() => {
    let aktif = true;

    async function profiliGetir() {
      try {
        const {
          data: { user },
          error: kullaniciHatasi,
        } = await supabase.auth.getUser();

        if (!aktif) return;
        if (kullaniciHatasi) throw kullaniciHatasi;

        if (!user) {
          window.location.replace("/giris");
          return;
        }

        setKullaniciId(user.id);
        setEmail(user.email ?? "");
        setUyelikTarihi(user.created_at ?? "");

        const [profilSonuc, ilanSonuc] = await Promise.all([
          supabase
            .from("profiller")
            .select(
              "ad_soyad, kullanici_adi, biyografi, telefon, telefon_goster, profil_fotografi"
            )
            .eq("id", user.id)
            .maybeSingle(),

          supabase
            .from("ilanlar")
            .select("id, durum")
            .eq("kullanici_id", user.id),
        ]);

        if (!aktif) return;
        if (profilSonuc.error) throw profilSonuc.error;

        if (profilSonuc.data) {
          const profil = profilSonuc.data;
          setAdSoyad(profil.ad_soyad ?? "");
          setKullaniciAdi(profil.kullanici_adi ?? "");
          setBiyografi(profil.biyografi ?? "");
          setTelefon(profil.telefon ?? "");
          setTelefonGoster(profil.telefon_goster ?? false);
          setFotograf(profil.profil_fotografi ?? "");
        }

        if (ilanSonuc.error) {
          console.error(
            "İlan istatistikleri alınamadı:",
            ilanSonuc.error.message
          );
          setMesaj(
            "Profil açıldı ancak ilan istatistikleri yüklenemedi."
          );
          setHata(true);
        } else {
          setIlanlar(ilanSonuc.data ?? []);
        }

        void uyarilariGetir(user.id);
      } catch (err) {
        console.error("Profil hatası:", err);
        if (aktif) {
          setMesaj(
            "Profil bilgileri yüklenemedi. Sayfayı yenileyerek tekrar dene."
          );
          setHata(true);
        }
      } finally {
        if (aktif) setYukleniyor(false);
      }
    }

    void profiliGetir();

    return () => {
      aktif = false;
    };
  }, []);

  async function profiliKaydet(
    e: FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    if (!kullaniciId || kaydediliyor) return;

    if (biyografi.trim().length > 300) {
      setMesaj("Biyografi en fazla 300 karakter olabilir.");
      setHata(true);
      return;
    }

    setKaydediliyor(true);
    setMesaj("");
    setHata(false);

    try {
      const profilBilgileri = {
        ad_soyad: adSoyad.trim(),
        kullanici_adi: kullaniciAdi.trim(),
        biyografi: biyografi.trim(),
        telefon: telefon.trim(),
        telefon_goster: telefonGoster,
        profil_fotografi: fotograf || null,
      };

      const { data: mevcutProfil, error: kontrolHatasi } =
        await supabase
          .from("profiller")
          .select("id")
          .eq("id", kullaniciId)
          .maybeSingle();

      if (kontrolHatasi) throw kontrolHatasi;

      if (mevcutProfil) {
        const { error } = await supabase
          .from("profiller")
          .update(profilBilgileri)
          .eq("id", kullaniciId);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("profiller")
          .insert({
            id: kullaniciId,
            ...profilBilgileri,
          });

        if (error) throw error;
      }

      setMesaj("Profil bilgilerin başarıyla kaydedildi! 💜");
    } catch (err) {
      console.error("Profil kaydetme hatası:", err);
      setHata(true);
      setMesaj(
        "Kaydetme hatası: " +
          (err instanceof Error
            ? err.message
            : JSON.stringify(err))
      );
    } finally {
      setKaydediliyor(false);
    }
  }

  async function fotografYukle(
    e: ChangeEvent<HTMLInputElement>
  ) {
    const dosya = e.target.files?.[0];

    if (!dosya || !kullaniciId || kaydediliyor) return;

    e.target.value = "";

    const izinVerilenTurler = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!izinVerilenTurler.includes(dosya.type)) {
      setMesaj("Lütfen JPG, PNG veya WebP fotoğraf seç.");
      setHata(true);
      return;
    }

    if (dosya.size > 2 * 1024 * 1024) {
      setMesaj("Profil fotoğrafı en fazla 2 MB olabilir.");
      setHata(true);
      return;
    }

    setKaydediliyor(true);
    setMesaj("");
    setHata(false);

    const uzanti =
      dosya.type === "image/png"
        ? "png"
        : dosya.type === "image/webp"
          ? "webp"
          : "jpg";

    const dosyaYolu =
      `${kullaniciId}/profil-${crypto.randomUUID()}.${uzanti}`;

    try {
      const { error: yuklemeHatasi } =
        await supabase.storage
          .from("profil-fotograflari")
          .upload(dosyaYolu, dosya, {
            contentType: dosya.type,
          });

      if (yuklemeHatasi) throw yuklemeHatasi;

      const { data } = supabase.storage
        .from("profil-fotograflari")
        .getPublicUrl(dosyaYolu);

      const profilBilgileri = {
        ad_soyad: adSoyad.trim(),
        kullanici_adi: kullaniciAdi.trim(),
        biyografi: biyografi.trim(),
        telefon: telefon.trim(),
        telefon_goster: telefonGoster,
        profil_fotografi: data.publicUrl,
      };

      const { data: mevcutProfil, error: kontrolHatasi } =
        await supabase
          .from("profiller")
          .select("id")
          .eq("id", kullaniciId)
          .maybeSingle();

      if (kontrolHatasi) throw kontrolHatasi;

      let kayitHatasi;

      if (mevcutProfil) {
        const { error } = await supabase
          .from("profiller")
          .update(profilBilgileri)
          .eq("id", kullaniciId);

        kayitHatasi = error;
      } else {
        const { error } = await supabase
          .from("profiller")
          .insert({
            id: kullaniciId,
            ...profilBilgileri,
          });

        kayitHatasi = error;
      }

      if (kayitHatasi) throw kayitHatasi;

      setFotograf(data.publicUrl);
      setMesaj(
        "Profil fotoğrafın başarıyla güncellendi! 💜"
      );
    } catch (err) {
      setHata(true);
      setMesaj(
        "Fotoğraf yüklenemedi: " +
          (err instanceof Error
            ? err.message
            : "Bilinmeyen hata")
      );
    } finally {
      setKaydediliyor(false);
    }
  }

  async function fotografiKaldir() {
    if (!kullaniciId || !fotograf || kaydediliyor) return;

    const onay = window.confirm(
      "Profil fotoğrafını kaldırmak istiyor musun?"
    );

    if (!onay) return;

    setKaydediliyor(true);
    setMesaj("");
    setHata(false);

    try {
      const { error } = await supabase
        .from("profiller")
        .update({ profil_fotografi: null })
        .eq("id", kullaniciId);

      if (error) throw error;

      setFotograf("");
      setMesaj("Profil fotoğrafın kaldırıldı. 💜");
    } catch (err) {
      setHata(true);
      setMesaj(
        "Fotoğraf kaldırılamadı: " +
          (err instanceof Error
            ? err.message
            : "Bilinmeyen hata")
      );
    } finally {
      setKaydediliyor(false);
    }
  }

  async function cikisYap() {
    if (kaydediliyor) return;

    const { error } = await supabase.auth.signOut();

    if (error) {
      alert("Çıkış yapılamadı: " + error.message);
      return;
    }

    window.location.replace("/");
  }

  if (yukleniyor) {
    return (
      <main className="min-h-screen bg-[#FAF7FF] p-10 text-slate-600">
        Profil yükleniyor...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#FAF7FF] px-4 py-8 text-slate-900 sm:px-6 lg:px-10">
      <div className="mx-auto w-full max-w-7xl">
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-semibold text-purple-700 hover:text-purple-900"
        >
          ← Ana Sayfa
        </Link>

        <div className="mt-8">
          <div className="inline-flex rounded-full bg-purple-100 px-4 py-1.5 text-xs font-bold tracking-wide text-purple-700">
            PAYLAŞ GİTSİN • HESABIM
          </div>

          <h1 className="mt-4 text-3xl font-extrabold text-purple-900 sm:text-4xl">
            Profilim
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Profilini düzenle, paylaşımlarını takip et
            ve hesap bilgilerini yönet.
          </p>
        </div>

        {/* PROFİL KARTI */}
        <section className="mt-8 overflow-hidden rounded-3xl border border-purple-100 bg-white shadow-sm">
          <div className="h-24 bg-gradient-to-r from-purple-700 via-violet-600 to-orange-400 sm:h-32" />

          <div className="px-5 pb-6 sm:px-8">
            <div className="-mt-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex items-end gap-4">
                <div className="relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-purple-100 text-purple-700 shadow-md sm:h-28 sm:w-28">
                  {fotograf ? (
                    <img
                      src={fotograf}
                      alt="Profil fotoğrafı"
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <UserRound
                      size={48}
                      strokeWidth={1.6}
                    />
                  )}
                </div>

                <div className="pb-1">
                  <h2 className="text-xl font-extrabold text-slate-900">
                    {adSoyad || "Paylaş Gitsin Kullanıcısı"}
                  </h2>

                  {kullaniciAdi && (
                    <p className="mt-1 font-semibold text-purple-700">
                      @{kullaniciAdi}
                    </p>
                  )}
                </div>
              </div>

              <span className="inline-flex w-fit items-center gap-2 rounded-full bg-purple-50 px-3 py-2 text-xs font-semibold text-purple-700">
                <ShieldCheck size={15} />
                Üye hesabı
              </span>
            </div>

            {biyografi && (
              <p className="mt-5 whitespace-pre-wrap break-words text-sm leading-6 text-slate-600">
                {biyografi}
              </p>
            )}

            <div className="mt-5 flex flex-wrap gap-3 text-sm text-slate-500">
              {uyelikTarihi && (
                <span className="inline-flex items-center gap-2">
                  <CalendarDays size={16} />
                  Üyelik:{" "}
                  {new Date(uyelikTarihi).toLocaleDateString(
                    "tr-TR",
                    {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    }
                  )}
                </span>
              )}
            </div>
          </div>
        </section>

        {/* İSTATİSTİKLER */}
        <section className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            {
              baslik: "Toplam ilan",
              sayi: toplamIlan,
              ikon: <Package size={22} />,
              renk: "text-purple-700",
              zemin: "bg-purple-100",
            },
            {
              baslik: "Yayında",
              sayi: yayindakiIlan,
              ikon: <CheckCircle2 size={22} />,
              renk: "text-green-700",
              zemin: "bg-green-100",
            },
            {
              baslik: "Teslim edildi",
              sayi: teslimEdilen,
              ikon: <Package size={22} />,
              renk: "text-orange-700",
              zemin: "bg-orange-100",
            },
            {
              baslik: "Onay bekliyor",
              sayi: onayBekleyen,
              ikon: <Clock3 size={22} />,
              renk: "text-amber-700",
              zemin: "bg-amber-100",
            },
          ].map((kart) => (
            <div
              key={kart.baslik}
              className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm"
            >
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-xl ${kart.zemin} ${kart.renk}`}
              >
                {kart.ikon}
              </div>

              <p className="mt-4 text-3xl font-extrabold">
                {kart.sayi}
              </p>

              <p className="mt-1 text-sm text-slate-500">
                {kart.baslik}
              </p>
            </div>
          ))}
        </section>

        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1.65fr)_minmax(310px,1fr)]">
          <div className="min-w-0 lg:col-start-2 lg:row-start-1">
        {/* YENİ: HESAP UYARILARI */}
        <section className="rounded-3xl border border-purple-100 bg-white p-5 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 text-xl font-bold text-purple-900">
                <ShieldAlert
                  size={23}
                  className="text-orange-600"
                />
                Hesap Uyarılarım
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Hesabına verilen yönetici uyarılarını
                ve geçerlilik sürelerini buradan görebilirsin.
              </p>
            </div>

            <button
              type="button"
              onClick={() => void uyarilariGetir(kullaniciId)}
              disabled={uyariYukleniyor || !kullaniciId}
              className="inline-flex items-center gap-2 rounded-xl border border-purple-200 px-4 py-2 text-sm font-semibold text-purple-700 hover:bg-purple-50 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={
                  uyariYukleniyor ? "animate-spin" : ""
                }
              />
              Yenile
            </button>
          </div>

          {uyariYukleniyor && (
            <p className="mt-5 text-sm text-slate-500">
              Uyarılar yükleniyor...
            </p>
          )}

          {uyariHatasi && (
            <div
              role="alert"
              className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              Uyarılar yüklenemedi: {uyariHatasi}
            </div>
          )}

          {!uyariYukleniyor &&
            !uyariHatasi &&
            uyarilar.length === 0 && (
              <div className="mt-5 rounded-2xl border border-green-100 bg-green-50 p-5">
                <div className="flex items-center gap-3 text-green-800">
                  <CheckCircle2 size={23} />
                  <p className="font-bold">
                    Hesabında kayıtlı uyarı bulunmuyor.
                  </p>
                </div>

                <p className="mt-2 text-sm text-green-700">
                  Topluluk kurallarına uygun şekilde
                  paylaşmaya devam edebilirsin.
                </p>
              </div>
            )}

          {!uyariYukleniyor &&
            !uyariHatasi &&
            uyarilar.length > 0 && (
              <div className="mt-5 space-y-4">
                {uyarilar.map((uyari) => {
                  const aktifUyari =
                    new Date(
                      uyari.gecerlilik_bitis_tarihi
                    ).getTime() > Date.now();

                  return (
                    <article
                      key={uyari.id}
                      className={`rounded-2xl border p-5 ${
                        aktifUyari
                          ? "border-orange-200 bg-orange-50"
                          : "border-slate-200 bg-slate-50"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <ShieldAlert
                            size={20}
                            className={
                              aktifUyari
                                ? "text-orange-600"
                                : "text-slate-500"
                            }
                          />
                          <h3 className="font-bold text-slate-900">
                            Hesap Uyarısı #{uyari.id}
                          </h3>
                        </div>

                        <span
                          className={`rounded-full px-3 py-1 text-xs font-bold ${
                            aktifUyari
                              ? "bg-orange-200 text-orange-800"
                              : "bg-slate-200 text-slate-700"
                          }`}
                        >
                          {aktifUyari
                            ? "Aktif Uyarı"
                            : "Süresi Doldu"}
                        </span>
                      </div>

                      <div className="mt-4 space-y-3 text-sm">
                        <div>
                          <p className="font-semibold text-slate-800">
                            Uyarı Gerekçesi
                          </p>
                          <p className="mt-1 whitespace-pre-wrap break-words text-slate-700">
                            {uyari.sebep}
                          </p>
                        </div>

                        {uyari.aciklama && (
                          <div>
                            <p className="font-semibold text-slate-800">
                              Ek Açıklama
                            </p>
                            <p className="mt-1 whitespace-pre-wrap break-words text-slate-700">
                              {uyari.aciklama}
                            </p>
                          </div>
                        )}

                        <div className="grid gap-3 sm:grid-cols-2">
                          <div className="rounded-xl bg-white p-3">
                            <p className="text-xs text-slate-500">
                              Uyarı Tarihi
                            </p>
                            <p className="mt-1 font-semibold">
                              {tarihYaz(
                                uyari.olusturulma_tarihi
                              )}
                            </p>
                          </div>

                          <div className="rounded-xl bg-white p-3">
                            <p className="text-xs text-slate-500">
                              Geçerlilik Bitişi
                            </p>
                            <p className="mt-1 font-semibold">
                              {tarihYaz(
                                uyari.gecerlilik_bitis_tarihi
                              )}
                            </p>
                          </div>
                        </div>

                        <p className="rounded-xl bg-white p-3 text-xs leading-5 text-slate-600">
                          Bu uyarı hesabının kullanımını
                          kısıtlamaz. Mesajlaşmaya ve ilan
                          vermeye devam edebilirsin.
                        </p>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
        </section>

          </div>
          <div className="min-w-0 lg:col-start-1 lg:row-start-1 lg:row-span-2">
        {/* PROFİL DÜZENLEME */}
        <section className="rounded-3xl border border-purple-100 bg-white p-5 shadow-sm sm:p-8">
          <h2 className="flex items-center gap-2 text-xl font-bold text-purple-900">
            <Pencil size={21} />
            Profil Bilgilerimi Düzenle
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Buradaki bilgileri istediğin zaman
            güncelleyebilirsin.
          </p>

          {/* FOTOĞRAF */}
          <div className="mt-7 rounded-2xl bg-purple-50 p-4">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-purple-200 text-purple-700">
                {fotograf ? (
                  <img
                    src={fotograf}
                    alt="Profil"
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <UserRound size={38} />
                )}
              </div>

              <div className="flex-1">
                <p className="font-bold text-slate-900">
                  Profil Fotoğrafı
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  JPG, PNG veya WebP • En fazla 2 MB
                </p>

                <div className="mt-3 flex flex-wrap gap-2">
                  <label
                    className={`inline-flex items-center gap-2 rounded-xl bg-purple-700 px-4 py-2.5 text-sm font-semibold text-white ${
                      kaydediliyor
                        ? "cursor-not-allowed opacity-50"
                        : "cursor-pointer hover:bg-purple-800"
                    }`}
                  >
                    <Camera size={17} />
                    Fotoğraf Seç

                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={fotografYukle}
                      disabled={kaydediliyor}
                      className="hidden"
                    />
                  </label>

                  {fotograf && (
                    <button
                      type="button"
                      onClick={fotografiKaldir}
                      disabled={kaydediliyor}
                      className="rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                    >
                      Fotoğrafı Kaldır
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          <form
            onSubmit={profiliKaydet}
            className="mt-7 space-y-5"
          >
            <div>
              <label
                htmlFor="adSoyad"
                className="mb-2 block text-sm font-semibold"
              >
                Ad Soyad
              </label>

              <input
                id="adSoyad"
                type="text"
                value={adSoyad}
                onChange={(e) => setAdSoyad(e.target.value)}
                placeholder="Adın ve soyadın"
                maxLength={100}
                className="w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-purple-500"
              />
            </div>

            <div>
              <label
                htmlFor="kullaniciAdi"
                className="mb-2 block text-sm font-semibold"
              >
                Kullanıcı Adı
              </label>

              <input
                id="kullaniciAdi"
                type="text"
                value={kullaniciAdi}
                onChange={(e) =>
                  setKullaniciAdi(e.target.value)
                }
                placeholder="Kullanıcı adın"
                maxLength={30}
                className="w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-purple-500"
              />
            </div>

            <div>
              <label
                htmlFor="biyografi"
                className="mb-2 block text-sm font-semibold"
              >
                Hakkımda / Biyografi
              </label>

              <textarea
                id="biyografi"
                value={biyografi}
                onChange={(e) =>
                  setBiyografi(e.target.value)
                }
                maxLength={300}
                rows={4}
                placeholder="Kendinden ve paylaşmak istediğin eşyalardan kısaca bahset..."
                className="w-full resize-y rounded-xl border border-gray-200 p-3 outline-none focus:border-purple-500"
              />

              <p className="mt-1 text-right text-xs text-slate-500">
                {biyografi.length} / 300 karakter
              </p>
            </div>

            <div>
              <label
                htmlFor="telefon"
                className="mb-2 block text-sm font-semibold"
              >
                Telefon Numarası
              </label>

              <input
                id="telefon"
                type="tel"
                value={telefon}
                onChange={(e) => setTelefon(e.target.value)}
                placeholder="05XXXXXXXXX"
                maxLength={20}
                className="w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-purple-500"
              />

              <div className="mt-4 flex items-center justify-between gap-4 rounded-xl border border-purple-100 bg-purple-50 p-4">
                <div>
                  <p className="text-sm font-semibold text-gray-800">
                    Telefon Numaramı Göster
                  </p>

                  <p className="mt-1 text-xs text-gray-500">
                    Açarsan diğer kullanıcıların
                    numaranı görmesine izin verirsin.
                  </p>
                </div>

                <input
                  type="checkbox"
                  checked={telefonGoster}
                  onChange={(e) =>
                    setTelefonGoster(e.target.checked)
                  }
                  className="h-5 w-5 shrink-0 cursor-pointer accent-purple-700"
                />
              </div>

              <p className="mt-2 text-xs text-gray-500">
                Telefon görünürlüğü mevcut ilan
                sayfasındaki gösterim kurallarına
                bağlıdır. Gizlilik ayarlarını ayrıca
                kontrol edeceğiz.
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                E-posta Adresi
              </label>

              <input
                type="email"
                value={email}
                readOnly
                className="w-full rounded-xl border border-gray-200 bg-gray-50 p-3 text-slate-500"
              />

              <p className="mt-1 text-xs text-slate-500">
                E-posta adresin giriş hesabına bağlıdır.
              </p>
            </div>

            <button
              type="submit"
              disabled={kaydediliyor}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-purple-700 p-3.5 font-bold text-white hover:bg-purple-800 disabled:opacity-50"
            >
              <Save size={19} />
              {kaydediliyor
                ? "Kaydediliyor..."
                : "Değişiklikleri Kaydet"}
            </button>
          </form>

          {mesaj && (
            <div
              role="status"
              className={`mt-5 rounded-xl p-4 text-sm font-medium ${
                hata
                  ? "bg-red-50 text-red-700"
                  : "bg-green-50 text-green-700"
              }`}
            >
              {mesaj}
            </div>
          )}
        </section>

          </div>
          <div className="min-w-0 lg:col-start-2 lg:row-start-2">
        {/* HESAP İŞLEMLERİ */}
        <section className="rounded-3xl border border-purple-100 bg-white p-5 shadow-sm sm:p-8">
          <h2 className="text-xl font-bold text-purple-900">
            Hesap İşlemleri
          </h2>

          <Link
            href="/ilanlarim"
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-purple-200 px-5 py-3 font-semibold text-purple-700 hover:bg-purple-50"
          >
            <Package size={19} />
            İlanlarım
          </Link>

          <button
            type="button"
            onClick={cikisYap}
            disabled={kaydediliyor}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 px-5 py-3 font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
          >
            <LogOut size={19} />
            Çıkış Yap
          </button>
        </section>
          </div>
        </div>
      </div>
    </main>
  );
}