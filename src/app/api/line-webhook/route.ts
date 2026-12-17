// 公式LINEにお客さんからメッセージが来たら、運営者の個人LINEに知らせる
// LINE Developers の「Webhook URL」に https://www.tokai-night.com/api/line-webhook を設定して使う
// ・署名（LINE_CHANNEL_SECRET）で、本当にLINEから来たものか確認する
// ・同じお客さんからの通知は30分に1回まで（無料枠の節約）

import { createHmac, timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";
import { notifyAdmin } from "@/lib/lineNotify";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const THROTTLE_MS = 30 * 60 * 1000;
// 直近に通知したお客さん（サーバーが動いている間だけ覚えておく）
const lastNotified = new Map<string, number>();

function validSignature(body: string, signature: string | null, secret: string) {
  if (!signature) return false;
  const expected = createHmac("sha256", secret).update(body).digest();
  let given: Buffer;
  try { given = Buffer.from(signature, "base64"); } catch { return false; }
  return given.length === expected.length && timingSafeEqual(given, expected);
}

async function displayName(userId: string): Promise<string> {
  const token = process.env.LINE_CHANNEL_ACCESS_TOKEN;
  if (!token) return "お客さん";
  try {
    const res = await fetch(`https://api.line.me/v2/bot/profile/${encodeURIComponent(userId)}`, {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) return "お客さん";
    const j = (await res.json()) as { displayName?: string };
    return j.displayName || "お客さん";
  } catch {
    return "お客さん";
  }
}

type LineEvent = {
  type: string;
  source?: { userId?: string };
  message?: { type: string; text?: string };
};

const KIND: Record<string, string> = {
  image: "（画像）", video: "（動画）", audio: "（音声）", file: "（ファイル）",
  location: "（位置情報）", sticker: "（スタンプ）",
};

export async function POST(req: Request) {
  const secret = process.env.LINE_CHANNEL_SECRET;
  const body = await req.text();
  if (!secret || !validSignature(body, req.headers.get("x-line-signature"), secret)) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  let events: LineEvent[] = [];
  try { events = (JSON.parse(body).events ?? []) as LineEvent[]; } catch {}

  const admin = process.env.LINE_ADMIN_USER_ID;
  const now = Date.now();

  for (const ev of events) {
    const userId = ev.source?.userId;
    if (!userId || userId === admin) continue; // 自分自身のメッセージは知らせない
    if (ev.type !== "message" && ev.type !== "follow") continue;

    const name = await displayName(userId);
    if (ev.type === "follow") {
      // 友だち追加は毎回知らせる（メッセージの30分ルールには数えない）
      await notifyAdmin(`🆕 公式LINEに友だち追加：${name}さん`);
    } else {
      const last = lastNotified.get(userId) ?? 0;
      if (now - last < THROTTLE_MS) continue;
      lastNotified.set(userId, now);
      const m = ev.message;
      const content = m?.type === "text" ? `「${(m.text ?? "").slice(0, 100)}」` : KIND[m?.type ?? ""] ?? "";
      await notifyAdmin(`💬 公式LINEにメッセージ：${name}さん\n${content}\n※返信は公式アカウントのアプリから`);
    }
  }

  // 古い記録を掃除
  if (lastNotified.size > 500) {
    lastNotified.forEach((t, k) => { if (now - t > THROTTLE_MS) lastNotified.delete(k); });
  }
  return NextResponse.json({ ok: true });
}
