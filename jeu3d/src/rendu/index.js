// Renderer, scène, caméra, personnages et finition de l'image.
import * as THREE from 'three';
import { creerPersonnages } from './personnages.js';
import { creerPost } from './post.js';

const BRUN = 0x1c0f0c;

export function creerRendu({ conteneur, bus, options }) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  // Résolution plafonnée, puis abaissée par paliers si la machine peine (?qualite=haute la fige).
  let ratio = Math.min(window.devicePixelRatio || 1, 1.5);
  const fixe = new URLSearchParams(window.location.search).get('qualite') === 'haute';
  renderer.setPixelRatio(ratio);
  renderer.info.autoReset = false;
  renderer.autoClear = false;
  renderer.setClearColor(BRUN);
  renderer.domElement.style.display = 'block';
  conteneur.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(BRUN);
  const camera = new THREE.PerspectiveCamera(75, 16 / 9, 0.08, 70);
  camera.rotation.order = 'YXZ';
  camera.position.set(5, 1.6, 12);
  camera.rotation.y = -Math.PI / 2;
  scene.add(camera);

  const personnages = creerPersonnages({ scene, camera });
  const post = creerPost();

  function dimensionner() {
    const l = conteneur.clientWidth || window.innerWidth, h = conteneur.clientHeight || window.innerHeight;
    renderer.setSize(l, h);
    camera.aspect = l / h;
    camera.updateProjectionMatrix();
    const t = renderer.getDrawingBufferSize(new THREE.Vector2());
    post.taille(t.x, t.y);
  }
  dimensionner();
  window.addEventListener('resize', dimensionner);

  const reduire = () => !!options?.valeurs?.reduireEffets;
  let echelle = 1, cible = 1, vitesse = 0, pause = false;
  let poursuite = false, danger = 0, secousse = 0, temps = 0;
  let images = 0, chrono = 0, ips = 0;
  const secouer = () => { if (!reduire()) secousse = 0.2; };

  bus.on('temps:echelle', ({ echelle: e, dureeFondu }) => {
    cible = e;
    vitesse = Math.abs(e - echelle) / Math.max(0.001, dureeFondu ?? 0.3);
  });
  bus.on('partie:pause', ({ active }) => { pause = active; });
  bus.on('partie:preparer', () => {
    echelle = cible = 1; pause = false; poursuite = false; danger = 0; secousse = 0;
  });
  bus.on('philippe:etat', ({ vers }) => { poursuite = vers === 'poursuite'; });
  bus.on('philippe:charge', ({ phase }) => { if (phase === 'depart') secouer(); });
  bus.on('joueur:touche', secouer);
  bus.on('partie:gameover', () => { poursuite = false; });
  bus.on('partie:victoire', () => { poursuite = false; });

  let dernier = 0, cumul = 0, mesurees = 0;
  function adapter() {
    const t = performance.now(), d = t - dernier;
    dernier = t;
    if (fixe || d > 500) return; // onglet masqué ou chargement
    cumul += d;
    if (++mesurees < 45) return;
    const moyenne = cumul / mesurees;
    cumul = 0; mesurees = 0;
    if (moyenne > 36 && ratio > 0.6) {
      ratio = Math.max(0.6, ratio * 0.8);
      renderer.setPixelRatio(ratio);
      dimensionner();
    }
  }

  const decal = new THREE.Vector3();

  function rendre(dtReel) {
    adapter();
    const dt = Math.min(dtReel || 0, 0.1);
    temps += dt;
    images++; chrono += dtReel || 0;
    if (chrono >= 1) { ips = images / chrono; images = 0; chrono = 0; }
    if (echelle !== cible) {
      const p = vitesse * dt;
      echelle = Math.abs(cible - echelle) <= p ? cible : echelle + Math.sign(cible - echelle) * p;
    }
    camera.updateMatrixWorld();
    personnages.update(pause ? 0 : dt * echelle);

    const r = reduire();
    danger += ((poursuite && !r ? 1 : 0) - danger) * Math.min(1, dt * 4);
    if (r) danger = 0;
    post.uniforms.danger.value = danger * (0.85 + 0.15 * Math.sin(temps * 5));
    post.uniforms.grain.value = r ? 0 : 1;
    post.uniforms.temps.value = temps % 100;

    decal.set(0, 0, 0);
    if (secousse > 0 && !r && !pause) {
      const a = 0.05 * (secousse / 0.2);
      decal.set((Math.random() - 0.5) * a, (Math.random() - 0.5) * a, (Math.random() - 0.5) * a);
      secousse -= dt;
    }
    renderer.info.reset();
    renderer.clear();
    camera.position.add(decal);
    renderer.render(scene, camera);
    camera.position.sub(decal);
    post.rendre(renderer);
  }

  return {
    renderer, scene, camera, rendre,
    creerPersonnage: personnages.creerPersonnage,
    creerBallon: personnages.creerBallon,
    definirEclairage: personnages.definirEclairage, // utilisé par le monde
    mesures: () => ({
      appels: renderer.info.render.calls, triangles: renderer.info.render.triangles, images: Math.round(ips),
      geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures, resolution: ratio,
    }),
  };
}
