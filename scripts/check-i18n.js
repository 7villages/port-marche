'use strict';
/*
 * i18n audit — fails (exit 1) if any translation key referenced by
 * public/index.html or public/app.js is missing from the FR or EN
 * dictionary, if the two dictionaries drift apart, or if the
 * sell-for-you 20%/80% terms disappear from the policy text or its
 * static fallback in index.html.
 *
 * Run: npm test   (or: node scripts/check-i18n.js)
 */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const app = fs.readFileSync(path.join(root, 'public', 'app.js'), 'utf8');
const html = fs.readFileSync(path.join(root, 'public', 'index.html'), 'utf8');

/* Evaluate just the POLICY + I18N definitions at the top of app.js. */
const head = app.slice(0, app.indexOf('const CATS'));
const { I18N, POLICY } = new Function(head + '; return { I18N, POLICY };')();

const referenced = new Set();
/* data-i18n / data-i18n-ph attributes in the markup */
for (const m of html.matchAll(/data-i18n(?:-ph)?="([^"]+)"/g)) referenced.add(m[1]);
/* Every string literal inside a t(...) call — covers t('key'),
 * t(cond ? 'a' : 'b') and t(LOADS[x] || 'load_whole'). */
for (const m of app.matchAll(/\bt\(([^)]*)\)/g)) {
  for (const s of m[1].matchAll(/'([a-z][a-z0-9_]*)'/g)) {
    if (!s[1].endsWith('_')) referenced.add(s[1]); /* skip dynamic prefixes like 'level_' */
  }
}
/* Dynamic keys: t('level_' + lvl) and the LOADS map values. */
for (const lvl of ['Member', 'Silver', 'Gold', 'Platinum']) referenced.add('level_' + lvl);
const loads = app.match(/const LOADS = \{([^}]+)\}/);
if (loads) for (const v of loads[1].matchAll(/'([^']+)'/g)) referenced.add(v[1]);
/* Keys passed by name into portOptions()/t() through a variable. */
for (const k of ['all_ports', 'from', 'to']) referenced.add(k);

let failed = false;
for (const lang of ['fr', 'en']) {
  const missing = [...referenced].filter(k => !(k in I18N[lang]));
  if (missing.length) {
    failed = true;
    console.error(`MISSING in ${lang}: ${missing.join(', ')}`);
  }
}
const frOnly = Object.keys(I18N.fr).filter(k => !(k in I18N.en));
const enOnly = Object.keys(I18N.en).filter(k => !(k in I18N.fr));
if (frOnly.length || enOnly.length) {
  failed = true;
  console.error(`Dictionary drift — fr-only: ${frOnly.join(', ') || 'none'}; en-only: ${enOnly.join(', ') || 'none'}`);
}

/* Sell-for-you terms must stay visible in the policy, both languages,
 * and in the static fallback baked into index.html (footer + forms). */
for (const lang of ['fr', 'en']) {
  if (!/20\s?%/.test(POLICY[lang]) || !/80\s?%/.test(POLICY[lang])) {
    failed = true;
    console.error(`POLICY.${lang} no longer states the sell-for-you 20%/80% terms.`);
  }
}
const policyFallbacks = (html.match(/class="policy[^"]*">[^<]*20 %[^<]*80 %/g) || []).length;
if (policyFallbacks < 1) {
  failed = true;
  console.error('index.html has no static policy fallback stating the 20%/80% terms.');
}

if (failed) process.exit(1);
console.log(
  `i18n OK: ${referenced.size} referenced keys present in FR and EN ` +
  `(${Object.keys(I18N.fr).length} keys each, no drift); ` +
  `sell-for-you 20%/80% in POLICY.fr, POLICY.en and ${policyFallbacks} static fallback(s).`
);
