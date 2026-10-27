import { chromium } from 'playwright';

const viewports = [
  { name: 'iPhone-SE', width: 375, height: 667 },
  { name: 'iPhone-12', width: 390, height: 844 },
  { name: 'iPhone-Plus', width: 414, height: 896 },
  { name: 'Android-Medium', width: 360, height: 640 },
  { name: 'Tablet-Portrait', width: 768, height: 1024 },
];

(async () => {
  const browser = await chromium.launch();

  for (const viewport of viewports) {
    const context = await browser.newContext({
      viewport: { width: viewport.width, height: viewport.height },
      deviceScaleFactor: 2,
    });

    const page = await context.newPage();
    await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000); // Wait for animations

    await page.screenshot({
      path: `mobile-${viewport.name}.png`,
      fullPage: true,
    });

    console.log(`✓ Captured ${viewport.name} (${viewport.width}x${viewport.height})`);
    await context.close();
  }

  await browser.close();
  console.log('\n✓ All screenshots captured');
})();
