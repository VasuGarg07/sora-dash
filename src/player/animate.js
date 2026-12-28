import * as THREE from 'three';

const { damp, lerp } = THREE.MathUtils;
const SMOOTH = 22;

function runCycle(time) {
  const phase = time * 13;
  const limb = (p) => ({
    hip: Math.sin(p) * 0.92 + 0.28,
    knee: -0.2 - 1.55 * Math.max(0, Math.cos(p + 0.15)) ** 1.2,
    foot: 0.15 - 0.55 * Math.max(0, Math.sin(p + 2.6)),
    arm: -Math.sin(p) * 0.85 - 0.15,
    elbow: 1.55 + Math.sin(p) * 0.25,
  });
  return {
    left: limb(phase), right: limb(phase + Math.PI), spread: 1.22,
    lean: -0.2, lift: Math.abs(Math.cos(phase)) * 0.06 - 0.03,
    turn: Math.sin(phase) * 0.14, tilt: Math.cos(phase) * 0.05, wind: 1,
  };
}

const poses = {
  run: runCycle,
  jump: () => ({
    left: { hip: 1.35, knee: -1.6, foot: -0.3, arm: -0.9, elbow: 0.8 },
    right: { hip: -0.35, knee: -0.75, foot: -0.6, arm: 2.3, elbow: 0.35 },
    spread: 1, lean: -0.12, lift: 0, turn: -0.2, tilt: 0, wind: 1.2,
  }),
  slide: () => ({
    left: { hip: 0.75, knee: -0.12, foot: 0.1, arm: -0.9, elbow: 0.35 },
    right: { hip: 1.35, knee: -1.75, foot: 0, arm: 0.6, elbow: 0.9 },
    spread: 0.85, lean: 0.72, lift: -0.62, turn: -0.95, tilt: 0, wind: 1,
  }),
  crash: () => ({
    left: { hip: 0.5, knee: -0.5, foot: 0, arm: 1.6, elbow: 0.4 },
    right: { hip: 0.9, knee: -1, foot: 0, arm: 1.2, elbow: 0.6 },
    spread: 0.7, lean: 1.1, lift: -0.58, turn: 0.2, tilt: 0.1, wind: 0,
  }),
  idle: (time) => ({
    left: { hip: 0.04, knee: -0.05, foot: 0.02, arm: 0.05, elbow: 0.2 },
    right: { hip: -0.05, knee: -0.1, foot: 0.08, arm: 0.1, elbow: 0.25 },
    spread: 1.28, lean: 0, lift: Math.sin(time * 2) * 0.006, turn: 0, tilt: 0.035, wind: 0, wave: Math.sin(time * 7),
  }),
};

function setExpressions(avatar, mode, dt) {
  const faces = avatar.vrm.expressionManager;
  if (!faces) return;
  avatar.blinkIn -= dt;
  if (avatar.blinkIn < -0.14) avatar.blinkIn = 1.5 + Math.random() * 3;
  const closed = avatar.blinkIn < 0 ? Math.sin(-avatar.blinkIn / 0.14 * Math.PI) : 0;
  faces.setValue('blink', mode === 'crash' ? 0.9 : closed);
  faces.setValue('relaxed', mode === 'idle' ? 0.55 : 0);
  faces.setValue('sad', mode === 'crash' ? 0.8 : 0);
  faces.setValue('surprised', mode === 'jump' ? 0.35 : 0);
}

export function animate(avatar, mode, time, dt) {
  const { vrm, hips, hipHeight, strands, goals } = avatar;
  const target = poses[mode](time);
  const bone = (name, x = 0, y = 0, z = 0) => {
    const node = vrm.humanoid.getNormalizedBoneNode(name);
    if (!node) return;
    const goal = (goals[name] ??= new THREE.Vector3());
    goal.set(damp(goal.x, x, SMOOTH, dt), damp(goal.y, y, SMOOTH, dt), damp(goal.z, z, SMOOTH, dt));
    node.rotation.set(goal.x, goal.y, goal.z);
  };
  const { lean, turn, tilt, lift, spread, wind, wave } = target;
  goals.height = damp(goals.height ?? 0, lift, SMOOTH, dt);
  hips.position.y = hipHeight * (1 + goals.height);

  bone('hips', lean * 0.6, turn, tilt);
  bone('spine', lean * 0.25, -turn * 0.8, -tilt * 0.6);
  bone('chest', lean * 0.15, -turn * 0.9, -tilt * 0.4);
  bone('neck', -lean * 0.4, turn * 0.4, wave === undefined ? 0 : 0.05);
  bone('head', -lean * 0.45, turn * 0.3, wave === undefined ? 0 : 0.06);

  for (const side of ['left', 'right']) {
    const s = side === 'left' ? 1 : -1;
    const { hip, knee, foot, arm, elbow } = target[side];
    bone(`${side}UpperLeg`, hip, 0, s * -0.02);
    bone(`${side}LowerLeg`, knee);
    bone(`${side}Foot`, foot);
    if (wave !== undefined && side === 'right') {
      bone('rightUpperArm', 0.2, 0.2, 0.15);
      bone('rightLowerArm', 0, 0.35, 1.3 + wave * 0.25);
      bone('rightHand', 0, 0, wave * 0.15);
    } else {
      bone(`${side}UpperArm`, arm, 0, s * spread);
      bone(`${side}LowerArm`, 0, -s * elbow);
      bone(`${side}Hand`, 0, 0, 0);
    }
    const curl = wave !== undefined && side === 'right' ? 0.05 : mode === 'idle' ? 0.35 : 1.1;
    for (const finger of ['Index', 'Middle', 'Ring', 'Little'])
      for (const part of ['Proximal', 'Intermediate']) bone(`${side}${finger}${part}`, 0, 0, s * curl);
  }

  for (const { settings, isHair, power, direction } of strands) {
    settings.gravityPower = lerp(power, isHair ? 0.55 : 0.12, wind);
    settings.gravityDir.copy(direction).lerp(new THREE.Vector3(Math.sin(time * 9) * 0.25, -0.35 + Math.sin(time * 13) * 0.2, 1), Math.min(1, wind)).normalize();
  }
  setExpressions(avatar, mode, dt);
  vrm.update(Math.min(dt, 0.033));
}
