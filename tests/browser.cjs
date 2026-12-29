// Browser checks against an isolated local copy of the static application.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const files = {
  '/': ['index.html', 'text/html'],
  '/styles.css': ['styles.css', 'text/css'],
  '/app.js': ['app.js', 'text/javascript'],
  '/engine.js': ['engine.js', 'text/javascript']
};
const server = http.createServer((req, res) => {
  const entry = files[req.url];
  if (!entry) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': entry[1] + '; charset=utf-8' });
  res.end(fs.readFileSync(path.join(root, entry[0])));
});

async function run() {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const url = 'http://127.0.0.1:' + server.address().port;
  let browser;
  try {
    browser = await chromium.launch({ headless: true, ...(process.env.BROWSER_CHANNEL ? { channel: process.env.BROWSER_CHANNEL } : {}) });
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(url);
    await page.getByRole('heading', { name: 'Brief review' }).waitFor();
    await page.getByRole('tab', { name: 'Brief', exact: true }).click();
    assert.match(await page.locator('#field-deliverables').inputValue(), /website/);
    await page.locator('#field-deadline').fill('Friday');
    await page.getByRole('tab', { name: 'Checklist' }).click();
    await page.getByRole('button', { name: /Add item/ }).click();
    await page.getByLabel(/Complete checklist item/).first().check();
    await page.getByRole('tab', { name: 'Questions' }).click();
    assert.ok(await page.getByLabel(/Question [0-9]/).count() > 0);
    await page.locator('#request').fill('Build a booking app. Include search. The client will provide photos. Delivery is due by Friday.');
    await page.getByRole('button', { name: /Review request/ }).click();
    await page.getByRole('button', { name: 'Replace review' }).click();
    await page.getByRole('button', { name: 'View source' }).first().click();
    assert.ok(await page.locator('#preview').isVisible());
    await page.getByRole('tab', { name: 'Brief', exact: true }).click();
    assert.match(await page.locator('#field-deadline').inputValue(), /Friday/);
    assert.deepEqual(errors, []);
    const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    await mobile.goto(url);
    assert.ok(await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await mobile.locator('#request').fill('Build a website with a wishlist. The client must approve the design.');
    await mobile.getByRole('button', { name: /Review request/ }).click();
    assert.ok(await mobile.getByText('Unrecognized feature', { exact: true }).count() > 0);
    await mobile.getByRole('tab', { name: 'Brief', exact: true }).click();
    await mobile.locator('#field-deadline').fill('Next Friday');
    const [download] = await Promise.all([
      mobile.waitForEvent('download'),
      mobile.getByRole('button', { name: 'Download as text' }).click()
    ]);
    const exported = fs.readFileSync(await download.path(), 'utf8');
    assert.match(exported, /Next Friday/);
    await mobile.getByRole('tab', { name: 'Checklist' }).click();
    await mobile.getByRole('button', { name: /Add item/ }).click();
    await mobile.getByLabel(/Complete checklist item/).first().check();
    await mobile.getByRole('tab', { name: 'Questions' }).click();
    assert.ok(await mobile.getByLabel(/Question [0-9]/).count() > 0);
    console.log('Desktop and mobile browser workflows passed.');
  } finally {
    if (browser) await browser.close();
    server.close();
  }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
