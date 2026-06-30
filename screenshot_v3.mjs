import puppeteer from 'puppeteer';

const browser = await puppeteer.launch({headless:true, args:['--no-sandbox','--disable-setuid-sandbox']});
const p = await browser.newPage();
await p.setViewport({width:1280,height:900});
await p.goto('http://localhost:3000',{waitUntil:'networkidle0'});
await new Promise(r=>setTimeout(r,1500));

// Click Open the Scroll
const btns = await p.$$('button');
for(const b of btns){
  const t = await p.evaluate(el => el.textContent.toLowerCase(), b);
  if(t.includes('open')){ await b.click(); break; }
}
await new Promise(r=>setTimeout(r,2000));

// Click menu toggle
const btns2 = await p.$$('button');
for(const b of btns2){
  const h = await p.evaluate(el => el.innerHTML, b);
  if(h.includes('Menu')||h.includes('menu')){ await b.click(); break; }
}
await new Promise(r=>setTimeout(r,2000));

// Check DOM content  
const domText = await p.evaluate(() => document.documentElement.innerText);
console.log('Has Deuterocanon:', domText.includes('Deuterocanon'));
console.log('Has Tobit:', domText.includes('Tobit'));
console.log('Has Judith:', domText.includes('Judith'));
console.log('Has 1 Esdras:', domText.includes('1 Esdras'));

// Check nav HTML
const navHtml = await p.evaluate(() => {
  const nav = document.querySelector('nav');
  return nav ? nav.innerHTML : 'NO NAV';
});
console.log('Deuterocanon in nav HTML:', navHtml.includes('Deuterocanon'));
console.log('Tobit in nav HTML:', navHtml.includes('Tobit'));
console.log('1 Esdras in nav HTML:', navHtml.includes('1 Esdras'));
console.log('4 Maccabees in nav HTML:', navHtml.includes('4 Maccabees'));

// Nav dimensions
const navInfo = await p.evaluate(() => {
  const nav = document.querySelector('nav');
  if(!nav) return {error:'no nav'};
  return {scrollHeight: nav.scrollHeight, clientHeight: nav.clientHeight};
});
console.log('Nav dimensions:', JSON.stringify(navInfo));

await p.screenshot({path:'/home/team/shared/app/sidebar_final.png'});
await browser.close();