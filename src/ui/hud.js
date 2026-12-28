import { icon } from './icons.js';
import { drawLogo } from './logo.js';
import { showPowerMeters } from './powerMeters.js';

const $ = (id) => document.getElementById(id);
let bannerTimer;

export function showBanner(text, ms = 2000) {
  $('banner').textContent = text;
  $('banner').style.opacity = 1;
  $('banner').animate([
    { transform: 'translateX(-60px) skewX(-24deg) scale(1.25)' },
    { transform: 'none' },
  ], { duration: 260, easing: 'cubic-bezier(.2, 1.6, .4, 1)' });
  clearTimeout(bannerTimer);
  if (ms) bannerTimer = setTimeout(hideBanner, ms);
}

export function hideBanner() {
  $('banner').style.opacity = 0;
}

export function showStats({ score, coins, active, gauge, fever }) {
  $('score').textContent = score;
  if ($('coins').textContent !== String(coins)) bump($('coins'));
  $('coins').textContent = coins;
  showPowerMeters(active);
  $('gauge').style.setProperty('--fill', gauge);
  $('gauge').hidden = !fever;
}

function bump(element) {
  element.animate([{ transform: 'scale(1.35)' }, { transform: 'scale(1)' }], { duration: 180, easing: 'ease-out' });
}

export function popBonus(text) {
  $('bonus').textContent = text;
  $('bonus').getAnimations().forEach((a) => a.cancel());
  $('bonus').animate([
    { opacity: 1, transform: 'scale(.4) rotate(-8deg)' },
    { opacity: 1, transform: 'scale(1.2) rotate(-4deg)', offset: 0.18 },
    { opacity: 1, transform: 'scale(1) rotate(-4deg)', offset: 0.7 },
    { opacity: 0, transform: 'translateY(-40px) rotate(-4deg)' },
  ], 900);
}

export function showCity({ name, tagline }, choice) {
  $('cityPicker').hidden = !choice;
  $('cityName').textContent = name;
  $('cityNote').textContent = tagline;
}

export function showSubtitle(text) {
  $('sub').textContent = text;
}

export function showPicker({ name, note, button, disabled }) {
  $('runner').textContent = name;
  $('note').textContent = note;
  $('play').textContent = button;
  $('play').disabled = disabled;
}

export function showBest(best) {
  $('record').hidden = !best;
  $('best').textContent = best;
}

export function showBalance(coins) {
  $('balance').textContent = coins;
}

export function showMenu({ title, subtitle, stats, button, picking }) {
  $('picker').hidden = !picking;
  $('cityPicker').classList.toggle('away', !picking);
  $('home').hidden = picking;
  $('play').disabled = false;
  drawLogo($('title'), title);
  $('sub').textContent = subtitle;
  $('stats').hidden = !stats.length;
  $('stats').replaceChildren(...stats.map(([label, value]) => {
    const row = document.createElement('div');
    const name = document.createElement('dt'), amount = document.createElement('dd');
    name.textContent = label;
    amount.textContent = value;
    row.append(name, amount);
    return row;
  }));
  $('play').textContent = button;
  $('menu').hidden = false;
  $('hud').hidden = $('gauge').hidden = $('powers').hidden = true;
}

export function hideMenu() {
  $('menu').hidden = true;
  $('hud').hidden = $('powers').hidden = false;
}

export function showMuted(muted) {
  $('mute').replaceChildren(icon(muted ? 'VolumeX' : 'Volume2'));
  $('mute').setAttribute('aria-label', muted ? 'Turn sound on' : 'Turn sound off');
}

export const menuIsOpen = () => !$('menu').hidden;

export function onButton(id, action) {
  $(id).onclick = () => {
    $(id).blur();
    action();
  };
}
