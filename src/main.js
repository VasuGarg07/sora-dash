import { fontsReady } from './ui/fonts.js';
import './ui/styles.css';
import { startLoop } from './core/view.js';
import { listenForInput } from './core/input.js';
import { onButton, showMuted } from './ui/hud.js';
import { buildPowerMeters } from './ui/powerMeters.js';
import { fillIcons } from './ui/icons.js';
import { restoreMute } from './audio/mute.js';
import { showLoading } from './ui/loading.js';
import { lightingReady } from './world/environment.js';
import { scans } from './art/surfaces.js';
import { loadAvatar } from './player/avatar.js';
import { roster } from './player/roster.js';
import { chosenIndex } from './wallet.js';
import { setUpApp, saveForOffline } from './pwa.js';
import { openTitle, confirmMenu, browseRunner, browseCity, handleAction, frame } from './game.js';

fillIcons();
setUpApp();
buildPowerMeters(document.getElementById('powers'));
onButton('play', confirmMenu);
onButton('home', openTitle);
onButton('previous', () => browseRunner(-1));
onButton('next', () => browseRunner(1));
onButton('cityBack', () => browseCity(-1));
onButton('cityOn', () => browseCity(1));
onButton('mute', () => handleAction('mute'));
onButton('pause', () => handleAction('pause'));
showMuted(restoreMute());
listenForInput(handleAction);
await showLoading({
  loadRunner: (onProgress) => loadAvatar(roster[chosenIndex()].id, onProgress),
  scans, sky: lightingReady, fonts: fontsReady,
  buildCity: openTitle,
  lightUp: () => startLoop(frame),
});
saveForOffline();
