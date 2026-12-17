// 店舗一覧ページ

import { createClient } from "@/lib/supabase/server";
import { ListingBanner } from "@/components/listing/ListingBanner";
import { StoreListItem } from "@/components/store/StoreListItem";
import Link from "@/components/ui/Link";
import { SUB_AREAS, isKnownArea } from "@/lib/areas";
import { dailyShuffle } from "@/lib/shuffle";
import { Pagination } from "@/components/ui/Pagination";
import type { Metadata } from "next";
import type { Store, CastPreview } from "@/types/database";

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { area, category, q, page } = await searchParams;
  const prefix = [area, category].filter(Boolean).join(" ");
  const pageLabel = page && parseInt(page) > 1 ? ` (${parseInt(page)}ページ目)` : "";
  const title = `${prefix ? `${prefix}の店舗一覧` : "東海の夜遊び店舗一覧"}${pageLabel}`;
  const description = category
    ? `東海（愛知・静岡・岐阜・三重）の${category}一覧${area ? `（${area}）` : ""}。営業時間・料金・アクセス情報を掲載。`
    : "東海エリアのフィリピンパブ・スナック・ガールズバー・バー・キャバクラ一覧。エリア・ジャンルで絞り込めます。";
  // 重複を避けるため、エリア指定ありはエリアページを正規URLにする
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "";
  const cat = category ? `?category=${encodeURIComponent(category)}` : "";
  const pageNum = Math.max(1, parseInt(page ?? "1") || 1);
  const pageQs = pageNum > 1 ? `${cat ? "&" : "?"}page=${pageNum}` : "";
  const canonical = area && isKnownArea(area)
    ? `${siteUrl}/area/${encodeURIComponent(area)}${cat}`
    : `${siteUrl}/stores${cat}${pageQs}`;
  return {
    title,
    description,
    alternates: { canonical },
    // キーワード検索の結果ページは検索エンジンに載せない
    ...(q ? { robots: { index: false, follow: true } } : {}),
  };
}

const AREAS = SUB_AREAS;

const CATEGORIES = [
  "フィリピンパブ",
  "スナック",
  "ガールズバー",
  "バー",
  "キャバクラ",
];

type SearchParams = {
  area?: string;
  q?: string;
  category?: string;
  page?: string;
};

const PAGE_SIZE = 24;

type Props = {
  searchParams: Promise<SearchParams>;
};

export default async function StoresPage({ searchParams }: Props) {
  const { area, q, category, page } = await searchParams;
  const currentPage = Math.max(1, parseInt(page ?? "1") || 1);
  const supabase = await createClient();

  let query = supabase
    .from("stores")
    .select("*")
    .eq("is_published", true)
    .eq("is_approved", true);

  // エリアフィルター
  if (area) {
    query = query.eq("area", area);
  }

  // カテゴリフィルター
  if (category) {
    query = query.eq("category", category);
  }

  // キーワード検索
  const keyword = (q ?? "").replace(/[,()%*\\]/g, " ").trim();
  if (keyword) {
    query = query.or(`name.ilike.%${keyword}%,description.ilike.%${keyword}%`);
  }

  // 管理者ユーザーのIDを取得
  const { data: adminProfiles } = await supabase
    .from("profiles")
    .select("id")
    .eq("role", "admin");
  const adminIds = new Set((adminProfiles ?? []).map((p: { id: string }) => p.id));

  const { data: storesRaw } = await query;
  // 管理者の店舗を先頭に、次に画像あり店舗、画像なし店舗は後ろに（それぞれランダム順）
  const allStores = (storesRaw as Store[] | null) ?? [];
  const adminStores = allStores.filter((s) => s.owner_id && adminIds.has(s.owner_id));
  const otherStores = allStores.filter((s) => !s.owner_id || !adminIds.has(s.owner_id));
  const otherWithImage = dailyShuffle(otherStores.filter((s) => s.cover_image_url));
  const otherNoImage   = dailyShuffle(otherStores.filter((s) => !s.cover_image_url));
  const sortedStores = [...adminStores, ...otherWithImage, ...otherNoImage];
  const totalCount = sortedStores.length;
  const totalPages = Math.ceil(totalCount / PAGE_SIZE);
  // 1ページ24件ずつ表示（全件を1ページに出すとページが数MBになり重くなるため）
  const stores = sortedStores.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const pageHref = (p: number) => {
    const sp = new URLSearchParams();
    if (category) sp.set("category", category);
    if (area) sp.set("area", area);
    if (q) sp.set("q", q);
    if (p > 1) sp.set("page", String(p));
    const qs = sp.toString();
    return `/stores${qs ? `?${qs}` : ""}`;
  };

  // キャスト写真・店舗写真を取得
  const storeIds = (stores ?? []).map((s) => s.id);
  const [castsRaw, photosRaw] = storeIds.length > 0
    ? await Promise.all([
        supabase.from("cast_members").select("id, store_id, name, profile_image_url").in("store_id", storeIds).eq("is_active", true).order("sort_order").then(r => r.data),
        supabase.from("store_photos").select("store_id, url").in("store_id", storeIds).order("sort_order").then(r => r.data),
      ])
    : [null, null];

  const castsByStore: Record<string, CastPreview[]> = {};
  (castsRaw ?? []).forEach((c) => {
    const cast = c as CastPreview;
    if (!castsByStore[cast.store_id]) castsByStore[cast.store_id] = [];
    castsByStore[cast.store_id].push(cast);
  });

  const photosByStore: Record<string, string[]> = {};
  (photosRaw ?? []).forEach((p: { store_id: string; url: string }) => {
    if (!photosByStore[p.store_id]) photosByStore[p.store_id] = [];
    photosByStore[p.store_id].push(p.url);
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-black text-white mb-2">
        🏪 店舗一覧
        {category && <span className="text-primary ml-2">— {category}</span>}
        {area && <span className="text-primary ml-2">— {area}</span>}
      </h1>
      <p className="text-gray-400 text-sm mb-8">
        {totalCount}件の店舗が見つかりました{totalPages > 1 ? `（${currentPage} / ${totalPages}ページ）` : ""}
      </p>

      {/* カテゴリフィルター */}
      <div className="flex flex-wrap gap-2 mb-4">
        <Link
          href={area ? `/stores?area=${area}` : "/stores"}
          className={`px-4 py-2 rounded-full text-sm font-bold transition-colors ${
            !category
              ? "bg-primary text-white"
              : "bg-dark-card border border-dark-border text-gray-300 hover:border-primary"
          }`}
        >
          すべて
        </Link>
        {CATEGORIES.map((c) => (
          <Link
            key={c}
            href={`/stores?category=${encodeURIComponent(c)}${area ? `&area=${area}` : ""}`}
            className={`px-4 py-2 rounded-full text-sm font-bold transition-colors ${
              category === c
                ? "bg-primary text-white"
                : "bg-dark-card border border-dark-border text-gray-300 hover:border-primary"
            }`}
          >
            {c}
          </Link>
        ))}
      </div>

      {/* エリアフィルター */}
      <div className="flex flex-wrap gap-2 mb-8">
        <Link
          href={category ? `/stores?category=${encodeURIComponent(category)}` : "/stores"}
          className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${
            !area
              ? "bg-accent text-dark"
              : "bg-dark-card border border-dark-border text-gray-400 hover:border-accent"
          }`}
        >
          全エリア
        </Link>
        {AREAS.map((a) => (
          <Link
            key={a}
            href={`/stores?area=${a}${category ? `&category=${encodeURIComponent(category)}` : ""}`}
            className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${
              area === a
                ? "bg-accent text-dark"
                : "bg-dark-card border border-dark-border text-gray-400 hover:border-accent"
            }`}
          >
            {a}
          </Link>
        ))}
      </div>

      {/* 店舗リスト */}
      {stores && stores.length > 0 ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {stores.map((store) => (
              <StoreListItem key={store.id} store={store} casts={castsByStore[store.id]} photos={photosByStore[store.id]} />
            ))}
          </div>
          <Pagination current={currentPage} total={totalPages} href={pageHref} />
        </>
      ) : (
        <div className="text-center py-20 bg-dark-card rounded-2xl border border-dark-border">
          <div className="text-5xl mb-4">🔍</div>
          <p className="text-gray-400 text-lg">
            {q || area ? "条件に合う店舗が見つかりませんでした" : "店舗がまだ登録されていません"}
          </p>
        </div>
      )}

      <ListingBanner className="mt-12" />
    </div>
  );
}
