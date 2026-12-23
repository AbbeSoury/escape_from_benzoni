// Finition « papier imprimé » : vignettage, grain, trame et teinte de poursuite.
// Un seul triangle mélangé par-dessus l'image, sans cible de rendu intermédiaire :
// l'anticrénelage du navigateur est conservé et le coût par pixel reste minime.
import * as THREE from 'three';

export function creerPost() {
  const uniforms = {
    temps: { value: 0 }, ratio: { value: 1 }, taille: { value: new THREE.Vector2(1, 1) },
    danger: { value: 0 }, grain: { value: 1 },
  };
  const materiau = new THREE.ShaderMaterial({
    uniforms, depthTest: false, depthWrite: false, transparent: true,
    blending: THREE.CustomBlending, blendEquation: THREE.AddEquation,
    blendSrc: THREE.OneFactor, blendDst: THREE.SrcAlphaFactor,
    blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    // Résultat = rgb + image × alpha, directement en sRGB.
    fragmentShader: `
      varying vec2 vUv;
      uniform float temps, danger, grain; uniform vec2 taille;
      float h(vec2 p){ p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
      void main(){
        vec2 c = vUv - .5;
        float d = dot(c, c) * 2.; // 0 au centre, 1 aux coins
        float vig = 1. - .46 * smoothstep(.18, 1.1, d);
        vec3 ajout = vec3(.153, .078, .067) * (1. - vig) * .55;
        float bord = danger * smoothstep(.24, 1.05, d);
        ajout += vec3(.62, .13, .08) * bord * .40;
        vig *= 1. - .55 * bord;
        vec2 px = floor(vUv * taille / max(1., taille.y / 720.));
        float g = h(px + floor(temps * 12.) * 17.) - .5;
        float trame = sin((px.x + px.y) * 1.571) * sin((px.x - px.y) * 1.571);
        float n = grain * (g * .055 + trame * .012);
        gl_FragColor = vec4(ajout + max(n, 0.) * .5, vig * (1. + min(n, 0.) * 1.6));
      }`,
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
  const triangle = new THREE.Mesh(geo, materiau);
  triangle.frustumCulled = false;
  const scene = new THREE.Scene();
  scene.add(triangle);
  const camera = new THREE.Camera();
  return {
    uniforms,
    taille(l, h) { uniforms.taille.value.set(l, h); },
    rendre(renderer) { renderer.render(scene, camera); },
  };
}
