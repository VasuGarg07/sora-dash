const TILTS = [-7, 4, -3, 6, -5];

export function drawLogo(element, text) {
  element.setAttribute('aria-label', text.replace('\n', ' '));
  element.replaceChildren(...text.split('\n').map((word) => {
    const line = document.createElement('div');
    line.setAttribute('aria-hidden', 'true');
    line.append(...[...word].map((letter, i) => {
      const span = document.createElement('span');
      span.textContent = span.dataset.letter = letter;
      span.style.setProperty('--tilt', `${TILTS[i % TILTS.length]}deg`);
      span.style.setProperty('--wait', `${i * 60}ms`);
      return span;
    }));
    return line;
  }));
}
