import puppeteer from 'puppeteer';

const browser = await puppeteer.launch({
  headless: true,
  args: ['--no-sandbox', '--disable-setuid-sandbox']
});
const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 900 });
await page.goto('http://localhost:3000', { waitUntil: 'networkidle0' });

// Wait for title page to load, click "Open the Scroll"
await page.waitForSelector('button, .title-page-button, [class*="open"]', { timeout: 5000 }).catch(() => {});
// Try clicking the "Open the Scroll" button
const openBtn = await page.$('button');
if (openBtn) {
  const text = await page.evaluate(el => el.textContent, openBtn);
  if (text && text.toLowerCase().includes('open')) {
    await openBtn.click();
    await new Promise(r => setTimeout(r, 1500));
  }
}

// Now we should be on the BibleReader. Click the sidebar toggle
// The sidebar toggle is typically a menu icon in the top-left
const sidebarBtn = await page.$('[class*="sidebar"], [class*="menu"], [class*="hamburger"], button svg');
if (sidebarBtn) {
  await sidebarBtn.click();
} else {
  // Try clicking any button that might toggle sidebar
  const buttons = await page.$$('button');
  for (const btn of buttons) {
    const html = await page.evaluate(el => el.outerHTML, btn);
    if (html.includes('menu') || html.includes('sidebar') || html.includes('bars') || html.includes('list')) {
      await btn.click();
      break;
    }
  }
}
await new Promise(r => setTimeout(r, 1500));

// Take screenshot
await page.screenshot({ path: '/home/team/shared/app/sidebar_full.png', fullPage: false });
console.log('Screenshot 1 taken: sidebar_full.png');

// Now scroll the sidebar down to the Deuterocanon section
// Scroll the sidebar content
await page.evaluate(() => {
  const scrollables = document.querySelectorAll('[class*="sidebar"], [class*="scroll"], nav, aside, [class*="library"]');
  for (const el of scrollables) {
    if (el.scrollHeight > el.clientHeight) {
      el.scrollTop = el.scrollHeight;
    }
  }
});
await new Promise(r => setTimeout(r, 500));
await page.screenshot({ path: '/home/team/shared/app/sidebar_scrolled.png', fullPage: false });
console.log('Screenshot 2 taken: sidebar_scrolled.png');

// Try to scroll the entire page instead
await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
await new Promise(r => setTimeout(r, 500));
await page.screenshot({ path: '/home/team/shared/app/sidebar_fullpage.png', fullPage: true });
console.log('Screenshot 3 taken: sidebar_fullpage.png (full page)');

await browser.close();