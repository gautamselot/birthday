"use client";
/**
 * True fullscreen (hides the address bar) where the browser allows it: Android Chrome, WhatsApp's
 * Android in-app browser, desktop, iPad. iPhone browsers don't support it for pages; it silently no-ops.
 * Must be called inside a tap/click.
 */
type FsDoc = Document & { webkitFullscreenElement?: Element | null };
type FsEl = HTMLElement & { webkitRequestFullscreen?: () => void };

export const fullscreenSupported = () => {
  if (typeof document === "undefined") return false;
  const el = document.documentElement as FsEl;
  return Boolean(el.requestFullscreen || el.webkitRequestFullscreen);
};

export const isFullscreen = () => Boolean(document.fullscreenElement || (document as FsDoc).webkitFullscreenElement);

export function enterFullscreen() {
  const el = document.documentElement as FsEl;
  if (isFullscreen()) return;
  try {
    if (el.requestFullscreen) {
      el.requestFullscreen({ navigationUI: "hide" })
        .then(() => (screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> }).lock?.("portrait"))
        .catch(() => {});
    } else el.webkitRequestFullscreen?.();
  } catch {
    // not allowed here: carry on in the normal browser view
  }
}

export function onFullscreenChange(cb: () => void) {
  document.addEventListener("fullscreenchange", cb);
  document.addEventListener("webkitfullscreenchange", cb);
  return () => {
    document.removeEventListener("fullscreenchange", cb);
    document.removeEventListener("webkitfullscreenchange", cb);
  };
}
