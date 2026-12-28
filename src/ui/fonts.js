import '@fontsource/lilita-one/latin.css';
import '@fontsource/baloo-2/latin-700.css';
import '@fontsource/bangers/latin.css';
import '@fontsource/bungee/latin.css';
import '@fontsource/righteous/latin.css';
import '@fontsource/bebas-neue/latin.css';
import '@fontsource/pacifico/latin.css';

export const comicFont = "'Bangers', sans-serif";

export const fontsReady = Promise.all([
  ...['Lilita One', 'Bangers', 'Bungee', 'Righteous', 'Bebas Neue', 'Pacifico'].map((name) => document.fonts.load(`40px '${name}'`)),
  document.fonts.load("700 40px 'Baloo 2'"),
]);
