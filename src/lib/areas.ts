// 掲載エリアの一覧（ここを1か所直せばサイト全体に反映される）
// 地域を追加するときは、店舗データがそろってからここに足すこと（空ページを公開しないため）

export const PREFECTURES: { name: string; areas: string[] }[] = [
  { name: "愛知", areas: ["栄", "錦", "大須", "名古屋"] },
  { name: "静岡", areas: ["浜松", "静岡市", "沼津"] },
  { name: "岐阜", areas: ["岐阜市"] },
  { name: "三重", areas: ["四日市"] },
];

// 県名 → 配下のエリア
export const PREFECTURE_AREAS: Record<string, string[]> = Object.fromEntries(
  PREFECTURES.map((p) => [p.name, p.areas])
);

// 市区・繁華街だけの一覧
export const SUB_AREAS: string[] = PREFECTURES.flatMap((p) => p.areas);

// 県名＋市区・繁華街（/area/〇〇 で開けるもの）
export const ALL_AREAS: string[] = PREFECTURES.flatMap((p) => [p.name, ...p.areas]);

export function isKnownArea(area: string): boolean {
  return ALL_AREAS.includes(area);
}

// エリアが属する県（県名そのものなら null）
export function prefectureOf(area: string): string | null {
  return PREFECTURES.find((p) => p.areas.includes(area))?.name ?? null;
}

// 栄・錦・大須は「名古屋・栄」のように表示する
const DISPLAY_NAME: Record<string, string> = { 栄: "名古屋・栄", 錦: "名古屋・錦", 大須: "名古屋・大須" };
export function areaDisplayName(area: string): string {
  return DISPLAY_NAME[area] ?? area;
}
