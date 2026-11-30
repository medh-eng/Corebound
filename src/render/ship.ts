// The starter ship (M4 slice 5), built in code until a model arrives: a slim ceramic hull with copper bands,
// three lotus-petal fins, a glowing window and an engine flame that can be turned up.
import * as THREE from 'three';

export interface ShipView { root: THREE.Group; setFlame(power: number, time: number): void }

export function buildStarterShip(): ShipView {
  const root = new THREE.Group();
  root.name = 'starter ship';
  const ceramic = new THREE.MeshStandardMaterial({ color: '#f2eadb', roughness: 0.45, envMapIntensity: 0.6 });
  const copper = new THREE.MeshStandardMaterial({ color: '#c8794a', roughness: 0.3, metalness: 0.85 });
  const hull = new THREE.Mesh(new THREE.CapsuleGeometry(0.95, 3.4, 10, 24), ceramic);
  hull.position.y = 3.1;
  root.add(hull);
  for (const y of [1.9, 3.1, 4.3]) {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.97, 0.055, 8, 32), copper);
    band.rotation.x = Math.PI / 2; band.position.y = y;
    root.add(band);
  }
  const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.8, 0.7, 20, 1, true), copper);
  nozzle.position.y = 0.85;
  root.add(nozzle);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.5;
    const fin = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 8).scale(0.12, 1.15, 0.8), ceramic);
    fin.position.set(Math.cos(a) * 1.2, 1.9, Math.sin(a) * 1.2);
    fin.rotation.set(0, -a, 0.35);
    root.add(fin);
  }
  const win = new THREE.Mesh(new THREE.CircleGeometry(0.28, 20), new THREE.MeshStandardMaterial({ color: '#7ffcff', emissive: '#44e8ff', emissiveIntensity: 1.8 }));
  win.position.set(0, 4.3, 0.96);
  root.add(win);
  root.traverse((o) => { o.castShadow = true; o.receiveShadow = true; });

  // Flame: a bright core and a longer soft cone, plus a warm light on the ground.
  const flame = new THREE.Group();
  flame.position.y = 0.55;
  const coreMat = new THREE.MeshBasicMaterial({ color: '#fff3c4', transparent: true, opacity: 0.95, depthWrite: false, blending: THREE.AdditiveBlending });
  const coneMat = new THREE.MeshBasicMaterial({ color: '#ff8a3a', transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending });
  const core = new THREE.Mesh(new THREE.ConeGeometry(0.42, 2.2, 14, 1, true).rotateX(Math.PI).translate(0, -1.1, 0), coreMat);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.75, 4.2, 14, 1, true).rotateX(Math.PI).translate(0, -2.1, 0), coneMat);
  flame.add(cone, core);
  flame.visible = false;
  const light = new THREE.PointLight('#ffa050', 0, 40, 2);
  light.position.y = -0.8;
  flame.add(light);
  root.add(flame);
  return {
    root,
    setFlame(power, time) {
      flame.visible = power > 0.01;
      const flick = 1 + Math.sin(time * 48) * 0.07 + Math.sin(time * 31) * 0.05;
      flame.scale.set(0.6 + power * 0.5, Math.max(0.05, power) * flick, 0.6 + power * 0.5);
      light.intensity = power * 14;
    },
  };
}
