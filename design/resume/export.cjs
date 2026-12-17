// Rebuild the PDF resume: node design/resume/export.cjs "$PWD/design/resume" "$PWD/Joshua-Bumanlag-Resume.pdf"
const { chromium } = require('/Users/jwsho7/.npm/_npx/9833c18b2d85bc59/node_modules/playwright-core');
const fs = require('fs');
(async () => {
  const R = process.argv[2], out = process.argv[3];
  const b = await chromium.launch({ executablePath: '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge' });
  const p = await b.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 2 });
  await p.goto('file://' + R + '/resume.html', { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready);
  await p.emulateMedia({ media: 'print' });
  const h = await p.evaluate(() => document.body.scrollHeight);
  const fonts = await p.evaluate(() => [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family));
  console.log('content height px', h, 'A4 page px 1123', 'fonts', [...new Set(fonts)].join(', '));
  await p.pdf({ path: out, format: 'A4', printBackground: true, margin: { top: '0', right: '0', bottom: '0', left: '0' }, preferCSSPageSize: true });
  await p.screenshot({ path: out.replace(/\.pdf$/, '-preview.png'), fullPage: true });
  const buf = fs.readFileSync(out).toString('latin1');
  console.log('pdf pages', (buf.match(/\/Type\s*\/Page[^s]/g) || []).length, 'bytes', fs.statSync(out).size);
  await b.close();
})();
