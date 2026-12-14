// SEO情報のスナップショットを取る（変更前後の比較用）
// 使い方: node scripts/seo-snapshot.mjs <ベースURL> <出力ファイル.json> [追加で調べるパス...]
//   例: node scripts/seo-snapshot.mjs http://localhost:3000 docs/seo/before.json
// 比較:  node scripts/seo-snapshot.mjs --diff docs/seo/before.json docs/seo/after.json

import fs from "fs";

const PATHS = [
  "/", "/stores", "/stores?category=フィリピンパブ", "/stores?category=スナック",
  "/stores?area=浜松", "/stores?area=浜松&category=スナック",
  "/area/浜松", "/area/浜松?category=フィリピンパブ", "/area/浜松?category=スナック",
  "/area/名古屋?category=フィリピンパブ", "/area/四日市?category=フィリピンパブ",
  "/area/愛知", "/area/静岡", "/area/東京",
  "/ranking", "/ranking/浜松", "/faq", "/blog", "/recruit", "/cast",
  "/search?q=test", "/privacy", "/terms",
];

const pick = (html, re) => { const m = html.match(re); return m ? m[1].replace(/&amp;/g, "&").trim() : null; };
const meta = (html, name) =>
  pick(html, new RegExp(`<meta[^>]+(?:name|property)="${name}"[^>]+content="([^"]*)"`)) ??
  pick(html, new RegExp(`<meta[^>]+content="([^"]*)"[^>]+(?:name|property)="${name}"`));

async function snap(base, path) {
  try {
    const r = await fetch(base + encodeURI(path), { redirect: "manual", signal: AbortSignal.timeout(120000) });
    const html = await r.text();
    const h1 = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)].map((m) => m[1].replace(/<[^>]+>/g, "").replace(/<!--.*?-->/g, "").trim());
    const ld = [...html.matchAll(/"@type":"([A-Za-z]+)"/g)].map((m) => m[1]);
    return {
      status: r.status,
      title: pick(html, /<title>([^<]*)<\/title>/),
      description: meta(html, "description"),
      robots: meta(html, "robots"),
      canonical: pick(html, /<link[^>]+rel="canonical"[^>]+href="([^"]*)"/),
      ogTitle: meta(html, "og:title"),
      h1,
      jsonLdTypes: [...new Set(ld)].sort(),
    };
  } catch (e) {
    return { error: String(e.cause?.code ?? e.name) };
  }
}

if (process.argv[2] === "--diff") {
  const a = JSON.parse(fs.readFileSync(process.argv[3], "utf8"));
  const b = JSON.parse(fs.readFileSync(process.argv[4], "utf8"));
  for (const p of Object.keys({ ...a, ...b })) {
    for (const k of Object.keys({ ...a[p], ...b[p] })) {
      const x = JSON.stringify(a[p]?.[k]), y = JSON.stringify(b[p]?.[k]);
      if (x !== y) console.log(`${p}  [${k}]\n   前: ${x}\n   後: ${y}`);
    }
  }
} else {
  // 3つ目以降の引数で、調べるページを追加できる（例: /stores/店舗のslug）
  const [base, out, ...extra] = process.argv.slice(2);
  const res = {};
  for (const p of [...PATHS, ...extra]) { res[p] = await snap(base, p); process.stdout.write("."); }
  fs.writeFileSync(out, JSON.stringify(res, null, 2));
  console.log(`\n${out} に保存`);
}
