const nextFrame = () => new Promise(requestAnimationFrame);
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function travel(name, arrive) {
  const screen = document.getElementById('travel');
  if (screen.classList.contains('on')) return;
  screen.querySelector('strong').textContent = name;
  screen.classList.add('on');
  await pause(320);
  await arrive();
  await nextFrame();
  await nextFrame();
  screen.classList.remove('on');
}
