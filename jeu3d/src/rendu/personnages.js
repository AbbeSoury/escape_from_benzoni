// Personnages en pixel art : panneaux tournés vers la caméra, axe vertical seulement.
// Atlas fabriqués par assets/characters/atlas-3d/generer_atlas.py (originaux intacts).
import * as THREE from 'three';

// [x, y, largeur, hauteur, centre horizontal] dans l'atlas, en pixels.
const CADRES = {
  philippe: {
    face: [[2, 2, 82, 105, 40.0]],
    facePas: [[87, 2, 82, 105, 40.0], [172, 2, 82, 105, 40.0]],
    dos: [[257, 2, 83, 109, 42.5]],
    dosPas: [[343, 2, 83, 109, 42.5], [429, 2, 83, 109, 42.5]],
    profil: [[515, 2, 63, 108, 33.0]],
    marche: [[581, 2, 31, 48, 15.5], [615, 2, 31, 48, 15.5], [649, 2, 30, 48, 14.5], [682, 2, 30, 48, 14.0], [715, 2, 31, 48, 15.5], [749, 2, 29, 48, 14.5], [781, 2, 31, 48, 15.5]],
    course: [[815, 2, 35, 47, 15.0], [853, 2, 36, 47, 13.0], [892, 2, 35, 46, 13.0], [930, 2, 35, 47, 13.5], [968, 2, 34, 47, 13.0], [2, 114, 37, 47, 13.5], [42, 114, 36, 47, 13.0]],
    geste: [[81, 114, 40, 47, 18.0], [124, 114, 40, 48, 19.5], [167, 114, 41, 48, 20.0], [211, 114, 41, 47, 18.5], [255, 114, 38, 47, 18.5]],
  },
  jacques: {
    face: [[2, 2, 88, 112, 44.5]],
    facePas: [[93, 2, 88, 112, 44.5], [184, 2, 88, 112, 44.5]],
    dos: [[275, 2, 82, 110, 43.5]],
    dosPas: [[360, 2, 82, 110, 43.5], [445, 2, 82, 110, 43.5]],
    profil: [[530, 2, 67, 110, 32.0]],
    marche: [[600, 2, 38, 47, 20.0], [641, 2, 37, 49, 17.0], [681, 2, 37, 48, 17.5], [721, 2, 37, 47, 17.5], [761, 2, 38, 49, 18.0], [802, 2, 37, 49, 18.0], [842, 2, 37, 49, 18.0]],
    rire: [[882, 2, 42, 51, 20.0], [927, 2, 41, 50, 20.0], [971, 2, 43, 51, 21.0], [2, 117, 41, 51, 19.5], [46, 117, 43, 51, 20.0]],
    lancer: [[92, 117, 48, 54, 19.5], [143, 117, 40, 54, 16.0], [186, 117, 45, 55, 16.0], [234, 117, 45, 55, 17.5], [282, 117, 44, 54, 15.0], [329, 117, 44, 50, 15.5]],
  },
};

const FICHES = {
  philippe: { taille: 1.8, animations: { immobile: 0, marche: 8, course: 12, geste: 6 } },
  jacques: { taille: 1.7, animations: { immobile: 0, marche: 8, rire: 8, lancer: 8 } },
};
const TAILLE_ATLAS = [1024, 256];
const RAD = Math.PI / 180;

function textureOmbre() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  const d = g.createRadialGradient(32, 32, 4, 32, 32, 31);
  d.addColorStop(0, 'rgba(24,8,6,.78)');
  d.addColorStop(0.55, 'rgba(24,8,6,.42)');
  d.addColorStop(1, 'rgba(24,8,6,0)');
  g.fillStyle = d;
  g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function textureBallon() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 128;
  const g = c.getContext('2d');
  const d = g.createLinearGradient(0, 0, 0, 128);
  d.addColorStop(0, '#b8481f'); d.addColorStop(0.45, '#8c2f1a'); d.addColorStop(1, '#471811');
  g.fillStyle = d; g.fillRect(0, 0, 256, 128);
  g.strokeStyle = '#F3D7A0'; g.lineWidth = 5; // coutures crème : ne se confond pas avec la peau
  for (let x = 0; x <= 256; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 128); g.stroke(); }
  g.beginPath(); g.moveTo(0, 60); g.bezierCurveTo(80, 44, 170, 78, 256, 60); g.stroke();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function creerPersonnages({ scene, camera }) {
  const chargeur = new THREE.TextureLoader();
  const plan = new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0);
  const solGeo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  const ombreMat = new THREE.MeshBasicMaterial({ map: textureOmbre(), transparent: true, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const tous = [];
  const ballons = [];
  let eclairage = null; // (x, z) → [r, v, b], fourni par le monde
  let balloMat = null;
  let contourMat = null;
  let ballonGeo = null;

  function creerOmbre(l, p) {
    const o = new THREE.Mesh(solGeo, ombreMat);
    o.scale.set(l, 1, p);
    o.position.y = 0.012;
    o.renderOrder = 2;
    return o;
  }

  function creerPersonnage(nom) {
    const fiche = FICHES[nom];
    if (!fiche) throw new Error(`Personnage inconnu : ${nom}`);
    const objet = new THREE.Group();
    objet.name = nom;
    objet.visible = false;
    const texture = chargeur.load(new URL(`../../../assets/characters/atlas-3d/${nom}_atlas.png`, import.meta.url).href,
      () => { p.charge = true; objet.visible = p.visible; });
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.magFilter = texture.minFilter = THREE.NearestFilter;
    texture.generateMipmaps = false;
    const materiau = new THREE.MeshBasicMaterial({ map: texture, alphaTest: 0.5, side: THREE.DoubleSide });
    const panneau = new THREE.Mesh(plan, materiau);
    objet.add(panneau, creerOmbre(1.35, 0.75));
    scene.add(objet);

    const p = { objet, panneau, materiau, texture, nom, charge: false, visible: true, yaw: 0, anim: 'immobile',
      boucle: true, ips: 0, t: 0, vue: 'face', lumiere: [1, 1, 1] };
    tous.push(p);
    return {
      objet,
      definirPosition(x, z) { objet.position.set(x, 0, z); },
      definirOrientation(yaw) { p.yaw = yaw; },
      jouer(animation, { boucle = true, ips } = {}) {
        let a = animation;
        if (!(a in fiche.animations)) {
          console.warn(`Animation absente pour ${nom} : ${animation}. Image fixe à la place.`);
          a = 'immobile';
        }
        if (a !== p.anim || (!boucle && p.fini)) { p.t = 0; p.fini = false; }
        p.anim = a;
        p.boucle = boucle;
        p.ips = ips ?? fiche.animations[a];
      },
      definirVisible(b) { p.visible = !!b; objet.visible = p.visible && p.charge; },
      get animation() { return p.anim; },
    };
  }

  function creerBallon() {
    if (!ballonGeo) {
      // Dégonflé : une sphère aplatie avec un creux.
      ballonGeo = new THREE.SphereGeometry(0.15, 14, 10);
      const pos = ballonGeo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
        const r = Math.hypot(x, z) / 0.15;
        pos.setY(i, y * 0.68 - (y > 0 ? 0.05 * Math.max(0, 1 - r * 1.5) : 0) + 0.018 * Math.sin(x * 30 + z * 17));
      }
      balloMat = new THREE.MeshBasicMaterial({ map: textureBallon() });
      contourMat = new THREE.MeshBasicMaterial({ color: '#271411', side: THREE.BackSide });
    }
    const groupe = new THREE.Group();
    const m = new THREE.Mesh(ballonGeo, balloMat);
    const contour = new THREE.Mesh(ballonGeo, contourMat);
    contour.scale.setScalar(1.14);
    m.add(contour);
    m.rotation.z = 0.55;
    const o = creerOmbre(0.42, 0.42);
    groupe.add(m, o);
    groupe.visible = false;
    scene.add(groupe);
    const b = { groupe, m, o };
    ballons.push(b);
    return {
      definirPosition(x, y, z) {
        m.rotation.y += Math.hypot(x - groupe.position.x, z - groupe.position.z) * 4;
        groupe.position.set(x, 0, z);
        m.position.y = Math.max(0.08, y);
      },
      definirVisible(v) { groupe.visible = !!v; },
    };
  }

  // Angle entre le regard du personnage et la caméra, en degrés : 0 = il nous fait face.
  function choisirVue(p, angle) {
    const a = Math.abs(angle);
    const marge = 6; // évite d'osciller entre deux vues
    const seuilFace = p.vue === 'face' ? 38 + marge : 38 - marge;
    const seuilDos = p.vue === 'dos' ? 120 - marge : 120 + marge;
    if (a > seuilDos) return 'dos';
    return a < seuilFace ? 'face' : 'profil';
  }

  function update(dtJeu) {
    for (const p of tous) {
      if (!p.objet.visible) continue;
      const pos = p.objet.position;
      const dx = camera.position.x - pos.x, dz = camera.position.z - pos.z;
      p.panneau.rotation.y = Math.atan2(dx, dz);
      const versCamera = Math.atan2(-dx, -dz); // même convention que yaw
      let angle = (versCamera - p.yaw) / RAD;
      angle = ((angle + 540) % 360 + 360) % 360 - 180;
      p.vue = choisirVue(p, angle);
      p.t += dtJeu;

      const cadres = CADRES[p.nom];
      const bouge = p.anim === 'marche' || p.anim === 'course';
      let liste, i = 0, miroir = 1, saut = 0, penche = 0;
      const pas = p.t * p.ips / 3.5; // un pas toutes les 3,5 images
      if (p.vue === 'dos' || (p.vue === 'face' && bouge)) {
        // De dos (A8), et de face en mouvement : pas alternés, avec un rebond de 4 cm.
        if (bouge) {
          const phase = pas % 2;
          liste = phase % 1 < 0.6 ? cadres[p.vue + 'Pas'] : cadres[p.vue];
          i = Math.min(Math.floor(phase), liste.length - 1);
          saut = 0.04 * Math.abs(Math.sin(pas * Math.PI));
          penche = Math.sin(pas * Math.PI) * (p.anim === 'course' ? 0.07 : 0.04);
        } else liste = cadres[p.vue];
      } else if (p.anim === 'geste' && p.vue === 'face') {
        // Face à face : la grande image de face, qui tape du pied d'impatience.
        const battement = p.t * 1.6 % 1;
        liste = battement < 0.35 && p.t % 3.4 < 2.2 ? cadres.facePas : cadres.face;
        penche = Math.sin(p.t * 2.1) * 0.03;
      } else if (p.anim === 'immobile') {
        liste = cadres[p.vue];
        // Le profil est dessiné vers la gauche de l'image.
        if (p.vue === 'profil' && angle < 0) miroir = -1;
        penche = Math.sin(p.t * 1.7) * 0.025;
      } else {
        liste = cadres[p.anim];
        i = Math.floor(p.t * p.ips);
        if (p.boucle) i %= liste.length;
        else if (i >= liste.length) { i = liste.length - 1; p.fini = true; }
        // Les animations sont dessinées vers la droite de l'image.
        if (angle > 0) miroir = -1;
      }
      const [x, y, l, h, centre] = liste[i];
      const t = p.texture;
      t.repeat.set(l / TAILLE_ATLAS[0] * miroir, h / TAILLE_ATLAS[1]);
      t.offset.set((miroir > 0 ? x : x + l) / TAILLE_ATLAS[0], 1 - (y + h) / TAILLE_ATLAS[1]);
      // Échelle par animation : la hauteur du premier cadre donne la taille réelle.
      const ref = liste === cadres.lancer ? 50 : Math.max(...liste.map((c) => c[3]));
      const m = FICHES[p.nom].taille / ref;
      p.panneau.scale.set(l * m, h * m, 1);
      const decal = (l / 2 - centre) * m * miroir;
      const ry = p.panneau.rotation.y;
      p.panneau.position.set(Math.cos(ry) * decal, saut, -Math.sin(ry) * decal);
      p.panneau.rotation.order = 'YXZ';
      p.panneau.rotation.z = penche;

      const l3 = eclairage ? eclairage(pos.x, pos.z) : [1, 1, 1];
      for (let k = 0; k < 3; k++) p.lumiere[k] += (Math.max(0.42, Math.min(1.12, l3[k])) - p.lumiere[k]) * Math.min(1, dtJeu * 6 + 0.02);
      p.materiau.color.setRGB(...p.lumiere);
    }
  }

  return { creerPersonnage, creerBallon, update, definirEclairage(f) { eclairage = f; } };
}
