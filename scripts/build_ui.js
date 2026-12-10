#!/usr/bin/env node
/**
 * Compiles modular React UI sources (ui/*.jsx + script.jsx) into a single
 * offline-ready script.js bundle using the system @babel/core installation.
 */
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
function resolveBabelPkg(pkg) {
  try {
    return require.resolve(pkg, { paths: [ROOT, '/usr/share/nodejs'] });
  } catch (e) {
    return `/usr/share/nodejs/${pkg}`;
  }
}
const babel = require(resolveBabelPkg('@babel/core'));
const FILES = [
  'ui/constants.jsx',
  'ui/girlfriendClient.jsx',
  'ui/callManager.jsx',
  'ui/components.jsx',
  'ui/modals.jsx',
  'script.jsx',
];

const source = FILES.map((rel) => {
  const full = path.join(ROOT, rel);
  const code = fs.readFileSync(full, 'utf8');
  return `\n/* === MODULE: ${rel} === */\n${code}\n`;
}).join('\n');

const result = babel.transformSync(source, {
  filename: 'script.jsx',
  presets: [
    [resolveBabelPkg('@babel/preset-env'), { targets: { android: '7', chrome: '55' }, modules: false }],
    resolveBabelPkg('@babel/preset-react'),
  ],
  comments: false,
  compact: false,
});

const outPath = path.join(ROOT, 'script.js');
fs.writeFileSync(outPath, result.code, 'utf8');
const kb = (Buffer.byteLength(result.code, 'utf8') / 1024).toFixed(1);
console.log(`Built script.js (${kb} KB) from ${FILES.length} UI modules.`);
