import type { AideEcran, ChampEcran, Frag, ModeEcran, OptionEcran } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import type { Droite } from "../communOrthogonalite";
import { descriptionSolideL, droiteDansPlan, orthogonales, position } from "../communOrthogonalite";
import { lireDroiteDesignee, messageIllisibleDesignation } from "../communOrthogonalite/designation";
import type { ExerciceDP } from "./index";

/**
 * Couche C — textes et vérification de `56gen127` (droite perpendiculaire à un plan). Écran 1 : verdict (choix). Écran 2 :
 * justification désignée sur la figure — deux droites sécantes de α orthogonales à d (si d ⊥ α), ou une droite de α
 * non orthogonale à d (sinon).
 */

type E = ExerciceDP;
export type PhaseDP = "verdict" | "justification";
export const phasesDP = (_e: E): PhaseDP[] => ["verdict", "justification"];

export const dL = (d: Droite) => `${d[0]}${d[1]}`;
export const alphaL = (e: E) => e.alpha.join("");

export function donneesFrag(e: E): Frag[] {
  const sol = descriptionSolideL(e.scene);
  return [tx(`Dans ${sol.texte}`), ...sol.fragments, tx(", on considère la droite "), lx(`d=${dL(e.d)}`), tx(" et le plan "), lx(`\\alpha=${alphaL(e)}`), tx(".")];
}
export const consigneGenerale = donneesFrag;

export function libelle(_e: E, p: PhaseDP): string {
  return p === "verdict" ? "Verdict" : "Justification";
}

export function consigne(e: E, p: PhaseDP): Frag[] {
  if (p === "verdict") return [tx("La droite "), lx("d"), tx(" est-elle perpendiculaire au plan "), lx("\\alpha"), tx(" ? Choisis ta réponse.")];
  if (e.perp) return [tx("Justifie par le critère : désigne deux droites SÉCANTES du plan "), lx("\\alpha"), tx(" qui sont orthogonales à "), lx("d"), tx(".")];
  return [tx("Justifie : désigne une droite du plan "), lx("\\alpha"), tx(" qui n'est PAS orthogonale à "), lx("d"), tx(".")];
}

const OPTIONS_VERDICT: OptionEcran[] = [
  { id: "oui", fragments: [lx("d\\perp\\alpha"), tx(" : d est perpendiculaire à α")] },
  { id: "non", fragments: [tx("d n'est pas perpendiculaire à α")] },
];

function champ(e: E, label: string, latex: string): ChampEcran {
  return { label, labelLatex: latex, placeholder: `ex : ${e.exempleChamp}`, saisie: { type: "sommets", nature: "droite", figure: e.touchable } };
}

export function mode(e: E, p: PhaseDP): ModeEcran {
  if (p === "verdict") return { type: "choix", options: OPTIONS_VERDICT };
  if (e.perp) return { type: "champs", champs: [champ(e, "Première droite", "a="), champ(e, "Deuxième droite", "b=")] };
  return { type: "champs", champs: [champ(e, "Droite de α", "g=")] };
}

export const bonneOption = (e: E, _p: PhaseDP) => (e.perp ? "oui" : "non");
export function explicationChoix(e: E): string {
  return e.perp
    ? "d est orthogonale à deux droites sécantes du plan α : par le critère, elle est perpendiculaire à α."
    : "Une droite du plan α n'est pas orthogonale à d : d ne peut pas être perpendiculaire à α.";
}

/* ------------------------------------------------------------------------------------------------
 * Aides
 * ---------------------------------------------------------------------------------------------- */

export function aide1(e: E, p: PhaseDP): AideEcran {
  if (p === "verdict" || e.perp)
    return { texte: [tx("Critère : une droite est perpendiculaire à un plan si elle est orthogonale à deux droites SÉCANTES de ce plan. Une seule droite ne suffit pas.")] };
  return { texte: [tx("Une droite perpendiculaire à un plan est orthogonale à TOUTES les droites de ce plan. Une seule droite du plan qui n'est pas orthogonale à d suffit donc pour dire non.")] };
}

export function aide2(e: E, p: PhaseDP): AideEcran | null {
  const liste = e.droitesAlpha.map(dL).join(", ");
  if (p === "verdict") return { texte: [tx(`Les droites du plan α qui joignent deux de ses sommets sont : ${liste}. La droite d est-elle orthogonale à chacune d'elles ?`)] };
  const depart = e.exemple[0][0];
  return { texte: [tx(`Teste les droites ${liste} une à une. Commence par celles qui passent par le sommet ${depart}.`)] };
}

export function messageIllisible(e: E, p: PhaseDP): string {
  return p === "verdict" ? "" : messageIllisibleDesignation("droite", e.exempleChamp);
}

/* ------------------------------------------------------------------------------------------------
 * Vérification
 * ---------------------------------------------------------------------------------------------- */

export function diagnostiquer(e: E, p: PhaseDP, v: string[]): StatutVerification[] {
  if (p === "verdict") return [v[0] === bonneOption(e, p) ? "correct" : "not_equivalent"];
  const s = e.scene;
  const droites = v.map((t) => lireDroiteDesignee(s, t));
  const statuts: StatutVerification[] = droites.map((g) => {
    if (!g) return "parse_error";
    if (!droiteDansPlan(s, g, e.alpha)) return "not_equivalent";
    return orthogonales(s, g, e.d) === e.perp ? "correct" : "not_equivalent";
  });
  const toutesJustes = statuts.filter((x) => x !== "correct").length === 0;
  if (e.perp && droites[0] && droites[1] && toutesJustes && position(s, droites[0], droites[1]) !== "secantes") statuts[1] = "not_equivalent";
  return statuts;
}

export function piege(e: E, p: PhaseDP, v: string[]): Frag[] | null {
  if (p === "verdict") {
    if (v[0] === bonneOption(e, p)) return null;
    return e.perp
      ? [tx("Cherche deux droites sécantes de α orthogonales à d : elles existent, donc d ⊥ α.")]
      : [tx("Pour être perpendiculaire à α, d devrait être orthogonale à toutes les droites de α : une d'entre elles ne l'est pas.")]
  }
  const s = e.scene;
  const droites = v.map((t) => lireDroiteDesignee(s, t));
  for (const g of droites) {
    if (!g) continue;
    if (!droiteDansPlan(s, g, e.alpha)) {
      const hors = g.find((n) => !e.alpha.includes(n));
      return [tx(`La droite ${dL(g)} n'est pas dans le plan α : le point ${hors} n'est pas un sommet de ce plan.`)];
    }
    if (orthogonales(s, g, e.d) !== e.perp) return e.perp ? [tx(`La droite ${dL(g)} n'est pas orthogonale à d.`)] : [tx(`La droite ${dL(g)} est orthogonale à d : cherche une droite de α qui ne l'est pas.`)];
  }
  if (e.perp && droites[0] && droites[1]) {
    const pos = position(s, droites[0], droites[1]);
    if (pos === "confondues") return [tx("Tu as désigné deux fois la même droite : il en faut deux différentes, et sécantes.")];
    if (pos === "paralleles") return [tx("Ces deux droites sont parallèles : le critère demande deux droites SÉCANTES (deux droites parallèles ne suffisent pas).")];
  }
  return null;
}

/* ------------------------------------------------------------------------------------------------
 * Réponses
 * ---------------------------------------------------------------------------------------------- */

export function reponse(e: E, p: PhaseDP): Frag[] {
  if (p === "verdict") return e.perp ? [lx(`${dL(e.d)}\\perp(${alphaL(e)})`)] : [tx(`${dL(e.d)} n'est pas perpendiculaire au plan ${alphaL(e)}.`)];
  if (e.perp) return [tx(`Par exemple ${dL(e.exemple[0])} et ${dL(e.exemple[1])} : deux droites sécantes de α, orthogonales à d.`)];
  return [tx(`Par exemple ${dL(e.exemple[0])} : une droite de α qui n'est pas orthogonale à d.`)];
}
export const recap = (e: E, p: PhaseDP): Frag[] =>
  p === "verdict" ? (e.perp ? [lx("d\\perp\\alpha")] : [tx("d n'est pas perpendiculaire à α")]) : e.perp ? [tx(`${dL(e.exemple[0])} et ${dL(e.exemple[1])} (par exemple)`)] : [tx(`${dL(e.exemple[0])} (par exemple)`)];

export function reponseBreve(e: E): Frag[] {
  return e.perp
    ? [lx(`${dL(e.d)}\\perp(${alphaL(e)})`), tx(` : ${dL(e.d)} est orthogonale aux droites sécantes ${dL(e.exemple[0])} et ${dL(e.exemple[1])} du plan.`)]
    : [tx(`${dL(e.d)} n'est pas perpendiculaire au plan ${alphaL(e)} : elle n'est pas orthogonale à ${dL(e.exemple[0])}, une droite de ce plan.`)];
}
