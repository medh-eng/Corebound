// The rover and the Quantum Fragment (M4 slice 4). Owner models where they exist; plain shapes if a model fails to load.
import * as THREE from 'three';
import { loadModel } from './assets';
import type { V3 } from '../core/vec';

/** Scales a loaded model so its longest side is `size`, centres it, and sits its base at `baseY`. */
function fit(model: THREE.Object3D, size: number, baseY: number) {
  const box = new THREE.Box3().setFromObject(model);
  const dim = box.getSize(new THREE.Vector3());
  const k = size / Math.max(dim.x, dim.y, dim.z, 1e-3);
  model.scale.multiplyScalar(k);
  const b2 = new THREE.Box3().setFromObject(model);
  const c = b2.getCenter(new THREE.Vector3());
  model.position.set(model.position.x - c.x, model.position.y + baseY - b2.min.y, model.position.z - c.z);
}

export interface RoverView {
  root: THREE.Group;
  /** Sets the rover down at `pos` with its nose along `heading` (both on the planet, y up from the centre). */
  place(pos: V3, heading: V3): void;
  setLamp(on: boolean): void;
}

export function buildRover(): RoverView {
  const root = new THREE.Group();
  root.name = 'rover';
  const body = new THREE.Group();
  root.add(body);
  // Stand-in shape until the model arrives (and in case it never does).
  const stand = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.9, 3.4), new THREE.MeshStandardMaterial({ color: '#b8c2cc', roughness: 0.5 }));
  hull.position.y = 0.95;
  stand.add(hull);
  for (const x of [-1.15, 1.15]) for (const z of [-1.1, 1.1]) {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.4, 14), new THREE.MeshStandardMaterial({ color: '#2a2f36' }));
    w.rotation.z = Math.PI / 2; w.position.set(x, 0.5, z);
    stand.add(w);
  }
  body.add(stand);
  loadModel('rover').then((m) => {
    fit(m, 4.0, 0);
    body.add(m);
    stand.visible = false;
  }).catch(() => { /* keep the stand-in */ });
  const lamp = new THREE.PointLight('#fff1d6', 0, 24, 2);
  lamp.position.set(0, 1.6, 1.8);
  root.add(lamp);
  const up = new THREE.Vector3(), fwd = new THREE.Vector3(), right = new THREE.Vector3(), m = new THREE.Matrix4();
  return {
    root,
    place(pos, heading) {
      up.set(pos.x, pos.y, pos.z).normalize();
      fwd.set(heading.x, heading.y, heading.z).addScaledVector(up, -up.dot(fwd.set(heading.x, heading.y, heading.z))).normalize();
      right.crossVectors(up, fwd).normalize();
      m.makeBasis(right, up, fwd);
      root.quaternion.setFromRotationMatrix(m);
      root.position.set(pos.x, pos.y, pos.z);
    },
    setLamp(on) { lamp.intensity = on ? 6 : 0; },
  };
}

export interface FragmentView { root: THREE.Group; update(time: number, scanned: boolean): void }

/** The Fragment floats above a stone plinth, turning slowly, with a cold light that pulses. */
export function buildFragment(): FragmentView {
  const root = new THREE.Group();
  root.name = 'quantum fragment';
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.15, 0.4, 20), new THREE.MeshStandardMaterial({ color: '#58606a', roughness: 0.8 }));
  plinth.position.y = 0.2;
  const floater = new THREE.Group();
  floater.position.y = 1.3;
  const gemMat = new THREE.MeshStandardMaterial({ color: '#7ffcff', emissive: '#44e8ff', emissiveIntensity: 1.6, roughness: 0.2 });
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 0).scale(0.8, 1.3, 0.8), gemMat);
  floater.add(gem);
  loadModel('quantum_fragment').then((m) => { fit(m, 1.6, -0.8); floater.add(m); gem.visible = false; }).catch(() => { /* keep the plain gem */ });
  const light = new THREE.PointLight('#66eaff', 2.5, 18, 2);
  light.position.y = 1.6;
  // A faint column of light, so the Fragment can be spotted over the ring of roots from far away.
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.5, 26, 12, 1, true), new THREE.MeshBasicMaterial({ color: '#66eaff', transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
  beam.position.y = 13;
  root.add(plinth, floater, light, beam);
  return {
    root,
    update(t, scanned) {
      floater.rotation.y = t * 0.5;
      floater.position.y = 1.3 + Math.sin(t * 1.3) * 0.12;
      light.intensity = 2 + Math.sin(t * 2.1) * 0.8 + (scanned ? 1.2 : 0);
      gemMat.emissiveIntensity = 1.4 + Math.sin(t * 2.1) * 0.5;
    },
  };
}
