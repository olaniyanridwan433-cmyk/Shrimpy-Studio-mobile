// App-wide constants. Values that differ per machine come from EXPO_PUBLIC_* env vars (see .env.example).
export const API_URL = (
  process.env.EXPO_PUBLIC_API_URL ||
  "https://shrimpy-studio-server.onrender.com"
).replace(/\/+$/, "");

// Where the Help & support screen sends mail. Change this to the real inbox before release.
export const SUPPORT_EMAIL =
  process.env.EXPO_PUBLIC_SUPPORT_EMAIL || "support@shrimpystudio.app";

export const TAGLINE = "A Creative Playground for Artists";

// Image upload limits (mobile compresses before upload; server accepts up to 8 MB).
export const UPLOAD_MAX_WIDTH = 1600;
export const UPLOAD_JPEG_QUALITY = 0.8;
export const AVATAR_MAX_WIDTH = 512;

// The host's card on the Home screen. The picture is a file inside the app: replace mobile/assets/shrimpy.png
// (square, at least 512x512 px). Nothing is fetched from the server.
export const HOST_NAME = "Shrimpy";
export const HOST_BIO =
  "Welcome to my studio! Join a challenge, share your art and meet the community.";
