import type { DefinitionEcrans, Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { nombreVersTexte } from "../../../5e-4h/ui5e/ensembleGuideTexte";
import { lireDroite } from "../../../6e-6h/moteur6e/lectureExpoLotG";
import { MESSAGES_56 } from "../../commun56/messages56";
import type { ExerciceIrrationnelle } from "./index";
import type { PhaseIrrationnelle } from "./format";
import { DEFINITION_IRRATIONNELLE } from "./definition";
import { optionsDomaine } from "./format";
import { egaux, lireEnsemble } from "../../../5e-4h/moteur5e/ensemblesReels";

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

/** LaTeX d'une option de domaine (« \mathopen{]}-\infty\,;\,-2\mathclose{]}\cup… ») → écriture lue par `lireEnsemble`. */
function texteOption(latex: string): string {
  return latex
    .replace(/\\mathopen\{([[\]])\}/g, "$1")
    .replace(/\\mathclose\{([[\]])\}/g, "$1")
    .replace(/\\dfrac\{([^{}]*)\}\{([^{}]*)\}/g, "($1)/($2)")
    .replace(/\\,/g, " ")
    .replace(/\\\{/g, "{")
    .replace(/\\\}/g, "}");
}

/**
 * Domaine CONSTRUIT (lot 3 de la saisie, tâche « le même problème ailleurs » : le domaine se construit avec le constructeur
 * du professeur, comme 5gen1, au lieu d'un choix entre quatre ensembles) → id de l'option du papier qu'il égale (« bonne »,
 * ou un distracteur : la vérification d'origine garde ses messages ciblés), « autre » s'il n'en égale aucune ; `null` si
 * illisible.
 */
function idDomaine(e: E, texte: string): string | null {
  const lu = lireEnsemble(texte);
  if (!lu) return null;
  for (const o of optionsDomaine(e)) {
    const l = o.fragments[0]?.type === "latex" ? lireEnsemble(texteOption(o.fragments[0].valeur)) : null;
    if (l && lu.defauts.length === 0 && egaux(lu.ensemble, l.ensemble)) return o.id;
  }
  return "autre";
}

export const DEFINITION_IRRATIONNELLE_ECRAN: DefinitionEcrans<E, P> = {
  ...D,
  mode: (e, p) =>
    p === "domaine" ? { type: "ensemble", prefixApercu: "\\text{dom}\\,f=" } : CAUCHY.includes(p) ? { type: "champs", champs: [{ label: "Asymptote oblique", labelLatex: `\\text{AO en }${infL(p)} :`, placeholder: "ex : y=2x+1" }] } : D.mode(e, p),
  estChoix: (e, p) => (p === "domaine" ? false : D.estChoix(e, p)),
  consigneEcran: (e, p): Frag[] =>
    CAUCHY.includes(p)
      ? [tx("En "), lx(infL(p)), tx(", "), lx("f"), tx(" tend vers l'infini. Calcule "), lx(`m=\\lim\\limits_{x\\to ${infL(p)}}\\dfrac{f(x)}{x}`), tx(" et "), lx(`p=\\lim\\limits_{x\\to ${infL(p)}}\\big(f(x)-mx\\big)`), tx(", puis écris l'équation de l'asymptote oblique.")]
      : p === "domaine"
        ? [tx("Exprime le domaine de définition de "), lx("f"), tx(" en notation ensembliste.")]
        : D.consigne(e, p),
  diagnostiquer: (e, p, v) => {
    if (p === "domaine") {
      const id = idDomaine(e, v[0] ?? "");
      return id === null ? ["parse_error"] : D.diagnostiquer(e, p, [id]);
    }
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
    if (p === "domaine") {
      const id = idDomaine(e, v[0] ?? "");
      return id === null ? null : D.piege(e, p, [id]);
    }
    if (!CAUCHY.includes(p)) return D.piege(e, p, v);
    const mp = versMP(v[0] ?? "");
    return Array.isArray(mp) ? D.piege(e, p, mp) : null;
  },
  messageIllisible: (e, p) => (CAUCHY.includes(p) ? MESSAGES_56.asymptote : p === "domaine" ? "Ensemble non reconnu : construis-le avec les boutons, par exemple Intervalle(s) puis ]−∞ ; −2] et [2 ; +∞[. Cette saisie ne compte pas comme une tentative." : D.messageIllisible(e, p)),
};
