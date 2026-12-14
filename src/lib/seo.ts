// 店舗まわりのSEO文言を、店舗の業種・地域データから作る
// ※業種が未設定・想定外の店舗を勝手にフィリピンパブ等に分類しないこと

export const GENRES = ["フィリピンパブ", "スナック", "ガールズバー", "バー", "キャバクラ"] as const;
export type Genre = (typeof GENRES)[number];

export function toGenre(category: string | null | undefined): Genre | null {
  return GENRES.includes(category as Genre) ? (category as Genre) : null;
}

// 業種が不明なときの中立な呼び方
const UNKNOWN_GENRE_LABEL = "ナイトスポット";

export function genreLabel(category: string | null | undefined): string {
  return toGenre(category) ?? UNKNOWN_GENRE_LABEL;
}

type StoreLike = { name: string; area: string | null; category: string | null };

// 例: 「浜松のスナック」「浜松のフィリピンパブ」「ナイトスポット」
export function areaGenre(store: Pick<StoreLike, "area" | "category">): string {
  return `${store.area ? `${store.area}の` : ""}${genreLabel(store.category)}`;
}

// 店舗詳細の title（末尾の「| 東海NIGHT」は共通テンプレートで付く）
// 例: 「スナック泉｜浜松のスナック」
export function storeTitle(store: StoreLike): string {
  return `${store.name}｜${areaGenre(store)}`;
}

export function storeDescription(store: StoreLike & { description: string | null }): string {
  if (store.description) return store.description.slice(0, 120);
  return `${areaGenre(store)}「${store.name}」の詳細情報。営業時間・料金・アクセス・キャスト情報をご確認ください。`;
}

export function storeKeywords(store: StoreLike): string[] {
  const genre = toGenre(store.category);
  return [
    store.name,
    store.area && genre ? `${store.area}${genre}` : "",
    genre ?? "",
    store.area ?? "",
  ].filter(Boolean);
}
