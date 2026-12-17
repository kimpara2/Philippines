// ページ番号（多いときは「1 … 4 5 6 … 29」のように省略してスマホでもはみ出さない）

import Link from "@/components/ui/Link";

export function Pagination({ current, total, href }: { current: number; total: number; href: (page: number) => string }) {
  if (total <= 1) return null;
  const pages = new Set([1, total, current - 1, current, current + 1].filter((p) => p >= 1 && p <= total));
  const list = Array.from(pages).sort((a, b) => a - b);
  const items: (number | "gap")[] = [];
  list.forEach((p, i) => {
    if (i > 0 && p - list[i - 1] > 1) items.push("gap");
    items.push(p);
  });

  const base = "h-9 min-w-9 px-3 flex items-center justify-center rounded-full text-sm font-bold transition-colors";
  const idle = "bg-dark-card border border-dark-border text-gray-300 hover:border-primary hover:text-white";

  return (
    <nav aria-label="ページ" className="flex flex-wrap items-center justify-center gap-1.5 mt-8">
      {current > 1 && <Link href={href(current - 1)} className={`${base} ${idle}`}>← 前へ</Link>}
      {items.map((p, i) =>
        p === "gap" ? (
          <span key={`g${i}`} className="px-1 text-gray-500">…</span>
        ) : (
          <Link key={p} href={href(p)} aria-current={p === current ? "page" : undefined} className={`${base} ${p === current ? "bg-primary text-white" : idle}`}>
            {p}
          </Link>
        )
      )}
      {current < total && <Link href={href(current + 1)} className={`${base} ${idle}`}>次へ →</Link>}
    </nav>
  );
}
