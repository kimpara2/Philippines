// 店舗オーナー向け「掲載料0円」バナー（押すと掲載のご案内ページへ）

import Image from "next/image";
import Link from "@/components/ui/Link";

export function ListingBanner({ className = "" }: { className?: string }) {
  return (
    <Link href="/listing" className={`block group ${className}`} aria-label="店舗オーナー様へ 掲載料0円 無料掲載に申し込む">
      <div className="relative w-full aspect-[1900/828] rounded-xl overflow-hidden border border-gold/30 group-hover:border-gold transition-colors">
        <Image
          src="/home/listing-banner.jpg"
          alt="東海エリアの店舗オーナー様へ あなたのお店を無料で掲載！ 掲載料0円 初期費用・月額費用0円 店舗情報・写真を自由に更新 無料掲載に申し込む"
          fill
          sizes="(max-width: 768px) 100vw, 1100px"
          className="object-cover"
          unoptimized
        />
      </div>
    </Link>
  );
}
