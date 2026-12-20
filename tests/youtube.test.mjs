import test from 'node:test';
import assert from 'node:assert/strict';
import { parseYouTubeUrl } from '../src/tutorials/youtube.js';

const ID = 'dQw4w9WgXcQ';

test('accepts the supported YouTube link formats', () => {
  for (const u of [
    `https://www.youtube.com/watch?v=${ID}&t=5`,
    `https://youtu.be/${ID}?si=x`,
    `https://m.youtube.com/watch?v=${ID}`,
    `https://www.youtube.com/embed/${ID}`,
    `https://www.youtube.com/shorts/${ID}`,
    `youtube.com/watch?v=${ID}`,
  ]) {
    assert.deepEqual(parseYouTubeUrl(u), { videoId: ID, url: `https://www.youtube.com/watch?v=${ID}` }, u);
  }
});

test('rejects other sites and malformed links', () => {
  for (const u of ['', 'hello', `https://evil.com/watch?v=${ID}`, `https://youtube.com.evil.com/watch?v=${ID}`, 'https://www.youtube.com/watch?v=abc', 'https://youtu.be/']) {
    assert.equal(parseYouTubeUrl(u), null, u);
  }
});
