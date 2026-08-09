const puppeteer = require('puppeteer');
(async () => {
  const browser = await puppeteer.launch({
    headless: "new",
    executablePath: '/opt/browsers/chromium-1228/chrome-linux64/chrome',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const page = await browser.newPage();
  
  // Set localStorage to bypass Title Page
  await page.goto('http://localhost:3000/', { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => {
    localStorage.setItem('living_scroll_title_seen', 'true');
    localStorage.setItem('living_scroll_show_title', 'false');
    localStorage.setItem('canon_context_profile', JSON.stringify({ name: 'Tester', isPremium: false }));
  });
  
  console.log("=== Translation Switching Test ===");
  
  // Navigate to John 3 with KJV
  await page.goto('http://localhost:3000/#/reader?book=jhn&chapter=3&v1=kjv', { waitUntil: 'networkidle2', timeout: 30000 });
  await new Promise(r => setTimeout(r, 4000));
  
  // Get text from the first visible verse paragraph
  const kjvText = await page.evaluate(() => {
    const mainArea = document.querySelector('[class*="scripture-container"]');
    if (!mainArea) return 'No scripture container found';
    const paragraphs = mainArea.querySelectorAll('p');
    for (const p of paragraphs) {
      const text = p.textContent.trim();
      if (text && text.length > 20 && text !== '...') {
        return text.substring(0, 100);
      }
    }
    return 'No long paragraph found';
  });
  console.log(`1. KJV text preview: "${kjvText}"`);
  
  // Verify KJV is the current version button text
  const btnText = await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('button'));
    const verBtn = btns.find(b => b.innerHTML.includes('KJV') || b.textContent.includes('KJV'));
    return verBtn ? verBtn.textContent.trim() : 'No version button found';
  });
  console.log(`2. Current version button shows: "${btnText}"`);
  
  // Open the translation dropdown by clicking the version button
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('button'));
    // Look for a button that shows the current version (KJV)
    const versionBtn = btns.find(b => b.textContent.includes('KJV'));
    if (versionBtn) versionBtn.click();
  });
  await new Promise(r => setTimeout(r, 500));
  
  // Click ASV in the dropdown
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('button'));
    const asvBtn = btns.find(b => b.textContent.includes('ASV'));
    if (asvBtn) { asvBtn.click(); return true; }
    return false;
  });
  await new Promise(r => setTimeout(r, 4000));
  
  const asvText = await page.evaluate(() => {
    const mainArea = document.querySelector('[class*="scripture-container"]');
    if (!mainArea) return 'No scripture container';
    const paragraphs = mainArea.querySelectorAll('p');
    for (const p of paragraphs) {
      const text = p.textContent.trim();
      if (text && text.length > 20 && text !== '...') {
        return text.substring(0, 100);
      }
    }
    return 'No long paragraph';
  });
  console.log(`3. ASV text preview: "${asvText}"`);
  
  const areDifferent = kjvText !== asvText && kjvText !== 'No text found' && asvText !== 'No text found';
  console.log(`4. Texts differ: ${areDifferent ? '✅ PASS' : (kjvText === asvText ? '⚠️ SAME (loading issue?)' : '❌ FAIL')}`);
  
  // Check URL was updated silently
  const currentUrl = page.url();
  console.log(`5. URL includes 'v1=asv': ${currentUrl.includes('v1=asv') ? '✅ PASS' : (currentUrl.includes('v1=kjv') ? '⚠️ Still KJV (not applied)' : '❌ FAIL')} (URL: ${currentUrl})`);
  
  await browser.close();
  console.log("\n=== Translation Switching Test Complete ===");
})();
