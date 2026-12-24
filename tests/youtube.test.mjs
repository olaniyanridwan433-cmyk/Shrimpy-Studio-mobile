import test from 'node:test';
import assert from 'node:assert/strict';
import { parseYouTubeUrl } from '../src/tutorials/youtube.js';

const ID = 'dQw4w9WgXcQ';

test('accepts any youtube.com or youtu.be link, finding the video id when there is one', () => {
  for (const u of [
    `https://www.youtube.com/watch?v=${ID}&t=5`,
    `https://youtu.be/${ID}?si=x`,
    `https://m.youtube.com/watch?v=${ID}`,
    `https://www.youtube.com/embed/${ID}`,
    `https://www.youtube.com/shorts/${ID}`,
    `youtube.com/watch?v=${ID}`,
    `https://www.youtube.com/watch?feature=share&v=${ID}`,
    `https://youtube.com/watch?v=${ID}#t=10`,
    `  <https://youtu.be/${ID}>  `,
    `HTTPS://WWW.YOUTUBE.COM/watch?v=${ID}`,
    `https://music.youtube.com/watch?v=${ID}&list=RDAMVM${ID}`,
    `https://www.youtube-nocookie.com/embed/${ID}`,
  ]) {
    const r = parseYouTubeUrl(u);
    assert.ok(r, u);
    assert.equal(r.videoId, ID, u);
  }
  // Anything else on a YouTube address is accepted too: channels, playlists, odd parameters.
  for (const u of ['https://www.youtube.com/@channel', 'https://www.youtube.com/playlist?list=PL123', 'youtube.com', 'https://youtu.be/abc', 'https://www.youtube.com/watch?v=abc&whatever=1 2', 'https://gaming.youtube.com/watch?v=' + ID]) {
    const r = parseYouTubeUrl(u);
    assert.ok(r, u);
    assert.match(r.url, /^https:\/\/[^ ]*(youtube\.com|youtu\.be)/i);
  }
});

test('still rejects other sites, look-alike hosts and non-http schemes', () => {
  for (const u of ['', '   ', 'hello', null, 42, `https://evil.com/watch?v=${ID}`, `https://youtube.com.evil.com/watch?v=${ID}`, 'https://notyoutube.com/x', `javascript:alert(1)//youtu.be/${ID}`, `ftp://youtu.be/${ID}`, 'https://youtube.com:evil@bad.com/watch?v=' + ID, 'x'.repeat(600) + 'youtube.com']) {
    assert.equal(parseYouTubeUrl(u), null, String(u));
  }
});
