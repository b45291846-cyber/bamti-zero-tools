// 리뉴얼 전후 비교: 링크·버튼·입력칸·제목이 빠졌는지 확인
// 사용법: node keep.js before <주소|파일> <keep.json>   →  고치기 전 목록 저장
//         node keep.js after  <주소|파일> <keep.json>   →  빠진 것이 있으면 출력하고 종료 코드 1
const fs = require('fs'), path = require('path'), os = require('os');
const { pathToFileURL } = require('url');
const pw = [process.env.PWC, path.join(__dirname, '..', 'node_modules', 'playwright-core'), path.join(process.cwd(), 'node_modules', 'playwright-core')].find(p => p && fs.existsSync(path.join(p, 'package.json')));
const { chromium } = require(pw);
const [mode, target, file] = process.argv.slice(2);
if (!/^(before|after)$/.test(mode || '') || !target || !file) { console.error('사용법: node keep.js before|after <주소|파일> <keep.json>'); process.exit(2); }
const url = /^https?:/.test(target) ? target : pathToFileURL(path.resolve(target)).href;

(async () => {
  const b = await chromium.launch({ channel: 'chrome', headless: true });
  const p = await b.newPage();
  await p.goto(url, { waitUntil: 'load', timeout: 60000 });
  const items = await p.evaluate(() => {
    const t = e => (e.innerText || e.value || e.getAttribute('aria-label') || e.getAttribute('placeholder') || '').trim().replace(/\s+/g, ' ').slice(0, 40);
    const out = [];
    document.querySelectorAll('a[href]').forEach(a => { const h = a.getAttribute('href'); if (h && h !== '#') out.push('링크 ' + h); });
    document.querySelectorAll('button,input[type=submit],[role=button]').forEach(e => t(e) && out.push('버튼 ' + t(e)));
    document.querySelectorAll('input:not([type=hidden]):not([type=submit]),textarea,select').forEach(e => out.push('입력칸 ' + (e.name || e.id || e.type || e.tagName.toLowerCase())));
    document.querySelectorAll('form').forEach(f => out.push('폼 보내는 곳 ' + (f.getAttribute('action') || '(없음)')));
    document.querySelectorAll('h1,h2').forEach(h => t(h) && out.push(h.tagName.toLowerCase() + ' ' + t(h)));
    return [...new Set(out)];
  });
  await b.close();
  if (mode === 'before') { fs.writeFileSync(file, JSON.stringify(items, null, 1)); console.log(`저장: ${items.length}개 → ${file}`); return; }
  const before = JSON.parse(fs.readFileSync(file, 'utf8')), now = new Set(items);
  const gone = before.filter(x => !now.has(x));
  gone.forEach(x => console.log('[빠짐] ' + x));
  console.log(`\n결과: 이전 ${before.length}개 중 빠짐 ${gone.length}개 (제목 문구를 일부러 바꾼 것은 빠짐으로 나오니 눈으로 확인)`);
  process.exit(gone.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
