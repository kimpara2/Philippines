// 店舗データ（実際に掲載されている情報）だけから、一覧ページ用の集計を作る
// ※推測や架空の数字は出さない。情報がない店舗は集計から外し、母数を必ず一緒に表示する

type FactStore = {
  address: string | null;
  open_hours: string | null;
  regular_holiday: string | null;
  nearest_station: string | null;
  min_price: number | null;
};

// 全角数字・記号を半角に
function normalize(s: string): string {
  return s
    .replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
    .replace(/：/g, ":")
    .replace(/〜/g, "～");
}

// 住所から町名（繁華街の目安）を取り出す 例: 静岡県浜松市中央区千歳町46 → 千歳町
export function townOf(address: string | null): string | null {
  if (!address) return null;
  let a = normalize(address).replace(/^.{2,3}?[都道府県]/, "");
  // 市（「四日市市」のように市が続く場合も）→ 区 の順に取り除く
  const city = a.match(/^[^\d]+?市+/) ?? a.match(/^[^\d]+?郡[^\d]+?[町村]/);
  if (!city) return null;
  a = a.slice(city[0].length).replace(/^[^\d]{1,4}?区/, "");
  const town = a.match(/^([^\d\-－ 　]+?)(?:\d|丁目|番|$| |　)/)?.[1]?.trim();
  return town && town.length <= 8 ? town : null;
}

// 営業時間から閉店時刻（0〜30時）を読む。「LAST」など読めないものは null
export function closingHour(openHours: string | null): number | null {
  if (!openHours) return null;
  const s = normalize(openHours);
  // 曜日ごとの書き方などは最初の区間だけ読む
  const m = s.match(/～\s*(翌)?\s*(\d{1,2})(?::|時)/);
  if (!m) return null;
  let h = parseInt(m[2], 10);
  if (m[1] || h <= 6) h += 24; // 翌◯時・0〜6時は深夜
  return h;
}

// 日曜も営業しているとわかる店（定休日の掲載があり、日曜が含まれない）
export function openOnSunday(holiday: string | null): boolean | null {
  if (!holiday) return null;
  if (/無休/.test(holiday)) return true;
  if (/不定休/.test(holiday)) return null;
  return !/日曜|日・|・日|^日$/.test(holiday);
}

// 最寄り駅からの徒歩分数（「浜松駅　徒歩8分」→ 8）。読めなければ null
export function walkMinutes(s: string | null): number | null {
  if (!s) return null;
  const m = normalize(s).match(/徒歩\s*(\d{1,2})\s*(?:分|ふん)/);
  return m ? parseInt(m[1], 10) : null;
}

export function stationName(s: string | null): string | null {
  if (!s) return null;
  const name = normalize(s).split(/[ 　/～]|徒歩/)[0].trim();
  return name.endsWith("駅") ? name : null;
}

function topCounts(values: (string | null)[], n: number) {
  const m = new Map<string, number>();
  values.forEach((v) => v && m.set(v, (m.get(v) ?? 0) + 1));
  return Array.from(m.entries()).sort((a, b) => b[1] - a[1]).slice(0, n).map(([name, count]) => ({ name, count }));
}

export type AreaFacts = {
  total: number;
  towns: { name: string; count: number }[];
  stations: { name: string; count: number }[];
  hours: { known: number; pastMidnight: number; past1am: number };
  sunday: { known: number; open: number };
  price: { known: number; median: number | null; min: number | null };
};

export function computeAreaFacts(stores: FactStore[]): AreaFacts {
  const closes = stores.map((s) => closingHour(s.open_hours)).filter((h): h is number => h !== null);
  const sundays = stores.map((s) => openOnSunday(s.regular_holiday)).filter((v): v is boolean => v !== null);
  const prices = stores.map((s) => s.min_price).filter((p): p is number => typeof p === "number" && p > 0).sort((a, b) => a - b);
  return {
    total: stores.length,
    towns: topCounts(stores.map((s) => townOf(s.address)), 5),
    stations: topCounts(stores.map((s) => stationName(s.nearest_station)), 3),
    hours: {
      known: closes.length,
      pastMidnight: closes.filter((h) => h >= 24).length,
      past1am: closes.filter((h) => h >= 25).length,
    },
    sunday: { known: sundays.length, open: sundays.filter(Boolean).length },
    price: {
      known: prices.length,
      median: prices.length ? prices[Math.floor(prices.length / 2)] : null,
      min: prices.length ? prices[0] : null,
    },
  };
}
