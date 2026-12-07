import type { EtapeCorrection } from "../../../export/genererFeuilleExercices";
import { calcul, lettreEtape, ligne, piege, resultat, texte, utilise } from "../../../export/corrigeTableau";
import type { ExerciceTL } from "./index";
import type { PhaseTL } from "./format";
import { COURS_16, phasesTL, reponse } from "./format";

/**
 * Corrigé détaillé « comme au tableau » de `56gen108`, une lettre par écran : relation entre les grandeurs, relation
 * dérivée par rapport au temps, valeur de l'instant et vitesse cherchée (avec son signe).
 */

const t = texte;
type E = ExerciceTL;

function etape(e: E, p: PhaseTL, l: string): EtapeCorrection[] {
  switch (p) {
    case "relation":
      return [
        utilise(l, [t(`${e.utiliseRelation} ${COURS_16}`)]),
        calcul(l, e.lignesRelation.map(([a, b]) => ligne(a, b))),
        resultat(l, reponse(e, p)),
        piege(l, [t("Remplacer tout de suite par les valeurs de l'instant : la relation doit rester vraie à chaque instant.")]),
      ];
    case "derivee":
      return [
        utilise(l, [t(e.variante === "hyperbole" ? "On dérive chaque côté par rapport au temps : règle du produit, la constante donne 0." : "On dérive chaque côté par rapport au temps : règle de la chaîne, la constante donne 0.")]),
        calcul(l, [ligne(e.relationL, "la relation de l'étape précédente"), ligne(e.deriveeL, "dérivée par rapport au temps")]),
        resultat(l, reponse(e, p)),
        piege(l, [t("Oublier la règle de la chaîne : la dérivée de x² par rapport au temps est 2x·x′, pas 2x.")]),
      ];
    case "valeur":
      return [
        utilise(l, [t("On remplace par les valeurs de l'instant, puis on isole la vitesse cherchée. Le signe dit le sens : négatif si la grandeur diminue.")]),
        calcul(l, e.lignesValeur.map(([a, b]) => ligne(a, b))),
        resultat(l, reponse(e, p)),
        piege(l, [t(e.diminue ? "Donner une vitesse positive alors que la grandeur diminue." : "Oublier qu'une grandeur qui augmente a une vitesse positive, ou se tromper d'unité.")]),
      ];
  }
}

export function correctionDetailleeTL(e: E): EtapeCorrection[] {
  return phasesTL(e).flatMap((p, i) => etape(e, p, lettreEtape(i)));
}
