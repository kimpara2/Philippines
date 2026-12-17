import type { MetadataRoute } from "next";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://example.com";

// SEO分析ツールのロボット（検索順位には関係しないが、全ページを頻繁に読みに来てサーバーの計算時間を消費する）
const HEAVY_BOTS = ["AhrefsBot", "SemrushBot", "MJ12bot", "DotBot", "PetalBot", "Bytespider", "DataForSeoBot", "BLEXBot", "barkrowler", "SeekportBot"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // /search は検索結果ページ（noindex）なので、ロボットには読ませない
        disallow: ["/dashboard/", "/admin/", "/auth/", "/search"],
      },
      { userAgent: HEAVY_BOTS, disallow: "/" },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
