import confetti from 'canvas-confetti';

const colors = ['#ff9fc4', '#ffd3e2', '#ff3f5e', '#ffc62e', '#ffffff'];

export function celebrate() {
  for (const side of [0, 1])
    confetti({
      particleCount: 90, spread: 70, startVelocity: 58, scalar: 1.2, colors,
      angle: side ? 120 : 60, origin: { x: side, y: 0.75 }, disableForReducedMotion: true,
    });
}
