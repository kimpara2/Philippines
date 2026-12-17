// 条件別の店舗一覧（例: /area/浜松/snack/late-night = 浜松の深夜営業スナック）
// 判定は掲載情報だけで行う。当てはまる店が少ないページは検索エンジンに載せない

import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Link from "@/components/ui/Link";
import type { Metadata } from "next";
import type { Store, CastPreview } from "@/types/database";
import { PREFECTURE_AREAS, isKnownArea, prefectureOf } from "@/lib/areas";
import { FEATURES, GENRE_SLUGS, MIN_INDEXABLE, findFeature } from "@/lib/features";
import { dailyShuffle } from "@/lib/shuffle";
import { StoreListItem } from "@/components/store/StoreListItem";
import { Pagination } from "@/components/ui/Pagination";

const PAGE_SIZE = 24;

type Props = {
  params: Promise<{ area: string; genre: string; feature: string }>;
  searchParams: Promise<{ page?: string }>;
};

async function resolve(params: Props["params"]) {
  const { area, genre, feature } = await params;
  const decodedArea = decodeURIComponent(area);
  const genreName = GENRE_SLUGS[genre];
  const f = findFeature(feature);
  if (!isKnownArea(decodedArea) || !genreName || !f) return null;
  return { decodedArea, genreSlug: genre, genreName, feature: f };
}

async function fetchMatches(area: string, genre: string, match: (s: Store) => boolean) {
  const supabase = await createClient();
  const searchAreas = [area, ...(PREFECTURE_AREAS[area] ?? [])];
  const { data } = await supabase
    .from("stores")
    .select("*")
    .in("area", searchAreas)
    .eq("category", genre)
    .eq("is_published", true)
    .eq("is_approved", true);
  if (!data) return null; // 取得失敗
  const all = data as Store[];
  const hits = all.filter(match);
  // 写真のある店を先に（並びは1日ごとに変わる）
  const sorted = [...dailyShuffle(hits.filter((s) => s.cover_image_url)), ...dailyShuffle(hits.filter((s) => !s.cover_image_url))];
  return { all, hits: sorted };
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const r = await resolve(params);
  if (!r) return { title: "ページが見つかりません", robots: { index: false } };
  const { page } = await searchParams;
  const p = Math.max(1, parseInt(page ?? "1") || 1);
  const result = await fetchMatches(r.decodedArea, r.genreName, r.feature.match);
  const count = result?.hits.length ?? null;
  const heading = r.feature.titleFor(r.decodedArea, r.genreName);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "";
  // 県の中にエリアが1つだけ（岐阜→岐阜市、三重→四日市）なら中身が同じなので、エリア側を正規URLにする
  const subs = PREFECTURE_AREAS[r.decodedArea];
  const canonicalArea = subs && subs.length === 1 ? subs[0] : r.decodedArea;
  const path = `/area/${encodeURIComponent(canonicalArea)}/${r.genreSlug}/${r.feature.slug}`;
  return {
    title: `${heading}一覧${count ? `【${count}件】` : ""}${p > 1 ? ` (${p}ページ目)` : ""}`,
    description: `${heading}${count ? `${count}件` : ""}を掲載。${r.feature.rule}`,
    alternates: { canonical: `${siteUrl}${path}${p > 1 ? `?page=${p}` : ""}` },
    // 当てはまる店が少ないページは内容が薄いので載せない（取得失敗時は判断しない）
    ...(count !== null && count < MIN_INDEXABLE ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function FeaturePage({ params, searchParams }: Props) {
  const r = await resolve(params);
  if (!r) notFound();
  const { decodedArea, genreSlug, genreName, feature } = r;
  const { page } = await searchParams;

  const result = await fetchMatches(decodedArea, genreName, feature.match);
  const hits = result?.hits ?? [];
  const totalPages = Math.max(1, Math.ceil(hits.length / PAGE_SIZE));
  const currentPage = Math.min(Math.max(1, parseInt(page ?? "1") || 1), totalPages);
  const stores = hits.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  // キャスト写真・店舗写真
  const supabase = await createClient();
  const ids = stores.map((s) => s.id);
  const [castsRaw, photosRaw] = ids.length
    ? await Promise.all([
        supabase.from("cast_members").select("id, store_id, name, profile_image_url").in("store_id", ids).eq("is_active", true).order("sort_order").then((x) => x.data),
        supabase.from("store_photos").select("store_id, url").in("store_id", ids).order("sort_order").then((x) => x.data),
      ])
    : [null, null];
  const castsByStore: Record<string, CastPreview[]> = {};
  (castsRaw ?? []).forEach((c) => {
    const cast = c as CastPreview;
    (castsByStore[cast.store_id] ??= []).push(cast);
  });
  const photosByStore: Record<string, string[]> = {};
  (photosRaw ?? []).forEach((p: { store_id: string; url: string }) => {
    (photosByStore[p.store_id] ??= []).push(p.url);
  });

  const heading = feature.titleFor(decodedArea, genreName);
  const listHref = `/area/${decodedArea}?category=${encodeURIComponent(genreName)}`;
  const pref = prefectureOf(decodedArea);
  const crumbs: { name: string; href?: string }[] = [{ name: "トップ", href: "/" }];
  if (pref) crumbs.push({ name: pref, href: `/area/${pref}` });
  crumbs.push({ name: decodedArea, href: `/area/${decodedArea}` });
  crumbs.push({ name: `${decodedArea}の${genreName}`, href: listHref });
  crumbs.push({ name: feature.label });

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "";
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: crumbs.map((c, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: c.name,
        ...(c.href ? { item: siteUrl + encodeURI(c.href.split("?")[0]) + (c.href.includes("?") ? "?" + c.href.split("?")[1] : "") } : {}),
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: `${heading}一覧`,
      itemListElement: stores.map((s, i) => ({ "@type": "ListItem", position: i + 1, name: s.name, url: `${siteUrl}/stores/${s.slug}` })),
    },
  ];

  const otherFeatures = FEATURES.filter((f) => f.slug !== feature.slug);
  const sameAreas = pref ? (PREFECTURE_AREAS[pref] ?? []).filter((a) => a !== decodedArea) : PREFECTURE_AREAS[decodedArea] ?? [];

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav aria-label="パンくずリスト" className="text-sm text-gray-400 mb-6 flex flex-wrap items-center gap-y-1">
        {crumbs.map((c, i) => (
          <span key={i} className="flex items-center">
            {i > 0 && <span className="mx-2">›</span>}
            {c.href ? <Link href={c.href} className="hover:text-primary">{c.name}</Link> : <span className="text-white">{c.name}</span>}
          </span>
        ))}
      </nav>

      <h1 className="text-2xl font-black text-white mb-2">{heading}一覧</h1>
      <p className="text-gray-400 text-sm mb-1">
        {result ? `${hits.length}件（${decodedArea}の${genreName} ${result.all.length}件中）` : "店舗情報を読み込めませんでした"}
      </p>
      <p className="text-gray-500 text-xs mb-6 leading-relaxed">
        ※{feature.rule}営業時間や定休日は変わることがあるため、来店前にお店へご確認ください。
      </p>

      {/* 条件の切り替え */}
      <div className="flex flex-wrap gap-2 mb-8">
        <Link href={listHref} className="px-4 py-2 rounded-full text-sm font-bold bg-dark-card border border-dark-border text-gray-300 hover:border-primary">
          すべての{genreName}
        </Link>
        {FEATURES.map((f) => (
          <Link
            key={f.slug}
            href={`/area/${decodedArea}/${genreSlug}/${f.slug}`}
            className={`px-4 py-2 rounded-full text-sm font-bold transition-colors ${
              f.slug === feature.slug ? "bg-primary text-white" : "bg-dark-card border border-dark-border text-gray-300 hover:border-primary"
            }`}
          >
            {f.label}
          </Link>
        ))}
      </div>

      {stores.length > 0 ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {stores.map((s) => (
              <StoreListItem key={s.id} store={s} casts={castsByStore[s.id]} photos={photosByStore[s.id]} />
            ))}
          </div>
          <Pagination
            current={currentPage}
            total={totalPages}
            href={(p) => `/area/${decodedArea}/${genreSlug}/${feature.slug}${p > 1 ? `?page=${p}` : ""}`}
          />
        </>
      ) : (
        <div className="text-center py-16 bg-dark-card rounded-2xl border border-dark-border">
          <p className="text-gray-400 mb-4">掲載情報から条件に当てはまると確認できるお店はまだありません。</p>
          <Link href={listHref} className="text-primary hover:underline text-sm">{decodedArea}の{genreName}一覧を見る →</Link>
        </div>
      )}

      {/* 関連リンク */}
      <div className="mt-10 space-y-6">
        <div>
          <h2 className="text-sm font-bold text-gray-400 mb-3">{decodedArea}の{genreName}をほかの条件で探す</h2>
          <div className="flex flex-wrap gap-2">
            {otherFeatures.map((f) => (
              <Link key={f.slug} href={`/area/${decodedArea}/${genreSlug}/${f.slug}`} className="px-4 py-2 rounded-full bg-dark-card border border-dark-border text-gray-300 hover:border-primary hover:text-white text-sm font-bold">
                {f.titleFor(decodedArea, genreName)}
              </Link>
            ))}
          </div>
        </div>
        {sameAreas.length > 0 && (
          <div>
            <h2 className="text-sm font-bold text-gray-400 mb-3">ほかのエリアの{feature.label}{genreName}</h2>
            <div className="flex flex-wrap gap-2">
              {sameAreas.map((a) => (
                <Link key={a} href={`/area/${a}/${genreSlug}/${feature.slug}`} className="px-4 py-2 rounded-full bg-dark-card border border-dark-border text-gray-300 hover:border-primary hover:text-white text-sm font-bold">
                  {feature.titleFor(a, genreName)}
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
