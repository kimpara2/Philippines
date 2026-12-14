// エリア一覧ページの「特徴」欄（掲載データの集計だけを表示）

import type { AreaFacts } from "@/lib/storeFacts";

export function AreaFactsSection({ label, facts }: { label: string; facts: AreaFacts }) {
  const rows: { head: string; body: string }[] = [];
  rows.push({ head: "掲載店舗数", body: `${facts.total}店` });
  if (facts.towns.length > 0) {
    rows.push({ head: "お店が多い町", body: facts.towns.map((t) => `${t.name}（${t.count}店）`).join("・") });
  }
  if (facts.stations.length > 0) {
    rows.push({ head: "主な最寄り駅", body: facts.stations.map((t) => `${t.name}（${t.count}店）`).join("・") });
  }
  if (facts.hours.known > 0) {
    rows.push({
      head: "深夜営業",
      body: `営業時間に閉店時刻が書かれている${facts.hours.known}店のうち、0時以降まで営業しているお店が${facts.hours.pastMidnight}店（うち翌1時以降まで${facts.hours.past1am}店）`,
    });
  }
  if (facts.sunday.known > 0) {
    rows.push({
      head: "日曜営業",
      body: `定休日を掲載している${facts.sunday.known}店のうち、日曜も営業しているお店が${facts.sunday.open}店`,
    });
  }
  if (facts.price.known > 0 && facts.price.median !== null && facts.price.min !== null) {
    rows.push({
      head: "料金の目安",
      body: `料金を掲載している${facts.price.known}店の最低料金は、中央値で¥${facts.price.median.toLocaleString()}（最も安いお店で¥${facts.price.min.toLocaleString()}）`,
    });
  }

  return (
    <section className="mt-10">
      <h2 className="text-lg font-bold text-white mb-4">{label}の特徴（掲載データより）</h2>
      <dl className="bg-dark-card border border-dark-border rounded-xl divide-y divide-dark-border">
        {rows.map((r) => (
          <div key={r.head} className="flex flex-col sm:flex-row gap-1 sm:gap-4 px-5 py-3">
            <dt className="sm:w-28 shrink-0 text-accent text-sm font-bold">{r.head}</dt>
            <dd className="text-gray-300 text-sm leading-relaxed">{r.body}</dd>
          </div>
        ))}
      </dl>
      <p className="text-gray-500 text-xs mt-2">
        ※各店舗が掲載している情報をもとに集計しています。営業時間や料金は変わることがあるため、来店前にお店へご確認ください。
      </p>
    </section>
  );
}
