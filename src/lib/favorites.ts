// お気に入り店舗（このブラウザの中だけに保存。ログイン不要）

const KEY = "tokai-night:favorites";
const EVENT = "favorites-changed";

export function getFavorites(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function toggleFavorite(slug: string): boolean {
  const list = getFavorites();
  const has = list.includes(slug);
  const next = has ? list.filter((s) => s !== slug) : [slug, ...list];
  localStorage.setItem(KEY, JSON.stringify(next));
  window.dispatchEvent(new Event(EVENT));
  return !has;
}

export function onFavoritesChange(fn: () => void): () => void {
  window.addEventListener(EVENT, fn);
  window.addEventListener("storage", fn);
  return () => {
    window.removeEventListener(EVENT, fn);
    window.removeEventListener("storage", fn);
  };
}
