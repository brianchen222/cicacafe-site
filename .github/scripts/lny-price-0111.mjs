// 2027 春節禮盒「豐饒慶賀」：台北 2027-01-11 起，把頁面原始碼裡給 AI／搜尋引擎讀的價格
// （JSON-LD 結構化資料、meta 描述、與 JSON-LD 對應的 FAQ 文字）從「超早鳥 NT$1,280（至 1/10）」換成「早鳥 NT$1,480（至 1/25）」。
// 為什麼不用前端 JS：AI 爬蟲多半不跑 JS，只讀 HTML 原始碼，所以要直接改靜態檔。
//
// 由 .github/workflows/lny-price-switch.yml 在台北 1/11 00:05 自動執行並 commit＋push。
// 本機預覽：node .github/scripts/lny-price-0111.mjs --dry-run            （只印要換的地方，不寫檔）
//           node .github/scripts/lny-price-0111.mjs --dry-run --root <repo 根目錄>
//
// 規則：
//  - 每一處都是「精確字串＋應出現次數」，不用模糊比對。
//  - 冪等：已經換過的會顯示「已切換」並跳過，重跑不會重複改。
//  - 某一頁只要有一處對不上（被別的對話改過），那一頁整頁不動，其他頁照常切換，最後以失敗結束（GitHub 會寄信通知）。
//  - 有改到的頁面，JSON-LD dateModified、頁面上的「資訊更新／最後更新」日期、sitemap.xml 的 lastmod 一起改成 2027-01-11。
//  - 企業春節頁（corporate/）的 1,280 是「企業價 20–50 盒」，不是超早鳥，不動。llms.txt 寫的是兩段價格與日期，換檔後仍正確，不動。
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const DRY = args.includes('--dry-run');
const ri = args.indexOf('--root');
const ROOT = path.resolve(ri >= 0 ? args[ri + 1] : process.cwd());
const DAY = '2027-01-11';
const DAY_ZH = '2027 年 1 月 11 日';
const SITE = 'https://www.cicacafe.com.tw/';

const PAGES = [
  {
    file: 'gift/lunar-new-year/index.html',
    edits: [
      { label: 'meta description＋og:description', n: 2,
        from: '超早鳥價 NT$1,280（原價 NT$1,680）',
        to: '早鳥價 NT$1,480（原價 NT$1,680）' },
      { label: 'Product.description＋FAQ「豐饒慶賀過年禮盒裡有什麼？」（JSON-LD 與頁面文字）', n: 3,
        from: '原價 NT$1,680，超早鳥價 NT$1,280。',
        to: '原價 NT$1,680，早鳥價 NT$1,480（88 折，至 1/25 最後訂購日）。' },
      { label: 'FAQ「過年禮盒什麼時候買？」（JSON-LD 與頁面文字）', n: 2,
        from: '1/10 前下單享超早鳥價 NT$1,280（76 折），1/11–1/25 早鳥價 NT$1,480（88 折）；',
        to: '1/25 前下單享早鳥價 NT$1,480（88 折）；' },
      { label: 'FAQ「過年禮盒的價格大概是多少？」（JSON-LD 與頁面文字）', n: 2,
        from: '原價 NT$1,680；11/10–1/10 超早鳥價 NT$1,280（76 折），1/11–1/25 早鳥價 NT$1,480（88 折）。',
        to: '原價 NT$1,680；1/11–1/25 早鳥價 NT$1,480（88 折）。' },
      { label: 'Product.offers 拿掉「超早鳥價（76 折）NT$1,280・priceValidUntil 2027-01-10」那一筆，只留早鳥 NT$1,480・2027-01-25',
        op: 'removeObject', marker: '"name": "超早鳥價（76 折）"', keep: '"name": "早鳥價（88 折）"' },
    ],
    dates: [
      [/("dateModified"\s*:\s*")(\d{4}-\d{2}-\d{2})(")/g, 'iso'],
      [/(資訊更新：)(\d{4}-\d{2}-\d{2})()/g, 'iso'],
    ],
  },
  {
    file: 'guide/lunar-new-year-coffee-gift-box/index.html',
    edits: [
      { label: 'Article.mentions Product offers 價格', n: 1,
        from: '{"@type": "Offer", "price": "1280", "priceCurrency": "TWD"',
        to: '{"@type": "Offer", "price": "1480", "priceCurrency": "TWD", "priceValidUntil": "2027-01-25"' },
      { label: 'FAQ「有附香氛的過年咖啡禮盒嗎？」（JSON-LD 與頁面文字）', n: 2,
        from: '原價 NT$1,680，超早鳥價 NT$1,280 至 2027/1/10。',
        to: '原價 NT$1,680，早鳥價 NT$1,480 至 2027/1/25 最後訂購日。' },
    ],
    dates: [
      [/("dateModified"\s*:\s*")(\d{4}-\d{2}-\d{2})(")/g, 'iso'],
      [/(最後更新：)(\d{4} 年 \d{1,2} 月 \d{1,2} 日)()/g, 'zh'],
    ],
  },
  {
    file: 'guide/lunar-new-year-gift-guide/index.html',
    edits: [
      { label: 'Article.mentions Product offers 價格', n: 1,
        from: '{"@type": "Offer", "price": "1280", "priceCurrency": "TWD"',
        to: '{"@type": "Offer", "price": "1480", "priceCurrency": "TWD", "priceValidUntil": "2027-01-25"' },
      { label: 'FAQ「不吃甜、不吃肉的人過年要送什麼？」（JSON-LD 與頁面文字）', n: 2,
        from: '超早鳥 NT$1,280 至 2027/1/10。',
        to: '早鳥 NT$1,480 至 2027/1/25 最後訂購日。' },
    ],
    dates: [
      [/("dateModified"\s*:\s*")(\d{4}-\d{2}-\d{2})(")/g, 'iso'],
      [/(最後更新：)(\d{4} 年 \d{1,2} 月 \d{1,2} 日)()/g, 'zh'],
    ],
  },
];

// ---------- 小工具 ----------
const count = (s, x) => { let n = 0, i = -1; while ((i = s.indexOf(x, i + 1)) >= 0) n++; return n; };
const lineOf = (s, i) => s.slice(0, i).split('\n').length;
const clip = (t, w = 70) => (t.length > w ? t.slice(0, w) + '…' : t);
const zhToIso = (z) => { const m = z.match(/(\d{4}) 年 (\d{1,2}) 月 (\d{1,2}) 日/); return m ? `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}` : z; };
const ldBlocks = (s) => [...s.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1]);

// 找出包住 idx 的那個 JSON 物件 {...}（字串內容會略過），回傳 [起點, 終點+1]
function enclosingObject(s, idx) {
  let depth = 0, start = -1;
  for (let i = idx; i >= 0; i--) {
    const c = s[i];
    if (c === '}') depth++;
    else if (c === '{') { if (depth === 0) { start = i; break; } depth--; }
  }
  if (start < 0) throw new Error('找不到物件起點');
  let inStr = false, esc = false; depth = 0;
  for (let i = start; i < s.length; i++) {
    const c = s[i];
    if (inStr) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inStr = false; continue; }
    if (c === '"') inStr = true;
    else if (c === '{') depth++;
    else if (c === '}') { depth--; if (depth === 0) return [start, i + 1]; }
  }
  throw new Error('找不到物件終點');
}

// ---------- 主流程 ----------
const report = [];
let failed = 0;
const changedFiles = [];

for (const page of PAGES) {
  const p = path.join(ROOT, page.file);
  const rows = [];
  if (!fs.existsSync(p)) { failed++; report.push({ file: page.file, status: '失敗', rows: [['找不到檔案', '', '']] }); continue; }
  const orig = fs.readFileSync(p, 'utf8');
  let s = orig, bad = false, applied = 0;

  for (const e of page.edits) {
    if (e.op === 'removeObject') {
      const c = count(s, e.marker), k = count(s, e.keep);
      if (c === 0 && k >= 1) { rows.push(['已切換', e.label, '']); continue; }
      if (c !== 1 || k !== 1) { bad = true; rows.push(['對不上', e.label, `「${e.marker}」出現 ${c} 次（應 1）、「${e.keep}」出現 ${k} 次（應 1）`]); continue; }
      const mi = s.indexOf(e.marker);
      const [a, b] = enclosingObject(s, mi);
      let from = a, to = b;
      const after = s.slice(b).match(/^\s*,\s*/);
      if (after) to = b + after[0].length; // 後面還有物件：連同逗號一起拿掉
      else { const before = s.slice(0, a).match(/,\s*$/); if (before) from = a - before[0].length; }
      const removed = s.slice(a, b);
      rows.push(['將拿掉', e.label, `第 ${lineOf(s, a)}–${lineOf(s, b)} 行：${clip(removed.replace(/\s+/g, ' '), 160)}`]);
      s = s.slice(0, from) + s.slice(to);
      applied++;
      continue;
    }
    const c = count(s, e.from), d = count(s, e.to);
    if (c === 0 && d >= e.n) { rows.push(['已切換', e.label, '']); continue; }
    if (c !== e.n) { bad = true; rows.push(['對不上', e.label, `「${clip(e.from, 40)}」出現 ${c} 次（應 ${e.n} 次）`]); continue; }
    const lines = []; let i = -1; while ((i = s.indexOf(e.from, i + 1)) >= 0) lines.push(lineOf(s, i));
    rows.push(['將替換', e.label, `第 ${lines.join('、')} 行（${e.n} 處）\n      - ${e.from}\n      + ${e.to}`]);
    s = s.split(e.from).join(e.to);
    applied++;
  }

  if (bad) { failed++; report.push({ file: page.file, status: '失敗：整頁不動', rows }); continue; }
  if (!applied) { report.push({ file: page.file, status: '已是早鳥價，不用改', rows }); continue; }

  // 日期：只往後推，不會把較新的日期改回去
  for (const [re, kind] of page.dates) {
    s = s.replace(re, (m, pre, val, post) => {
      const iso = kind === 'zh' ? zhToIso(val) : val;
      if (iso >= DAY) return m;
      rows.push(['將更新', '日期', `${pre}${val}${post} → ${pre}${kind === 'zh' ? DAY_ZH : DAY}${post}`]);
      return pre + (kind === 'zh' ? DAY_ZH : DAY) + post;
    });
  }

  // 改完自檢：每個 JSON-LD 都要能 JSON.parse，且不得再出現超早鳥價格
  const errs = [];
  ldBlocks(s).forEach((b, k) => {
    let j; try { j = JSON.parse(b); } catch (err) { errs.push(`第 ${k + 1} 段 JSON-LD 解析失敗：${err.message}`); return; }
    const t = JSON.stringify(j);
    if (/超早鳥/.test(t)) errs.push(`第 ${k + 1} 段 JSON-LD 還有「超早鳥」`);
    if (/"price":"1280"/.test(t)) errs.push(`第 ${k + 1} 段 JSON-LD 還有 price 1280`);
    if (/"priceValidUntil":"2027-01-10"/.test(t)) errs.push(`第 ${k + 1} 段 JSON-LD 還有 priceValidUntil 2027-01-10`);
  });
  if (/<meta (?:name="description"|property="og:description") content="[^"]*超早鳥/.test(s)) errs.push('meta 描述還有「超早鳥」');
  if (errs.length) { failed++; errs.forEach((x) => rows.push(['自檢失敗', x, ''])); report.push({ file: page.file, status: '失敗：自檢沒過，整頁不動', rows }); continue; }

  if (!DRY) fs.writeFileSync(p, s);
  changedFiles.push(page.file);
  report.push({ file: page.file, status: DRY ? '預覽：會切換' : '已切換', rows });
}

// sitemap.xml：有改到的頁面 lastmod 改成 DAY
if (changedFiles.length) {
  const sp = path.join(ROOT, 'sitemap.xml');
  const rows = [];
  let s = fs.readFileSync(sp, 'utf8');
  for (const f of changedFiles) {
    const loc = SITE + f.replace(/index\.html$/, '');
    const re = new RegExp(`(<loc>${loc.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}</loc>\\s*<lastmod>)(\\d{4}-\\d{2}-\\d{2})(</lastmod>)`);
    const m = s.match(re);
    if (!m) { rows.push(['找不到', loc, '']); continue; }
    if (m[2] >= DAY) { rows.push(['不用改', loc, m[2]]); continue; }
    s = s.replace(re, (_, a, _b, c) => a + DAY + c);
    rows.push(['將更新', loc, `${m[2]} → ${DAY}`]);
  }
  if (!DRY) fs.writeFileSync(sp, s);
  report.push({ file: 'sitemap.xml', status: DRY ? '預覽' : '已更新', rows });
}

// ---------- 輸出 ----------
const out = [];
out.push(`春節禮盒 1/11 價格切換 ${DRY ? '【預覽，不寫檔】' : '【正式執行】'}　repo：${ROOT}`);
for (const r of report) {
  out.push(`\n■ ${r.file}　→ ${r.status}`);
  for (const [st, label, detail] of r.rows) out.push(`  [${st}] ${label}${detail ? '\n      ' + detail : ''}`);
}
out.push(`\n結果：${changedFiles.length} 頁${DRY ? '會' : '已'}切換，${failed} 頁失敗。`);
console.log(out.join('\n'));

if (process.env.GITHUB_STEP_SUMMARY) {
  const md = ['## 春節禮盒 1/11 價格切換' + (DRY ? '（預覽）' : ''), '', '| 檔案 | 結果 | 項目 |', '|---|---|---|'];
  for (const r of report) md.push(`| ${r.file} | ${r.status} | ${r.rows.map(([st, l]) => `[${st}] ${l}`).join('<br>').replace(/\|/g, '｜')} |`);
  md.push('', `${changedFiles.length} 頁${DRY ? '會' : '已'}切換，${failed} 頁失敗。`);
  fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, md.join('\n') + '\n');
}
// 用 exitCode 而非 process.exit()：輸出接到管線（GitHub Actions 的 log）時，process.exit() 可能把還沒寫完的輸出截掉
process.exitCode = failed ? 1 : 0;
