import '@fontsource/lilita-one/latin.css';
import '@fontsource/baloo-2/latin-700.css';
import '@fontsource/bangers/latin.css';
import '@fontsource/bungee/latin.css';
import '@fontsource/dela-gothic-one';
import '@fontsource/reggae-one';
import '@fontsource/mochiy-pop-one';
import { signFonts } from '../art/lettering.js';

export const comicFont = "'Bangers', sans-serif";

export const fontsReady = Promise.all([
  ...['Lilita One', 'Bangers', 'Bungee'].map((name) => document.fonts.load(`40px '${name}'`)),
  document.fonts.load("700 40px 'Baloo 2'"),
  ...signFonts.map(([name, letters]) => document.fonts.load(`40px '${name}'`, letters)),
]);
