
"use client";

import {
  useRef,
  useState,
  type KeyboardEvent,
  type ChangeEvent,
} from "react";

import {
  Send,
  Loader2,
  AlertCircle,
  ImagePlus,
  MapPin,
  X,
} from "lucide-react";

import { supabase } from "@/lib/supabase";

type CevapYazProps = {
  ilanId: number;
  aliciId: string;
};

const BUCKET = "sohbet-fotograflari";
const MAX_KARAKTER = 2000;
const MAX_FOTO_BOYUTU = 8 * 1024 * 1024;

export default function CevapYaz({
  ilanId,
  aliciId,
}: CevapYazProps) {
  const [cevap, setCevap] = useState("");
  const [gonderiliyor, setGonderiliyor] = useState(false);
  const [hata, setHata] = useState("");

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const kilitRef = useRef(false);

  function kutuyuBuyut(element: HTMLTextAreaElement) {
    element.style.height = "auto";
    element.style.height =
      Math.min(element.scrollHeight, 160) + "px";
  }

  async function kullaniciyiKontrolEt() {
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      throw new Error("Mesaj göndermek için giriş yapmalısın.");
    }

    if (user.id === aliciId) {
      throw new Error("Kendine mesaj gönderemezsin.");
    }

    return user;
  }

  async function engelKontrol(userId: string) {
    const { data, error } = await supabase.rpc(
      "kullanicilar_arasinda_engel_var_mi",
      {
        p_birinci_id: userId,
        p_ikinci_id: aliciId,
      }
    );

    if (error) {
      throw new Error("Engel durumu kontrol edilemedi.");
    }

    if (data === true) {
      throw new Error(
        "Bu kullanıcıyla aranızda engel bulunduğu için mesaj gönderemezsin."
      );
    }
  }

  async function mesajKaydet(
    userId: string,
    mesaj: string
  ) {
    await engelKontrol(userId);

    const { error } = await supabase
      .from("mesajlar")
      .insert({
        ilan_id: ilanId,
        gonderen_id: userId,
        alici_id: aliciId,
        mesaj,
        okundu: false,
      });

    if (error) {
      throw new Error(error.message);
    }
  }

  async function cevapGonder() {
    const temizMesaj = cevap.trim();

    if (!temizMesaj || kilitRef.current) return;

    if (temizMesaj.length > MAX_KARAKTER) {
      setHata("Mesaj en fazla 2000 karakter olabilir.");
      return;
    }

    kilitRef.current = true;
    setGonderiliyor(true);
    setHata("");

    try {
      const user = await kullaniciyiKontrolEt();

      await mesajKaydet(user.id, temizMesaj);

      setCevap("");

      if (textareaRef.current) {
        textareaRef.current.style.height = "auto";
      }

      textareaRef.current?.focus();
    } catch (error) {
      setHata(
        error instanceof Error
          ? error.message
          : "Mesaj gönderilemedi."
      );
    } finally {
      kilitRef.current = false;
      setGonderiliyor(false);
    }
  }

  async function fotografGonder(
    event: ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    // Aynı fotoğrafın tekrar seçilebilmesine izin ver.
    event.target.value = "";

    if (!file || kilitRef.current) return;

    if (!file.type.startsWith("image/")) {
      setHata("Lütfen geçerli bir fotoğraf seç.");
      return;
    }

    if (file.size > MAX_FOTO_BOYUTU) {
      setHata("Fotoğraf en fazla 8 MB olabilir.");
      return;
    }

    const mime = file.type === "image/png"
      ? "image/png"
      : file.type === "image/webp"
        ? "image/webp"
        : file.type === "image/jpeg"
          ? "image/jpeg"
          : null;

    if (!mime) {
      setHata("Yalnızca JPG, PNG ve WEBP fotoğrafları gönderebilirsin.");
      return;
    }

    const ext =
      mime === "image/png"
        ? "png"
        : mime === "image/webp"
          ? "webp"
          : "jpg";

    let uploadedPath: string | null = null;

    kilitRef.current = true;
    setGonderiliyor(true);
    setHata("");

    try {
      const user = await kullaniciyiKontrolEt();

      await engelKontrol(user.id);

      const path =
        `${user.id}/sohbet-${Date.now()}-${crypto.randomUUID()}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from(BUCKET)
        .upload(path, file, {
          contentType: mime,
          upsert: false,
        });

      if (uploadError) {
        throw new Error(
          "Fotoğraf yüklenemedi: " + uploadError.message
        );
      }

      uploadedPath = path;

      // Mobil uygulamayla aynı mesaj formatı.
      await mesajKaydet(
        user.id,
        `[PG_FOTO]${path}`
      );

      uploadedPath = null;
    } catch (error) {
      if (uploadedPath) {
        const { error: cleanupError } = await supabase.storage
          .from(BUCKET)
          .remove([uploadedPath]);

        if (cleanupError) {
          console.error(
            "Yetim fotoğraf temizlenemedi:",
            cleanupError.message
          );
        }
      }

      setHata(
        error instanceof Error
          ? error.message
          : "Fotoğraf gönderilemedi."
      );
    } finally {
      kilitRef.current = false;
      setGonderiliyor(false);
    }
  }

  async function konumGonder() {
    if (kilitRef.current) return;

    if (!navigator.geolocation) {
      setHata("Tarayıcın konum paylaşımını desteklemiyor.");
      return;
    }

    if (
      !window.confirm(
        "Mevcut konumun bu sohbetteki kişiyle paylaşılacak. Devam etmek istiyor musun?"
      )
    ) {
      return;
    }

    kilitRef.current = true;
    setGonderiliyor(true);
    setHata("");

    try {
      const user = await kullaniciyiKontrolEt();

      await engelKontrol(user.id);

      const position = await new Promise<GeolocationPosition>(
        (resolve, reject) => {
          navigator.geolocation.getCurrentPosition(
            resolve,
            reject,
            {
              enableHighAccuracy: false,
              timeout: 15000,
              maximumAge: 60000,
            }
          );
        }
      );

      const lat = position.coords.latitude.toFixed(6);
      const lng = position.coords.longitude.toFixed(6);

      // Mobil uygulamayla birebir aynı format.
      await mesajKaydet(
        user.id,
        `[PG_KONUM]${lat},${lng}`
      );
    } catch (error) {
      if (error instanceof GeolocationPositionError) {
        setHata(
          error.code === 1
            ? "Konum izni verilmedi."
            : error.code === 3
              ? "Konum alınamadı. Tekrar dene."
              : "Konum bilgisine ulaşılamadı."
        );
      } else {
        setHata(
          error instanceof Error
            ? error.message
            : "Konum gönderilemedi."
        );
      }
    } finally {
      kilitRef.current = false;
      setGonderiliyor(false);
    }
  }

  function klavyeKontrol(
    e: KeyboardEvent<HTMLTextAreaElement>
  ) {
    if (
      e.key === "Enter" &&
      !e.shiftKey &&
      !e.nativeEvent.isComposing
    ) {
      e.preventDefault();
      void cevapGonder();
    }
  }

  return (
    <div className="w-full">

      {hata && (
        <div
          role="alert"
          className="mb-3 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          <AlertCircle
            size={18}
            className="mt-0.5 shrink-0"
          />
          <span className="flex-1">{hata}</span>

          <button
            type="button"
            onClick={() => setHata("")}
            aria-label="Hatayı kapat"
          >
            <X size={16} />
          </button>
        </div>
      )}

      <div className="
        rounded-2xl
        border border-purple-200
        bg-[#FAF7FF]
        p-2
        shadow-sm
        transition
        focus-within:border-purple-500
        focus-within:ring-2
        focus-within:ring-purple-100
      ">

        <div className="flex items-end gap-2">

          <textarea
            ref={textareaRef}
            value={cevap}
            onChange={(e) => {
              setCevap(e.target.value);
              setHata("");
              kutuyuBuyut(e.target);
            }}
            onKeyDown={klavyeKontrol}
            placeholder="Mesajını yaz..."
            rows={1}
            maxLength={MAX_KARAKTER}
            disabled={gonderiliyor}
            className="
              max-h-40
              min-h-[44px]
              flex-1
              resize-none
              overflow-y-auto
              bg-transparent
              px-3
              py-3
              text-sm
              leading-5
              text-slate-800
              outline-none
              placeholder:text-slate-400
              disabled:opacity-60
            "
            aria-label="Mesajını yaz"
          />

          <button
            type="button"
            onClick={() => void cevapGonder()}
            disabled={gonderiliyor || !cevap.trim()}
            aria-label="Mesaj gönder"
            title="Mesaj gönder"
            className="
              flex h-11 w-11 shrink-0
              items-center justify-center
              rounded-xl bg-purple-700
              text-white shadow-sm
              transition hover:bg-purple-800
              active:scale-95
              disabled:cursor-not-allowed
              disabled:bg-slate-300
            "
          >
            {gonderiliyor ? (
              <Loader2 size={20} className="animate-spin" />
            ) : (
              <Send size={19} />
            )}
          </button>
        </div>

        <div className="
          mt-2 flex items-center
          justify-between gap-2
          border-t border-purple-100
          px-1 pt-2
        ">

          <div className="flex items-center gap-1">

            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={fotografGonder}
              disabled={gonderiliyor}
            />

            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={gonderiliyor}
              title="Fotoğraf gönder"
              aria-label="Fotoğraf gönder"
              className="
                flex h-10 w-10 items-center
                justify-center rounded-xl
                text-purple-700
                transition hover:bg-purple-100
                disabled:opacity-40
              "
            >
              {gonderiliyor ? (
                <Loader2 size={20} className="animate-spin" />
              ) : (
                <ImagePlus size={21} />
              )}
            </button>

            <button
              type="button"
              onClick={() => void konumGonder()}
              disabled={gonderiliyor}
              title="Konum paylaş"
              aria-label="Konum paylaş"
              className="
                flex h-10 w-10 items-center
                justify-center rounded-xl
                text-orange-600
                transition hover:bg-orange-100
                disabled:opacity-40
              "
            >
              <MapPin size={21} />
            </button>

          </div>

          <p className="text-[11px] text-slate-400">
            {cevap.length}/{MAX_KARAKTER}
          </p>
        </div>
      </div>

      <p className="mt-2 px-1 text-[11px] text-slate-400">
        Enter ile gönder • Shift + Enter ile alt satır
      </p>

    </div>
  );
}
