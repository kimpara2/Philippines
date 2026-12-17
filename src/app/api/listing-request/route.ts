// 掲載希望フォームの受付：保存して運営者のLINEに通知

import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { notifyAdmin, nowJst } from "@/lib/lineNotify";

const clean = (v: unknown, max = 500) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(req: Request) {
  let data: Record<string, unknown>;
  try {
    data = await req.json();
  } catch {
    return NextResponse.json({ error: "送信内容を読み取れませんでした" }, { status: 400 });
  }
  // ロボット対策：人には見えない欄に入力があれば受け付けたふりをして捨てる
  if (clean(data.website)) return NextResponse.json({ success: true });

  const storeName = clean(data.storeName, 100);
  const genre = clean(data.genre, 30);
  const area = clean(data.area, 30);
  const contactName = clean(data.contactName, 50);
  const phone = clean(data.phone, 30);
  const email = clean(data.email, 200);
  const lineId = clean(data.lineId, 100);
  const message = clean(data.message, 2000);

  if (!storeName || !contactName || (!phone && !email && !lineId)) {
    return NextResponse.json({ error: "店舗名・ご担当者名と、連絡先（電話・メール・LINEのどれか）を入力してください" }, { status: 400 });
  }

  const body = [
    `店舗名: ${storeName}`,
    `業種: ${genre || "未選択"}`,
    `エリア: ${area || "未選択"}`,
    `ご担当者: ${contactName}`,
    `電話: ${phone || "-"}`,
    `メール: ${email || "-"}`,
    `LINE ID: ${lineId || "-"}`,
    "",
    message || "（メッセージなし）",
  ].join("\n");

  // お問い合わせ一覧（管理画面）に保存
  const supabase = await createClient(); // お問い合わせと同じく「誰でも送信可」の権限で保存
  const { error } = await supabase.from("contact_messages").insert({
    name: contactName,
    email: email || "-",
    subject: `【掲載希望】${storeName}`,
    body,
  });
  if (error) console.error("listing-request insert failed:", error.message);

  // 保存とLINE通知のどちらかができていれば受付成功
  const notified = await notifyAdmin(`📩 掲載希望フォームが届きました\n${nowJst()}\n\n${body}`);
  if (error && !notified) {
    return NextResponse.json({ error: "送信に失敗しました。時間をおいてもう一度お試しください" }, { status: 500 });
  }
  return NextResponse.json({ success: true });
}
