"use client";

// スマホ用の画面下メニュー

import Link from "@/components/ui/Link";
import { usePathname } from "next/navigation";
import { Home, Search, MapPin, Crown, Heart } from "lucide-react";

const ITEMS = [
  { href: "/", label: "ホーム", Icon: Home },
  { href: "/search", label: "店舗検索", Icon: Search },
  { href: "/#area", label: "エリア", Icon: MapPin },
  { href: "/ranking", label: "ランキング", Icon: Crown },
  { href: "/favorites", label: "お気に入り", Icon: Heart },
];

export function BottomNav() {
  const pathname = usePathname();

  // 管理画面では出さない
  if (pathname.startsWith("/admin") || pathname.startsWith("/dashboard")) return null;

  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-50 bg-navy/95 backdrop-blur border-t border-white/10 pb-[env(safe-area-inset-bottom)]">
      <ul className="grid grid-cols-5">
        {ITEMS.map(({ href, label, Icon }) => {
          const active = href === "/" ? pathname === "/" : !href.startsWith("/#") && pathname.startsWith(href);
          return (
            <li key={href}>
              <Link
                href={href}
                className={`relative flex flex-col items-center gap-0.5 pt-2 pb-2.5 text-[11px] transition-colors ${
                  active ? "text-gold" : "text-white/80 hover:text-white"
                }`}
              >
                <Icon size={22} strokeWidth={1.7} className={active ? "fill-gold/90" : ""} />
                {label}
                {active && <span className="absolute bottom-0 left-1/4 right-1/4 h-0.5 bg-gold rounded-full" />}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
