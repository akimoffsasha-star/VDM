/* Мінімальні перевірки цілісності: синтаксис JS, наявність підключених файлів, відсутність старих кольорів. */
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
let failed = 0;
const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) failed++; };

execFileSync(process.execPath, ['--check', path.join(root, 'js/app.js')]);
ok(true, 'js/app.js — синтаксис коректний');

const html = read('index.html');
const refs = [...html.matchAll(/(?:href|src)="((?:css|js)\/[^"]+)"/g)].map(m => m[1]);
refs.forEach(r => ok(fs.existsSync(path.join(root, r)), `index.html → ${r}`));

['siteHeader','connBadge','roleTag','kyivDate','kyivTime','themeGroup','fsDown','fsReset','fsUp',
 'exportZipBtn','authActionBtn','heroTitle','heroSub','heroKpis','appRoot','seedData']
  .forEach(id => ok(html.includes(`id="${id}"`), `id="${id}" присутній (використовується в js/app.js)`));

const css = ['base','dashboard','themes','print'].map(n => read(`css/${n}.css`)).join('\n');
ok(!/#c59b27|#f3d06b/i.test(css + html + read('js/app.js')), 'застарілі золоті кольори відсутні');
ok(/data-theme-set="brand"/.test(html) && /data-theme-set="light"/.test(html) && /data-theme-set="dark"/.test(html), 'перемикач тем brand / light / dark');
process.exit(failed ? 1 : 0);
