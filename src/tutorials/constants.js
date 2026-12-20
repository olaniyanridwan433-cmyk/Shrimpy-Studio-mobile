// Mirrors server/src/utils/tutorial.js. The server validates everything again.
export const CATEGORIES = [
  'Drawing Fundamentals',
  'Anatomy',
  'Shading and Lighting',
  'Colour Theory',
  'Perspective',
  'Digital Art',
  'Traditional Art',
  'Character Illustration',
  'Background Drawing',
  'Other',
];
export const DIFFICULTIES = ['Beginner', 'Intermediate', 'Advanced'];
export const MAX_STEPS = 30;
export const LIMITS = { title: 100, description: 1000, stepTitle: 100, stepBody: 1500, comment: 500 };
export const THUMB_MAX_WIDTH = 1200;
export const STEP_MAX_WIDTH = 1600;
export const REPORT_REASONS = [
  { key: 'inappropriate', label: 'Inappropriate content' },
  { key: 'spam', label: 'Spam' },
  { key: 'copied', label: 'Copied from someone else' },
  { key: 'other', label: 'Something else' },
];
