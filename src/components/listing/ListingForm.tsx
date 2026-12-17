"use client";

// 掲載希望フォーム（アカウント登録なしで送れる簡単な申し込み）

import { useState } from "react";
import { GENRES } from "@/lib/seo";
import { PREFECTURES } from "@/lib/areas";

const input = "w-full bg-navy border border-white/15 rounded-lg px-3 py-2.5 text-white text-sm placeholder:text-white/30 focus:outline-none focus:border-gold";
const label = "block text-white/80 text-sm font-bold mb-1.5";

export function ListingForm() {
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSending(true);
    setError("");
    const data = Object.fromEntries(new FormData(e.currentTarget).entries());
    try {
      const res = await fetch("/api/listing-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error ?? "送信に失敗しました");
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "送信に失敗しました");
    } finally {
      setSending(false);
    }
  }

  if (done) {
    return (
      <div className="text-center py-10 px-4 rounded-2xl border border-gold/40 bg-navy-card">
        <div className="text-4xl mb-3">✅</div>
        <p className="text-white font-bold text-lg mb-2">お申し込みありがとうございます</p>
        <p className="text-white/70 text-sm leading-relaxed">
          内容を確認のうえ、担当者よりご連絡いたします。<br />しばらくお待ちください。
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-2xl border border-white/10 bg-navy-card p-5 sm:p-7">
      {/* ロボット対策（人には見えない欄） */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

      <div>
        <label className={label}>店舗名 <span className="text-pink-400">*</span></label>
        <input name="storeName" required maxLength={100} className={input} placeholder="例：スナック ◯◯" />
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className={label}>業種</label>
          <select name="genre" className={input} defaultValue="">
            <option value="">選択してください</option>
            {GENRES.map((g) => <option key={g} value={g}>{g}</option>)}
            <option value="その他">その他</option>
          </select>
        </div>
        <div>
          <label className={label}>エリア</label>
          <select name="area" className={input} defaultValue="">
            <option value="">選択してください</option>
            {PREFECTURES.map((p) => (
              <optgroup key={p.name} label={`${p.name}県`}>
                {p.areas.map((a) => <option key={a} value={a}>{a}</option>)}
                <option value={`${p.name}（その他）`}>{p.name}県のその他の地域</option>
              </optgroup>
            ))}
          </select>
        </div>
      </div>
      <div>
        <label className={label}>ご担当者名 <span className="text-pink-400">*</span></label>
        <input name="contactName" required maxLength={50} className={input} placeholder="例：山田" />
      </div>
      <p className="text-white/60 text-xs">連絡先は、電話・メール・LINE ID のどれか1つ以上をご記入ください。</p>
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className={label}>電話番号</label>
          <input name="phone" type="tel" maxLength={30} className={input} placeholder="例：053-000-0000" />
        </div>
        <div>
          <label className={label}>LINE ID</label>
          <input name="lineId" maxLength={100} className={input} placeholder="例：tokainight" />
        </div>
      </div>
      <div>
        <label className={label}>メールアドレス</label>
        <input name="email" type="email" maxLength={200} className={input} placeholder="例：info@example.com" />
      </div>
      <div>
        <label className={label}>ご質問・ご要望</label>
        <textarea name="message" rows={4} maxLength={2000} className={input} placeholder="掲載についてのご質問など、ご自由にどうぞ" />
      </div>

      {error && <p className="text-red-400 text-sm">{error}</p>}

      <button
        type="submit"
        disabled={sending}
        className="w-full rounded-full bg-gradient-to-r from-pink-600 to-orange-500 hover:opacity-90 disabled:opacity-50 text-white font-black text-lg py-4 transition-opacity"
      >
        {sending ? "送信中…" : "無料掲載に申し込む →"}
      </button>
      <p className="text-white/40 text-xs text-center">
        送信いただいた情報は、掲載のご案内のためにのみ使用します（<a href="/privacy" className="underline">プライバシーポリシー</a>）。
      </p>
    </form>
  );
}
