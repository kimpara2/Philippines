"use client";

// 店舗をお気に入りに追加・解除するハートボタン

import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { getFavorites, toggleFavorite, onFavoritesChange } from "@/lib/favorites";

export function FavoriteButton({ slug }: { slug: string }) {
  const [on, setOn] = useState(false);

  useEffect(() => {
    const sync = () => setOn(getFavorites().includes(slug));
    sync();
    return onFavoritesChange(sync);
  }, [slug]);

  return (
    <button
      type="button"
      onClick={() => setOn(toggleFavorite(slug))}
      aria-pressed={on}
      className={`inline-flex items-center gap-1.5 text-sm font-bold rounded-full px-4 py-1.5 border transition-colors ${
        on ? "bg-pink-500 border-pink-500 text-white" : "border-white/30 text-white/80 hover:border-pink-400 hover:text-pink-300"
      }`}
    >
      <Heart size={16} className={on ? "fill-white" : ""} />
      {on ? "お気に入り済み" : "お気に入りに追加"}
    </button>
  );
}
