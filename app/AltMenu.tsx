
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  House,
  Package,
  MessageCircle,
  UserRound,
  Plus,
} from "lucide-react";

export default function AltMenu() {
  const pathname = usePathname();

  const menuler = [
    { ad: "Ana Sayfa", yol: "/", ikon: House },
    { ad: "İlanlarım", yol: "/ilanlarim", ikon: Package },
    { ad: "Ücretsiz İlan Ver", yol: "/ilan-ver", ikon: Plus },
    { ad: "Sohbet", yol: "/mesajlar", ikon: MessageCircle },
    { ad: "Profilim", yol: "/profil", ikon: UserRound },
  ];

  return (
    <nav
      aria-label="Mobil alt menü"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-gray-100 bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_20px_rgba(0,0,0,0.08)] md:hidden"
    >
      <div className="grid h-20 grid-cols-5 items-center">
        {menuler.map((menu) => {
          const aktif = pathname === menu.yol;
          const ilanButonu = menu.yol === "/ilan-ver";
          const Ikon = menu.ikon;

          return (
            <Link
              key={menu.yol}
              href={menu.yol}
              className={`flex min-w-0 flex-col items-center justify-center gap-1 text-center ${
                aktif ? "text-violet-700" : "text-gray-500"
              }`}
            >
              {ilanButonu ? (
                <>
                  <span
                    className="-mt-10 flex h-[68px] w-[68px] items-center justify-center bg-[#FF3154] text-white shadow-lg"
                    style={{
                      clipPath:
                        "path('M34 62 C28 56 4 39 4 22 C4 8 22 3 34 17 C46 3 64 8 64 22 C64 39 40 56 34 62 Z')",
                    }}
                  >
                    <Plus size={38} strokeWidth={2.5} />
                  </span>

                  <span className="text-[10px] font-bold leading-tight text-[#FF3154]">
                    Ücretsiz İlan Ver
                  </span>
                </>
              ) : (
                <>
                  <Ikon
                    size={27}
                    strokeWidth={aktif ? 2.8 : 2.2}
                    fill={aktif && menu.yol === "/" ? "currentColor" : "none"}
                  />
                  <span className="text-[11px] font-semibold">
                    {menu.ad}
                  </span>
                </>
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
