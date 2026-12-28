const keys = {
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  ArrowUp: 'jump', KeyW: 'jump', Space: 'jump', ArrowDown: 'slide', KeyS: 'slide',
  KeyP: 'pause', KeyM: 'mute', Escape: 'pause', Enter: 'confirm',
};
const SWIPE = 30;

export function listenForInput(onAction) {
  addEventListener('keydown', (e) => {
    const action = keys[e.code];
    if (!action || e.target.closest?.('button')) return;
    e.preventDefault();
    if (!e.repeat) onAction(action);
  });

  let start;
  addEventListener('pointerdown', (e) => {
    start = e.target.closest?.('button') ? null : [e.clientX, e.clientY];
  });
  addEventListener('pointerup', (e) => {
    if (!start) return;
    const dx = e.clientX - start[0], dy = e.clientY - start[1];
    start = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE) onAction('tap');
    else if (Math.abs(dx) > Math.abs(dy)) onAction(dx > 0 ? 'right' : 'left');
    else onAction(dy > 0 ? 'slide' : 'jump');
  });

  addEventListener('blur', () => onAction('blur'));
}
