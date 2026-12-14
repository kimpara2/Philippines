// 日付ごとに決まる並び順でシャッフルする
// （毎回ランダムだと、2ページ目・3ページ目で同じ店が出たり抜けたりするため。並びは1日ごとに変わる）

export function dailyShuffle<T extends { id: string }>(items: T[], date = new Date()): T[] {
  const day = date.toISOString().slice(0, 10);
  const score = (id: string) => {
    let h = 2166136261;
    for (const ch of day + id) {
      h ^= ch.charCodeAt(0);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  };
  return [...items].sort((a, b) => score(a.id) - score(b.id));
}
