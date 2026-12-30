// Regenerates public/og.jpg (1200x630) from the running room: `npm run build && npm run preview`, then `node scripts/og-image.cjs`. Needs Playwright (npm i -D playwright && npx playwright install chromium).
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await p.addInitScript(() => localStorage.setItem('karim-room:visited', '1'));
  await p.goto(process.env.URL || 'http://localhost:4173/');
  await p.waitForTimeout(14000);
  await p.addStyleTag({ content: 'body > #root > :not(:has(canvas)) { display:none !important } header, nav, .tooltip { display:none !important }' });
  const about = require(require('path').resolve(__dirname, '../content/about.json'));
  await p.evaluate((a) => { const d = document.createElement('div'); d.style.cssText = 'position:fixed;left:56px;top:44px;z-index:99;color:#F3E9D2;font-family:"Fraunces Variable",Georgia,serif'; d.innerHTML = `<div style="font-size:64px;line-height:1">${a.name}</div><div style="margin-top:10px;font:500 22px Inter Variable,sans-serif;color:#E8D5B0;opacity:.8">${a.shortLine}</div>`; document.body.appendChild(d) }, about);
  await p.waitForTimeout(800);
  await p.screenshot({ path: require('path').resolve(__dirname, '../public/og.jpg'), type: 'jpeg', quality: 86 });
  await b.close();
})();
