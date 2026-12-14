// Inject a prototype stylesheet into the live draft page and save a full-page screenshot to /tmp/<theme>-full.png.
// Needs `npm run dev` and Chrome started with --headless=new --remote-debugging-port=9333. Usage: node design/preview-theme.mjs comic-clean
import fs from 'node:fs';
const targets = await (await fetch('http://127.0.0.1:9333/json/list')).json();
const ws = new WebSocket(targets.find(t => t.type === 'page').webSocketDebuggerUrl);
await new Promise(r => ws.addEventListener('open', r, { once: true }));
let id = 0; const pending = new Map();
ws.addEventListener('message', e => { const m = JSON.parse(e.data); if (pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } });
const send = (method, params = {}) => new Promise(r => { const k = ++id; pending.set(k, r); ws.send(JSON.stringify({ id: k, method, params })); });
const ev = async expression => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result.result?.value;
const sleep = ms => new Promise(r => setTimeout(r, ms));
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
for (const theme of (process.argv[2] ?? 'comic-clean').split(',')) {
  await send('Page.navigate', { url: 'http://127.0.0.1:4173/draft.html' }); await sleep(2500);
  await ev(`localStorage.clear(); localStorage.setItem('x','1'); true`);
  await send('Page.reload'); await sleep(3000);
  const css = fs.readFileSync(new URL(`./${theme}.css`, import.meta.url), 'utf8');
  await ev(`(async () => {
    const style = document.createElement('style'); style.textContent = ${JSON.stringify(css)}; document.head.append(style);
    const wait = ms => new Promise(r => setTimeout(r, ms));
    document.querySelector('[data-phase="1"]').click(); await wait(80);
    [...document.querySelectorAll('[data-card]:not(:disabled)')][3].click(); await wait(80);
    document.querySelector('[data-phase="2"]').click(); await wait(80);
    [...document.querySelectorAll('[data-card]:not(:disabled)')][12].click(); await wait(80);
    for (const img of document.querySelectorAll('img')) img.loading = 'eager';
    await document.fonts.ready; await wait(2500); window.scrollTo(0, 0); return true; })()`);
  const { result } = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true });
  fs.writeFileSync(`/tmp/${theme}-full.png`, Buffer.from(result.data, 'base64'));
}
ws.close();
