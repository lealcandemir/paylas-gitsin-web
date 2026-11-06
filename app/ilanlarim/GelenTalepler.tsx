
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  UserRound,
  Clock3,
  CheckCircle2,
  XCircle,
  PackageCheck,
  ChevronDown,
  ChevronUp,
  LoaderCircle,
  AlertCircle,
  ArrowUpRight,
} from "lucide-react";
import { supabase } from "@/lib/supabase";

type Talep = {
  id: number;
  ilan_id: number;
  talep_eden_id: string;
  durum: string;
  created_at: string;
  kullanici_adi?: string | null;
  ad_soyad?: string | null;
  profil_fotografi?: string | null;
};

type Props = {
  ilanId: number;
};

const durumEtiketleri: Record<
  string,
  { metin: string; renk: string }
> = {
  bekliyor: {
    metin: "Yanıt bekliyor",
    renk: "bg-amber-50 text-amber-700",
  },
  kabul_edildi: {
    metin: "Kabul edildi",
    renk: "bg-emerald-50 text-emerald-700",
  },
  reddedildi: {
    metin: "Reddedildi",
    renk: "bg-rose-50 text-rose-700",
  },
  iptal_edildi: {
    metin: "İptal edildi",
    renk: "bg-slate-100 text-slate-600",
  },
  tamamlandi: {
    metin: "Tamamlandı",
    renk: "bg-violet-50 text-violet-700",
  },
};

export default function GelenTalepler({
  ilanId,
}: Props) {
  const [acik, setAcik] = useState(false);
  const [talepler, setTalepler] = useState<Talep[]>([]);
  const [yukleniyor, setYukleniyor] = useState(false);
  const [islemId, setIslemId] = useState<number | null>(
    null
  );
  const [hata, setHata] = useState("");
  const [basari, setBasari] = useState("");
  const [yuklendi, setYuklendi] = useState(false);

  const talepleriGetir = useCallback(async () => {
    setYukleniyor(true);
    setHata("");

    try {
      const {
        data: { user },
        error: authHatasi,
      } = await supabase.auth.getUser();

      if (authHatasi || !user) {
        throw new Error(
          "Talepleri görmek için giriş yapmalısın."
        );
      }

      const { data, error } = await supabase
        .from("ilan_talepleri")
        .select(
          "id, ilan_id, talep_eden_id, durum, created_at"
        )
        .eq("ilan_id", ilanId)
        .order("created_at", { ascending: false });

      if (error) throw error;

      const temelTalepler = data ?? [];

      const profilliTalepler = await Promise.all(
        temelTalepler.map(async (talep) => {
          
type ProfilBilgisi = {
  kullanici_adi: string | null;
  ad_soyad: string | null;
  profil_fotografi: string | null;
};

const { data: profilVerisi, error: profilHatasi } =
  await supabase
    .rpc("herkese_acik_profil", {
      profil_id: talep.talep_eden_id,
    })
    .maybeSingle();

const profil = profilVerisi as ProfilBilgisi | null;


          if (profilHatasi) {
            console.error(
              "Talep profili yüklenemedi:",
              profilHatasi.message
            );
          }

          return {
            ...talep,
            kullanici_adi:
              profil?.kullanici_adi ?? null,
            ad_soyad: profil?.ad_soyad ?? null,
            profil_fotografi:
              profil?.profil_fotografi ?? null,
          } as Talep;
        })
      );

      setTalepler(profilliTalepler);
      setYuklendi(true);
    } catch (err) {
      setHata(
        err instanceof Error
          ? err.message
          : "Talepler yüklenemedi."
      );
    } finally {
      setYukleniyor(false);
    }
  }, [ilanId]);

  useEffect(() => {
    if (!acik || yuklendi) return;

    void talepleriGetir();
  }, [acik, yuklendi, talepleriGetir]);

  async function talepIslemi(
    talep: Talep,
    islem: "kabul" | "ret"
  ) {
    if (islemId !== null || yukleniyor) return;

    const onayMetni =
      islem === "kabul"
        ? "Bu kullanıcıya eşyayı ayırmak istiyor musun? Diğer bekleyen talepler otomatik reddedilecek."
        : "Bu kullanıcının talebini reddetmek istiyor musun?";

    if (!window.confirm(onayMetni)) return;

    setIslemId(talep.id);
    setHata("");
    setBasari("");

    try {
      const fonksiyon =
        islem === "kabul"
          ? "ilan_talebini_kabul_et"
          : "ilan_talebini_reddet";

      const { error } = await supabase.rpc(
        fonksiyon,
        { p_talep_id: talep.id }
      );

      if (error) throw error;

      setBasari(
        islem === "kabul"
          ? "Eşya seçilen kullanıcıya ayrıldı. Diğer bekleyen talepler reddedildi."
          : "Talep başarıyla reddedildi."
      );

      await talepleriGetir();
    } catch (err) {
      setHata(
        err instanceof Error
          ? err.message
          : "İşlem tamamlanamadı."
      );
    } finally {
      setIslemId(null);
    }
  }

  const bekleyen = talepler.filter(
    (talep) => talep.durum === "bekliyor"
  ).length;

  const kabulEdilen = talepler.some(
    (talep) => talep.durum === "kabul_edildi"
  );

  const siraliTalepler = [...talepler].sort(
    (a, b) => {
      const sira: Record<string, number> = {
        kabul_edildi: 0,
        bekliyor: 1,
        tamamlandi: 2,
        reddedildi: 3,
        iptal_edildi: 4,
      };

      return (
        (sira[a.durum] ?? 5) -
        (sira[b.durum] ?? 5)
      );
    }
  );

  return (
    <section className="mt-4 overflow-hidden rounded-2xl border border-violet-200 bg-white">
      <button
        type="button"
        onClick={() => setAcik((onceki) => !onceki)}
        aria-expanded={acik}
        className="flex w-full items-center justify-between gap-3 bg-violet-50 px-4 py-4 text-left transition hover:bg-violet-100"
      >
        <span className="flex min-w-0 items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
            <Users size={20} />
          </span>

          <span className="min-w-0">
            <span className="block text-sm font-extrabold text-violet-900">
              Gelen Talepler
            </span>

            <span className="mt-1 block text-xs text-violet-600">
              {yuklendi
                ? `${talepler.length} toplam talep`
                : "Talep listesini görüntüle"}
            </span>
          </span>
        </span>

        <span className="flex shrink-0 items-center gap-2">
          {yuklendi && bekleyen > 0 && (
            <span className="rounded-full bg-orange-500 px-2.5 py-1 text-xs font-extrabold text-white">
              {bekleyen}
            </span>
          )}

          {acik ? (
            <ChevronUp
              size={19}
              className="text-violet-700"
            />
          ) : (
            <ChevronDown
              size={19}
              className="text-violet-700"
            />
          )}
        </span>
      </button>

      {acik && (
        <div className="space-y-4 p-4">
          {basari && (
            <div
              role="status"
              className="flex items-start gap-2 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800"
            >
              <CheckCircle2
                size={18}
                className="mt-0.5 shrink-0"
              />
              <span>{basari}</span>
            </div>
          )}

          {hata && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl bg-rose-50 p-3 text-sm text-rose-700"
            >
              <AlertCircle
                size={18}
                className="mt-0.5 shrink-0"
              />
              <span>{hata}</span>
            </div>
          )}

          {yukleniyor ? (
            <div className="flex items-center justify-center gap-2 py-8 text-sm text-violet-700">
              <LoaderCircle
                size={19}
                className="animate-spin"
              />
              Talepler yükleniyor...
            </div>
          ) : !yuklendi ? (
            <button
              type="button"
              onClick={() => void talepleriGetir()}
              className="w-full rounded-xl border border-violet-200 px-4 py-3 text-sm font-bold text-violet-700"
            >
              Yeniden dene
            </button>
          ) : talepler.length === 0 ? (
            <div className="py-7 text-center">
              <Users
                size={34}
                className="mx-auto text-violet-300"
              />
              <p className="mt-3 text-sm font-bold text-slate-700">
                Henüz talep bulunmuyor
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Eşyayı isteyen kullanıcılar burada
                listelenecek.
              </p>
            </div>
          ) : (
            <>
              {kabulEdilen && (
                <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs leading-5 text-emerald-800">
                  <PackageCheck
                    size={18}
                    className="shrink-0"
                  />
                  <span>
                    Bu eşya bir kullanıcıya ayrıldı.
                    Teslimat tamamlandığında ilanı
                    teslim edildi olarak işaretleyebilirsin.
                  </span>
                </div>
              )}

              <div className="space-y-3">
                {siraliTalepler.map((talep) => {
                  const durum =
                    durumEtiketleri[talep.durum] ?? {
                      metin: talep.durum,
                      renk:
                        "bg-slate-100 text-slate-600",
                    };

                  const isim =
                    talep.ad_soyad?.trim() ||
                    talep.kullanici_adi?.trim() ||
                    "Paylaş Gitsin Kullanıcısı";

                  const islemYapiliyor =
                    islemId === talep.id;

                  return (
                    <div
                      key={talep.id}
                      className="rounded-2xl border border-slate-200 p-4"
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-violet-100 text-violet-700">
                          {talep.profil_fotografi ? (
                            <img
                              src={
                                talep.profil_fotografi
                              }
                              alt="Kullanıcı"
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <UserRound size={25} />
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="break-words text-sm font-extrabold text-slate-900">
                            {isim}
                          </p>

                          {talep.kullanici_adi && (
                            <p className="mt-1 break-words text-xs text-violet-700">
                              @{talep.kullanici_adi}
                            </p>
                          )}

                          <div className="mt-2 flex flex-wrap items-center gap-1 text-xs text-slate-500">
                            <Clock3 size={13} />
                            {new Date(
                              talep.created_at
                            ).toLocaleDateString(
                              "tr-TR",
                              {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              }
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={`rounded-full px-3 py-1.5 text-xs font-bold ${durum.renk}`}
                        >
                          {durum.metin}
                        </span>

                        <Link
                          href={`/kullanici/${talep.talep_eden_id}`}
                          className="inline-flex items-center gap-1 text-xs font-bold text-violet-700 hover:underline"
                        >
                          Profili incele
                          <ArrowUpRight size={14} />
                        </Link>
                      </div>

                      {talep.durum === "bekliyor" &&
                        !kabulEdilen && (
                          <div className="mt-4 grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                void talepIslemi(
                                  talep,
                                  "kabul"
                                )
                              }
                              disabled={
                                islemId !== null ||
                                yukleniyor
                              }
                              className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-3 text-xs font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                            >
                              <CheckCircle2 size={16} />
                              {islemYapiliyor
                                ? "İşleniyor..."
                                : "Kabul Et"}
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                void talepIslemi(
                                  talep,
                                  "ret"
                                )
                              }
                              disabled={
                                islemId !== null ||
                                yukleniyor
                              }
                              className="flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-3 text-xs font-bold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50"
                            >
                              <XCircle size={16} />
                              Reddet
                            </button>
                          </div>
                        )}
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => void talepleriGetir()}
                disabled={yukleniyor || islemId !== null}
                className="w-full rounded-xl border border-violet-200 px-4 py-2.5 text-xs font-bold text-violet-700 hover:bg-violet-50 disabled:opacity-50"
              >
                Listeyi Yenile
              </button>
            </>
          )}
        </div>
      )}
    </section>
  );
}
