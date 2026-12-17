import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

/** @type {import('next').NextConfig} */
// 公開ページは配信サーバー(Vercel CDN)に30分ためて配る（古くなっても1日は表示しつつ裏で作り直す）。
// サーバーがページを作る回数を減らし、計算時間（Fluid Active CPU）を節約するため。
// 管理画面・ログイン・口コミ投稿など人によって中身が変わるページはためない。
const CDN_CACHE = "max-age=1800, stale-while-revalidate=86400";
const PUBLIC_PAGES = "/((?!admin|dashboard|auth|api|pending|_next).*)";

const nextConfig = {
  async headers() {
    return [
      // ためるのは日本語のページの本体だけ
      // （画面切り替え用のデータ通信 RSC、英語などを選んだ人・?hl= 付きのURLは対象外）
      {
        source: PUBLIC_PAGES,
        missing: [
          { type: "header", key: "rsc" },
          { type: "query", key: "hl" },
          { type: "cookie", key: "locale" },
        ],
        headers: [{ key: "Vercel-CDN-Cache-Control", value: CDN_CACHE }],
      },
      {
        source: PUBLIC_PAGES,
        has: [{ type: "cookie", key: "locale", value: "ja" }],
        missing: [
          { type: "header", key: "rsc" },
          { type: "query", key: "hl" },
        ],
        headers: [{ key: "Vercel-CDN-Cache-Control", value: CDN_CACHE }],
      },
      {
        // 口コミの投稿・店舗の申し込みページはためない（後に書いたものが優先）
        source: "/stores/:slug/:sub(reviews|apply)",
        headers: [{ key: "Vercel-CDN-Cache-Control", value: "no-store" }],
      },
      {
        source: "/stores/:slug/:sub(reviews|apply)/:rest*",
        headers: [{ key: "Vercel-CDN-Cache-Control", value: "no-store" }],
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
        port: "",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
};

export default withNextIntl(nextConfig);
