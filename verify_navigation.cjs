const puppeteer = require('puppeteer');
const fs = require('fs');

const REPORT_PATH = '/home/team/shared/app/NAVIGATION_TEST_REPORT.md';
const BASE_URL = 'http://localhost:3000';

async function runTests() {
  const browser = await puppeteer.launch({
    headless: "new",
    executablePath: '/opt/browsers/chromium-1228/chrome-linux64/chrome',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const page = await browser.newPage();
  
  const results = [];

  async function logTest(name, steps, success, issues = '') {
    results.push({ name, steps, success, issues });
    console.log(`[${success ? 'PASS' : 'FAIL'}] ${name}`);
  }

  try {
    const canonData = JSON.parse(fs.readFileSync('/home/team/shared/app/public/data/bible_canon.json', 'utf8'));
    const allBooks = [
      ...canonData.testament.old_testament.books,
      ...canonData.testament.deuterocanon.books,
      ...canonData.testament.new_testament.books
    ];

    console.log("Opening App...");
    await page.goto(`${BASE_URL}/`, { timeout: 60000 });
    await new Promise(r => setTimeout(r, 5000));
    
    // Bypass Title Page
    const openBtn = await page.evaluateHandle(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      return btns.find(b => b.textContent.includes('Open the Scroll'));
    });
    if (openBtn && await openBtn.asElement()) {
      await (await openBtn.asElement()).click();
      await new Promise(r => setTimeout(r, 2000));
    }

    // 1. Genesis -> Revelation: navigate forward from book 1 to book 79
    console.log("Test 1: Forward navigation...");
    let t1Success = true;
    let t1Issues = '';
    for (const book of allBooks) {
      process.stdout.write(`.`);
      await page.goto(`${BASE_URL}/#/reader?book=${book.id}&chapter=1`, { waitUntil: 'networkidle2' });
      const h1 = await page.$eval('h1', el => el.textContent).catch(() => null);
      if (!h1 || !h1.toLowerCase().includes(book.title.toLowerCase().split(' ')[0])) {
        t1Success = false;
        t1Issues += `Failed to load ${book.title}. Found H1: ${h1}\n`;
      }
    }
    console.log("");
    await logTest("Test 1: Full Forward Accessibility", "Ensure every book (1-79) can be opened via direct URL.", t1Success, t1Issues);

    // 2. Malachi -> Tobit transition
    console.log("Test 2: Malachi -> Tobit...");
    await page.goto(`${BASE_URL}/#/reader?book=mal&chapter=4`, { waitUntil: 'networkidle2' });
    const nextBookBtn1 = await page.evaluate(() => {
      const b = Array.from(document.querySelectorAll('button')).find(el => el.textContent.includes('Next Book'));
      if (b) { b.click(); return true; }
      return false;
    });
    await new Promise(r => setTimeout(r, 2000));
    const isTobit = page.url().includes('book=tob');
    await logTest("Test 2: Malachi → Tobit transition", "Click 'Next Book' on Malachi 4.", isTobit, isTobit ? '' : 'Did not transition to Tobit');

    // 3. 4 Maccabees -> Matthew transition
    console.log("Test 3: 4 Maccabees -> Matthew...");
    await page.goto(`${BASE_URL}/#/reader?book=4ma&chapter=18`, { waitUntil: 'networkidle2' });
    const nextBookBtn2 = await page.evaluate(() => {
      const b = Array.from(document.querySelectorAll('button')).find(el => el.textContent.includes('Next Book'));
      if (b) { b.click(); return true; }
      return false;
    });
    await new Promise(r => setTimeout(r, 2000));
    const isMatthew = page.url().includes('book=mat');
    await logTest("Test 3: 4 Maccabees → Matthew transition", "Click 'Next Book' on 4 Maccabees 18.", isMatthew, isMatthew ? '' : 'Did not transition to Matthew');

    // 4. Placeholder Banners
    console.log("Test 4: Placeholder banners...");
    await page.goto(`${BASE_URL}/#/reader?book=tob&chapter=1`, { waitUntil: 'networkidle2' });
    const hasBanner = await page.evaluate(() => document.body.textContent.includes('Scholarly Introduction'));
    await logTest("Test 4: Deuterocanon Placeholder Banners", "Verify gold banner exists in Tobit.", hasBanner, hasBanner ? '' : 'Banner missing');

    // 5. Reverse Navigation
    console.log("Test 5: Reverse navigation (transitions only)...");
    // Matthew -> 4 Maccabees
    await page.goto(`${BASE_URL}/#/reader?book=mat&chapter=1`, { waitUntil: 'networkidle2' });
    const clickedPrev1 = await page.evaluate(() => {
      const b = Array.from(document.querySelectorAll('button')).find(el => el.textContent.includes('Previous Book'));
      if (b) { b.click(); return true; }
      return false;
    });
    if (!clickedPrev1) console.log("Failed to find 'Previous Book' button for Matthew");
    await new Promise(r => setTimeout(r, 2000));
    const url1 = page.url();
    const backTo4Ma = url1.includes('book=4ma');
    if (!backTo4Ma) console.log(`Reverse Test failed: Expected 4ma, got URL: ${url1}`);

    // Tobit -> Malachi
    await page.goto(`${BASE_URL}/#/reader?book=tob&chapter=1`, { waitUntil: 'networkidle2' });
    const clickedPrev2 = await page.evaluate(() => {
      const b = Array.from(document.querySelectorAll('button')).find(el => el.textContent.includes('Previous Book'));
      if (b) { b.click(); return true; }
      return false;
    });
    if (!clickedPrev2) console.log("Failed to find 'Previous Book' button for Tobit");
    await new Promise(r => setTimeout(r, 2000));
    const url2 = page.url();
    const backToMal = url2.includes('book=mal');
    if (!backToMal) console.log(`Reverse Test failed: Expected mal, got URL: ${url2}`);
    
    await logTest("Test 5: Transition Reverse Navigation", "Verify Matt -> 4Ma and Tobit -> Malachi.", backTo4Ma && backToMal, !backTo4Ma ? `Matt->4Ma failed (Got ${url1}) ` : '' + (!backToMal ? `Tobit->Mal failed (Got ${url2})` : ''));

  } catch (err) {
    console.error(err);
    await logTest("Suite Error", "General failure", false, err.message);
  } finally {
    await browser.close();
    
    let markdown = `# Navigation Verification Test Report\n\n`;
    markdown += `**Date:** ${new Date().toISOString()}\n\n`;
    markdown += `| Test Case | Steps | Status | Issues |\n`;
    markdown += `| :--- | :--- | :--- | :--- |\n`;
    results.forEach(r => {
      markdown += `| ${r.name} | ${r.steps} | ${r.success ? '✅ PASS' : '❌ FAIL'} | ${r.issues.replace(/\n/g, '<br>')} |\n`;
    });
    fs.writeFileSync(REPORT_PATH, markdown);
    console.log("Report generated.");
  }
}

runTests();
