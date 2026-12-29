import { registerSW } from 'virtual:pwa-register';
import { onButton } from './ui/hud.js';

const GAME_FILES = /\/(avatars|materials|sky|splash)\/|\.woff2$/;

async function keepLoadedFiles() {
  const worker = navigator.serviceWorker;
  if (!worker.controller) await new Promise((resolve) => worker.addEventListener('controllerchange', resolve, { once: true }));
  const loaded = performance.getEntriesByType('resource').map(({ name }) => name).filter((name) => GAME_FILES.test(name));
  for (const url of new Set(loaded)) if (!(await caches.match(url, { ignoreVary: true }))) await fetch(url).catch(() => {});
}

export function setUpApp() {
  const button = document.getElementById('install');
  let offer;
  addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    offer = event;
    button.hidden = false;
  });
  addEventListener('appinstalled', () => (button.hidden = true));
  onButton('install', () => {
    button.hidden = true;
    offer.prompt();
  });
  registerSW();
}

export function saveForOffline() {
  if ('serviceWorker' in navigator && import.meta.env.PROD) keepLoadedFiles();
}
