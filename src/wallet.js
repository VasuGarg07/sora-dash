import { roster } from './player/roster.js';

const KEY = 'soraWallet';
const saved = JSON.parse(localStorage.getItem(KEY) || '{}');
const wallet = { coins: 0, owned: [roster[0].id], chosen: roster[0].id, cities: [], ...saved };
const save = () => localStorage.setItem(KEY, JSON.stringify(wallet));

export const balance = () => wallet.coins;
export const chosenIndex = () => Math.max(0, roster.findIndex(({ id }) => id === wallet.chosen));
export const isOwned = ({ id }) => wallet.owned.includes(id);

export function deposit(coins) {
  wallet.coins += coins;
  save();
}

export function choose({ id }) {
  wallet.chosen = id;
  save();
}

function pay(price) {
  if (wallet.coins < price) return false;
  wallet.coins -= price;
  return true;
}

export function unlock(runner) {
  if (!pay(runner.price)) return false;
  wallet.owned.push(runner.id);
  choose(runner);
  return true;
}

export const isOpen = ({ id, price }) => !price || wallet.cities.includes(id);

export function openCity({ id, price }) {
  if (!pay(price)) return false;
  wallet.cities.push(id);
  save();
  return true;
}
