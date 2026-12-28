import { DefaultLoadingManager as manager } from 'three';

const nextFrame = () => new Promise(requestAnimationFrame);

export function showLoading() {
  const screen = document.getElementById('loading');
  const track = screen.querySelector('.track');
  let progress = 0;
  screen.addEventListener('transitionend', (event) => event.target === screen && screen.remove());
  return new Promise((resolve) => {
    manager.onProgress = (_, done, total) => {
      progress = Math.max(progress, done / total);
      track.style.setProperty('--fill', progress);
    };
    manager.onLoad = async () => {
      manager.onProgress = manager.onLoad = undefined;
      resolve();
      await nextFrame();
      await nextFrame();
      screen.classList.add('done');
    };
  });
}
