// Le monde : charge le décor du niveau en cours, le fait vivre et le libère.
// Les constructeurs n'apportent que des formes ; tout le reste est dans socle.js.
import { creerMatieres } from './materiaux.js';
import { creerSocle } from './socle.js';
import { creerDecorPrologue } from './decors/prologue.js';
import { creerDecorTerrain } from './decors/terrain.js';
import { creerDecorVestiaires } from './decors/vestiaires.js';
import { creerDecorSalles } from './decors/salles.js';
import { creerDecorHall } from './decors/hall.js';

const CONSTRUCTEURS = { prologue: creerDecorPrologue, terrain: creerDecorTerrain, vestiaires: creerDecorVestiaires, salles: creerDecorSalles, hall: creerDecorHall };

export function creerMonde(contexte) {
  const { bus, rendu } = contexte;
  const desabonner = [];
  let matieres = null, socle = null, decor = null;

  function vider() { // géométries, matériaux et abonnements du niveau ; les matières communes restent
    decor?.detruire?.(); socle?.detruire();
    decor = socle = null;
  }

  function charger() {
    const { donnees } = contexte;
    if (!donnees) return;
    if (socle?.donnees !== donnees) {
      vider();
      socle = creerSocle(contexte, donnees, matieres);
      try { decor = CONSTRUCTEURS[donnees.id]?.(socle) || {}; } catch (erreur) {
        // Un décor en panne ne doit pas empêcher de jouer : ce qui manque passe en gris.
        console.error(`Décor « ${donnees.id} » incomplet`, erreur); decor = {};
      }
      socle.terminer();
    }
    socle.remettre(); // recommencer le même niveau ne reconstruit rien
    decor.remettre?.();
  }

  return {
    init() {
      matieres = creerMatieres(rendu.renderer, rendu.lampe);
      desabonner.push(bus.on('niveau:charger', charger));
    },
    update(dt) {
      if (!socle) return;
      socle.update(dt);
      decor.update?.(dt, { temps: contexte.etat.temps, reduit: socle.reduit(), cam: contexte.camera.position });
    },
    definirLumiere(zone, etat, fondu) { socle?.definirLumiere(zone, etat, fondu); },
    definirVapeur(id, active) { socle?.definirVapeur(id, active); },
    get socle() { return socle; }, // pour les essais
    detruire() { vider(); desabonner.forEach((f) => f()); matieres?.detruire(); },
  };
}
