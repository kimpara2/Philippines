// サイト内リンク（先読みしない版）
// next/link は画面に入ったリンク先を自動で先読みし、そのたびにサーバーが動く。
// 一覧ページでは数十件の先読みが走りサーバーの計算時間を大きく消費するため、公開ページではこちらを使う。

import NextLink from "next/link";
import type { ComponentProps } from "react";

export default function Link(props: ComponentProps<typeof NextLink>) {
  return <NextLink prefetch={false} {...props} />;
}
