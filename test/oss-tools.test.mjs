import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { JSDOM } = require('jsdom');

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const SHARED_JS = fs.readFileSync(path.join(ROOT, 'assets/tool-shared.js'), 'utf8');

const TOOLS = [
  { slug: 'hk-macau-decision-guide', id: 'l02' },
  { slug: 'midnight-surcharge-calculator', id: 'k10' },
  { slug: 'mpv-seat-luggage-configurator', id: 'h03' },
  { slug: 'flight-delay-pickup-planner', id: 'i08' },
  { slug: 'red-eye-flight-true-cost', id: 'c04' },
  { slug: 'post-checkout-luggage-planner', id: 'm01' },
  { slug: 'gba-airport-swap-calculator', id: 'c05' },
  { slug: 'hk-disneyland-after-fireworks', id: 'b01' },
  { slug: 'hk-macau-bag-lift-counter', id: 'd04' },
  { slug: 'ferry-vs-golden-bus-vs-car', id: 'd01' },
  { slug: 'look-alike-venue-pin-cards', id: 'k08' }
];

test('1. Gallery index.html renders all 11 tools and switches EN / 繁中 / 简中 (including locale-aware backlinks)', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const dom = new JSDOM(html, { url: 'https://mayline-web.github.io/hk-macau-travel-tools/', runScripts: 'dangerously' });
  const doc = dom.window.document;
  assert.equal(doc.querySelectorAll('#oss-grid a.card').length, 11);
  doc.querySelector('button[data-lang="zh-HK"]').click();
  assert.ok(doc.querySelector('#oss-guides-pills a').getAttribute('href').startsWith('https://mayline.com.hk/hk-macau-travel-tools'));
  doc.querySelector('button[data-lang="zh-CN"]').click();
  assert.ok(doc.getElementById('oss-title').textContent.includes('香港及澳门'));
  assert.ok(doc.querySelector('#oss-guides-pills a').getAttribute('href').startsWith('https://mayline.com.hk/zh-cn/hk-macau-travel-tools'));
  assert.equal(dom.window.dataLayer, undefined);
});

test('2. All 11 standalone OSS tool pages mount cleanly, switch 3 languages, localize footer links, emit zero telemetry, and link cleanly to mayline.com.hk', () => {
  for (const item of TOOLS) {
    const pagePath = path.join(ROOT, 'tools', item.slug, 'index.html');
    const html = fs.readFileSync(pagePath, 'utf8');
    assert.ok(html.includes('window.ML_OSS_MODE = true'), `${item.slug} must enable window.ML_OSS_MODE`);

    // Strip external <script src=...> and execute local scripts directly in JSDOM
    const stripped = html.replace(/<script\s+src="[^"]+"[^>]*><\/script>/g, '');
    const dom = new JSDOM(stripped, {
      url: `https://mayline-web.github.io/hk-macau-travel-tools/tools/${item.slug}/`,
      runScripts: 'dangerously'
    });
    const errors = [];
    dom.window.addEventListener('error', (ev) => errors.push(ev.error || ev.message));
    dom.window.eval(SHARED_JS);
    dom.window.eval(fs.readFileSync(path.join(ROOT, `assets/tool-${item.id}.js`), 'utf8'));
    dom.window.document.dispatchEvent(new dom.window.Event('DOMContentLoaded', { bubbles: true }));

    assert.equal(errors.length, 0, `${item.slug} errors: ${errors.join('; ')}`);
    const mount = dom.window.document.getElementById(`ml-tool-${item.id}`);
    assert.ok(mount && mount.querySelector('.mlt-shell'), `${item.slug} failed to render .mlt-shell`);

    // Verify footer has 2 distinct links
    const footLinks0 = [...dom.window.document.querySelectorAll('.oss-guide-foot a')];
    assert.equal(footLinks0.length, 2, `${item.slug} footer must have 2 links`);
    assert.notEqual(footLinks0[0].getAttribute('href'), footLinks0[1].getAttribute('href'), `${item.slug} footer must not repeat the same URL`);

    const langBtns = mount.querySelectorAll('button[data-mlt-lang]');
    assert.equal(langBtns.length, 3, `${item.slug} must expose 3 language buttons (EN/繁中/简中)`);
    mount.querySelector('button[data-mlt-lang="zh-HK"]').click();
    assert.ok(!footLinks0[0].getAttribute('href').includes('/en/') && !footLinks0[0].getAttribute('href').includes('/zh-cn/'), `${item.slug} zh-HK footer link should point to root zh-HK URL`);
    mount.querySelector('button[data-mlt-lang="zh-CN"]').click();
    assert.ok(footLinks0[0].getAttribute('href').includes('https://mayline.com.hk/zh-cn/'), `${item.slug} zh-CN footer link should point to /zh-cn/ URL`);

    const bookLinks = mount.querySelectorAll('a[href*="/book?"]');
    assert.ok(bookLinks.length >= 1, `${item.slug} must render optional Mayline booking link`);
    const href = bookLinks[0].getAttribute('href');
    assert.ok(href.startsWith('https://mayline.com.hk/zh-cn/book?'), `${item.slug} unexpected href: ${href}`);
    assert.ok(href.includes('utm_source=github_oss'), `${item.slug} missing utm_source=github_oss`);

    bookLinks[0].addEventListener('click', (e) => e.preventDefault());
    bookLinks[0].dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true, cancelable: true }));
    assert.equal(dom.window.dataLayer, undefined, `${item.slug} must NEVER create or push window.dataLayer`);
  }
});
