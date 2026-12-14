// 写真が登録されていないお店に出す「写真準備中」画像

import Image from "next/image";

export const NO_PHOTO = "/placeholder/no-photo-4x3.jpg";        // 一覧・カード用（4:3）
export const NO_PHOTO_WIDE = "/placeholder/no-photo-16x9.jpg";  // 店舗ページの大きい写真用（横長）

export function NoPhoto({ wide = false, className = "relative w-full h-full" }: { wide?: boolean; className?: string }) {
  return (
    <div className={className}>
      <Image
        src={wide ? NO_PHOTO_WIDE : NO_PHOTO}
        alt="写真準備中"
        fill
        sizes={wide ? "(max-width: 768px) 100vw, 900px" : "(max-width: 768px) 50vw, 400px"}
        className="object-cover"
      />
    </div>
  );
}
