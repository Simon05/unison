// Finds Chrome, Chromium or Edge on macOS, Windows and Linux. CHROME_PATH wins when it is set.
import { existsSync } from 'node:fs';
import { delimiter, join } from 'node:path';

export function findChrome() {
  const { CHROME_PATH, PROGRAMFILES, LOCALAPPDATA, PATH = '' } = process.env;
  const win = [PROGRAMFILES, process.env['PROGRAMFILES(X86)'], LOCALAPPDATA].filter(Boolean).flatMap((d) => [join(d, 'Google/Chrome/Application/chrome.exe'), join(d, 'Microsoft/Edge/Application/msedge.exe')]);
  const mac = ['Google Chrome', 'Chromium', 'Microsoft Edge'].map((n) => `/Applications/${n}.app/Contents/MacOS/${n}`);
  const linux = PATH.split(delimiter).filter(Boolean).flatMap((d) => ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser'].map((n) => join(d, n)));
  const places = { win32: win, darwin: mac }[process.platform] ?? linux;
  return [CHROME_PATH, ...places].find((p) => p && existsSync(p)) ?? null;
}
