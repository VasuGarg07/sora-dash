import { pick } from '../art/random.js';

export function grow(axiom, rules, generations) {
  let text = axiom;
  for (let i = 0; i < generations; i++)
    text = [...text].map((symbol) => (rules[symbol] ? pick(rules[symbol]) : symbol)).join('');
  return text;
}

export function layOut(axiom, rules, lengths, total) {
  const items = [];
  let queue = [axiom], at = 0;
  while (queue.length && at < total) {
    const symbol = queue.shift();
    if (rules[symbol]) queue = [...pick(rules[symbol]), ...queue];
    else {
      items.push({ symbol, at: at + lengths[symbol] / 2, length: lengths[symbol] });
      at += lengths[symbol];
    }
  }
  return items.filter((item) => item.at + item.length / 2 <= total);
}
