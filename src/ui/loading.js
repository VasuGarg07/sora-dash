import { pick } from '../art/random.js';
import { phrases, building, lighting } from './loadingPhrases.js';

const DOWNLOADS = 0.8, CITY = 0.9, LIGHTS = 0.96, PHRASE_SECONDS = 1.7;
const nextFrame = () => new Promise(requestAnimationFrame);
const painted = async () => {
  await nextFrame();
  await new Promise((resolve) => setTimeout(resolve));
};

export async function showLoading({ loadRunner, scans, sky, fonts, buildCity, lightUp }) {
  const screen = document.getElementById('loading');
  const status = screen.querySelector('.status'), track = screen.querySelector('.track');
  const fill = (share) => track.style.setProperty('--fill', share);
  screen.addEventListener('transitionend', (event) => event.target === screen && screen.remove());

  const queue = [...phrases].sort(() => Math.random() - 0.5);
  const nextPhrase = () => {
    queue.push(queue.shift());
    status.textContent = queue[0];
  };
  nextPhrase();
  const chatter = setInterval(nextPhrase, PHRASE_SECONDS * 1000);

  let runner = 0, surfaces = 0;
  const report = () => fill((runner * 0.45 + surfaces / scans.length * 0.55) * DOWNLOADS);
  scans.forEach((scan) => scan.then(() => {
    surfaces++;
    report();
  }));
  const runnerReady = loadRunner(({ loaded, total }) => {
    runner = total ? loaded / total * 0.9 : 0;
    report();
  }).then(() => {
    runner = 1;
    report();
  });
  await Promise.all([runnerReady, sky, fonts, ...scans]);
  clearInterval(chatter);

  status.textContent = pick(building);
  fill(CITY);
  await painted();
  await buildCity();
  status.textContent = pick(lighting);
  fill(LIGHTS);
  await painted();
  lightUp();
  await nextFrame();
  fill(1);
  await nextFrame();
  screen.classList.add('done');
}
