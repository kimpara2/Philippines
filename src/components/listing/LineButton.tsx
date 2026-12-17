"use client";

// 公式LINEへのボタン（押されたら運営者に通知）
// URL は src/lib/lineConfig.ts

import { LINE_URL } from "@/lib/lineConfig";

export function LineButton({ label = "LINEで相談する", className = "" }: { label?: string; className?: string }) {
  if (!LINE_URL) return null;
  function ping() {
    try {
      const body = JSON.stringify({ from: window.location.pathname });
      navigator.sendBeacon?.("/api/notify", new Blob([body], { type: "application/json" }));
    } catch {}
  }
  return (
    <a
      href={LINE_URL}
      target="_blank"
      rel="noopener noreferrer"
      onClick={ping}
      className={`flex items-center justify-center gap-2 rounded-full bg-[#06C755] hover:bg-[#05b34c] text-white font-bold py-3.5 px-6 transition-colors ${className}`}
    >
      <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current" aria-hidden="true">
        <path d="M12 2C6.48 2 2 5.64 2 10.13c0 4.02 3.55 7.39 8.36 8.03.33.07.77.22.88.5.1.25.07.65.03.9l-.14.86c-.04.25-.2.99.87.54 1.07-.45 5.76-3.39 7.86-5.81C21.31 13.6 22 11.95 22 10.13 22 5.64 17.52 2 12 2z" />
      </svg>
      {label}
    </a>
  );
}
