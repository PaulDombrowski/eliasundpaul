import fs from 'fs';
import path from 'path';

const loaderScript = fs.readFileSync(path.join(__dirname, '../public/site-loader.js'), 'utf8');
let originalObserver;
beforeEach(() => {
  jest.useFakeTimers();
  originalObserver = window.MutationObserver;
  window.MutationObserver = jest.fn(function () {
    this.observe = jest.fn();
    this.disconnect = jest.fn();
  });
  document.documentElement.classList.add('is-loading');
  document.body.innerHTML = '<div id="site-loader"><button hidden>Schon ansehen</button></div><div id="root"><section class="film-hero"><video></video><img class="hero-window-frame"/></section></div>';
  Object.defineProperty(document.querySelector('img'), 'complete', { value: true });
});
afterEach(() => {
  jest.clearAllTimers();
  jest.useRealTimers();
  window.MutationObserver = originalObserver;
  document.documentElement.classList.remove('is-loading');
  document.body.innerHTML = '';
});

test('loader waits for the entry video, then reveals the page', async () => {
  // Execute the same standalone script used before React and in archive pages.
  new Function(loaderScript)();
  await Promise.resolve();
  expect(document.documentElement).toHaveClass('is-loading');
  document.querySelector('video').dispatchEvent(new Event('canplay'));
  for (let i = 0; i < 6; i++) await Promise.resolve();
  expect(document.getElementById('site-loader')).toBeNull();
  expect(document.documentElement).not.toHaveClass('is-loading');
  document.querySelector('video').dispatchEvent(new Event('canplay'));
  expect(document.getElementById('site-loader')).toBeNull();
});

test('a stalled video cannot keep the page locked indefinitely', () => {
  new Function(loaderScript)();
  jest.advanceTimersByTime(7000);
  expect(document.querySelector('#site-loader button')).not.toHaveAttribute('hidden');
  jest.advanceTimersByTime(8000);
  expect(document.getElementById('site-loader')).toBeNull();
  expect(document.documentElement).not.toHaveClass('is-loading');
});
