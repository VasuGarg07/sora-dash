import { START_SPEED, MAX_SPEED, ACCELERATION, COIN_SCORE,
  SLOW_MOTION, FEVER_SECONDS, FEVER_SPEED, NEAR_MISS_SCORE, SMASH_SCORE } from './config.js';
import { cities, chosenCity, rememberCity, loadCity } from './stages/index.js';
import { travel } from './ui/travel.js';
import { render } from './core/view.js';
import { showMenuCamera, followPlayer, shakeCamera } from './core/camera.js';
import { updateSea } from './world/sea.js';
import { wetRoad, setMirror } from './core/roadReflections.js';
import { updateSpeedPass, impactKick } from './core/speedPass.js';
import { sounds } from './audio/sounds.js';
import { playMusic, pauseMusic, resumeMusic, muffleMusic, quickenMusic, feverMusic } from './audio/music.js';
import { toggleMute } from './audio/mute.js';
import { celebrate } from './ui/celebrate.js';
import { setClock } from './world/clock.js';
import { lightWorld, setMood } from './world/environment.js';
import { bringToLife, updateLife } from './world/life.js';
import { setWeather, driftWeather, kickPetals } from './world/weather.js';
import { resetTrack, scrollTrack, animatePickups, thingsTouching, steamingCarts, districtHere, remove, smash } from './world/track.js';
import { burst, dust, sparks, setDust, updateEffects } from './world/effects.js';
import { anime, pauseAnime } from './world/anime.js';
import { powers, powerNames } from './powers.js';
import * as player from './player/player.js';
import * as hud from './ui/hud.js';
import { roster } from './player/roster.js';
import { balance, chosenIndex, isOwned, deposit, choose, unlock, isOpen, openCity } from './wallet.js';

let state = 'menu';
let best = Number(localStorage.getItem('soraBest') || 0);
let run;
let browsing = chosenIndex();
let dressing = false;
let freeze = 0;
let cityIndex = chosenCity();
let stage;
let weather;

const rush = () => (run.speed - START_SPEED) / (MAX_SPEED - START_SPEED);
const score = () => Math.floor(run.points);
const noPowers = () => Object.fromEntries(powerNames.map((name) => [name, 0]));

function earn(points) {
  run.points += points * (run.active.double ? 2 : 1);
}

function rollWeather() {
  let roll = Math.random() * stage.weathers.reduce((sum, { odds }) => sum + odds, 0);
  weather = stage.weathers.find(({ odds }) => (roll -= odds) < 0) ?? stage.weathers[0];
  setWeather(weather);
  setMood({ ...stage.mood, ...weather.mood });
  setDust(stage.dust);
  setMirror(stage.mirror);
  bringToLife(stage);
}

const wetness = () => weather.wet ?? run.district.wet ?? 0;

function reset() {
  run = { distance: 0, points: 0, active: noPowers(), speed: START_SPEED, coins: 0, tempo: 1, goalTempo: 1, fever: 0, auraIn: 0, safe: 0, stage };
  rollWeather();
  resetTrack(run.stage, run.speed);
  run.district = districtHere();
  wetRoad(wetness(), 1, 0);
  player.resetPlayer();
  player.setSuperJump(false);
}

export async function openTitle() {
  if (!stage) {
    stage = await loadCity(cities[cityIndex]);
    setClock(stage.startTime ?? 0.24);
  }
  state = 'menu';
  hud.showMenu({ title: 'SORA\nDASH', subtitle: stage.subtitle, stats: [], button: 'RUN!', picking: true });
  hud.showBest(best);
  reset();
  browsing = chosenIndex();
  return showRunner();
}

function describeMenu() {
  const runner = roster[browsing], city = cities[cityIndex];
  const locked = !isOpen(city) ? city : !isOwned(runner) ? runner : null;
  const lockNote = ({ price }, open) => open ? null : price > balance() ? `${price - balance()} more coins to unlock` : 'You can unlock this!';
  hud.showBalance(balance());
  hud.showCity({ ...city, tagline: lockNote(city, isOpen(city)) ?? city.tagline }, cities.length > 1);
  hud.showPicker({
    name: runner.name, note: dressing ? 'Loading...' : lockNote(runner, isOwned(runner)) ?? 'Ready to run',
    button: locked ? `UNLOCK ${locked.price}` : 'RUN!', disabled: dressing || locked?.price > balance(),
  });
}

async function showRunner() {
  const runner = roster[browsing];
  dressing = true;
  describeMenu();
  const shown = await player.wearAvatar(runner.id);
  if (!shown || state !== 'menu') return;
  if (isOwned(runner)) choose(runner);
  dressing = false;
  describeMenu();
}

export function browseRunner(step) {
  browsing = (browsing + step + roster.length) % roster.length;
  showRunner();
}

export async function browseCity(step) {
  if (state !== 'menu') return;
  cityIndex = (cityIndex + step + cities.length) % cities.length;
  const city = cities[cityIndex];
  await travel(city.name, async () => {
    stage = await loadCity(city);
    setClock(stage.startTime ?? 0.24);
    if (isOpen(city)) rememberCity(city);
    describeMenu();
    hud.showSubtitle(stage.subtitle);
    reset();
  });
}

export function confirmMenu() {
  if (document.getElementById('play').disabled || document.getElementById('travel').classList.contains('on')) return;
  const runner = roster[browsing], city = cities[cityIndex];
  if (state !== 'menu' || (isOpen(city) && isOwned(runner))) return startRun();
  if (!isOpen(city)) {
    if (!openCity(city)) return;
    rememberCity(city);
  } else if (!unlock(runner)) return;
  sounds.power('double');
  celebrate();
  describeMenu();
}

export function startRun() {
  sounds.start();
  playMusic();
  feverMusic(false);
  if (state !== 'menu') reset();
  state = 'run';
  hud.hideMenu();
  hud.showBanner(run.stage.name);
}

function crash() {
  state = 'over';
  sounds.crash();
  muffleMusic();
  impactKick();
  shakeCamera(1.1);
  anime.crash(player.position);
  dust(player.position, 26, 1.7);
  sparks(player.position, 24);
  kickPetals(player.position, 24);
  const isNewBest = score() > best;
  if (isNewBest) sounds.newBest();
  else sounds.gameOver();
  deposit(run.coins);
  best = Math.max(best, score());
  localStorage.setItem('soraBest', best);
  hud.hideBanner();
  setTimeout(() => {
    if (isNewBest) celebrate();
    hud.showBalance(balance());
    hud.showBest(0);
    hud.showMenu({
      title: isNewBest ? 'NEW\nBEST!' : 'GAME\nOVER', subtitle: isNewBest ? 'NEW RECORD!' : 'ONE MORE TIME!', 
      stats: [['SCORE', score()], ['DISTANCE', `${Math.floor(run.distance)}m`], ['COINS', run.coins], ['BEST', best]], button: 'AGAIN!',
    });
  }, 1200);
}

function pause() {
  state = 'pause';
  pauseAnime(true);
  pauseMusic();
  hud.showBanner('PAUSED', 0);
}

function resume() {
  state = 'run';
  pauseAnime(false);
  resumeMusic();
  hud.showBanner('GO!', 600);
}

export function handleAction(action) {
  if (action === 'mute') return hud.showMuted(toggleMute());
  if (hud.menuIsOpen()) {
    if (action === 'confirm') confirmMenu();
    else if (state === 'menu' && action === 'left') browseRunner(-1);
    else if (state === 'menu' && action === 'right') browseRunner(1);
  } else if (state === 'pause') {
    if (action === 'pause' || action === 'tap') resume();
  } else if (state === 'run') {
    if (action === 'pause' || action === 'blur') pause();
    else player.moves[action]?.();
  }
}

function startFever() {
  run.fever = FEVER_SECONDS;
  sounds.feverStart();
  feverMusic(true);
  anime.fever(player.position);
  impactKick();
  shakeCamera(0.5);
  freeze = 0.12;
  hud.showBanner('FEVER!', 1200);
}

function updateFever(dt) {
  if (!run.fever) return;
  run.fever = Math.max(0, run.fever - dt);
  run.auraIn -= dt;
  if (run.auraIn <= 0) {
    run.auraIn = 0.4;
    anime.aura(player.position);
  }
  if (run.fever) return;
  run.safe = 1.5;
  sounds.feverEnd();
  feverMusic(false);
}

function addBonus(points, label) {
  earn(points);
  hud.popBonus(`${label} +${points * (run.active.double ? 2 : 1)}`);
}

function smashThrough(thing) {
  smash(thing, player.position.x);
  addBonus(SMASH_SCORE, 'SMASH!');
  sounds.smash();
  anime.smash(player.position);
  dust(thing.node.position, 12, 1.5);
  sparks(thing.node.position, 18);
  shakeCamera(0.45);
  freeze = 0.05;
}

function rewardNearMiss(thing) {
  if (run.fever || !player.justDodged(thing.node.position.x)) return;
  addBonus(NEAR_MISS_SCORE, 'CLOSE!');
  sounds.nearMiss();
  anime.nearMiss(player.position, Math.sign(thing.node.position.x - player.position.x));
}

function startPower(name) {
  run.active[name] = powers[name].seconds;
  if (name === 'jump') player.setSuperJump(true);
  if (name === 'slow') quickenMusic(-1);
  sounds.power(name);
  hud.popBonus(powers[name].label);
}

function endPower(name) {
  run.active[name] = 0;
  if (name === 'jump') player.setSuperJump(false);
  if (name === 'slow') quickenMusic(rush());
}

function drainPowers(dt) {
  for (const name of powerNames) {
    if (!run.active[name]) continue;
    run.active[name] -= dt;
    if (run.active[name] > 0) continue;
    endPower(name);
    sounds.powerOver();
  }
}

function touch(thing) {
  const { kind, node } = thing;
  if (kind === 'coin') {
    if (Math.abs(node.position.y - player.position.y - 1) > 1.6) return;
    run.coins++;
    earn(COIN_SCORE);
    burst(node.position, '#ffd21f');
    anime.coin(node.position);
    sounds.coin();
    remove(thing);
  } else if (kind === 'fever') {
    burst(node.position, '#ff8a2a', 20);
    remove(thing);
    startFever();
  } else if (powers[kind]) {
    startPower(kind);
    burst(node.position, '#7de3ff', 14);
    anime.power(player.position);
    remove(thing);
  } else if (run.fever) {
    smashThrough(thing);
  } else if (player.isHitBy(kind) && !run.safe) {
    if (!run.active.shield) return crash();
    endPower('shield');
    run.safe = 1.2;
    shakeCamera(0.6);
    freeze = 0.1;
    sounds.shieldBreak();
    anime.shieldBreak(player.position);
    remove(thing);
  }
}

function enterSection({ tempo, label }) {
  run.goalTempo = tempo;
  quickenMusic(rush() + (tempo - 1));
  if (label) hud.showBanner(label, 1100);
  if (tempo <= 1.2) return;
  anime.speedUp(player.position);
  sounds.speedUp();
}

function advance(realDt) {
  drainPowers(realDt);
  const dt = run.active.slow ? realDt * SLOW_MOTION : realDt;
  const move = run.speed * run.tempo * dt * (run.fever ? FEVER_SPEED : 1);
  run.tempo += (run.goalTempo - run.tempo) * Math.min(1, dt * 2);
  run.distance += move;
  earn(move);
  run.speed = Math.min(MAX_SPEED, run.speed + ACCELERATION * dt);
  run.safe = Math.max(0, run.safe - dt);

  if (districtHere() !== run.district) {
    run.district = districtHere();
  }
  wetRoad(wetness(), Math.min(1, dt), run.distance);
  run.move = move;
  driftWeather(dt, move, player.position);
  updateFever(dt);
  const { dodged, section } = scrollTrack(run.stage, move, run.speed, rush(), dt);
  if (section) enterSection(section);
  player.updatePlayer(dt);
  animatePickups(dt, player.position, run.active.magnet > 0 || run.fever > 0);
  for (const thing of thingsTouching(player.position)) {
    touch(thing);
    if (state === 'over') break;
  }
  if (state === 'run') dodged.forEach(rewardNearMiss);
  player.showBubble(run.active.shield > 0 || run.safe > 0 || run.fever > 0, run.fever ? '#ffc62e' : '#7de3ff');
}

export function frame(realDt) {
  freeze = Math.max(0, freeze - realDt);
  const dt = freeze ? realDt * 0.08 : realDt;
  if (state === 'run') advance(dt);
  if (state === 'menu') {
    player.poseForMenu(dt);
    driftWeather(dt, 0);
    showMenuCamera();
  } else {
    if (state === 'over') player.poseCrashed(dt);
    if (state !== 'pause') followPlayer(player.position, player.lean(), run.fever ? 1 : Math.min(1, Math.max(0, rush() * 0.7 + (run.tempo - 1) * 1.5)), realDt);
    hud.showStats({ ...run, score: score(), gauge: run.fever / FEVER_SECONDS });
  }
  if (state !== 'pause') {
    lightWorld(run.stage, realDt);
    updateLife(dt, state === 'run' ? run.move : 0, player.position, weather.kind);
    updateSea(dt, run.distance, run.stage.sea);
    updateEffects(dt, state === 'run' ? run.move : 0, steamingCarts());
    updateSpeedPass(dt, state === 'run' ? (run.fever ? 1.4 : 0.25 + rush() * 0.75) : 0, state === 'run' && run.fever > 0);
  }
  render();
}

export { state, run };
