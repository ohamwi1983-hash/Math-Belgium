import type { ExerciceComposeeDiagonale } from "../core5e/composeeDiagonale";
import type { AideEcran, DefinitionEcrans, Frag } from "./ecransTrigo.types";
import { lx, tx } from "./ecransTrigo.types";
import type { PhaseComposeeDiagonale } from "./formatComposeeDiagonale";
import { aide1, aide2, champs, composeeL, consigne, consigneGenerale, libelle, messageIllisible, nomI, nomO, recap, reponse } from "./formatComposeeDiagonale";
import { figureEcran } from "./figureComposeeDiagonale";
import { diagnostiquer, piege } from "../moteur5e/verificationComposeeDiagonale";
import { correctionDetailleeComposeeDiagonale } from "../generateurs5e/composeeDiagonale/corrigeDetaille";
import type { StatutVerification } from "../moteur/statutVerification";

type E = ExerciceComposeeDiagonale;
type P = PhaseComposeeDiagonale;

/** Chaîne transmise par le bouton « N'existe pas » de l'écran « valeur ». */
export const NEXISTE_PAS = "n'existe pas";

/*
 * Écrans de `5gen63` (lot 4 de la saisie, `.claude/rules/saisie-reponses.md`) : TOUJOURS deux écrans, quel que soit
 * le verdict. L'écran « valeur » demande l'existence ET la seconde lecture comme 5gen4 (`EtapeQuestionComposeeGraphique`,
 * lecture d'une composée sur des graphes) : « N'existe pas » / « Existe » sur le même écran, « Existe » ouvre le champ ;
 * un choix faux clôt l'écran (une tentative, mode `existence` du socle). Le papier et les `?code=` lisent toujours
 * `formatComposeeDiagonale` (première lecture, existence, seconde lecture) : ils ne changent pas.
 */
const phasesEcran = (): P[] => ["premiere", "valeur"];

function consigneEcran(e: E, p: P): Frag[] {
  if (p !== "valeur") return consigne(e, p);
  return [
    tx("Reporte cette valeur sur l'axe horizontal en passant par la droite "),
    lx("y=x"),
    tx(", puis lis "),
    lx(`${composeeL(e)}=${nomO(e)}\\big(${nomI(e)}(${e.a})\\big)`),
    tx(", si ce nombre existe."),
  ];
}

/** « n'existe pas » juge l'existence ; une valeur est LUE avant tout verdict (illisible : aucune tentative), puis
 * jugée — fausse quand la composée n'existe pas. */
function diagnostiquerEcran(e: E, p: P, valeurs: string[]): StatutVerification[] {
  if (p !== "valeur") return diagnostiquer(e, p, valeurs);
  const v = valeurs[0] ?? "";
  if (v === NEXISTE_PAS) return diagnostiquer(e, "existence", ["nexistepas"]);
  if (!e.existe) {
    const lu = diagnostiquer(e, "premiere", [v]);
    return lu[0] === "parse_error" ? lu : ["not_equivalent"];
  }
  return diagnostiquer(e, "valeur", [v]);
}

/** Messages ciblés : choix d'existence faux → la raison (domaine de la seconde fonction) ; sinon ceux de la lecture. */
function piegeEcran(e: E, p: P, valeurs: string[]): Frag[] | null {
  if (p !== "valeur") return piege(e, p, valeurs);
  const v = valeurs[0] ?? "";
  const o = nomO(e);
  if (v === NEXISTE_PAS && e.existe)
    return [tx("La verticale "), lx(`x=${e.v}`), tx(" rencontre "), lx(`C_${o}`), tx(" : "), lx(`${e.v}\\in\\operatorname{dom} ${o}`), tx(", la composée existe.")];
  if (v !== NEXISTE_PAS && !e.existe)
    return [tx("La verticale "), lx(`x=${e.v}`), tx(" ne rencontre pas "), lx(`C_${o}`), tx(" : "), lx(`${e.v}\\notin\\operatorname{dom} ${o}`), tx(", la composée n'existe pas.")];
  if (v === NEXISTE_PAS) return null;
  return piege(e, "valeur", valeurs);
}

/** Aides de l'écran « valeur » : les mêmes que la composée existe ou non. Niveau 1 = le report par la diagonale et
 * la condition d'existence ; niveau 2 = le domaine à comparer et, si elle existe, la verticale à suivre. */
function aide1Ecran(e: E, p: P): AideEcran {
  return p === "valeur" ? aide1(e, "existence") : aide1(e, p);
}
function aide2Ecran(e: E, p: P): AideEcran | null {
  if (p !== "valeur") return aide2(e, p);
  const a = aide2(e, "existence");
  const b = aide2(e, "valeur");
  return { texte: [...(a?.texte ?? []), tx(" Si elle existe : "), ...(b?.texte ?? [])], figure: b?.figure };
}

/** Réponse de l'écran « valeur » : le verdict d'existence, puis la valeur quand elle existe. */
function reponseEcran(e: E, p: P): Frag[] {
  if (p !== "valeur") return reponse(e, p);
  return e.existe ? [...reponse(e, "existence"), tx(" : "), ...reponse(e, "valeur")] : reponse(e, "existence");
}

/** `5gen63` : première lecture ; existence et seconde lecture sur le même écran (« N'existe pas » / « Existe »,
 * comme 5gen4). */
export const DEFINITION_COMPOSEE_DIAGONALE: DefinitionEcrans<E, P> = {
  phases: phasesEcran,
  estChoix: () => false,
  mode: (e, p) => {
    if (p === "premiere") return { type: "champs", champs: champs(e, p) };
    return { type: "champs", champs: [{ label: "valeur lue", labelLatex: `${composeeL(e)}=`, placeholder: "ex : 2,5", saisie: { type: "existence", valeur: NEXISTE_PAS } }] };
  },
  libelle,
  consigneGenerale,
  figure: (e) => figureEcran(e),
  consigne: consigneEcran,
  aide1: aide1Ecran,
  aide2: aide2Ecran,
  diagnostiquer: diagnostiquerEcran,
  piege: piegeEcran,
  messageIllisible: () => messageIllisible(),
  reponseAttendue: reponseEcran,
  recap: (e, p) => (p === "valeur" ? reponseEcran(e, p) : recap(e, p)),
  correction: correctionDetailleeComposeeDiagonale,
};
