
"use client";

import {
  useRef,
  useState,
  type KeyboardEvent,
} from "react";

import {
  Send,
  Loader2,
  AlertCircle,
} from "lucide-react";

import { supabase } from "@/lib/supabase";

type CevapYazProps = {
  ilanId: number;
  aliciId: string;
};

export default function CevapYaz({
  ilanId,
  aliciId,
}: CevapYazProps) {
  const [cevap, setCevap] = useState("");
  const [gonderiliyor, setGonderiliyor] =
    useState(false);
  const [hata, setHata] = useState("");

  const textareaRef =
    useRef<HTMLTextAreaElement>(null);

  const gonderimKilidi = useRef(false);

  const MAX_KARAKTER = 2000;

  // MESAJ KUTUSUNU OTOMATİK BÜYÜT
  function kutuyuBuyut(
    element: HTMLTextAreaElement
  ) {
    element.style.height = "auto";

    element.style.height =
      Math.min(element.scrollHeight, 160) + "px";
  }

  // MESAJ GÖNDER
  async function cevapGonder() {
    const temizMesaj = cevap.trim();

    if (
      !temizMesaj ||
      gonderimKilidi.current
    ) {
      return;
    }

    if (temizMesaj.length > MAX_KARAKTER) {
      setHata(
        "Mesaj en fazla 2000 karakter olabilir."
      );
      return;
    }

    gonderimKilidi.current = true;
    setGonderiliyor(true);
    setHata("");

    try {
      const {
        data: { user },
        error: oturumHatasi,
      } = await supabase.auth.getUser();

      if (oturumHatasi || !user) {
        throw new Error(
          "Mesaj göndermek için giriş yapmalısın."
        );
      }

      if (user.id === aliciId) {
        throw new Error(
          "Kendine mesaj gönderemezsin."
        );
      }

      const { error } = await supabase
        .from("mesajlar")
        .insert({
          ilan_id: ilanId,
          gonderen_id: user.id,
          alici_id: aliciId,
          mesaj: temizMesaj,
          okundu: false,
        });

      if (error) {
        throw new Error(error.message);
      }

      // BAŞARILI GÖNDERİM
      // SAYFA YENİLENMEZ
      setCevap("");

      if (textareaRef.current) {
        textareaRef.current.style.height =
          "auto";
      }

      textareaRef.current?.focus();

    } catch (error) {
      console.error(
        "Mesaj gönderme hatası:",
        error
      );

      setHata(
        error instanceof Error
          ? error.message
          : "Mesaj gönderilemedi. Tekrar dene."
      );
    } finally {
      gonderimKilidi.current = false;
      setGonderiliyor(false);
    }
  }

  // ENTER İLE GÖNDER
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

      {/* HATA MESAJI */}
      {hata && (
        <div
          role="alert"
          className="mb-3 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          <AlertCircle
            size={18}
            className="mt-0.5 shrink-0"
          />

          <span>{hata}</span>
        </div>
      )}

      {/* MESAJ YAZMA ALANI */}
      <div
        className="
          flex items-end gap-2
          rounded-2xl
          border border-purple-200
          bg-[#FAF7FF]
          p-2
          shadow-sm
          transition
          focus-within:border-purple-500
          focus-within:ring-2
          focus-within:ring-purple-100
        "
      >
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

        {/* GÖNDER BUTONU */}
        <button
          type="button"
          onClick={() => void cevapGonder()}
          disabled={
            gonderiliyor ||
            !cevap.trim()
          }
          aria-label="Mesaj gönder"
          title="Mesaj gönder"
          className="
            flex
            h-11
            w-11
            shrink-0
            items-center
            justify-center
            rounded-xl
            bg-purple-700
            text-white
            shadow-sm
            transition
            hover:bg-purple-800
            active:scale-95
            disabled:cursor-not-allowed
            disabled:bg-slate-300
            disabled:shadow-none
          "
        >
          {gonderiliyor ? (
            <Loader2
              size={20}
              className="animate-spin"
            />
          ) : (
            <Send size={19} />
          )}
        </button>
      </div>

      {/* ALT BİLGİ */}
      <div className="mt-2 flex items-center justify-between gap-2 px-1">
        <p className="hidden text-[11px] text-slate-400 sm:block">
          Enter ile gönder • Shift + Enter ile alt satır
        </p>

        <p className="ml-auto text-[11px] text-slate-400">
          {cevap.length}/{MAX_KARAKTER}
        </p>
      </div>
    </div>
  );
}
