"use client";

import { useState } from "react";

export function ShareBar({ url, text }: { url: string; text: string }) {
  const [copied, setCopied] = useState(false);
  const x = `https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
  const li = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;
  const btn = "rounded-full border border-line px-4 py-2 text-sm transition hover:-translate-y-px hover:border-ink";
  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" className={btn} onClick={() => navigator.clipboard.writeText(url).then(() => setCopied(true))}>
        {copied ? "Link copied" : "Copy link"}
      </button>
      <a className={btn} href={x} target="_blank" rel="noopener noreferrer">Share on X</a>
      <a className={btn} href={li} target="_blank" rel="noopener noreferrer">Share on LinkedIn</a>
    </div>
  );
}
