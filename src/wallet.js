import { roster } from './player/roster.js';

const KEY = 'soraWallet';
const saved = JSON.parse(localStorage.getItem(KEY) || '{}');
const wallet = { coins: 0, owned: [roster[0].id], chosen: roster[0].id, ...saved };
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

export function unlock(runner) {
  if (wallet.coins < runner.price) return false;
  wallet.coins -= runner.price;
  wallet.owned.push(runner.id);
  choose(runner);
  return true;
}
