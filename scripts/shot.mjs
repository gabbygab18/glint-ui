// Headless Chrome screenshot + console capture over CDP.
// usage: node scripts/shot.mjs <url> <out.png|out.webp> [width=1280] [height=800] [waitMs=2500] [mouseX,mouseY]
// Prints console errors / exceptions (or "(no console errors)"). Exit code 2 if any.
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const [url, out, w = "1280", h = "800", wait = "2500", mouse] = process.argv.slice(2);
if (!url || !out) {
  console.error("usage: node scripts/shot.mjs <url> <out> [w] [h] [waitMs] [x,y]");
  process.exit(1);
}

const candidates = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/usr/bin/google-chrome",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
].filter(Boolean);
const bin = candidates.find((p) => existsSync(p));
const profile = mkdtempSync(path.join(tmpdir(), "shot-"));
const chrome = spawn(bin, [
  "--headless=new",
  // Port 0: Chrome picks a free port and writes it to DevToolsActivePort, so parallel runs never collide.
  "--remote-debugging-port=0",
  `--user-data-dir=${profile}`,
  `--window-size=${w},${h}`,
  "--hide-scrollbars",
  "--enable-unsafe-swiftshader",
  "about:blank",
]);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const done = (code) => {
  chrome.kill();
  setTimeout(() => {
    try {
      rmSync(profile, { recursive: true, force: true });
    } catch {}
    process.exit(code);
  }, 300);
};

let targets;
let port;
for (let i = 0; i < 60 && !targets; i++) {
  try {
    port ??= readFileSync(path.join(profile, "DevToolsActivePort"), "utf8").split(/\r?\n/)[0].trim();
    targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
  } catch {
    await sleep(250);
  }
}
const page = targets?.find((t) => t.type === "page");
if (!page) {
  console.error("could not start chrome");
  chrome.kill();
  process.exit(1);
}
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0;
const pending = new Map();
const errors = [];
ws.onmessage = (m) => {
  const d = JSON.parse(m.data);
  if (d.id && pending.has(d.id)) {
    pending.get(d.id)(d.result ?? d.error);
    pending.delete(d.id);
  }
  if (d.method === "Runtime.consoleAPICalled" && (d.params.type === "error" || d.params.type === "assert"))
    errors.push(`console.error: ${d.params.args.map((a) => a.value ?? a.description).join(" ")}`);
  if (d.method === "Runtime.exceptionThrown")
    errors.push(`exception: ${d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text}`);
};
const send = (method, params = {}) =>
  new Promise((r) => {
    const i = ++id;
    pending.set(i, r);
    ws.send(JSON.stringify({ id: i, method, params }));
  });

await send("Runtime.enable");
await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: +w, height: +h, deviceScaleFactor: 1, mobile: +w < 600 });
// SCHEME=light|dark emulates the OS color scheme (the site theme follows it by default).
if (process.env.SCHEME)
  await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: process.env.SCHEME }] });
// CSS="<rules>" injects a stylesheet before the page paints (e.g. to switch an effect off and compare).
if (process.env.CSS)
  await send("Page.addScriptToEvaluateOnNewDocument", {
    source: `document.addEventListener("DOMContentLoaded",()=>{});(function(){const s=document.createElement("style");s.textContent=${JSON.stringify(process.env.CSS)};(document.head||document.documentElement).appendChild(s)})()`,
  });
// SLOW=1 simulates a slow 3G connection (e.g. to see loading skeletons).
if (process.env.SLOW) {
  await send("Network.enable");
  await send("Network.emulateNetworkConditions", { offline: false, latency: 400, downloadThroughput: 50_000, uploadThroughput: 20_000 });
}
// CPU=4 slows the CPU down 4x, to feel what a mid-range laptop or phone sees.
if (process.env.CPU) await send("Emulation.setCPUThrottlingRate", { rate: +process.env.CPU });
// INIT_JS="<code>" runs before any page script (e.g. to stub fetch with sample data).
if (process.env.INIT_JS) await send("Page.addScriptToEvaluateOnNewDocument", { source: process.env.INIT_JS });
// NOJS=1 loads the page with JavaScript off, to see what the server HTML alone costs.
if (process.env.NOJS) await send("Emulation.setScriptExecutionDisabled", { value: true });
await send("Page.navigate", { url });
await sleep(+wait);
if (mouse) {
  const [x, y] = mouse.split(",").map(Number);
  for (let k = 0; k <= 12; k++) {
    await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: x - 60 + k * 10, y: y - 20 + k * 3 });
    await sleep(25);
  }
  await sleep(500);
}
// RESIZE=w,h resizes the viewport after load, to test live window resizing.
if (process.env.RESIZE) {
  const [rw, rh] = process.env.RESIZE.split(",").map(Number);
  await send("Emulation.setDeviceMetricsOverride", { width: rw, height: rh, deviceScaleFactor: 1, mobile: rw < 600 });
  await sleep(1500);
}
// EVAL=<js expression> runs in the page and prints the result (e.g. to find overflowing elements).
if (process.env.EVAL) {
  const r = await send("Runtime.evaluate", { expression: process.env.EVAL, returnByValue: true, awaitPromise: true });
  console.log(JSON.stringify(r.result?.value ?? r.exceptionDetails?.text ?? r, null, 1));
}
// DRAG=x1,y1,x2,y2 presses at the first point, flicks to the second and lets go (e.g. to throw something).
if (process.env.DRAG) {
  const [x1, y1, x2, y2] = process.env.DRAG.split(",").map(Number);
  await send("Input.dispatchMouseEvent", { type: "mousePressed", x: x1, y: y1, button: "left", clickCount: 1 });
  for (let k = 1; k <= 6; k++) {
    await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: x1 + ((x2 - x1) * k) / 6, y: y1 + ((y2 - y1) * k) / 6, button: "left", buttons: 1 });
    await sleep(12);
  }
  await send("Input.dispatchMouseEvent", { type: "mouseReleased", x: x2, y: y2, button: "left", clickCount: 1 });
  await sleep(150);
}
// CLICK=x,y clicks once before the screenshot (e.g. to open a popover).
if (process.env.CLICK) {
  const [x, y] = process.env.CLICK.split(",").map(Number);
  await send("Input.dispatchMouseEvent", { type: "mousePressed", x, y, button: "left", clickCount: 1 });
  await send("Input.dispatchMouseEvent", { type: "mouseReleased", x, y, button: "left", clickCount: 1 });
  await sleep(900);
}
// Hide the Next.js dev-mode badge so captures from `next dev` match production.
await send("Runtime.evaluate", { expression: 'document.querySelectorAll("nextjs-portal").forEach((e) => e.remove())' });
const format = out.endsWith(".webp") ? "webp" : "png";
const shot = await send("Page.captureScreenshot", { format, quality: format === "webp" ? 80 : undefined });
writeFileSync(out, Buffer.from(shot.data, "base64"));
console.log(errors.length ? errors.join("\n") : "(no console errors)");
ws.close();
done(errors.length ? 2 : 0);
