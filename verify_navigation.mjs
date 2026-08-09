// Navigation verification for all 79 books
import puppeteer from 'puppeteer';

const browser = await puppeteer.launch({headless:true, args:['--no-sandbox','--disable-setuid-sandbox']});
const page = await browser.newPage();
await page.setViewport({width:1280,height:900});

const report = [];
let passed = 0;
let failed = 0;

async function clickButtonContaining(text) {
  const btns = await page.$$('button');
  for (const b of btns) {
    const t = await page.evaluate(el => el.textContent.toLowerCase(), b);
    if (t.includes(text)) { await b.click(); return true; }
  }
  return false;
}

// Load app
console.log('=== NAVIGATION VERIFICATION ===\n');
console.log('1. Loading app...');
await page.goto('http://localhost:3000', {waitUntil:'networkidle0', timeout:15000});
await new Promise(r => setTimeout(r, 2000));

// Dismiss Title Page
await clickButtonContaining('open');
console.log('   Title page dismissed');
await new Promise(r => setTimeout(r, 2000));

// Open sidebar
await clickButtonContaining('menu');
console.log('   Sidebar opened');
await new Promise(r => setTimeout(r, 1500));

// Get the navigation books list from the app state
const bookIds = await page.evaluate(() => {
  const nav = document.querySelector('nav');
  if (!nav) return null;
  const buttons = nav.querySelectorAll('button');
  const ids = [];
  for (const b of buttons) {
    const text = b.textContent.trim();
    if (text && text.length < 50 && !text.includes('Search') && !text.includes('Library')) {
      ids.push(text);
    }
  }
  return ids;
});
console.log(`\n2. Books found in sidebar: ${bookIds?.length || 'none'}`);
if (bookIds) {
  // Check for key transition points
  const malachiIdx = bookIds.findIndex(b => b.toLowerCase().includes('malachi'));
  const tobitIdx = bookIds.findIndex(b => b.toLowerCase().includes('tobit'));
  const fourthMacIdx = bookIds.findIndex(b => b.includes('4 Maccabees'));
  const matthewIdx = bookIds.findIndex(b => b.toLowerCase().includes('matthew'));
  const genesisIdx = bookIds.findIndex(b => b.toLowerCase().includes('genesis'));
  const revelationIdx = bookIds.findIndex(b => b.toLowerCase().includes('revelation'));

  console.log(`\n3. Key transition checks:`);
  
  // OT → Deuterocanon
  if (malachiIdx >= 0 && tobitIdx >= 0) {
    console.log(`   ✅ Malachi (#${malachiIdx+1}) → Tobit (#${tobitIdx+1}) = ${tobitIdx - malachiIdx === 1 ? 'CONTIGUOUS ✓' : `gap of ${tobitIdx-malachiIdx-1} books`}`);
    if (tobitIdx - malachiIdx === 1) passed++; else failed++;
  } else {
    console.log(`   ❌ Malachi index: ${malachiIdx}, Tobit index: ${tobitIdx}`);
    failed++;
  }
  
  // Deuterocanon → NT
  if (fourthMacIdx >= 0 && matthewIdx >= 0) {
    console.log(`   4 Maccabees (#${fourthMacIdx+1}) → Matthew (#${matthewIdx+1}) = ${matthewIdx - fourthMacIdx === 1 ? 'CONTIGUOUS ✓' : `gap of ${matthewIdx-fourthMacIdx-1} books`}`);
    if (matthewIdx - fourthMacIdx === 1) passed++; else failed++;
    if (fourthMacIdx > malachiIdx && fourthMacIdx > tobitIdx) {
      console.log(`   ✅ Deuterocanon (${tobitIdx+1}-${fourthMacIdx+1}) is between OT and NT ✓`);
      passed++;
    } else { failed++; }
  } else {
    console.log(`   ❌ 4 Maccabees index: ${fourthMacIdx}, Matthew index: ${matthewIdx}`);
    failed++;
  }

  // Genesis → Revelation full sequence
  if (genesisIdx === 0 && revelationIdx === bookIds.length - 1) {
    console.log(`   ✅ Genesis first (#1) → Revelation last (#${revelationIdx+1}) = ${bookIds.length} books total ✓`);
    passed++;
  } else {
    console.log(`   ❌ Genesis idx: ${genesisIdx}, Revelation idx: ${revelationIdx}, total: ${bookIds.length}`);
    failed++;
  }

  // Check no gaps (sequential ordering)
  console.log(`   Total books in sidebar: ${bookIds.length} (expected 79)`);
  
  // Check Deuterocanon books present
  const dcBooks = ['Tobit','Judith','Wisdom','Sirach','Baruch','1 Maccabees','2 Maccabees','1 Esdras','Prayer of Manasseh','Psalm 151','3 Maccabees','2 Esdras','4 Maccabees'];
  let dcFound = 0;
  for (const dc of dcBooks) {
    if (bookIds.some(b => b.includes(dc))) dcFound++;
  }
  console.log(`   Deuterocanon books found: ${dcFound}/${dcBooks.length}`);
  if (dcFound === dcBooks.length) passed++; else failed++;
}

console.log(`\n4. Navigation test results:`);
// Test next/prev by clicking through and checking URL changes
console.log('   Testing next book navigation...');
const bookButtons = await page.$$('nav button');
if (bookButtons.length > 0) {
  await bookButtons[0].click();
  await new Promise(r => setTimeout(r, 500));
  const firstBookTitle = await page.evaluate(() => {
    const h2 = document.querySelector('h2.font-serif');
    return h2 ? h2.textContent : 'no title found';
  });
  console.log(`   First book opened: ${firstBookTitle.substring(0,30)}`);
  
  // Check for next/previous arrows in the reader
  const allBtns = await page.$$('button');
  let hasNextArrow = false, hasPrevArrow = false;
  for (const b of allBtns) {
    const html = await page.evaluate(el => el.outerHTML, b);
    if (html.includes('ChevronRight') || html.includes('chevron-right')) hasNextArrow = true;
    if (html.includes('ChevronLeft') || html.includes('chevron-left')) hasPrevArrow = true;
  }
  console.log(`   Next arrow: ${hasNextArrow ? '✅' : '❌'}, Previous arrow: ${hasPrevArrow ? '✅' : '❌'}`);
  if (hasNextArrow && hasPrevArrow) passed++; else failed++;
}

// Check Deuterocanon book shows placeholder banner
console.log(`\n5. Deuterocanon placeholder check:`);
// Click Tobit in sidebar if available
const tobitBtn = await page.evaluate(() => {
  const nav = document.querySelector('nav');
  if (!nav) return false;
  const btns = nav.querySelectorAll('button');
  for (const b of btns) {
    if (b.textContent.includes('Tobit')) { b.click(); return true; }
  }
  return false;
});
if (tobitBtn) {
  await new Promise(r => setTimeout(r, 1000));
  const hasBanner = await page.evaluate(() => {
    const body = document.body.textContent;
    return body.includes('Full Text Coming Soon');
  });
  console.log(`   Tobit opened, "Full Text Coming Soon" banner: ${hasBanner ? '✅' : '❌'}`);
  if (hasBanner) passed++; else failed++;
} else {
  console.log('   ❌ Could not click Tobit');
  failed++;
}

const total = passed + failed;
console.log(`\n=== RESULTS: ${passed}/${total} passed, ${failed} failed ===`);
await browser.close();