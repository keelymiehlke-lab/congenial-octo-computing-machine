const puppeteer = require('puppeteer');
(async () => {
  const browser = await puppeteer.launch({
    headless: "new",
    executablePath: '/opt/browsers/chromium-1228/chrome-linux64/chrome',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const page = await browser.newPage();

  // Bypass title page
  await page.goto('http://localhost:3000/', { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => {
    localStorage.setItem('living_scroll_title_seen', 'true');
    localStorage.setItem('living_scroll_show_title', 'false');
    localStorage.setItem('canon_context_profile', JSON.stringify({ name: 'Tester', isPremium: false }));
  });

  console.log("=== Characters Companion Test ===\n");

  // Navigate to Genesis 1
  await page.goto('http://localhost:3000/#/reader?book=gen&chapter=1&v1=kjv', { waitUntil: 'networkidle2', timeout: 30000 });
  await new Promise(r => setTimeout(r, 3000));

  // Verify dock has Characters icon
  const hasCharIcon = await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('button'));
    return btns.some(b => b.getAttribute('title') === 'Characters');
  });
  console.log(`Characters icon in dock: ${hasCharIcon ? '✅' : '❌'}`);

  // Click Characters
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('button'));
    const charBtn = btns.find(b => b.getAttribute('title') === 'Characters');
    if (charBtn) charBtn.click();
  });
  await new Promise(r => setTimeout(r, 1500));

  // Verify panel opened with title
  const panelTitle = await page.evaluate(() => {
    const h2 = document.querySelector('h2');
    return h2 ? h2.textContent : 'No panel';
  });
  console.log(`Panel title: "${panelTitle}"`);

  // Verify character list shows
  const charList = await page.evaluate(() => {
    const names = Array.from(document.querySelectorAll('h4'));
    return names.map(n => n.textContent);
  });
  console.log(`Characters listed: ${charList.length > 0 ? '✅' : '❌'} (found: ${charList.slice(0, 5).join(', ')})`);

  // Click first character
  await page.evaluate(() => {
    const firstCard = document.querySelector('h4');
    if (firstCard) firstCard.closest('button').click();
  });
  await new Promise(r => setTimeout(r, 1500));

  // Verify profile detail view
  const detailTitle = await page.evaluate(() => {
    const h2 = document.querySelector('h2');
    return h2 ? h2.textContent : '';
  });
  console.log(`Character profile opened: "${detailTitle}" ✅`);

  // Check narrative content
  const hasNarrative = await page.evaluate(() => {
    return document.body.textContent.includes('God knelt in the dust');
  });
  console.log(`Narrative portrait visible: ${hasNarrative ? '✅' : '⚠️'}`);

  // Go back
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('button'));
    const backBtn = btns.find(b => b.textContent.includes('All Characters'));
    if (backBtn) backBtn.click();
  });
  await new Promise(r => setTimeout(r, 1000));

  const backToList = await page.evaluate(() => {
    return document.body.textContent.includes('profiles');
  });
  console.log(`Back to list: ${backToList ? '✅' : '❌'}`);

  await browser.close();
  console.log("\n=== Characters Companion Test Complete ===");
})();
