import { chromium } from 'playwright';

const viewports = [
  { name: 'iPhone-SE', width: 375, height: 667 },
  { name: 'iPhone-12', width: 390, height: 844 },
  { name: 'Android-Medium', width: 360, height: 640 },
];

(async () => {
  const browser = await chromium.launch();

  for (const viewport of viewports) {
    const context = await browser.newContext({
      viewport: { width: viewport.width, height: viewport.height },
      deviceScaleFactor: 2,
      colorScheme: 'dark',
    });

    const page = await context.newPage();

    // Set dark theme via localStorage before navigation
    await page.goto('http://localhost:3000');
    await page.evaluate(() => {
      localStorage.setItem('vertix-theme', 'dark');
    });
    await page.reload();
    await page.waitForTimeout(2000); // Wait for animations

    await page.screenshot({
      path: `mobile-dark-${viewport.name}.png`,
      fullPage: true,
    });

    console.log(`✓ Captured ${viewport.name} DARK (${viewport.width}x${viewport.height})`);
    await context.close();
  }

  await browser.close();
  console.log('\n✓ All dark mode screenshots captured');
})();
