/*
  Builds resource-inspector-bookmarklet.txt from resource-inspector.js.
  Usage: node tools/build-bookmarklet.js   (run from the spo-html-pages folder or anywhere)
  Strips block comments, trims lines, joins them with spaces, checks syntax,
  and refuses characters that break bookmarklet URLs.
*/
const fs = require('fs');
const path = require('path');

const dir = __dirname;
const src = fs.readFileSync(path.join(dir, 'resource-inspector.js'), 'utf8');
const code = src
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .split(/\r?\n/)
  .map((l) => l.trim())
  .filter(Boolean)
  .join(' ');

const bad = code.match(/[%#\u0080-￿]/);
if (bad) {
  console.error('Refused: the code contains a character that breaks bookmarklets: ' + JSON.stringify(bad[0]));
  process.exit(1);
}
if (code.includes('//')) {
  console.error('Refused: found "//". Line comments break the joined code; use block comments.');
  process.exit(1);
}
new Function(code); /* throws on a syntax error */

const line = 'javascript:' + code;
const out = [
  'SharePoint Resource Inspector bookmarklet (generated; do not edit by hand).',
  'Source: tools/resource-inspector.js. Rebuild: node tools/build-bookmarklet.js',
  'Paste the single line below as the URL of a browser favorite. Length: ' + line.length + ' characters.',
  '',
  line,
  '',
].join('\n');
fs.writeFileSync(path.join(dir, 'resource-inspector-bookmarklet.txt'), out);
console.log('Built ' + line.length + ' characters.');
