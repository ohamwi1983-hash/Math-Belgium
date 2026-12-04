// Copie 5e (6h) de `5e-4h/ui5e/definitionLimitesConjuguee.ts` (56gen59 ← 5gen64, chantier D2 « Limites et asymptotes » du 04/12/2026) — copiée pour que les deux années puissent diverger.
import type { ExerciceConjuguee } from "../core/limitesConjuguee";
import type { ChampEcran, DefinitionEcrans } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import type { PhaseConjuguee } from "./formatLimitesConjuguee";
import { aide1, aide2, champsPartielles, consigne, consigneGenerale, libelle, libelleLimite, messageIllisible, optionsForme, PHASES, RACCOURCIS_LIMITE, recap, reponse } from "./formatLimitesConjuguee";
import { approchee, aReprendre, diagnostiquer, piege } from "../moteur/verificationLimitesConjuguee";
import { saisieTrigVersLatex } from "../../../../5e-4h/moteur5e/saisieTrig";
import { correctionDetailleeConjuguee } from "../corrigeDetaille";

/** Aperçu KaTeX d'un nombre saisi (rien pour un entier simple ni pour un infini). */
function apercuNombre(t: string): string | null {
  if (/∞|inf/i.test(t)) return null;
  const l = saisieTrigVersLatex(t);
  return l && !/^-?[\d{},]+$/.test(l) ? l : null;
}

const RACCOURCIS_EXPR = [
  { libelle: "√", texte: "√(" },
  { libelle: "x²", texte: "x²" },
  { libelle: ")", texte: ")" },
];

function champsTransformer(e: ExerciceConjuguee): ChampEcran[] {
  if (e.sous === "E1") return [{ label: "Facteur devant la racine", placeholder: "ex. : 2x", apercu: true }];
  if (e.sous === "G")
    return [
      { label: "Conjuguée du numérateur", placeholder: "ex. : √(x + 7) + 2", apercu: true, raccourcis: RACCOURCIS_EXPR },
      { label: "Conjuguée du dénominateur", placeholder: "ex. : √(x − 1) + 5", apercu: true, raccourcis: RACCOURCIS_EXPR },
    ];
  return [
    { label: "Expression conjuguée", placeholder: "ex. : √(x + 7) − 2", apercu: true, raccourcis: RACCOURCIS_EXPR },
    { label: "Produit de l'expression par sa conjuguée", placeholder: "ex. : 7x − 2", apercu: true, raccourcis: RACCOURCIS_EXPR },
  ];
}

/** `5gen64` : forme (choix fermé), transformation (conjuguée + produit, ou facteur |x| = −x),
 * limites partielles (deux champs), limite exacte (un champ). */
export const DEFINITION_LIMITES_CONJUGUEE: DefinitionEcrans<ExerciceConjuguee, PhaseConjuguee> = {
  phases: () => PHASES,
  estChoix: (_e, p) => p === "forme",
  mode: (e, p) => {
    if (p === "forme") return { type: "choix", options: optionsForme() };
    if (p === "transformer") return { type: "champs", champs: champsTransformer(e) };
    if (p === "partielles") return { type: "champs", champs: champsPartielles(e).map((c) => ({ ...c, apercuLatex: apercuNombre })) };
    return { type: "champs", champs: [{ label: "Valeur exacte de la limite", labelLatex: libelleLimite(e), placeholder: "ex. : 3/2, −1/4 ou √3/6", apercuLatex: apercuNombre, raccourcis: RACCOURCIS_LIMITE }] };
  },
  libelle,
  consigneGenerale,
  consigne,
  aide1,
  aide2,
  aidesChoixDeuxNiveaux: true,
  diagnostiquer,
  piege,
  approchee,
  aReprendre,
  piegeChoixRevele: true,
  messageIllisible,
  reponseAttendue: reponse,
  recap,
  correction: correctionDetailleeConjuguee,
};
