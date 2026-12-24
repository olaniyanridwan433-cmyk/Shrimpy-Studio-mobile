// Same rules as the server (server/src/utils/tutorial.js) so the editor can warn before saving.
// Written with a regular expression instead of URL / URLSearchParams on purpose: React Native's URL
// implementation is incomplete and throws on some of those calls, which made every link look invalid.
// Accepts any link on youtube.com, youtu.be or youtube-nocookie.com, whatever else is in it.
// Returns { videoId, url } (videoId is '' when it cannot be found), otherwise null.
export function parseYouTubeUrl(input) {
  if (typeof input !== 'string') return null;
  // Pasted links often carry stray spaces, quotes or angle brackets around them.
  const raw = input.trim().replace(/^[<"'\s]+|[>"'\s]+$/g, '');
  if (!raw || raw.length > 500) return null;
  const m = /^(?:([a-z][a-z0-9+.-]*):\/\/)?([^/?#\s:@]+)(?::\d+)?([/?#].*)?$/i.exec(raw);
  if (!m) return null;
  if (m[1] && !/^https?$/i.test(m[1])) return null; // no javascript:, file:, etc.
  const host = m[2].toLowerCase();
  // Any YouTube address is fine (www., m., music., gaming., youtu.be ...). Whatever follows is the user's business.
  const ok = host === 'youtu.be' || /(^|\.)youtube(-nocookie)?\.com$/.test(host);
  if (!ok) return null;
  const rest = m[3] || '';
  // Best effort: find the video id so the app can show a thumbnail. A link without one is still accepted.
  const found =
    host.endsWith('youtu.be')
      ? /^\/([A-Za-z0-9_-]{11})/.exec(rest)
      : /[?&]v=([A-Za-z0-9_-]{11})/.exec(rest) || /^\/(?:embed|shorts|live|v)\/([A-Za-z0-9_-]{11})/.exec(rest);
  return { videoId: found ? found[1] : '', url: `https://${m[2]}${rest}` };
}

export const youtubeThumb = (videoId) => `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
