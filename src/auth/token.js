// Pure JWT helpers (no React Native imports so they can be unit tested with plain Node).
// The token is only ever READ here to check its expiry. The server remains the authority.

const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

// atob is not guaranteed on every React Native JS engine, so decode base64url by hand.
export function base64UrlDecode(input) {
  const str = String(input).replace(/-/g, '+').replace(/_/g, '/').replace(/=+$/, '');
  let out = '';
  let buffer = 0;
  let bits = 0;
  for (let i = 0; i < str.length; i += 1) {
    const idx = B64.indexOf(str[i]);
    if (idx === -1) throw new Error('Invalid base64url');
    buffer = (buffer << 6) | idx;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      out += String.fromCharCode((buffer >> bits) & 0xff);
      buffer &= (1 << bits) - 1;
    }
  }
  return out;
}

export function decodeJwtPayload(token) {
  try {
    const parts = String(token).split('.');
    if (parts.length !== 3) return null;
    const json = decodeURIComponent(
      base64UrlDecode(parts[1])
        .split('')
        .map((c) => `%${c.charCodeAt(0).toString(16).padStart(2, '0')}`)
        .join('')
    );
    const payload = JSON.parse(json);
    return payload && typeof payload === 'object' ? payload : null;
  } catch (_) {
    return null;
  }
}

// A token without a numeric exp claim is treated as expired. leewaySeconds avoids using a token that dies mid-request.
export function isTokenExpired(token, nowMs = Date.now(), leewaySeconds = 10) {
  const payload = decodeJwtPayload(token);
  if (!payload || typeof payload.exp !== 'number') return true;
  return payload.exp * 1000 <= nowMs + leewaySeconds * 1000;
}
