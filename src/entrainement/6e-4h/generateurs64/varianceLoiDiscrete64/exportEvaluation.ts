// Copie 6e (4h) de `6e-6h/generateurs6e/varianceLoiDiscrete/exportEvaluation.ts` (64gen84 ← 6gen110, « Variables aléatoires et lois de probabilités », chantier GÉNÉRATEURS A du chapitre 7, 15/12/2026) — copiée pour que les deux années puissent diverger.
import type { AdaptateurFeuilleExercices, BaremeExercice, BlocCorrection, CriteresDifficulte, EnoncePapier, FragmentConsigne, ProfilInstance, SectionExercice } from "../../../export/genererFeuilleExercices";
import { etapesDuCorrige } from "../../../export/niveauDifficulte";
import { lettreEtape, latex, texte } from "../../../export/corrigeTableau";
import type { Exercice110, Variante110 } from "./core/varianceLoiDiscrete";
import { phases110 } from "./core/varianceLoiDiscrete";
import { consigne110, consigneGlobale110, reponse110, situation110, tableauLatex110 } from "./ui/formatVarianceLoiDiscrete";
import { fr, texteAvantFormule } from "../../../6e-6h/ui6e/outilsVariablesAleatoiresLotH1";
import { CATALOGUE_110, construireAvecVariante110, genererExercice110 } from "./index";
import { correctionDetaillee110 } from "./corrigeDetaille";

/**
 * Adaptateur papier de `6gen110` « Variance et écart-type d'une loi discrète ». Énoncé papier =
 * situation + tableau de la loi (KaTeX) + consigne globale ; les écrans deviennent les étapes du
 * corrigé. Profil : `calcul: 'exacte'` (décision du 24/11 : la Casio Graph Math+ donne directement la
 * moyenne et l'écart-type d'une liste pondérée ; σ est un décimal exact, faisable sans calculatrice). 6e (4h) : variante
 * `risque` retirée (aucun exercice du manuel 4h). Regroupement a), b), c) écarté :
 * contexte et tableau propres à chaque instance (comme gen34).
 */

type E = Exercice110;
const t = texte;

const entete = (e: E): FragmentConsigne[] => [...fr(texteAvantFormule(situation110(e))), latex(tableauLatex110(e))];

function construireEnonce(e: E): SectionExercice {
  return { enteteFragments: entete(e), questions: phases110(e).map((p) => ({ consigne: fr(consigne110(e, p)) })) };
}

function reponseBreve(e: E): FragmentConsigne[] {
  const ph = phases110(e);
  return ph.flatMap((p, i) => [...(i > 0 ? [t(" ; ")] : []), ...fr(reponse110(e, p))]);
}

function enoncePapier(e: E): EnoncePapier {
  return {
    section: { enteteFragments: entete(e), questions: [{ consigne: fr(consigneGlobale110(e)) }] },
    etapesParQuestion: [phases110(e).map((_, i) => lettreEtape(i))],
    reponseBreve: reponseBreve(e),
  };
}

function construireCorrection(e: E): BlocCorrection[] {
  return [{ type: "paragraphe", fragments: reponseBreve(e) }];
}

function criteresDifficulte(e: E): CriteresDifficulte {
  // `calcul` : formules imposées par la consigne (méthode 0) ; piège dans les DONNÉES : une valeur
  // négative (carré d'un négatif).
  return { ...etapesDuCorrige(correctionDetaillee110(e), []), methode: 0, piege: e.loi.valeurs[0]! < 0 ? 1 : 0, nombres: 0 };
}

function bareme(e: E): BaremeExercice {
  const ph = phases110(e);
  const pts = [1, 1, 1, 1];
  const libelles: Record<string, string> = {
    esperance: "Espérance (somme pondérée) : ",
    carres: "E(X²) (valeurs au carré, pondérées) : ",
    variance: "Variance par la formule V(X) = E(X²) − [E(X)]² : ",
    ecartType: "Écart-type (racine de la variance) : ",
  };
  return {
    reponseFinale: reponseBreve(e),
    criteres: ph.map((p, i) => ({ sousQuestion: lettreEtape(i), critere: [t(libelles[p]!), ...fr(reponse110(e, p))], points: pts[i]! })),
    erreursFrequentes: [
      { description: [t("Moyenne simple des valeurs au lieu de la moyenne pondérée")], cout: "0 pt sur l'espérance" },
      { description: [t("Carré de l'espérance oublié dans la formule de calcul de la variance")], cout: "0 pt sur la variance" },
      { description: [t("Variance donnée comme écart-type (racine oubliée)")], cout: "0 pt sur l'écart-type" },
    ],
    reponsesAcceptees: [[t("Toute écriture exacte équivalente (fraction ou décimal)")]],
  };
}

export function profil110(_e: E): ProfilInstance {
  return { casParticulier: null, calcul: "exacte" };
}

export const adaptateurEvaluation110: AdaptateurFeuilleExercices<E> = {
  titreDocument: "Variance et écart-type — Évaluation",
  nomFichierBase: "variance-ecart-type",
  genererInstance: genererExercice110,
  catalogueVariantes: CATALOGUE_110,
  genererInstanceAvecVariante: (id: string) => construireAvecVariante110(id as Variante110),
  construireEnonce,
  construireCorrection,
  criteresDifficulte,
  reponseBreve,
  correctionDetaillee: correctionDetaillee110,
  bareme,
  enoncePapier,
  profilInstance: profil110,
};
