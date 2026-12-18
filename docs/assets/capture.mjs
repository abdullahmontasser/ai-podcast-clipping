/** Capture real, unauthenticated product UI through a dedicated Chrome CDP session.
 * Requires Node 22+ and Chrome launched with --remote-debugging-port=9224.
 * Usage: node docs/assets/capture.mjs [http://localhost:3000] [http://localhost:9224]
 */
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const app = process.argv[2] ?? 'http://localhost:3000';
const debug = process.argv[3] ?? 'http://localhost:9224';
const target = await (await fetch(`${debug}/json/new?about:blank`, { method: 'PUT' })).json();
const socket = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  socket.addEventListener('open', resolve, { once: true });
  socket.addEventListener('error', reject, { once: true });
});
let id = 0;
const pending = new Map();
const errors = [];
socket.addEventListener('message', ({ data }) => {
  const message = JSON.parse(data);
  if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails.text);
  if (!message.id) return;
  const task = pending.get(message.id);
  if (!task) return;
  pending.delete(message.id);
  clearTimeout(task.timeout);
  message.error ? task.reject(new Error(JSON.stringify(message.error))) : task.resolve(message.result);
});
function call(method, params = {}) {
  return new Promise((resolve, reject) => {
    const requestId = ++id;
    const timeout = setTimeout(() => {
      pending.delete(requestId);
      reject(new Error(`CDP timed out: ${method}`));
    }, 45000);
    pending.set(requestId, { resolve, reject, timeout });
    socket.send(JSON.stringify({ id: requestId, method, params }));
  });
}
async function evaluate(expression) {
  const result = await call('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails));
  return result.result.value;
}
async function screenshot(name, clip) {
  await evaluate(`(() => {
    if (!document.querySelector('#readme-capture-chrome')) {
      const style = document.createElement('style');
      style.id = 'readme-capture-chrome';
      style.textContent = 'nextjs-portal { display: none !important; }';
      document.head.append(style);
    }
    return new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  })()`);
  const image = await call('Page.captureScreenshot', { format: 'webp', quality: 88, captureBeyondViewport: false, ...(clip ? { clip } : {}) });
  await writeFile(fileURLToPath(new URL(name, import.meta.url)), Buffer.from(image.data, 'base64'));
  console.log(`Captured ${name}`);
}
try {
  await call('Page.enable');
  await call('Runtime.enable');
  await call('Emulation.setDeviceMetricsOverride', { width: 1440, height: 940, deviceScaleFactor: 1, mobile: false });
  await call('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await call('Page.navigate', { url: app });
  await evaluate(`new Promise((resolve, reject) => {
    const started = performance.now();
    const check = () => {
      if (document.readyState === 'complete' && document.querySelector('.cut-hero')) {
        document.fonts.ready.then(() => Promise.all(Array.from(document.images).map(image => image.decode().catch(() => {})))).then(resolve);
      } else if (performance.now() - started > 30000) reject(new Error('Product page did not load'));
      else requestAnimationFrame(check);
    }; check();
  })`);
  await evaluate('window.scrollTo(0, 0); new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))');
  await evaluate("document.querySelectorAll('nextjs-portal').forEach(element => element.remove())");
  const heroHeight = await evaluate("Math.ceil(document.querySelector('.cut-hero').getBoundingClientRect().bottom)");
  await screenshot('product-home.webp', { x: 0, y: 0, width: 1440, height: heroHeight, scale: 1 });
  await evaluate(`document.querySelector('.story-chapters button:last-child').click(); new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))`);
  await evaluate(`window.scrollTo({top: document.querySelector('#demo').getBoundingClientRect().top + scrollY - 72, behavior: 'instant'}); new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))`);
  await screenshot('product-story.webp');
  console.log(JSON.stringify({ app, title: await evaluate('document.title'), viewport: '1440×940', reducedMotion: true, runtimeErrors: errors }));
} finally {
  socket.close();
  await fetch(`${debug}/json/close/${target.id}`);
}
