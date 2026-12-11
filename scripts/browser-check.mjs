import { chromium } from '@playwright/test';
import fs from 'node:fs';
const browser = await chromium.launch({ channel: 'msedge', headless: true });
const report = { routes: [], languages: [], checks: [], errors: [] };
const context = await browser.newContext({ viewport: { width: 1366, height: 900 } });
const page = await context.newPage();
// Third-party widgets/images are not part of this local browser verification.
await page.route('**/*', route => new URL(route.request().url()).hostname === 'localhost' ? route.continue() : route.abort());
page.on('pageerror', error => report.errors.push(error.message));
const base = 'http://localhost:9003';
try {
  for (const route of ['/', '/scan-crop', '/crop-doctor', '/talk-to-ai', '/voice-query', '/market-prices', '/weather', '/govt-schemes', '/farm-diary', '/officer-directory', '/faq']) {
    const response = await page.goto(base + route);
    await page.waitForTimeout(350);
    report.routes.push({ route, status: response.status(), heading: await page.locator('h1').first().textContent().catch(() => ''), overflow: await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1) });
  }
  for (const language of ['en','hi','ml','ta','te','kn','bn','mr','gu','pa','as','brx','doi','ks','kok','mai','mni','ne','or','sa','sat','sd','ur']) {
    await page.evaluate(code => localStorage.setItem('kisan-language', code), language);
    await page.goto(base + '/govt-schemes');
    await page.waitForTimeout(200);
    await page.locator('#scheme-state').selectOption('Punjab');
    await page.locator('button[type=submit]').click();
    await page.waitForTimeout(100);
    report.languages.push({ language, htmlLang: await page.locator('html').getAttribute('lang'), schemeCards: await page.locator('a[href="https://pmkisan.gov.in/"]').count(), title: await page.locator('h1').textContent() });
  }
  await page.evaluate(() => localStorage.setItem('kisan-language','hi'));
  await page.goto(base + '/talk-to-ai');
  await page.route('**/api/v1/chat', async route => {
    const body = route.request().postDataJSON();
    report.checks.push({ name: 'chat-language', language: body.language });
    await route.fulfill({ json: { success: true, response: 'हिन्दी में परीक्षण उत्तर' } });
  });
  await page.locator('input').fill('धान की पत्तियाँ पीली हैं');
  await page.locator('form').evaluate(form => form.requestSubmit());
  await page.getByText('हिन्दी में परीक्षण उत्तर').waitFor();
  report.checks.push({ name: 'mocked-chat-visible', passed: true });
  await page.setViewportSize({ width: 390, height: 844 });
  for (const route of ['/','/scan-crop','/govt-schemes','/officer-directory']) {
    await page.goto(base + route);
    await page.waitForTimeout(250);
    report.checks.push({ name: 'mobile-width', route, overflow: await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1) });
  }
  await page.screenshot({ path: 'browser-mobile.png', fullPage: true });
} catch(error) { report.errors.push(error.message); }
finally { fs.writeFileSync('browser-report.json', JSON.stringify(report,null,2)); await browser.close(); }
console.log(JSON.stringify(report,null,2));
if (report.errors.length || report.routes.some(route => route.status !== 200)) process.exitCode = 1;
