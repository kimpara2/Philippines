// 条件別ページ（深夜営業・日曜営業・駅近）の定義
// 判定には店舗が掲載している情報だけを使う。情報がない店は「当てはまる」に入れない

import { closingHour, openOnSunday, walkMinutes } from "./storeFacts";
import type { Genre } from "./seo";

type FeatureStore = { open_hours: string | null; regular_holiday: string | null; nearest_station: string | null };

export type Feature = {
  slug: string;
  label: string;          // 見出し用 例: 深夜営業
  titleFor: (place: string, genre: string) => string; // 例: 浜松の深夜営業スナック
  rule: string;           // 判定のしかた（ページに必ず表示する）
  match: (s: FeatureStore) => boolean;
};

export const FEATURES: Feature[] = [
  {
    slug: "late-night",
    label: "深夜営業",
    titleFor: (place, genre) => `${place}の深夜営業${genre}`,
    rule: "掲載されている営業時間で、閉店が翌1時以降のお店です。「LAST」など閉店時刻が書かれていないお店は含みません。",
    match: (s) => (closingHour(s.open_hours) ?? 0) >= 25,
  },
  {
    slug: "sunday",
    label: "日曜営業",
    titleFor: (place, genre) => `${place}の日曜も営業している${genre}`,
    rule: "掲載されている定休日に日曜が含まれていない（または年中無休の）お店です。定休日の掲載がないお店・不定休のお店は含みません。",
    match: (s) => openOnSunday(s.regular_holiday) === true,
  },
  {
    slug: "near-station",
    label: "駅近",
    titleFor: (place, genre) => `${place}の駅近${genre}（徒歩5分以内）`,
    rule: "掲載されている最寄り駅からの徒歩時間が5分以内のお店です。徒歩時間の掲載がないお店は含みません。",
    match: (s) => {
      const m = walkMinutes(s.nearest_station);
      return m !== null && m <= 5;
    },
  },
];

export function findFeature(slug: string): Feature | undefined {
  return FEATURES.find((f) => f.slug === slug);
}

// URL用の業種名（まずはスナックだけ公開）
export const GENRE_SLUGS: Partial<Record<string, Genre>> = {
  snack: "スナック",
};

export function genreSlugOf(genre: string): string | null {
  return Object.entries(GENRE_SLUGS).find(([, g]) => g === genre)?.[0] ?? null;
}

// これ未満の件数のページは検索エンジンに載せない
export const MIN_INDEXABLE = 5;
