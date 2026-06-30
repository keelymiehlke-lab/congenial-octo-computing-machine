import puppeteer from 'puppeteer';

const browser = await puppeteer.launch({
  headless: true,
  args: ['--no-sandbox', '--disable-setuid-sandbox']
});
const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 900 });
await page.goto('http://localhost:3000', { waitUntil: 'networkidle0' });
await new Promise(r => setTimeout(r, 2000));

// STEP 1: Click "Open the Scroll" button on the Title Page
const buttons = await page.$$('button');
for (const btn of buttons) {
  const text = await page.evaluate(el => el.textContent.toLowerCase(), btn);
  if (text.includes('open') || text.includes('scroll')) {
    await btn.click();
    console.log('Clicked Open the Scroll button');
    break;
  }
}
await new Promise(r => setTimeout(r, 2000));

// STEP 2: Now on BibleReader, click the Menu/sidebar toggle button
// The button has text "Menu size={20}" or is just an icon
const allBtns2 = await page.$$('button');
for (const btn of allBtns2) {
  const html = await page.evaluate(el => el.outerHTML, btn);
  if (html.includes('Menu') && html.includes('isSidebarOpen')) {
    // This is the sidebar toggle
    await btn.click();
    console.log('Clicked sidebar toggle');
    break;
  }
}
// Try again more broadly - find any Menu SVG
await new Promise(r => setTimeout(r, 1500));

// If sidebar toggle didn't work, try clicking any svg with Menu icon
const menuIcons = await page.$$('svg.lucide-menu, button svg');
if (menuIcons.length > 0) {
  // Try all buttons to find the one with Menu
  const allBtns = await page.$$('button');
  for (const btn of allBtns) {
    const innerHtml = await page.evaluate(el => el.innerHTML, btn);
    if (innerHtml.includes('menu') || innerHtml.includes('Menu') || innerHtml.includes('lucide-menu')) {
      await btn.click();
      console.log('Clicked menu button via inner HTML');
      break;
    }
  }
}
await new Promise(r => setTimeout(r, 2000));

// STEP 3: Scroll the sidebar nav to show Deuterocanon section
// The nav is flex-1 overflow-y-auto p-2 space-y-1 custom-scrollbar
await page.evaluate(() => {
  const nav = document.querySelector('nav');
  if (nav) {
    // Scroll to the bottom to show Deuterocanon
    nav.scrollTop = nav.scrollHeight;
  }
});
await new Promise(r => setTimeout(r, 500));

// STEP 4: Take screenshot
await page.screenshot({ path: '/home/team/shared/app/sidebar_deuterocanon.png' });
console.log('Screenshot saved: sidebar_deuterocanon.png');

// Also take a full-page screenshot for context
await page.screenshot({ path: '/home/team/shared/app/sidebar_context.png', fullPage: true });
console.log('Screenshot saved: sidebar_context.png (full page)');

// STEP 5: Check what text is visible on screen
const visibleText = await page.evaluate(() => document.body.innerText);
const hasDeuterocanon = visibleText.includes('Deuterocanon');
const hasTobit = visibleText.includes('Tobit');
const hasJudith = visibleText.includes('Judith');
const hasMalachi = visibleText.includes('Malachi');
console.log(`Visible on screen: Deuterocanon=${hasDeuterocanon}, Tobit=${hasTobit}, Judith=${hasJudith}, Malachi=${hasMalachi}`);

// Also check if sidebar is visible
const sidebarVisible = await page.evaluate(() => {
  const aside = document.querySelector('aside');
  return aside ? aside.getBoundingClientRect().width > 0 : false;
});
console.log(`Sidebar visible: ${sidebarVisible}`);

await browser.close();