import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import {BRAND_ASSETS} from './data/siteData';
import './index.css';

const FONT_SAMPLE =
  'RemoteLab АБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯабвгдеёжзийклмнопрстуфхцчшщъыьэюя0123456789';

const FONT_SPECS = [
  '800 48px "Manrope"',
  '700 24px "Manrope"',
  '600 16px "Manrope"',
  '400 16px "IBM Plex Sans"',
  '500 16px "IBM Plex Sans"',
  '600 16px "IBM Plex Sans"',
  '500 14px "JetBrains Mono"',
];

function preloadImage(src: string): Promise<void> {
  return new Promise((resolve) => {
    const img = new Image();
    img.src = src;
    if (img.complete) {
      resolve();
      return;
    }
    const done = () => resolve();
    img.addEventListener('load', () => {
      if (typeof img.decode === 'function') {
        img.decode().then(done, done);
      } else {
        done();
      }
    }, {once: true});
    img.addEventListener('error', done, {once: true});
  });
}

async function waitForAssets(): Promise<void> {
  const tasks: Promise<unknown>[] = [
    preloadImage(BRAND_ASSETS.rlLogo),
    preloadImage(BRAND_ASSETS.rlEdgeLogo),
  ];

  if (typeof document !== 'undefined' && document.fonts) {
    for (const spec of FONT_SPECS) {
      tasks.push(document.fonts.load(spec, FONT_SAMPLE).catch(() => undefined));
    }
    tasks.push(document.fonts.ready.catch(() => undefined));
  }

  const timeout = new Promise<void>((resolve) => {
    window.setTimeout(resolve, 2500);
  });

  await Promise.race([Promise.allSettled(tasks), timeout]);
}

const rootEl = document.getElementById('root')!;

waitForAssets().finally(() => {
  createRoot(rootEl).render(<App />);
});
