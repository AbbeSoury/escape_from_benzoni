// Lampe torche : une seule lumière calculée pendant le jeu, avec sa carte d'ombre, plus
// l'air du sous-sol (nuit brune, brouillard, poussière). Le reste de la lumière est cuit
// dans les sommets par monde/. `glsl` et `uniforms` sont partagés par tous les matériaux
// éclairés : décor, personnages, vapeur.
import * as THREE from 'three';

const CONE = 24 * Math.PI / 180; // demi-angle utile
const CHAMP = 74; // degrés couverts par la carte d'ombre : le cône et sa pénombre
const MAIN = new THREE.Vector3(0.21, -0.27, -0.06); // lampe tenue à droite, plus bas que l'œil : les ombres se décalent

// Couches three.js : 0 = visible ; COUCHE_OMBRE = arrête la lumière, par sa seule forme ;
// COUCHE_OMBRE_AJOUREE = arrête la lumière avec sa découpe (filets, sprites).
export const COUCHE_OMBRE = 1;
export const COUCHE_OMBRE_AJOUREE = 2;

const GLSL = `
  uniform vec3 lampePos, lampeDir; uniform float lampeForce, vapeurIci;
  uniform mat4 lampeMat; uniform sampler2DShadow lampeOmbre; uniform float lampeTexel;
  const vec3 LAMPE = vec3(1., .77, .46);           // #FFE8BD, un rien plus chaud
  const vec3 NUIT = vec3(.0052, .0021, .0017);     // #271411 assombri : jamais de noir pur
  // Lumière de la lampe reçue en p, de normale n. 0 à environ 1,4.
  float eclatLampe(vec3 p, vec3 n){
    if (lampeForce < .004) return 0.;
    vec3 d = p - lampePos; float r = length(d); d /= r;
    float c = dot(d, lampeDir);
    if (c < .80 || r > 27.) return 0.;
    float k = smoothstep(.893, .936, c) * (.62 + .78 * smoothstep(.945, .997, c));
    k += .09 * smoothstep(.80, .90, c);                                    // pénombre autour du cône
    k *= 1. - .10 * smoothstep(.0035, .0, abs(c - .958));                   // léger anneau du réflecteur
    k *= (1. - smoothstep(12., 27., r)) / (1. + r * r * .011) * (.30 + .70 * smoothstep(1., 7.5, r)) * smoothstep(.0, .9, r); // de près, l'œil s'habitue
    float f = dot(n, -d); if (f < -.2) return 0.;
    k *= clamp(f * .72 + .28, 0., 1.);
    vec4 q = lampeMat * vec4(p + n * (.018 + r * .0035) - d * .02, 1.); q.xyz /= q.w;
    float e = lampeTexel * 1.1;
    float o = texture(lampeOmbre, vec3(q.xy + vec2(e, e * .4), q.z)) + texture(lampeOmbre, vec3(q.xy + vec2(-e * .4, e), q.z))
            + texture(lampeOmbre, vec3(q.xy + vec2(-e, -e * .4), q.z)) + texture(lampeOmbre, vec3(q.xy + vec2(e * .4, -e), q.z));
    return k * o * .25 * lampeForce * 4.7;
  }
  float brouillard(float dist){
    float f = pow(max(dist - 5., 0.) / 11., 1.35) + dist * dist * .16 * vapeurIci;
    return 1. - exp(-f);
  }
  // Air entre l'œil et p : nuit brune, et le faisceau qui s'y devine.
  vec3 air(vec3 oeil, vec3 p, float dist){
    vec3 v = (p - oeil) / dist;
    float dans = smoothstep(.84, 1., dot(v, lampeDir));
    float e = 1. - exp(-dist * (.05 + .5 * vapeurIci));
    return NUIT * (1. + .25 * vapeurIci) + LAMPE * lampeForce * dans * dans * e * (.034 + .06 * vapeurIci) + LAMPE * lampeForce * e * .0062;
  }`;

export function creerLampe({ renderer, scene, camera }) {
  let taille = 1024;
  const cible = new THREE.WebGLRenderTarget(taille, taille, { format: THREE.RedFormat, depthBuffer: true, generateMipmaps: false });
  const profondeur = new THREE.DepthTexture(taille, taille, THREE.UnsignedIntType);
  profondeur.compareFunction = THREE.LessEqualCompare;
  profondeur.magFilter = profondeur.minFilter = THREE.LinearFilter;
  cible.depthTexture = profondeur;

  const oeil = new THREE.PerspectiveCamera(CHAMP, 1, 0.1, 28);
  oeil.rotation.order = 'YXZ';
  const plein = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
  const uniforms = {
    lampePos: { value: new THREE.Vector3() }, lampeDir: { value: new THREE.Vector3(0, 0, -1) }, lampeForce: { value: 0 },
    lampeMat: { value: new THREE.Matrix4() }, lampeOmbre: { value: null }, lampeTexel: { value: 1 / taille }, vapeurIci: { value: 0 },
  };
  const cadre = new THREE.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);

  let force = 0, tremblement = 0, temps = 0;
  const dir = new THREE.Vector3(0, 0, -1), visee = new THREE.Vector3(), base = new THREE.Vector3(), avant = new THREE.Vector3();

  // --- Poussière prise dans le faisceau : un seul appel, position calculée par la carte graphique
  const N = 420, graines = new Float32Array(N * 3);
  for (let i = 0; i < N * 3; i++) graines[i] = Math.random();
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(graines, 3));
  const mat = new THREE.ShaderMaterial({
    uniforms: { ...uniforms, temps: { value: 0 }, echelle: { value: 1 } },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `uniform float temps, echelle, lampeForce; uniform vec3 lampePos, lampeDir; varying float vk;
      void main(){
        vec3 c = vec3(7., 3.2, 7.);
        vec3 p = position * c + vec3(sin(temps * .13 + position.y * 40.) * .4, -temps * .035 * (.4 + position.x), cos(temps * .11 + position.x * 50.) * .4);
        p = cameraPosition + mod(p - cameraPosition, c) - c * .5;
        vec3 d = p - lampePos; float r = length(d); d /= r;
        vk = lampeForce * smoothstep(.90, .97, dot(d, lampeDir)) * smoothstep(.35, 1., r) * smoothstep(4.2, 1.5, r);
        vec4 q = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * q;
        gl_PointSize = vk > .01 ? clamp(echelle * (.6 + position.z) * .0052 / -q.z, 1., 7.) : 0.;
      }`,
    fragmentShader: `varying float vk; void main(){ float r = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(vec3(1., .8, .52) * vk * .30 * smoothstep(1., .1, r), 1.); }`,
  });
  const poussiere = new THREE.Points(geo, mat);
  poussiere.frustumCulled = false; poussiere.renderOrder = 5;
  scene.add(poussiere);

  // reduit : « Réduire les effets » ; lente : l'image dépasse 25 ms.
  function preparer(dt, reduit, lente) {
    temps += dt;
    if (taille !== (lente ? 512 : 1024)) {
      taille = lente ? 512 : 1024; cible.setSize(taille, taille); uniforms.lampeTexel.value = 1 / taille;
    }
    camera.getWorldDirection(visee);
    base.copy(MAIN).applyQuaternion(camera.quaternion).add(camera.position);
    // Le poignet suit le regard avec un léger retard ; sans retard après une téléportation.
    if (dt <= 0 || dir.dot(visee) < 0.7 || avant.distanceTo(base) > 1.5) dir.copy(visee);
    else dir.lerp(visee, 1 - Math.exp(-dt * 13)).normalize();
    avant.copy(base);
    const a = reduit ? 0 : 0.004 + 0.02 * tremblement;
    const o = oeil;
    o.position.copy(base);
    o.up.set(0, 1, 0);
    // La lampe est décalée : elle vise le point que l'œil regarde à 7 m.
    visee.copy(dir).multiplyScalar(7).add(camera.position);
    visee.x += Math.sin(temps * 1.3 + Math.sin(temps * 17) * tremblement) * a * 7;
    visee.y += Math.sin(temps * 1.9 + Math.cos(temps * 23) * tremblement) * a * 7;
    o.lookAt(visee); o.updateMatrixWorld(true);
    uniforms.lampePos.value.copy(o.position);
    o.getWorldDirection(uniforms.lampeDir.value);
    uniforms.lampeMat.value.copy(cadre).multiply(o.projectionMatrix).multiply(o.matrixWorldInverse);
    poussiere.visible = !reduit && force > 0.01;
    mat.uniforms.temps.value = temps % 600;
    renderer.getDrawingBufferSize(tampon); mat.uniforms.echelle.value = tampon.y;

    // Carte d'ombre. La lampe est coupée pendant cette passe : ses propres matériaux la liraient.
    uniforms.lampeForce.value = 0; uniforms.lampeOmbre.value = null;
    if (force > 0.004) {
      renderer.setRenderTarget(cible); renderer.clear();
      const fond = scene.background; scene.background = null;
      o.layers.set(COUCHE_OMBRE); scene.overrideMaterial = plein; renderer.render(scene, o); scene.overrideMaterial = null;
      o.layers.set(COUCHE_OMBRE_AJOUREE); renderer.render(scene, o);
      scene.background = fond; renderer.setRenderTarget(null);
      uniforms.lampeOmbre.value = profondeur;
      uniforms.lampeForce.value = force;
    }
  }
  const tampon = new THREE.Vector2();

  return {
    uniforms, glsl: GLSL, preparer, CONE,
    definir({ allumee, intensite = 1, tremblement: t = 0 }) { force = allumee ? Math.max(0, Math.min(1, intensite)) * 1.0 : 0; tremblement = Math.max(0, Math.min(1, t)); },
    get force() { return force; },
    position: oeil.position,
  };
}
