"use client";

// お気に入り店舗の一覧（このブラウザに保存されたもの）

import { useEffect, useState } from "react";
import { NoPhoto } from "@/components/store/NoPhoto";
import Link from "@/components/ui/Link";
import Image from "next/image";
import { Heart, MapPin, ChevronRight } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { getFavorites, onFavoritesChange, toggleFavorite } from "@/lib/favorites";

type Fav = { id: string; slug: string; name: string; area: string | null; category: string | null; cover_image_url: string | null };

export default function FavoritesPage() {
  const [stores, setStores] = useState<Fav[] | null>(null);

  useEffect(() => {
    const load = async () => {
      const slugs = getFavorites();
      if (slugs.length === 0) return setStores([]);
      const { data } = await createClient()
        .from("stores")
        .select("id, slug, name, area, category, cover_image_url")
        .in("slug", slugs)
        .eq("is_published", true);
      const list = (data ?? []) as Fav[];
      // 追加した順に並べる
      list.sort((a, b) => slugs.indexOf(a.slug) - slugs.indexOf(b.slug));
      setStores(list);
    };
    load();
    return onFavoritesChange(load);
  }, []);

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="flex items-center gap-2.5 text-white font-bold text-xl mb-6">
        <span className="w-1 h-5 bg-gold rounded-sm" />
        お気に入り
      </h1>

      {stores === null ? (
        <p className="text-white/60 text-sm">読み込み中…</p>
      ) : stores.length === 0 ? (
        <div className="text-center py-14 bg-navy-card border border-navy-border rounded-2xl">
          <Heart className="mx-auto text-pink-400/60 mb-3" size={40} />
          <p className="text-white/80 mb-1">お気に入りはまだありません</p>
          <p className="text-white/50 text-sm mb-5">お店のページの「お気に入りに追加」から保存できます</p>
          <Link href="/stores" className="inline-block border border-gold text-gold rounded-full px-5 py-2 text-sm font-bold hover:bg-gold hover:text-navy transition-colors">
            お店を探す
          </Link>
        </div>
      ) : (
        <ul className="space-y-3">
          {stores.map((s) => (
            <li key={s.id} className="flex items-center gap-3 bg-navy-card border border-navy-border rounded-xl p-2.5">
              <Link href={`/stores/${s.slug}`} className="flex items-center gap-3 flex-1 min-w-0 group">
                <div className="relative w-20 h-16 rounded-lg overflow-hidden shrink-0 bg-navy">
                  {s.cover_image_url ? (
                    <Image src={s.cover_image_url} alt={s.name} fill className="object-cover" unoptimized />
                  ) : (
                    <NoPhoto className="absolute inset-0" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-white font-bold truncate group-hover:text-gold transition-colors">{s.name}</div>
                  <div className="flex items-center gap-1 text-white/60 text-xs">
                    {s.area && (<><MapPin size={11} />{s.area}</>)}
                    {s.category && <span className="ml-1">{s.category}</span>}
                  </div>
                </div>
                <ChevronRight className="text-white/50 shrink-0" size={18} />
              </Link>
              <button onClick={() => toggleFavorite(s.slug)} aria-label="お気に入りから外す" className="p-2 text-pink-400 hover:text-pink-300">
                <Heart size={20} className="fill-current" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
