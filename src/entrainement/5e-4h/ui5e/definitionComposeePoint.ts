import type { ExerciceComposeePoint } from "../core5e/composeePoint";
import type { AideEcran, DefinitionEcrans, Frag } from "./ecransTrigo.types";
import { aideSaisie, lx, tx } from "./ecransTrigo.types";
import type { PhaseComposeePoint } from "./formatComposeePoint";
import { aide1, aide2, composeeL, consigne, consigneGenerale, libelle, messageIllisible, recap, reponse, SYMBOLES_FONCTION } from "./formatComposeePoint";
import { approchee, diagnostiquer, piege } from "../moteur5e/verificationComposeePoint";
import { saisieTrigVersLatex } from "../moteur5e/saisieTrig";
import { correctionDetailleeComposeePoint } from "../generateurs5e/composeePoint/corrigeDetaille";
import type { StatutVerification } from "../moteur/statutVerification";

type E = ExerciceComposeePoint;
type P = PhaseComposeePoint;

/** Aperçu KaTeX d'un nombre saisi (rien pour un entier simple, inutile de le répéter). */
function apercuNombre(t: string): string | null {
  const l = saisieTrigVersLatex(t);
  return l && !/^-?[\d{},]+$/.test(l) ? l : null;
}

/** Chaîne transmise par le bouton « N'existe pas » de l'écran « valeur ». */
export const NEXISTE_PAS = "n'existe pas";

/*
 * Écrans de `5gen60` (lot 4 de la saisie, `.claude/rules/saisie-reponses.md`) : TOUJOURS deux écrans, quel que soit
 * le verdict (le nombre d'écrans ne trahit rien). L'écran « valeur » demande l'existence ET la valeur comme 5gen4
 * (`EtapeQuestionComposeeGraphique`) : « N'existe pas » / « Existe » sur le même écran, « Existe » ouvre le champ ;
 * un choix faux clôt l'écran (une tentative, mode `existence` du socle). Le papier et les `?code=` lisent toujours
 * `formatComposeePoint` (trois questions : valeur intermédiaire, existence, valeur) : ils ne changent pas.
 */
const phasesEcran = (): P[] => ["inter", "valeur"];

function consigneEcran(e: E, p: P): Frag[] {
  if (p !== "valeur") return consigne(e, p);
  return [tx("Calcule la valeur exacte de "), lx(composeeL(e)), tx(", si ce nombre existe.")];
}

/** « n'existe pas » juge l'existence ; une valeur est LUE avant tout verdict (illisible : aucune tentative, comme
 * 5gen4), puis jugée — fausse quand la composée n'existe pas. */
function diagnostiquerEcran(e: E, p: P, valeurs: string[]): StatutVerification[] {
  if (p !== "valeur") return diagnostiquer(e, p, valeurs);
  const v = valeurs[0] ?? "";
  if (v === NEXISTE_PAS) return diagnostiquer(e, "existence", ["nexistepas"]);
  const lu = diagnostiquer(e, "valeur", [v]);
  if (lu[0] === "parse_error" || e.existe) return lu;
  return ["not_equivalent"];
}

/** Messages ciblés : ceux du choix d'existence quand il est faux, sinon ceux de la valeur. */
function piegeEcran(e: E, p: P, valeurs: string[]): Frag[] | null {
  if (p !== "valeur") return piege(e, p, valeurs);
  const v = valeurs[0] ?? "";
  if (v === NEXISTE_PAS) return piege(e, "existence", ["nexistepas"]);
  if (!e.existe) return piege(e, "existence", ["existe"]);
  return piege(e, "valeur", valeurs);
}

/** Aides de l'écran « valeur » : les mêmes que la composée existe ou non (elles ne trahissent pas le verdict).
 * Niveau 1 = la condition d'existence à vérifier ; niveau 2 = le calcul, « si elle existe ». */
function aide1Ecran(e: E, p: P): AideEcran {
  if (p !== "valeur") return aide1(e, p);
  const a = aide1(e, "existence");
  const b = aide2(e, "existence");
  return { texte: [...a.texte, tx(" "), ...(b?.texte ?? [])], latex: b?.latex ?? a.latex };
}
function aide2Ecran(e: E, p: P): AideEcran | null {
  if (p !== "valeur") return aide2(e, p);
  const a = aide1(e, "valeur");
  const b = aide2(e, "valeur");
  return { texte: [tx("Si elle existe : "), ...a.texte, tx(" "), ...(b?.texte ?? [])], latex: b?.latex };
}

/** Réponse de l'écran « valeur » : le verdict d'existence, puis la valeur quand elle existe. */
function reponseEcran(e: E, p: P): Frag[] {
  if (p !== "valeur") return reponse(e, p);
  return e.existe ? [...reponse(e, "existence"), tx(" "), ...reponse(e, "valeur")] : reponse(e, "existence");
}

/** `5gen60` : fonction appliquée d'abord + valeur intermédiaire (champ) ; existence et valeur exacte sur le même
 * écran (« N'existe pas » / « Existe », comme 5gen4). */
export const DEFINITION_COMPOSEE_POINT: DefinitionEcrans<E, P> = {
  phases: phasesEcran,
  estChoix: () => false,
  mode: (e, p) => {
    if (p === "inter")
      return {
        type: "champs",
        symboles: { label: "Fonction appliquée d'abord", options: SYMBOLES_FONCTION },
        champs: [{ label: `Son image de ${e.a}`.replace("-", "−"), placeholder: "ex : −17/3", apercuLatex: apercuNombre }],
      };
    return {
      type: "champs",
      champs: [
        {
          label: "Valeur exacte",
          labelLatex: `${composeeL(e)}=`,
          placeholder: "ex : 2√7/5 ou 2sqrt(7)/5",
          apercuLatex: apercuNombre,
          aideSaisie: aideSaisie({ racine: true }),
          saisie: { type: "existence", valeur: NEXISTE_PAS },
        },
      ],
    };
  },
  libelle: (e, p) => (p === "valeur" ? "Existence et valeur" : libelle(e, p)),
  consigneGenerale,
  consigne: consigneEcran,
  aide1: aide1Ecran,
  aide2: aide2Ecran,
  diagnostiquer: diagnostiquerEcran,
  piege: piegeEcran,
  approchee: (e, p, v) => (p === "valeur" && v[0] !== NEXISTE_PAS && e.existe ? approchee(e, p, v) : null),
  messageIllisible,
  reponseAttendue: reponseEcran,
  recap: (e, p) => (p === "valeur" ? reponseEcran(e, p) : recap(e, p)),
  correction: correctionDetailleeComposeePoint,
};
