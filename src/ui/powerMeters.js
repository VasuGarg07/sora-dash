import { powers, powerNames } from '../powers.js';
import { icon } from './icons.js';

const RUNNING_OUT = 0.25;
const meters = {};

export function buildPowerMeters(parent) {
  for (const name of powerNames) {
    const meter = document.createElement('div');
    meter.className = 'meter';
    meter.hidden = true;
    meter.style.setProperty('--color', powers[name].color);
    const bar = document.createElement('div');
    bar.className = 'bar';
    bar.append(document.createElement('div'));
    meter.append(icon(powers[name].icon), bar);
    parent.append(meter);
    meters[name] = meter;
  }
}

export function showPowerMeters(active) {
  for (const name of powerNames) {
    const left = active[name] / powers[name].seconds;
    meters[name].hidden = !left;
    meters[name].style.setProperty('--left', left);
    meters[name].classList.toggle('low', left < RUNNING_OUT);
  }
}
