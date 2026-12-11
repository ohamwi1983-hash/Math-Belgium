import type { AdaptateurFeuilleExercices, BaremeExercice, BlocCorrection, CriteresDifficulte, EnoncePapier, FragmentConsigne, ProfilInstance, SectionExercice } from "../../../export/genererFeuilleExercices";
import { etapesDuCorrige } from "../../../export/niveauDifficulte";
import { latex, texte } from "../../../export/corrigeTableau";
import type { ExerciceFormeSinus } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceFormeSinus } from "./index";
import { consigne, fDeVL, PHASES_FORME_SINUS, precisionFormeL, reductionNecessaire, reponse, situation } from "./format";
import { correctionDetailleeFormeSinus } from "./corrigeDetaille";

/**
 * Adaptateur papier de `56gen47` « Écrire une sinusoïde sous la forme A sin(ωx + φ) + b ». Énoncé papier = la
 * fonction + UNE consigne (forme demandée et vérification en un point) ; les quatre écrans vont au corrigé
 * (« Étape n »). Regroupable : la fonction est la ligne (`REGROUPEMENTS["56gen47"]`), sauf la grande roue
 * (contexte propre).
 */

type E = ExerciceFormeSinus;
const t = texte;
const f = latex;
const LETTRES = "abcd";

function construireEnonce(e: E): SectionExercice {
  return { enteteFragments: situation(e), questions: PHASES_FORME_SINUS.map((p) => ({ consigne: consigne(e, p) })) };
}

const nomF = (e: E) => (e.variante === "grandeRoue" ? "h" : "f");

export function consignePapier(e: E): FragmentConsigne[] {
  return [
    t("Écris "),
    f(fDeVL(e)),
    t(" sous la forme "),
    f(`A\\sin(\\omega ${e.v}+\\varphi)+b`),
    t(", avec "),
    f(precisionFormeL),
    t(". Vérifie ton résultat en calculant "),
    f(`${nomF(e)}(${e.x0})`),
    t(" avec les deux expressions."),
  ];
}

function reponseBreve(e: E): FragmentConsigne[] {
  return [...reponse(e, "phase").slice(4), t(" ; "), ...reponse(e, "verifier")];
}

function enoncePapier(e: E): EnoncePapier {
  return {
    section: { enteteFragments: situation(e), questions: [{ consigne: consignePapier(e) }] },
    etapesParQuestion: [["a", "b", "c", "d"]],
    reponseBreve: reponseBreve(e),
  };
}

function construireCorrection(e: E): BlocCorrection[] {
  return PHASES_FORME_SINUS.map((p, i) => ({ type: "paragraphe", fragments: [t(`${LETTRES[i]}) `), ...reponse(e, p)] }));
}

const signeNegatif = (e: E) => e.variante === "moinsCosinus" || e.variante === "moinsSinus" || e.variante === "grandeRoue";

function criteresDifficulte(e: E): CriteresDifficulte {
  // A et b se LISENT dans l'expression (écran a). Méthode : choisir l'égalité des angles associés (1) ; la
  // forme factorisée se développe (0). Piège dans les données : coefficient négatif, ou angle à ramener.
  return {
    ...etapesDuCorrige(correctionDetailleeFormeSinus(e), ["a"]),
    methode: e.variante === "factorisee" ? 0 : 1,
    piege: signeNegatif(e) || reductionNecessaire(e) ? 1 : 0,
    nombres: 0,
  };
}

function bareme(e: E): BaremeExercice {
  return {
    reponseFinale: reponseBreve(e),
    criteres: [
      { sousQuestion: "a", critere: [t("Amplitude positive et décalage vertical : "), ...reponse(e, "amplitude")], points: 0.5 },
      { sousQuestion: "b", critere: e.variante === "factorisee" ? [t("Argument développé")] : [t("Égalité des angles associés : "), ...reponse(e, "identite")], points: 1 },
      { sousQuestion: "c", critere: [t("Pulsation et déphasage dans ]−π ; π] : "), ...reponse(e, "phase").slice(0, 3)], points: 1.5 },
      { sousQuestion: "d", critere: [t("Vérification en un point : "), ...reponse(e, "verifier")], points: 1 },
    ],
    erreursFrequentes: [
      { description: [t("Amplitude négative gardée (signe « − » non transformé)")], cout: "−0,5" },
      { description: [f("\\cos u=\\sin\\left(u-\\dfrac{\\pi}{2}\\right)"), t(" (décalage dans le mauvais sens)")], cout: "0 pt sur l'étape 2, suite notée sans double pénalité" },
      { description: [t("Déphasage juste à 2π près, hors de ]−π ; π]")], cout: "−0,25" },
      { description: [t("Vérification absente ou faite avec une seule expression")], cout: "0 pt sur la vérification" },
    ],
    reponsesAcceptees: [[t("Valeur de la vérification arrondie au centième")], [t("Autre écriture équivalente du déphasage si elle est dans ]−π ; π]")]],
  };
}

/** Cas particulier `sans-dephasage` (audit « exercices bidons », décision du professeur du 10/12/2026) : ψ = 0 dans l'expression donnée (cosinus, −cosinus, −sinus) —
 * l'addition de ±π/2 ou π et sa réduction dans ]−π ; π] se font sans calcul. « Grande roue » : ψ = 0 est son objet. */
export function profilFormeSinus(e: E): ProfilInstance {
  const sansDephasage = (e.variante === "cosinus" || e.variante === "moinsCosinus" || e.variante === "moinsSinus") && e.psi.n === 0;
  return { casParticulier: sansDephasage ? "sans-dephasage" : null, forme: e.variante };
}

export const LIBELLE_CAS_FORME_SINUS = "Inclure un cas particulier (sans déphasage dans l'expression donnée)";

export const adaptateurEvaluationFormeSinus: AdaptateurFeuilleExercices<E> = {
  titreDocument: "Écrire une sinusoïde sous la forme A sin(ωx + φ) + b — Évaluation",
  nomFichierBase: "forme-sinusoide",
  genererInstance: genererExerciceFormeSinus,
  catalogueVariantes: CATALOGUE_VARIANTES,
  genererInstanceAvecVariante: construireAvecVarianteId,
  construireEnonce,
  construireCorrection,
  criteresDifficulte,
  reponseBreve,
  correctionDetaillee: correctionDetailleeFormeSinus,
  bareme,
  enoncePapier,
  profilInstance: profilFormeSinus,
  libelleCasParticulier: LIBELLE_CAS_FORME_SINUS,
};
