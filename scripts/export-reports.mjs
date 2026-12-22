// Print the built static HTML, without a server or an authenticated browser profile.
import { readFileSync, writeFileSync, mkdtempSync, rmSync, readdirSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, extname } from 'node:path';
import { pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';

const chrome =
  process.env.CHROME_BIN ||
  (process.platform === 'darwin'
    ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
    : 'chromium');
const root = '.next/server/app/projects';
const temp = mkdtempSync(join(tmpdir(), 'ink-print-'));
const types = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml',
};
function asset(url) {
  const file = 'public' + url;
  return 'data:' + types[extname(file)] + ';base64,' + readFileSync(file).toString('base64');
}
mkdirSync('public/reports', { recursive: true });
try {
  for (const name of readdirSync(root).filter((f) => f.endsWith('.html'))) {
    const page = readFileSync(join(root, name), 'utf8');
    const slug = name.slice(0, -5);
    if (!page.includes('href="/reports/' + slug + '.pdf"')) continue;
    const styles = Array.from(
      page.matchAll(/<link rel="stylesheet" href="\/_next\/(static\/css\/[^"]+)"/g),
      (m) => readFileSync('.next/' + m[1], 'utf8'),
    )
      .join('\n')
      .replace(/url\(["']?(\/ink\/[^)"']+)["']?\)/g, (_, url) => 'url(' + asset(url) + ')');
    const body = page
      .slice(page.indexOf('<div class="classic"'), page.indexOf('</main>') + 7)
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, '')
      .replace(
        /<video[^>]*poster="([^"]+)"[\s\S]*?<\/video>/g,
        (_, poster) => '<img src="' + poster + '" alt="Demo still"/>',
      )
      .replace(/<img [^>]*>/g, (tag) => {
        const src = tag.match(/ src="([^"]+)"/)[1];
        const url = new URL(src, 'https://carlosrojas.me');
        return '<img alt="" src="' + asset(url.searchParams.get('url') || url.pathname) + '"/>';
      })
      .replaceAll(
        'href="/ink/fleetbus/bench.pdf"',
        'href="https://github.com/carlosdrojas/fleetbus/blob/main/hardware/fleetbus-bench/fleetbus-bench.pdf"',
      )
      .replaceAll(
        'href="/ink/fleetbus/can-tx.csv"',
        'href="https://raw.githubusercontent.com/carlosdrojas/fleetbus/main/docs/captures/2026-11-25-p3-a-tx-frame-25MSps.csv"',
      )
      .replaceAll(
        'href="/ink/fleetbus/adc.csv"',
        'href="https://raw.githubusercontent.com/carlosdrojas/fleetbus/main/docs/captures/2026-11-25-p4-adc-sweep-ad2.csv"',
      )
      .replaceAll('href="/', 'href="https://carlosrojas.me/');
    const html =
      '<!doctype html><html lang="en"><meta charset="utf-8"><title>' +
      page.match(/<title>(.*?)<\/title>/)[1] +
      '</title><style>' +
      styles +
      '</style><body>' +
      body +
      '</div></div></body></html>';
    const input = join(temp, name);
    writeFileSync(input, html);
    const output = resolve('public/reports/' + slug + '.pdf');
    execFileSync(
      chrome,
      [
        '--headless',
        '--disable-background-networking',
        '--disable-extensions',
        '--disable-gpu',
        '--user-data-dir=' + temp + '/profile',
        '--no-pdf-header-footer',
        '--print-to-pdf=' + output,
        pathToFileURL(input).href,
      ],
      { timeout: 30000, stdio: 'pipe' },
    );
    console.log(output);
  }
} finally {
  rmSync(temp, { recursive: true, force: true });
}
