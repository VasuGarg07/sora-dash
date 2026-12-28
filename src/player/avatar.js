import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { VRMLoaderPlugin, VRMUtils } from '@pixiv/three-vrm';

const HEIGHT = 2.15;
const loader = new GLTFLoader();
loader.register((parser) => new VRMLoaderPlugin(parser));
const loaded = new Map();

function addRunningShorts({ humanoid }) {
  const cloth = new THREE.MeshStandardMaterial({ color: '#1a1b26', roughness: 0.95 });
  const hips = humanoid.getRawBoneNode('hips');
  for (const side of ['left', 'right']) {
    const thigh = humanoid.getRawBoneNode(`${side}UpperLeg`);
    const length = humanoid.getRawBoneNode(`${side}LowerLeg`).position.length();
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(length * 0.235, length * 0.2, length * 0.55, 20), cloth);
    leg.position.y = -length * 0.22;
    thigh.add(leg);
    const seat = new THREE.Mesh(new THREE.SphereGeometry(length * 0.27, 20, 14), cloth);
    seat.position.copy(thigh.position).multiplyScalar(0.85);
    hips.add(seat);
  }
}

function stopBodyJiggle(springs) {
  for (const joint of [...(springs?.joints ?? [])]) if (/bust|breast/i.test(joint.bone.name)) springs.deleteJoint(joint);
}

function cleanEdges(materials) {
  for (const material of materials) {
    material.matcapFactor?.set(0, 0, 0);
    if (material.alphaTest > 0) material.alphaToCoverage = true;
    for (const texture of [material.map, material.shadeMultiplyTexture]) if (texture) texture.anisotropy = 16;
    material.needsUpdate = true;
  }
}

async function load(id, onProgress) {
  const gltf = await loader.loadAsync(`${import.meta.env.BASE_URL}avatars/${id}.vrm`, onProgress);
  const { vrm } = gltf.userData;
  VRMUtils.removeUnnecessaryVertices(gltf.scene);
  VRMUtils.combineSkeletons(gltf.scene);
  cleanEdges(vrm.materials ?? []);
  addRunningShorts(vrm);
  stopBodyJiggle(vrm.springBoneManager);
  vrm.scene.traverse((node) => {
    node.frustumCulled = false;
    if (node.isMesh) node.castShadow = true;
  });
  const size = new THREE.Box3().setFromObject(vrm.scene).getSize(new THREE.Vector3());
  vrm.scene.scale.setScalar(HEIGHT / size.y);
  const hips = vrm.humanoid.getNormalizedBoneNode('hips');
  const strands = [...(vrm.springBoneManager?.joints ?? [])].map((joint) => ({
    settings: joint.settings, isHair: /hair/i.test(joint.bone.name), power: joint.settings.gravityPower, direction: joint.settings.gravityDir.clone(),
  }));
  return { vrm, hips, hipHeight: hips.position.y, strands, goals: {}, blinkIn: 2 };
}

export function loadAvatar(id, onProgress) {
  if (!loaded.has(id)) loaded.set(id, load(id, onProgress));
  return loaded.get(id);
}
