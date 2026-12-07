// Copie 5e (6h) de `5e-4h/generateurs5e/detectiveDerivees/corrigeDetaille.ts` (56gen94 ← 5gen72, chantier D2 « Dérivées et applications » du 07/12/2026) — copiée pour que les deux années puissent diverger.
import type { EtapeCorrection, FragmentConsigne } from "../../../export/genererFeuilleExercices";
import { calcul, piege, resultat, texte, utilise, verification } from "../../../export/corrigeTableau";
import type { ExerciceDetectiveDerivees } from "./core/detectiveDerivees.types";
import { copie } from "./moteur/modeleDetectiveDerivees";
import { reponse } from "./ui/formatDetectiveDerivees";

/**
 * Corrigé détaillé « comme au tableau » de `5gen72`, une lettre par écran : a) le contrôle de la
 * ligne fausse (la ligne refaite, « et non … comme dans la copie ») ; b) la règle juste du cours,
 * illustrée sur un exemple simple ; c) la résolution reprise à partir de la ligne fausse, avec une
 * vérification (point de tangence, valeurs des extremums). Contenu tiré du modèle (`copie`), même
 * source que l'écran.
 */

const fr = (x: unknown) => x as FragmentConsigne[];

export function correctionDetailleeDetectiveDerivees(e: ExerciceDetectiveDerivees): EtapeCorrection[] {
  const c = copie(e);
  const verif = c.corrigeC.verification;
  return [
    utilise("a", fr(c.corrigeA.utilise)),
    calcul("a", c.corrigeA.lignes),
    resultat("a", fr(reponse(e, "ligne"))),
    piege("a", [texte("Signaler une ligne qui découle correctement de l'erreur : son calcul est juste, seul son point de départ est faux.")]),
    utilise("b", fr(c.corrigeB.utilise)),
    calcul("b", c.corrigeB.lignes),
    resultat("b", fr(reponse(e, "erreur"))),
    utilise("c", fr(c.corrigeC.utilise)),
    calcul("c", c.corrigeC.lignes),
    resultat("c", fr(reponse(e, "correction"))),
    ...(verif ? [verification("c", fr(verif.utilise), verif.lignes)] : []),
    piege("c", fr(c.piege)),
  ];
}
