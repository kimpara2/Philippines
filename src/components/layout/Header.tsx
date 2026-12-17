"use client";

import Link from "@/components/ui/Link";
import Image from "next/image";
import { useState } from "react";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { PREFECTURES } from "@/lib/areas";
import { useTranslations } from "next-intl";
import { MapPin, Menu, X, Briefcase, Search, Crown, Heart, BookOpen, Store } from "lucide-react";

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const t = useTranslations("header");

  const close = () => setMenuOpen(false);

  return (
    <header className="bg-navy border-b border-gold/20 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto pl-2 pr-3 py-1.5 flex items-center justify-between gap-2">
        {/* ロゴ ＋ キャッチ */}
        <Link href="/" className="flex items-center min-w-0">
          <Image
            src="/home/logo.jpg"
            alt="東海NIGHT"
            width={360}
            height={72}
            className="h-7 min-[400px]:h-9 sm:h-11 w-auto shrink-0"
            priority
            unoptimized
          />
          <span className="hidden min-[350px]:flex items-center ml-1.5 pl-1.5 border-l border-white/40 text-[10px] min-[400px]:text-[11px] sm:text-sm text-white/90 whitespace-nowrap">
            東海の夜遊び情報ガイド
          </span>
        </Link>

        {/* 右側 */}
        <div className="flex items-center gap-1 sm:gap-3 shrink-0">
          <div className="hidden md:flex items-center gap-3 mr-2">
            <LanguageSwitcher />
            <Link href="/auth/login" className="text-white/80 hover:text-gold text-sm transition-colors">
              {t("storeLogin")}
            </Link>
            <Link href="/auth/register" className="border border-gold text-gold hover:bg-gold hover:text-navy text-sm px-4 py-1.5 rounded-full transition-colors font-bold">
              {t("applyListing")}
            </Link>
          </div>
          <Link href="/search" className="flex flex-col items-center text-white hover:text-gold transition-colors px-1.5">
            <Search size={22} strokeWidth={1.8} />
            <span className="text-[10px] mt-0.5">検索</span>
          </Link>
          <button
            className="flex flex-col items-center text-white hover:text-gold transition-colors px-1.5"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={t("menuAriaLabel")}
          >
            {menuOpen ? <X size={22} strokeWidth={1.8} /> : <Menu size={22} strokeWidth={1.8} />}
            <span className="text-[10px] mt-0.5">メニュー</span>
          </button>
        </div>
      </div>

      {/* ドロップダウンメニュー */}
      {menuOpen && (
        <div className="bg-navy border-t border-gold/20">
          <div className="max-w-6xl mx-auto px-5 py-4 space-y-1">
            <Link href="/stores" className="flex items-center gap-2 text-white/90 hover:text-gold py-2" onClick={close}>
              <Store size={15} className="text-gold shrink-0" />
              店舗一覧
            </Link>
            <div className="flex flex-wrap gap-2 py-2">
              {PREFECTURES.map(({ name: label }) => (
                <Link key={label} href={`/area/${label}`} className="flex items-center gap-1 text-sm text-white/90 hover:text-gold border border-navy-border rounded-full px-3 py-1" onClick={close}>
                  <MapPin size={13} className="text-gold shrink-0" />
                  {label}
                </Link>
              ))}
            </div>
            <Link href="/ranking" className="flex items-center gap-2 text-white/90 hover:text-gold py-2" onClick={close}>
              <Crown size={15} className="text-gold shrink-0" />
              ランキング
            </Link>
            <Link href="/favorites" className="flex items-center gap-2 text-white/90 hover:text-gold py-2" onClick={close}>
              <Heart size={15} className="text-gold shrink-0" />
              お気に入り
            </Link>
            <Link href="/blog" className="flex items-center gap-2 text-white/90 hover:text-gold py-2" onClick={close}>
              <BookOpen size={15} className="text-gold shrink-0" />
              コラム
            </Link>
            <Link href="/recruit" className="flex items-center gap-2 text-pink-300 hover:text-pink-200 py-2 font-bold" onClick={close}>
              <Briefcase size={15} className="shrink-0" />
              求人情報
            </Link>
            <hr className="border-navy-border !my-3" />
            <div className="flex items-center justify-between gap-3 md:hidden">
              <LanguageSwitcher />
              <div className="flex items-center gap-3">
                <Link href="/auth/login" className="text-white/80 hover:text-gold text-sm" onClick={close}>
                  {t("storeLogin")}
                </Link>
                <Link href="/auth/register" className="border border-gold text-gold text-sm px-4 py-1.5 rounded-full font-bold" onClick={close}>
                  {t("applyListing")}
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
