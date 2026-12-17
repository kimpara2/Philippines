import { createClient } from "@/lib/supabase/server";
import type { MetadataRoute } from "next";
import { ALL_AREAS, PREFECTURE_AREAS } from "@/lib/areas";
import { GENRES } from "@/lib/seo";
import { FEATURES, GENRE_SLUGS, MIN_INDEXABLE } from "@/lib/features";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://example.com";


export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const supabase = await createClient();
  const { data: stores } = await supabase
    .from("stores")
    .select("slug, updated_at, area, category, open_hours, regular_holiday, nearest_station")
    .eq("is_published", true)
    .eq("is_approved", true);

  const storeUrls: MetadataRoute.Sitemap = (stores ?? []).map((store) => ({
    url: `${SITE_URL}/stores/${store.slug}`,
    lastModified: store.updated_at,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  // 浜松は最優先エリアとして高優先度
  const PRIORITY_AREAS = ["浜松"];
  const areaUrls: MetadataRoute.Sitemap = ALL_AREAS.map((area) => ({
    url: `${SITE_URL}/area/${encodeURIComponent(area)}`,
    changeFrequency: "daily",
    priority: PRIORITY_AREAS.includes(area) ? 0.9 : 0.7,
  }));

  // エリア × カテゴリの組み合わせURL
  // 店舗が1件もない組み合わせは内容が薄いので載せない（ページ自体は残る）
  const hasStores = (area: string, category: string) => {
    const areas = [area, ...(PREFECTURE_AREAS[area] ?? [])];
    return (stores ?? []).some((s) => s.category === category && s.area && areas.includes(s.area));
  };
  const areaCategoryUrls: MetadataRoute.Sitemap = ALL_AREAS.flatMap((area) =>
    GENRES.filter((category) => hasStores(area, category)).map((category) => ({
      url: `${SITE_URL}/area/${encodeURIComponent(area)}?category=${encodeURIComponent(category)}`,
      changeFrequency: "daily" as const,
      priority: PRIORITY_AREAS.includes(area) ? 0.85 : 0.65,
    }))
  );

  // 条件別ページ：当てはまる店が MIN_INDEXABLE 件以上のものだけ
  const featureUrls: MetadataRoute.Sitemap = ALL_AREAS
    .filter((area) => (PREFECTURE_AREAS[area]?.length ?? 0) !== 1) // 中身が市のページと同じ県は載せない
    .flatMap((area) => {
    const areas = [area, ...(PREFECTURE_AREAS[area] ?? [])];
    return Object.entries(GENRE_SLUGS).flatMap(([slug, genre]) => {
      const inArea = (stores ?? []).filter((s) => s.category === genre && s.area && areas.includes(s.area));
      return FEATURES.filter((f) => inArea.filter(f.match).length >= MIN_INDEXABLE).map((f) => ({
        url: `${SITE_URL}/area/${encodeURIComponent(area)}/${slug}/${f.slug}`,
        changeFrequency: "weekly" as const,
        priority: 0.6,
      }));
    });
  });

  return [
    { url: SITE_URL, changeFrequency: "daily", priority: 1.0 },
    { url: `${SITE_URL}/stores`, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/ranking`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/blog`, changeFrequency: "daily", priority: 0.7 },
    { url: `${SITE_URL}/faq`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/listing`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${SITE_URL}/privacy`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/terms`, changeFrequency: "yearly", priority: 0.3 },
    ...areaUrls,
    ...areaCategoryUrls,
    ...featureUrls,
    ...storeUrls,
  ];
}
