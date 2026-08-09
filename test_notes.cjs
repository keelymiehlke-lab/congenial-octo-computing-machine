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
    // Add some test annotations
    localStorage.setItem('canon_context_annotations', JSON.stringify({
      'jhn-3-1': { color: 'yellow' },
      'jhn-3-2': { note: 'Nicodemus came by night — seeking truth in the shadows.' },
      'jhn-3-3': { note: 'Born again. Not physical but spiritual rebirth.', color: 'green' },
      'jhn-3-16': { color: 'blue' },
    }));
  });
  
  console.log("=== Notes & Highlights Companion Test ===\n");
  
  // Navigate to John 3
  await page.goto('http://localhost:3000/#/reader?book=jhn&chapter=3&v1=kjv', { waitUntil: 'networkidle2', timeout: 30000 });
  await new Promise(r => setTimeout(r, 3000));
  
  // Check that the companion dock has a Notes icon
  const dockIcons = await page.evaluate(() => {
    const icons = Array.from(document.querySelectorAll('[class*="w-16"] button'));
    return icons.map(b => b.getAttribute('title') || b.textContent.trim());
  });
  console.log("Companion dock icons:", dockIcons.join(', '));
  
  // Click the Notes & Highlights icon
  const notesClicked = await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('button'));
    const notesBtn = btns.find(b => b.getAttribute('title') === 'Notes & Highlights');
    if (notesBtn) { notesBtn.click(); return true; }
    return false;
  });
  console.log(`\nClicked Notes & Highlights: ${notesClicked ? '✅' : '❌'}`);
  await new Promise(r => setTimeout(r, 1500));
  
  // Check the panel opened
  const panelContent = await page.evaluate(() => {
    const panel = document.querySelector('[class*="w-full md:w-"]');
    if (!panel) return 'No panel found';
    const h2 = panel.querySelector('h2');
    return h2 ? h2.textContent : 'Panel found, no title';
  });
  console.log(`Panel title: "${panelContent}"`);
  
  // Check notes are shown
  const notesCount = await page.evaluate(() => {
    const panel = document.querySelector('[class*="w-full md:w-"]');
    if (!panel) return 0;
    const noteCards = panel.querySelectorAll('[class*="rounded-2xl"]');
    return noteCards.length;
  });
  console.log(`Notes present: ${notesCount >= 1 ? '✅' : '⚠️ None found'} (found ${notesCount} cards)`);
  
  // Switch to Highlights tab
  const highlightsClicked = await page.evaluate(() => {
    const tabs = Array.from(document.querySelectorAll('button'));
    const highlightsTab = tabs.find(b => b.textContent.includes('Highlights'));
    if (highlightsTab) { highlightsTab.click(); return true; }
    return false;
  });
  console.log(`Switched to Highlights tab: ${highlightsClicked ? '✅' : '❌'}`);
  await new Promise(r => setTimeout(r, 1000));
  
  // Verify highlights content
  const highlightsContent = await page.evaluate(() => {
    const panel = document.querySelector('[class*="w-full md:w-"]');
    if (!panel) return false;
    return panel.textContent.includes('highlight');
  });
  console.log(`Highlights tab showing: ${highlightsContent ? '✅' : '⚠️'}`);
  
  await browser.close();
  console.log("\n=== Notes & Highlights Test Complete ===");
})();
