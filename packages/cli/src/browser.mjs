import { execFile } from 'node:child_process';
import { accessSync, constants } from 'node:fs';
import { promisify } from 'node:util';
import { delimiter, join as joinPath } from 'node:path';

const execFileAsync = promisify(execFile);

const CANDIDATES = [
  'google-chrome',
  'google-chrome-stable',
  'chromium',
  'chromium-browser',
  'microsoft-edge',
  'brave-browser',
];

function executable(path) {
  try {
    accessSync(path, constants.X_OK);
    return path;
  } catch {
    return null;
  }
}

export function findBrowser(candidates = CANDIDATES, path = process.env.PATH || '', { env = process.env, platform = process.platform } = {}) {
  if (env.CHROME_PATH && executable(env.CHROME_PATH)) return env.CHROME_PATH;
  const standard = [];
  if (platform === 'darwin') {
    for (const app of ['Google Chrome', 'Microsoft Edge', 'Brave Browser', 'Chromium']) {
      standard.push(`/Applications/${app}.app/Contents/MacOS/${app}`);
    }
  } else if (platform === 'win32') {
    const roots = [env.PROGRAMFILES, env['PROGRAMFILES(X86)'], env.LOCALAPPDATA].filter(Boolean);
    for (const root of roots) {
      standard.push(
        joinPath(root, 'Google', 'Chrome', 'Application', 'chrome.exe'),
        joinPath(root, 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
        joinPath(root, 'BraveSoftware', 'Brave-Browser', 'Application', 'brave.exe'),
        joinPath(root, 'Chromium', 'Application', 'chrome.exe'),
      );
    }
  }
  for (const candidate of standard) if (executable(candidate)) return candidate;
  for (const name of candidates) {
    for (const dir of path.split(delimiter)) {
      if (!dir) continue;
      const full = joinPath(dir, name);
      if (executable(full)) return full;
    }
  }
  return null;
}

// The pipe-based DevTools transport below adapts the approach used by the
// MIT-licensed claude-unwrapped project, without a Puppeteer dependency.
export async function launch(executable) {
  const { spawn } = await import('node:child_process');
  const { mkdtempSync, rmSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const { join } = await import('node:path');
  const profile = mkdtempSync(join(tmpdir(), 'agent-unwrapped-browser-'));
  const proc = spawn(executable, [
    // The profile is temporary, so Chrome must not ask for the user's macOS keychain.
    '--use-mock-keychain',
    '--headless=new', '--remote-debugging-pipe', '--no-first-run', '--no-default-browser-check',
    '--hide-scrollbars', '--mute-audio', '--force-color-profile=srgb', '--disable-gpu',
    `--user-data-dir=${profile}`, 'about:blank',
  ], { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'], windowsHide: true });
  const out = proc.stdio[3];
  const inp = proc.stdio[4];
  let id = 0;
  let buffer = '';
  const pending = new Map();
  const listeners = new Map();
  inp.setEncoding('utf8');
  inp.on('data', (chunk) => {
    buffer += chunk;
    let index;
    while ((index = buffer.indexOf('\0')) >= 0) {
      const msg = JSON.parse(buffer.slice(0, index));
      buffer = buffer.slice(index + 1);
      if (msg.id && pending.has(msg.id)) {
        const waiter = pending.get(msg.id);
        pending.delete(msg.id);
        msg.error ? waiter.reject(new Error(msg.error.message)) : waiter.resolve(msg.result);
      } else if (msg.method) {
        for (const fn of listeners.get(msg.method) || []) fn(msg.params, msg.sessionId);
      }
    }
  });
  const exited = new Promise((resolve) => proc.once('exit', resolve));
  const rejectPending = (error) => {
    for (const waiter of pending.values()) waiter.reject(error);
    pending.clear();
  };
  proc.once('exit', (code, signal) => rejectPending(new Error(`browser exited before replying (${signal || code})`)));
  proc.once('error', rejectPending);
  out.on('error', rejectPending);
  inp.on('error', rejectPending);
  const send = (method, params = {}, sessionId) => new Promise((resolvePromise, rejectPromise) => {
    const msg = { id: ++id, method, params };
    if (sessionId) msg.sessionId = sessionId;
    const timer = setTimeout(() => {
      if (pending.delete(msg.id)) rejectPromise(new Error(`browser timed out during ${method}`));
    }, 15000);
    pending.set(msg.id, {
      resolve: (value) => { clearTimeout(timer); resolvePromise(value); },
      reject: (error) => { clearTimeout(timer); rejectPromise(error); },
    });
    try {
      out.write(JSON.stringify(msg) + '\0', (error) => {
        if (error && pending.delete(msg.id)) {
          clearTimeout(timer);
          rejectPromise(error);
        }
      });
    } catch (error) {
      if (pending.delete(msg.id)) {
        clearTimeout(timer);
        rejectPromise(error);
      }
    }
  });
  const on = (method, fn) => {
    if (!listeners.has(method)) listeners.set(method, []);
    listeners.get(method).push(fn);
  };
  async function newPage(width, height, scale = 1) {
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    const sendSession = (method, params) => send(method, params, sessionId);
    await sendSession('Page.enable');
    await sendSession('Runtime.enable');
    await sendSession('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: scale, mobile: false });
    const page = {
      async goto(url) {
        const loaded = new Promise((resolve) => on('Page.loadEventFired', (_, sid) => sid === sessionId && resolve()));
        await sendSession('Page.navigate', { url });
        await loaded;
        await page.eval('document.fonts ? document.fonts.ready.then(() => true) : true');
      },
      async eval(expression) {
        const result = await sendSession('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
        if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
        return result.result.value;
      },
      async screenshot() {
        const { data } = await sendSession('Page.captureScreenshot', { format: 'png' });
        return Buffer.from(data, 'base64');
      },
      async close() { await send('Target.closeTarget', { targetId }).catch(() => {}); },
    };
    return page;
  }
  async function close() {
    try { await Promise.race([send('Browser.close'), new Promise((resolve) => setTimeout(resolve, 2000))]); } catch {}
    if (proc.exitCode == null) proc.kill();
    await Promise.race([exited, new Promise((resolve) => setTimeout(resolve, 2000))]);
    try { rmSync(profile, { recursive: true, force: true }); } catch {}
  }
  return { newPage, close };
}

export async function captureScreenshot(browser, url, output, { width = 1080, height = 1350, scale = 1 } = {}) {
  const { writeFileSync } = await import('node:fs');
  const session = await launch(browser);
  try {
    const page = await session.newPage(width, height, scale);
    await page.goto(url);
    await new Promise((resolve) => setTimeout(resolve, 250));
    writeFileSync(output, await page.screenshot());
    await page.close();
    return output;
  } finally {
    await session.close();
  }
}

export async function screenshotFile(browser, url, output, { width = 1080, height = 1350, timeout = 15000 } = {}) {
  const args = [
    '--headless=new',
    '--use-mock-keychain',
    '--disable-gpu',
    '--hide-scrollbars',
    '--mute-audio',
    '--no-first-run',
    '--no-default-browser-check',
    '--force-color-profile=srgb',
    '--virtual-time-budget=2500',
    `--window-size=${width},${height}`,
    `--screenshot=${output}`,
    url,
  ];
  if (process.getuid && process.getuid() === 0) args.unshift('--no-sandbox');
  try {
    return await captureScreenshot(browser, url, output, { width, height });
  } catch {
    await execFileAsync(browser, args, { timeout, maxBuffer: 1024 * 1024 });
    return output;
  }
}
