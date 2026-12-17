// 店舗オーナー向け 掲載のご案内（バナーの飛び先）

import type { Metadata } from "next";
import Image from "next/image";
import Link from "@/components/ui/Link";
import { ListingForm } from "@/components/listing/ListingForm";
import { LineButton } from "@/components/listing/LineButton";
import { LINE_URL } from "@/lib/lineConfig";

export const metadata: Metadata = {
  title: "店舗掲載のご案内（掲載料0円）",
  description: "東海エリア（愛知・静岡・岐阜・三重）のスナック・キャバクラ・ガールズバー・フィリピンパブ・バーの店舗オーナー様へ。東海NIGHTへの店舗掲載は掲載料0円。フォームまたはLINEからお申し込みいただけます。",
  alternates: { canonical: `${process.env.NEXT_PUBLIC_SITE_URL ?? ""}/listing` },
};

const MERITS = [
  { t: "初期費用・月額費用0円", d: "東海NIGHTへの店舗掲載は無料です。" },
  { t: "店舗情報・写真を自由に更新", d: "掲載後は専用の管理画面から、営業時間・料金・写真などをいつでも更新できます。" },
  { t: "キャスト・お知らせ・求人も掲載", d: "キャスト紹介、お店からのお知らせ、求人情報も管理画面から載せられます。" },
  { t: "東海エリアのお店を探す人に届く", d: "愛知・静岡・岐阜・三重のナイトスポットを探している方に向けたポータルサイトです。" },
];

export default function ListingPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-8 sm:py-12">
      <h1 className="sr-only">店舗掲載のご案内</h1>
      <div className="relative w-full aspect-[1900/828] rounded-xl overflow-hidden mb-8">
        <Image src="/home/listing-banner.jpg" alt="東海エリアの店舗オーナー様へ あなたのお店を無料で掲載！ 掲載料0円" fill priority sizes="(max-width: 768px) 100vw, 768px" className="object-cover" unoptimized />
      </div>

      <section className="mb-10">
        <h2 className="flex items-center gap-2.5 text-white font-bold text-xl mb-4">
          <span className="w-1 h-5 bg-gold rounded-sm" />
          東海NIGHTに掲載するメリット
        </h2>
        <div className="grid sm:grid-cols-2 gap-3">
          {MERITS.map((m) => (
            <div key={m.t} className="rounded-xl border border-white/10 bg-navy-card p-4">
              <p className="text-gold font-bold mb-1">✓ {m.t}</p>
              <p className="text-white/70 text-sm leading-relaxed">{m.d}</p>
            </div>
          ))}
        </div>
        <p className="text-white/50 text-xs mt-3">対象業種：スナック・キャバクラ・ガールズバー・フィリピンパブ・バー（東海4県）</p>
      </section>

      {LINE_URL && (
        <section className="mb-10 rounded-2xl border border-[#06C755]/40 bg-[#06C755]/10 p-5 sm:p-7 text-center">
          <h2 className="text-white font-bold text-lg mb-2">LINEでかんたん相談</h2>
          <p className="text-white/70 text-sm mb-4">公式LINEを友だち追加して、メッセージでお気軽にお問い合わせください。</p>
          <LineButton label="公式LINEで相談する" className="max-w-sm mx-auto" />
        </section>
      )}

      <section id="form">
        <h2 className="flex items-center gap-2.5 text-white font-bold text-xl mb-4">
          <span className="w-1 h-5 bg-gold rounded-sm" />
          フォームで申し込む
        </h2>
        <ListingForm />
        <p className="text-white/50 text-xs mt-4 text-center">
          すぐに管理画面を使いたい方は、<Link href="/auth/register" className="text-gold underline">アカウントを作成して申請</Link>することもできます。
        </p>
      </section>
    </div>
  );
}
