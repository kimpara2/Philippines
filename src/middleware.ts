// 日本語以外を選んだ人だけに動く仕組み
// 公開ページは配信サーバー(CDN)に一定時間ためて配る。ためたページはURLごとに1つなので、
// 英語などを選んだ人には「?hl=en」付きのURLへ移動してもらい、日本語のページと別々にためる。
// （locale の cookie がない日本語の利用者・検索ロボットにはこの処理は動かない）

import { NextResponse, type NextRequest } from "next/server";

const LOCALES = ["en", "es", "tl"];

export function middleware(req: NextRequest) {
  const cookie = req.cookies.get("locale")?.value ?? "ja";
  const want = LOCALES.includes(cookie) ? cookie : null; // null = 日本語
  const hl = req.nextUrl.searchParams.get("hl");

  if (want && hl !== want) {
    const url = req.nextUrl.clone();
    url.searchParams.set("hl", want);
    return NextResponse.redirect(url, 307);
  }
  if (!want && hl) {
    const url = req.nextUrl.clone();
    url.searchParams.delete("hl");
    return NextResponse.redirect(url, 307);
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    {
      source: "/((?!_next|api|admin|dashboard|auth|favicon|icon|apple-icon|home/|placeholder/|.*\\.).*)",
      has: [{ type: "cookie", key: "locale" }],
    },
  ],
};
