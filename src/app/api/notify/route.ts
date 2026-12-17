// 公式LINEボタンが押されたことを運営者のLINEに通知する

import { NextResponse } from "next/server";
import { notifyAdmin, nowJst } from "@/lib/lineNotify";

export async function POST(req: Request) {
  let from = "";
  try {
    const j = await req.json();
    from = typeof j.from === "string" ? j.from.slice(0, 200) : "";
  } catch {}
  // 検索ロボットなどは通知しない
  const ua = req.headers.get("user-agent") ?? "";
  if (/bot|crawl|spider|preview/i.test(ua)) return NextResponse.json({ ok: true });

  await notifyAdmin(`💬 公式LINEボタンが押されました\n${nowJst()}\nページ: ${from || "不明"}`);
  return NextResponse.json({ ok: true });
}
