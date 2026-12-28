import { learnLettering } from '../art/lettering.js';
import { scans } from '../art/surfaces.js';

const cards = import.meta.glob('./*/city.js', { eager: true, import: 'default' });
const builders = import.meta.glob('./*/index.js', { import: 'default' });
const asked = new URLSearchParams(location.search).get('city');
const KEY = 'soraCity';
const loaded = new Map();

export const cities = Object.entries(cards)
  .map(([path, card]) => ({ ...card, id: path.split('/')[1] }))
  .filter(({ draft, id }) => !draft || id === asked)
  .sort((a, b) => a.order - b.order);

const indexOf = (id) => cities.findIndex((city) => city.id === id);
export const chosenCity = () => Math.max(0, indexOf(asked) >= 0 ? indexOf(asked) : indexOf(localStorage.getItem(KEY)));
export const rememberCity = ({ id }) => localStorage.setItem(KEY, id);

async function build({ id, name }) {
  const stage = await builders[`./${id}/index.js`]();
  await Promise.all([learnLettering(stage.lettering), ...scans]);
  return { name: name.toUpperCase(), ...stage };
}

export function loadCity(city) {
  if (!loaded.has(city.id)) loaded.set(city.id, build(city));
  return loaded.get(city.id);
}
