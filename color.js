// 색 조합 점검. 사용법: node color.js FBEFC8 F0876E 1F4D3A
// 어떤 색끼리 글자로 쓸 수 있는지, 바탕에서 만든 보조색, 버튼 글자색을 알려 준다.
const hexes = process.argv.slice(2).map(h => h.replace('#', '').toUpperCase());
if (hexes.length < 2 || hexes.some(h => !/^[0-9A-F]{6}$/.test(h))) { console.error('사용법: node color.js 색1 색2 [색3 ...]  예) node color.js FBEFC8 1F4D3A'); process.exit(2); }

const rgb = h => [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16));
const toHex = c => c.map(v => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')).join('').toUpperCase();
const lin = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
const Y = h => { const [r, g, b] = rgb(h).map(lin); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const CR = (a, b) => { const x = Y(a), y = Y(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const mix = (a, b, t) => toHex(rgb(a).map((v, i) => v + (rgb(b)[i] - v) * t));
const sat = h => { const c = rgb(h), a = Math.max(...c); return a ? (a - Math.min(...c)) / a : 0; };
const use = v => v >= 7 ? '본문 글자 아주 좋음' : v >= 4.5 ? '본문 글자 가능' : v >= 3 ? '큰 제목만 가능' : '글자 금지, 면적·장식만';

const byLight = [...hexes].sort((a, b) => Y(b) - Y(a));
const light = byLight[0], dark = byLight[byLight.length - 1];
const bestBg = CR(light, dark) >= 4.5 ? (Y(light) > 0.5 ? light : dark) : light;
const text = byLight.reduce((best, h) => CR(h, bestBg) > CR(best, bestBg) ? h : best, byLight[0]);
const accent = [...hexes].filter(h => h !== bestBg && h !== text).sort((a, b) => sat(b) - sat(a))[0];

console.log('색끼리 대비');
for (let i = 0; i < hexes.length; i++) for (let j = i + 1; j < hexes.length; j++) { const v = CR(hexes[i], hexes[j]); console.log(`  #${hexes[i]} + #${hexes[j]}  ${v.toFixed(2)}:1  ${use(v)}`); }

console.log('\n추천 역할');
console.log(`  바탕 #${bestBg}`);
console.log(`  글자 #${text}  (${CR(text, bestBg).toFixed(2)}:1 ${use(CR(text, bestBg))})`);
if (CR(text, bestBg) < 4.5) console.log('  [문제] 이 조합에는 본문으로 쓸 글자색이 없습니다. 흰색·숯색 글자를 더하거나 다른 조합을 고르세요.');
const btn = accent || text;
const onBtn = ['FFFFFF', text, bestBg, '111111'].reduce((b, h) => CR(h, btn) > CR(b, btn) ? h : b);
if (accent) console.log(`  포인트 #${accent}  (바탕 대비 ${CR(accent, bestBg).toFixed(2)}:1 ${CR(accent, bestBg) >= 3 ? '버튼 면으로 가능' : '[주의] 바탕에서 버튼이 잘 안 보임'})`);
console.log(`  버튼 #${btn} 위 글자 #${onBtn}  (${CR(onBtn, btn).toFixed(2)}:1 ${CR(onBtn, btn) >= 4.5 ? '가능' : '[문제] 버튼 글자가 안 읽힘'})`);
const toward = Y(bestBg) > 0.5 ? text : 'FFFFFF';
const muted = [0.75, 0.8, 0.85, 0.9, 1].map(t => mix(bestBg, text, t)).find(c => CR(c, bestBg) >= 4.5);
console.log(`  보조 바탕 #${mix(bestBg, toward, 0.05)} / 구분선 #${mix(bestBg, toward, 0.15)}` + (muted ? ` / 흐린 글자 #${muted}` : ''));
