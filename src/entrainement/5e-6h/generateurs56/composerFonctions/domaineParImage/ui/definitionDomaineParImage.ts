// Copie 5e (6h) de `5e-4h/ui5e/definitionDomaineParImage.ts` (variante « domaine par l'image » de 56gen54 ← 5gen62, chantier D1 « Limites et asymptotes » du 04/12/2026) — renvois au cours de la 5e (6h).
import type { ExerciceDomaineParImage } from "../../../../../5e-4h/core5e/domaineParImage";
import type { DefinitionEcrans } from "../../../../../5e-4h/ui5e/ecransTrigo.types";
import type { PhaseDomaineParImage } from "./formatDomaineParImage";
import { aide1, aide2, consigne, consigneGenerale, libelle, messageIllisible, phases, recap, reponse } from "./formatDomaineParImage";
import { lignesDeSaisie } from "../../../../../5e-4h/ui5e/ensembleGuideTexte";
import { aReprendre as aReprendreLignes, diagnostiquer as diagnostiquerLignes, piege as piegeLignes } from "../moteur/verificationDomaineParImage";
import { correctionDetailleeDomaineParImage } from "../corrigeDetaille";

/** Aperçu de l'ensemble construit, écran par écran. */
const PREFIXES: Record<PhaseDomaineParImage, string> = {
  image: "\\operatorname{Im} g=",
  domaine: "\\operatorname{dom} f=",
  valeurs: "\\operatorname{Im} g\\cap\\operatorname{dom} f=",
  composee: "\\operatorname{dom}(f\\circ g)=",
};

/** `5gen62` : quatre écrans d'ensemble (Im g, dom f, Im g ∩ dom f, dom(f∘g)), bouton ∅ toujours
 * présent (le domaine vide n'est jamais trahi par l'écran). Lot 3 de la saisie : chaque ensemble est CONSTRUIT avec le
 * constructeur du professeur (`EnsembleReelGuideBuilder`, « ℝ (tout) », « ℝ (sauf) », « Intervalle(s) », « ∅ (vide) ») ;
 * son texte est converti en lignes d'intervalles (`lignesDeSaisie`), lues par la vérification d'origine. */
export const DEFINITION_DOMAINE_PAR_IMAGE: DefinitionEcrans<ExerciceDomaineParImage, PhaseDomaineParImage> = {
  phases,
  estChoix: () => false,
  mode: (_e, p) => ({ type: "ensemble", prefixApercu: PREFIXES[p], avecVide: true }),
  libelle,
  consigneGenerale,
  consigne,
  aide1,
  aide2,
  diagnostiquer: (e, p, v) => diagnostiquerLignes(e, p, lignesDeSaisie(v)),
  aReprendre: (e, p, v) => aReprendreLignes(e, p, lignesDeSaisie(v)),
  piege: (e, p, v) => piegeLignes(e, p, lignesDeSaisie(v)),
  messageIllisible: () => messageIllisible(),
  reponseAttendue: reponse,
  recap,
  correction: correctionDetailleeDomaineParImage,
};
