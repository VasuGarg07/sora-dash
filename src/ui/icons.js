import { createElement, Volume2, VolumeX, Magnet, Shield, Pause, Flame, ChevronsUp, Star, Hourglass, ChevronLeft, ChevronRight, Download } from 'lucide';
import github from 'simple-icons/icons/github.svg?raw';
import x from 'simple-icons/icons/x.svg?raw';

const brands = { github, x };
const icons = { Volume2, VolumeX, Magnet, Shield, Pause, Flame, ChevronsUp, Star, Hourglass, ChevronLeft, ChevronRight, Download };

export const icon = (name) => createElement(icons[name], { 'stroke-width': 2.8, 'aria-hidden': 'true' });

export function fillIcons() {
  document.querySelectorAll('[data-icon]').forEach((slot) => slot.replaceWith(icon(slot.dataset.icon)));
  document.querySelectorAll('[data-brand]').forEach((link) => (link.innerHTML = brands[link.dataset.brand]));
}
