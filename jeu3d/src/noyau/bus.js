// Bus d'événements. Le journal garde les derniers événements pour le débogage.
const TAILLE_JOURNAL = 300;

export function creerBus() {
  const ecouteurs = new Map();
  const bus = {
    journal: [],
    horloge: null, // fonction posée par main.js : temps de jeu, pour dater le journal
    on(nom, fn) {
      if (!ecouteurs.has(nom)) ecouteurs.set(nom, []);
      ecouteurs.get(nom).push(fn);
      return () => {
        const liste = ecouteurs.get(nom);
        const i = liste.indexOf(fn);
        if (i >= 0) liste.splice(i, 1);
      };
    },
    emit(nom, contenu) {
      if (bus.journal.length >= TAILLE_JOURNAL) bus.journal.shift();
      bus.journal.push({ t: bus.horloge ? bus.horloge() : 0, nom, contenu });
      const liste = ecouteurs.get(nom);
      if (!liste) return;
      for (let i = 0; i < liste.length; i++) {
        // Un écouteur en panne (son, décor) ne doit pas arrêter la partie.
        try { liste[i](contenu); } catch (erreur) { console.error(`Écouteur de « ${nom} »`, erreur); }
      }
    },
  };
  return bus;
}
