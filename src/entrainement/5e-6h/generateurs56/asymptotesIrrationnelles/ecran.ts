import type { DefinitionEcrans, Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { nombreVersTexte } from "../../../5e-4h/ui5e/ensembleGuideTexte";
import { lireDroite } from "../../../6e-6h/moteur6e/lectureExpoLotG";
import { MESSAGES_56 } from "../../commun56/messages56";
import type { ExerciceIrrationnelle } from "./index";
import type { PhaseIrrationnelle } from "./format";
import { DEFINITION_IRRATIONNELLE } from "./definition";

/**
 * `56gen74` — définition d'ÉCRAN (lot 2 de la saisie, décision du professeur : une asymptote se TAPE en entier dans un
 * générateur nouveau, « ex : y=2x+1 », comme `EtapeAsymptoteInfiniEtudeComplete`). Les écrans de la méthode de Cauchy
 * demandaient m et p dans deux champs ; l'élève écrit maintenant l'équation de l'asymptote oblique (« y = 2x − 1/2 »,
 * « 2x − 1/2 », « y − 2x = −1/2 »…), lue par `lireDroite` puis jugée par la vérification d'origine sur m et p (mêmes
 * messages ciblés). Le papier et les `?code=` gardent `DEFINITION_IRRATIONNELLE` (étapes m et p, barème).
 */
type E = ExerciceIrrationnelle;
type P = PhaseIrrationnelle;
const CAUCHY: P[] = ["cauchyPlus", "cauchyMoins"];
const D = DEFINITION_IRRATIONNELLE;

/** Équation tapée → [m, p] pour la vérification d'origine ; `null` : illisible ; `"pas"` : pas une droite oblique. */
function versMP(texte: string): string[] | null | "pas" {
  const r = lireDroite(texte.replace(/^\s*AO\s*:\s*/i, ""));
  if (r === "illisible") return null;
  if (r === "pas-une-droite") return "pas";
  return [nombreVersTexte(Math.round(r.m * 1e9) / 1e9), nombreVersTexte(Math.round(r.p * 1e9) / 1e9)];
}
const infL = (p: P) => (p === "cauchyPlus" ? "+\\infty" : "-\\infty");

export const DEFINITION_IRRATIONNELLE_ECRAN: DefinitionEcrans<E, P> = {
  ...D,
  mode: (e, p) => (CAUCHY.includes(p) ? { type: "champs", champs: [{ label: "Asymptote oblique", labelLatex: `\\text{AO en }${infL(p)} :`, placeholder: "ex : y=2x+1" }] } : D.mode(e, p)),
  consigneEcran: (e, p): Frag[] =>
    CAUCHY.includes(p)
      ? [tx("En "), lx(infL(p)), tx(", "), lx("f"), tx(" tend vers l'infini. Calcule "), lx(`m=\\lim\\limits_{x\\to ${infL(p)}}\\dfrac{f(x)}{x}`), tx(" et "), lx(`p=\\lim\\limits_{x\\to ${infL(p)}}\\big(f(x)-mx\\big)`), tx(", puis écris l'équation de l'asymptote oblique.")]
      : D.consigne(e, p),
  diagnostiquer: (e, p, v) => {
    if (!CAUCHY.includes(p)) return D.diagnostiquer(e, p, v);
    const mp = versMP(v[0] ?? "");
    if (mp === null) return ["parse_error"];
    if (mp === "pas") return ["not_equivalent"];
    return D.diagnostiquer(e, p, mp).every((s) => s === "correct") ? ["correct"] : ["not_equivalent"];
  },
  approchee: (e, p, v) => {
    if (!CAUCHY.includes(p)) return D.approchee ? D.approchee(e, p, v) : null;
    return null;
  },
  piege: (e, p, v) => {
    if (!CAUCHY.includes(p)) return D.piege(e, p, v);
    const mp = versMP(v[0] ?? "");
    return Array.isArray(mp) ? D.piege(e, p, mp) : null;
  },
  messageIllisible: (e, p) => (CAUCHY.includes(p) ? MESSAGES_56.asymptote : D.messageIllisible(e, p)),
};
