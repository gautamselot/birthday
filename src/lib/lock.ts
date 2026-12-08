"use client";
/** Nested-safe page lock (envelope, overlays). Also pauses auto-scroll, which watches <html data-lock>. */
let count = 0;
export function lockScroll() {
  if (count++ === 0) document.documentElement.setAttribute("data-lock", "");
  let done = false;
  return () => {
    if (done) return;
    done = true;
    if (--count === 0) document.documentElement.removeAttribute("data-lock");
  };
}
