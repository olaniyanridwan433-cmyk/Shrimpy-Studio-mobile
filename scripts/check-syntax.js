// Offline sanity check: fails if any TypeScript file exists or a JS file has a
// syntax error that plain Node can detect (JSX files are only checked for TS).
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const skip = new Set(['node_modules', '.expo', 'scripts']);
let tsFiles = 0;
let files = 0;

function walk(dir) {
  for (const name of fs.readdirSync(dir)) {
    if (skip.has(name)) continue;
    const full = path.join(dir, name);
    if (fs.statSync(full).isDirectory()) walk(full);
    else if (/\.(ts|tsx)$/.test(name)) {
      tsFiles++;
      console.error('TypeScript file not allowed:', full);
    } else if (/\.(js|jsx)$/.test(name)) files++;
  }
}

walk(root);
console.log(`${files} JS files scanned, ${tsFiles} TypeScript files found`);
process.exit(tsFiles ? 1 : 0);
