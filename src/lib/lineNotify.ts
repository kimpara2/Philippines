// 運営者の個人LINEに通知を送る（LINE公式アカウントの Messaging API を使う）
// 必要な環境変数（Vercel の Environment Variables に設定）
//   LINE_CHANNEL_ACCESS_TOKEN … 公式アカウントのチャネルアクセストークン（長期）
//   LINE_ADMIN_USER_ID        … 通知を受け取る人のユーザーID（U から始まる33文字）
// どちらかが未設定のときは何もしない（サイトの動作は止めない）

// 送れたら true を返す
export async function notifyAdmin(text: string): Promise<boolean> {
  const token = process.env.LINE_CHANNEL_ACCESS_TOKEN;
  const to = process.env.LINE_ADMIN_USER_ID;
  if (!token || !to) return false;
  try {
    const res = await fetch("https://api.line.me/v2/bot/message/push", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ to, messages: [{ type: "text", text: text.slice(0, 4900) }] }),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) console.error("LINE push failed:", res.status, await res.text().catch(() => ""));
    return res.ok;
  } catch {
    return false;
  }
}

export function nowJst(): string {
  return new Date().toLocaleString("ja-JP", { timeZone: "Asia/Tokyo" });
}
