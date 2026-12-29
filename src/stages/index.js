import { learnLettering } from '../art/lettering.js';
import { isOpen } from '../wallet.js';
import { scans } from '../art/surfaces.js';

const cards = import.meta.glob('./*/city.js', { eager: true, import: 'default' });
const builders = import.meta.glob('./*/index.js', { import: 'default' });
const asked = new URLSearchParams(location.search).get('city');
const KEY = 'soraCity';
const prices = { okinawa: 500, hokkaido: 1000, shirakawa: 2000, kyoto: 3000 };
const testing = (id) => import.meta.env.DEV && id === asked;
const loaded = new Map();

export const cities = Object.entries(cards)
  .map(([path, card]) => ({ ...card, id: path.split('/')[1] }))
  .map((city) => ({ ...city, price: testing(city.id) ? 0 : prices[city.id] ?? 0 }))
  .filter(({ draft, id }) => !draft || id === asked)
  .sort((a, b) => a.order - b.order);

const indexOf = (id) => cities.findIndex((city) => city.id === id && isOpen(city));
export const chosenCity = () => Math.max(0, indexOf(asked), indexOf(asked) < 0 ? indexOf(localStorage.getItem(KEY)) : 0);
export function rememberCity({ id }) {
  localStorage.setItem(KEY, id);
  fetch(`/splash/${id}.webp`).catch(() => {});
}

async function build({ id, name }) {
  const stage = await builders[`./${id}/index.js`]();
  await Promise.all([learnLettering(stage.lettering), ...scans]);
  return { name: name.toUpperCase(), ...stage };
}

export function loadCity(city) {
  if (!loaded.has(city.id)) loaded.set(city.id, build(city));
  return loaded.get(city.id);
}
