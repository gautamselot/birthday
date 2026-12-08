import type { MetadataRoute } from "next";

// Opened from the home screen, the site runs full screen (the only way on iPhone).
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Happy Birthday Chaitu ♥",
    short_name: "Chaitu ♥",
    description: "A little something made with love.",
    start_url: "/",
    display: "fullscreen",
    orientation: "portrait",
    background_color: "#12070f",
    theme_color: "#12070f",
    icons: [{ src: "/favicon.ico", sizes: "any", type: "image/x-icon" }],
  };
}
