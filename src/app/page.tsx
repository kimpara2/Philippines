// トップページ

import Link from "@/components/ui/Link";
import { ListingBanner } from "@/components/listing/ListingBanner";
import { NoPhoto } from "@/components/store/NoPhoto";
import Image from "next/image";
import { createClient } from "@/lib/supabase/server";
import { RecruitBanner } from "@/components/recruit/RecruitBanner";
import { FeaturedCastSection } from "@/components/cast/FeaturedCastSection";
import type { Store } from "@/types/database";
import { getTranslations } from "next-intl/server";
import { Crown, Martini, MicVocal, TreePalm, GlassWater, MapPin, ChevronRight, Search, BookOpen } from "lucide-react";
import type { LucideIcon } from "lucide-react";

// 東海エリア一覧
const PREFECTURES: { name: string; image: string; label: string; areas: string[] }[] = [
  { name: "愛知", image: "/home/area-aichi.jpg",    label: "名古屋・栄・錦・大須", areas: ["栄", "錦", "大須", "名古屋"] },
  { name: "静岡", image: "/home/area-shizuoka.jpg", label: "浜松・静岡・沼津",     areas: ["浜松", "静岡市", "沼津"] },
  { name: "岐阜", image: "/home/area-gifu.jpg",     label: "岐阜市",               areas: ["岐阜市"] },
  { name: "三重", image: "/home/area-mie.jpg",      label: "四日市",               areas: ["四日市"] },
];

// ジャンル一覧
const GENRES: { name: string; Icon: LucideIcon }[] = [
  { name: "キャバクラ",     Icon: Crown },
  { name: "ガールズバー",   Icon: Martini },
  { name: "スナック",       Icon: MicVocal },
  { name: "フィリピンパブ", Icon: TreePalm },
  { name: "バー",           Icon: GlassWater },
];

// 見出し（左に金色の線・右に「すべて見る」）
function SectionTitle({ title, href, linkLabel }: { title: string; href: string; linkLabel: string }) {
  return (
    <div className="flex items-center justify-between mb-4">
      <h2 className="flex items-center gap-2.5 text-white font-bold text-lg sm:text-xl">
        <span className="w-1 h-5 bg-gold rounded-sm" />
        {title}
      </h2>
      <Link href={href} className="flex items-center text-gold hover:text-gold-light text-xs sm:text-sm transition-colors">
        {linkLabel}
        <ChevronRight size={16} />
      </Link>
    </div>
  );
}

type SiteNews = {
  id: string;
  title: string;
  body: string;
  category: "news" | "column" | "event";
  thumbnail_url?: string | null;
  created_at: string;
};

// コラム欄
const NEWS_LABEL: Record<string, string> = { news: "ニュース", column: "コラム", event: "イベント" };
// サムネイルがない記事に使う写真
const COLUMN_FALLBACK = ["/home/column-1.jpg", "/home/column-2.jpg", "/home/column-3.jpg"];

// 本文（マークダウン）から見出しや記号を除いた冒頭の文章
function excerpt(body: string, title: string): string {
  const text = body
    .split(/\r?\n/)
    .filter((l) => !/^\s*#/.test(l))           // 見出し行は除く
    .join(" ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")     // 画像
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")  // リンクは文字だけ
    .replace(/[*_`>|~]/g, "")
    .replace(/^\s*[-+]\s+/gm, "")
    .replace(/\s+/g, " ")
    .trim();
  return text.startsWith(title) ? text.slice(title.length).trim() : text;
}

export default async function HomePage() {
  const supabase = await createClient();
  const t = await getTranslations("home");

  const { data: storesRaw } = await supabase
    .from("stores")
    .select("*")
    .eq("is_published", true)
    .eq("is_approved", true)
    .order("created_at", { ascending: false })
    .limit(8);
  // 写真のある店舗を先に並べる（新しい順はそのまま）
  const stores = storesRaw
    ? [...(storesRaw as Store[])].sort((x, y) => Number(!x.cover_image_url) - Number(!y.cover_image_url))
    : null;

  // おすすめキャストを取得（最大5人）
  const { data: featuredCastsRaw } = await supabase
    .from("cast_members")
    .select(`
      id, name, age, nationality, profile_image_url, description,
      stores!inner(slug, name, area, category)
    `)
    .eq("is_featured", true)
    .eq("is_active", true)
    .eq("stores.is_published", true)
    .eq("stores.is_approved", true)
    .order("sort_order")
    .limit(5);

  type FeaturedCastRaw = {
    id: string; name: string; age: number | null; nationality: string | null;
    profile_image_url: string | null; description: string | null;
    stores: { slug: string; name: string; area: string | null; category: string | null };
  };
  const featuredCasts = ((featuredCastsRaw ?? []) as unknown as FeaturedCastRaw[]).map((c) => ({
    ...c, store: c.stores,
  }));

  // 求人掲載数を取得
  const { count: recruitCount } = await supabase
    .from("stores")
    .select("id", { count: "exact", head: true })
    .eq("is_published", true)
    .eq("is_approved", true)
    .eq("recruit_enabled", true);

  const { data: newsRaw } = await supabase
    .from("site_news")
    .select("id, title, body, category, thumbnail_url, created_at")
    .eq("is_published", true)
    .order("created_at", { ascending: false })
    .limit(3);
  const siteNews = newsRaw as SiteNews[] | null;

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://example.com";
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "東海NIGHT",
    "url": siteUrl,
    "description": "東海（愛知・静岡・岐阜・三重）のフィリピンパブ・スナック・ガールズバー・バー・キャバクラ情報ポータルサイト。エリアや口コミから人気のお店を探せます。",
    "potentialAction": {
      "@type": "SearchAction",
      "target": {
        "@type": "EntryPoint",
        "urlTemplate": `${siteUrl}/search?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    <div className="bg-navy">
      {/* ヒーローセクション */}
      <section className="relative w-full bg-navy">
        <div className="relative max-w-5xl mx-auto">
          <Image
            src="/home/hero.jpg"
            alt="今夜の遊び場が、きっと見つかる。TOKAI NIGHT 東海エリアのナイトスポット情報ガイド"
            width={941}
            height={428}
            className="w-full h-auto block"
            priority
            unoptimized
          />
          {/* 検索バー（画像の中の検索バーの位置にぴったり重ねる） */}
          <form
            action="/search"
            method="get"
            className="absolute left-[9%] right-[9%] top-[71.5%] h-[19.5%] flex items-center gap-3 bg-white rounded-full pl-[4%] pr-2 shadow-lg shadow-black/40"
          >
            <Search className="text-gray-700 shrink-0 w-5 h-5 sm:w-7 sm:h-7" strokeWidth={2} />
            <input
              type="text"
              name="q"
              aria-label="店舗を検索"
              placeholder="エリア・店舗名・サービスで探す"
              className="flex-1 min-w-0 bg-transparent text-gray-900 placeholder-gray-500 focus:outline-none text-sm sm:text-lg"
            />
            <button type="submit" className="hidden sm:block shrink-0 bg-navy text-gold font-bold text-sm px-5 py-2 rounded-full hover:bg-navy-card transition-colors">
              {t("searchButton")}
            </button>
          </form>
        </div>
      </section>

      {/* エリアから探す */}
      <section id="area" className="max-w-6xl mx-auto px-4 pt-8 pb-6 scroll-mt-16">
        <SectionTitle title="エリアから探す" href="/stores" linkLabel="すべてのエリアを見る" />
        <div className="grid grid-cols-4 gap-2 sm:gap-4">
          {PREFECTURES.map(({ name, image, label, areas }) => (
            <div key={name} className="group relative rounded-xl overflow-hidden border border-white/15 bg-navy-card hover:border-gold/70 transition-colors">
              <Link href={`/area/${name}`} className="block">
                <div className="relative aspect-[4/3] sm:aspect-[16/10]">
                  <Image src={image} alt={`${name}エリア`} fill sizes="25vw" className="object-cover group-hover:scale-105 transition-transform duration-500" unoptimized />
                  <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-navy-card" />
                </div>
                <div className="px-2 sm:px-3 pb-2.5 sm:pb-3 -mt-4 sm:-mt-6 relative">
                  <div className="text-white font-bold text-lg sm:text-2xl leading-tight drop-shadow">{name}</div>
                  <div className="text-white/80 text-[9px] sm:text-xs leading-tight">{label}</div>
                </div>
              </Link>
              {/* PCでは市区のリンクも出す */}
              <div className="hidden sm:flex flex-wrap gap-1 px-3 pb-3">
                {areas.map((area) => (
                  <Link key={area} href={`/area/${area}`} className="text-[11px] text-white/70 hover:text-gold border border-white/15 rounded-full px-2 py-0.5 transition-colors">
                    {area}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ジャンルから探す */}
      <section className="max-w-6xl mx-auto px-4 pb-6">
        <SectionTitle title="ジャンルから探す" href="/stores" linkLabel="すべてのジャンルを見る" />
        <div className="grid grid-cols-5 gap-1.5 sm:gap-3">
          {GENRES.map(({ name, Icon }) => (
            <Link
              key={name}
              href={`/stores?category=${encodeURIComponent(name)}`}
              className="group flex flex-col items-center justify-center gap-1.5 sm:gap-2 py-3 sm:py-5 rounded-xl bg-gradient-to-b from-navy-card to-navy border border-white/15 hover:border-gold/70 transition-colors"
            >
              <Icon className="text-gold w-6 h-6 sm:w-9 sm:h-9" strokeWidth={1.5} />
              <span className="text-white text-[10px] sm:text-sm whitespace-nowrap tracking-tight group-hover:text-gold transition-colors">{name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* 新着店舗 */}
      <section className="max-w-6xl mx-auto px-4 pb-10">
        <SectionTitle title="新着店舗" href="/stores" linkLabel="すべての新着店舗を見る" />
        {stores && stores.length > 0 ? (
          <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory -mx-4 px-4 pb-2 sm:mx-0 sm:px-0 sm:grid sm:grid-cols-3 lg:grid-cols-4 sm:overflow-visible">
            {stores.map((store) => (
              <Link
                key={store.id}
                href={`/stores/${store.slug}`}
                className="group snap-start shrink-0 w-[44%] sm:w-auto rounded-xl overflow-hidden border border-white/20 bg-navy-card hover:border-gold/70 transition-colors"
              >
                <div className="relative aspect-[4/3]">
                  {store.cover_image_url ? (
                    <Image src={store.cover_image_url} alt={store.name} fill sizes="(max-width: 640px) 45vw, 25vw" className="object-cover group-hover:scale-105 transition-transform duration-500" unoptimized />
                  ) : (
                    <NoPhoto className="absolute inset-0" />
                  )}
                  {store.area && (
                    <span className="absolute left-2 bottom-2 flex items-center gap-0.5 bg-gold text-navy text-[10px] sm:text-xs font-bold rounded-full px-2 py-0.5">
                      <MapPin size={11} strokeWidth={2.5} />
                      {store.area}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1 px-2.5 py-2 sm:px-3 sm:py-2.5">
                  <div className="flex-1 min-w-0">
                    <div className="text-white font-bold text-sm sm:text-base truncate group-hover:text-gold transition-colors">{store.name}</div>
                    <div className="text-white/60 text-[11px] sm:text-xs truncate">{store.category ?? "\u00a0"}</div>
                  </div>
                  <ChevronRight className="text-white/70 shrink-0" size={18} />
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-navy-card rounded-2xl border border-navy-border">
            <p className="text-gray-400">{t("noStores")}</p>
          </div>
        )}
      </section>

      {/* 求人バナー */}
      <section className="max-w-6xl mx-auto px-4 pb-10">
        <RecruitBanner count={recruitCount ?? 0} />
      </section>

      {/* おすすめ女子 */}
      {featuredCasts.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 pb-12">
          <FeaturedCastSection casts={featuredCasts} />
        </section>
      )}

      {/* サイトニュース・コラム */}
      {siteNews && siteNews.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 pb-12">
          <div className="flex items-center justify-between mb-4">
            <h2 className="flex items-center gap-2.5 text-gold font-bold text-lg sm:text-xl">
              <BookOpen size={24} strokeWidth={1.6} />
              {t("newsColumn").replace(/^\S+\s+/, "")}
            </h2>
            <Link href="/blog" className="flex items-center text-gold hover:text-gold-light text-xs sm:text-sm transition-colors">
              {t("readMore").replace(/\s*→$/, "")}
              <ChevronRight size={16} />
            </Link>
          </div>

          {/* 最大3件を縦に並べる（左：写真、右：文章） */}
          <div className="grid gap-3 md:grid-cols-3 md:gap-4">
            {siteNews.slice(0, 3).map((post, i) => (
              <Link
                key={post.id}
                href={`/blog/${post.id}`}
                className="group flex md:flex-col gap-3 md:gap-0 p-2 md:p-0 rounded-xl border border-white/10 bg-navy-card/60 hover:border-gold/60 transition-colors overflow-hidden"
              >
                <div className="relative w-[42%] md:w-full aspect-square md:aspect-[16/10] shrink-0 rounded-lg md:rounded-none overflow-hidden">
                  <Image
                    src={post.thumbnail_url || COLUMN_FALLBACK[i % COLUMN_FALLBACK.length]}
                    alt={post.title}
                    fill
                    sizes="(max-width: 768px) 42vw, 33vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                    unoptimized={!!post.thumbnail_url}
                  />
                </div>
                <div className="flex-1 min-w-0 flex flex-col justify-center py-1 pr-1 md:p-4">
                  <div className="flex items-center gap-2.5 mb-2">
                    <span className="text-[11px] sm:text-xs px-2.5 py-0.5 rounded-full border border-gold text-gold font-bold">
                      {NEWS_LABEL[post.category] ?? "お知らせ"}
                    </span>
                    <span className="text-white/50 text-[11px] sm:text-xs">
                      {new Date(post.created_at).toLocaleDateString("ja-JP")}
                    </span>
                  </div>
                  <h3 className="text-white font-bold text-[15px] sm:text-lg leading-snug line-clamp-3 group-hover:text-gold transition-colors mb-1.5">
                    {post.title}
                  </h3>
                  {excerpt(post.body, post.title) && (
                    <p className="text-white/60 text-xs sm:text-sm leading-relaxed line-clamp-2 mb-2">
                      {excerpt(post.body, post.title)}
                    </p>
                  )}
                  <span className="text-gold text-xs sm:text-sm underline underline-offset-4 decoration-gold/60">
                    続きを読む →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 店舗オーナー向け 掲載案内 */}
      <section className="max-w-6xl mx-auto px-4 pb-12">
        <ListingBanner />
      </section>
    </div>
    </>
  );
}
