import type { AideEcran, DefinitionEcrans, Frag, OptionEcran } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { EtapeCorrection, FragmentConsigne } from "../../../export/genererFeuilleExercices";
import { piege, resultat, texte, utilise } from "../../../export/corrigeTableau";
import type { ExerciceDA } from "./index";
import { copie, descriptionFragments } from "./modele";

/** `64gen55` (copie de `56gen175`) : ligne fausse (choix), erreur (choix, quatre descriptions), correction (nombre, triplet, équation ou choix). */
type E = ExerciceDA;
export type PhaseDA = "ligne" | "erreur" | "correction";
export const PHASES: PhaseDA[] = ["ligne", "erreur", "correction"];
export const CONSIGNE_GLOBALE = "Une seule ligne de cette résolution est fausse (les lignes suivantes en découlent). Trouve-la, explique l'erreur et corrige la résolution.";
const fr = (x: unknown) => x as FragmentConsigne[];
export const numeroLigneFausse = (e: E) => copie(e).ligneFausse + 1;

export function consigneGenerale(e: E): Frag[] {
  return [tx("Un élève a résolu l'exercice suivant. "), ...copie(e).enonce, tx(" Une seule ligne de sa résolution est fausse ; les lignes suivantes en découlent.")];
}
function consigne(e: E, p: PhaseDA): Frag[] {
  if (p === "ligne") return [tx("Quelle ligne est fausse ? (la première ligne qui contient une erreur)")];
  if (p === "erreur") return [tx(`Quelle erreur a été commise à la ligne ${numeroLigneFausse(e)} ?`)];
  return copie(e).consigneCorrection;
}
const optionsLigne = (e: E): OptionEcran[] => copie(e).lignes.map((_, i) => ({ id: `L${i + 1}`, fragments: [tx(`Ligne ${i + 1}`)] }));
const optionsErreur = (e: E): OptionEcran[] => e.options.map((id) => ({ id, fragments: descriptionFragments(id) }));

export function reponse(e: E, p: PhaseDA): Frag[] {
  if (p === "ligne") return [tx(`Ligne ${numeroLigneFausse(e)}`)];
  if (p === "erreur") return descriptionFragments(e.variante);
  return copie(e).reponseCorrection;
}
function aide1(e: E, p: PhaseDA): AideEcran {
  if (p === "ligne") return { texte: [tx("Contrôle les lignes l'une après l'autre : la règle employée est-elle juste ? Une ligne qui découle correctement d'une ligne fausse n'est pas « la » ligne fausse.")] };
  if (p === "erreur") return { texte: [tx(`Refais toi-même la ligne ${numeroLigneFausse(e)}, sans regarder la copie, puis compare.`)] };
  return copie(e).regleCours;
}
function aide2(e: E, p: PhaseDA): AideEcran | null {
  const c = copie(e);
  if (p === "ligne") return { texte: [tx("Règle employée par chaque ligne : "), ...c.regles.map((r, i) => tx(`${i > 0 ? " ; " : ""}ligne ${i + 1} : ${r}`)), tx(". Laquelle est mal appliquée ?")] };
  if (p === "erreur") return c.regleCours;
  return c.aideCorrection;
}

export function correctionDetective(e: E): EtapeCorrection[] {
  const c = copie(e);
  return [
    utilise("a", [texte(`Ligne ${c.ligneFausse + 1} refaite : `), ...fr(c.refaite)]),
    resultat("a", fr(reponse(e, "ligne"))),
    piege("a", [texte("Signaler une ligne qui découle correctement de l'erreur : son calcul est juste, seul son point de départ est faux.")]),
    utilise("b", fr(c.regleCours.texte)),
    resultat("b", fr(descriptionFragments(e.variante))),
    ...c.corrigeC.map((x) => ({ ...x, sousQuestion: "c" })),
    resultat("c", fr(c.reponseCorrection)),
    piege("c", [texte("Corriger la seule ligne fausse sans reprendre la suite de la résolution, qui en découlait.")]),
  ];
}

export const DEFINITION_DA_64: DefinitionEcrans<E, PhaseDA> = {
  phases: () => PHASES,
  estChoix: (e, p) => p !== "correction" || copie(e).correction.mode.type === "choix",
  mode: (e, p) => (p === "ligne" ? { type: "choix", options: optionsLigne(e) } : p === "erreur" ? { type: "choix", options: optionsErreur(e) } : copie(e).correction.mode),
  libelle: (_e, p) => (p === "ligne" ? "Ligne fausse" : p === "erreur" ? "Erreur" : "Correction"),
  consigneGenerale,
  copie: (e, p) => ({ lignes: copie(e).lignes, signalee: p === "ligne" ? null : copie(e).ligneFausse }),
  consigne,
  aide1,
  aide2,
  aidesChoixDeuxNiveaux: true,
  approchee: (e, p, v) => (p === "correction" ? (copie(e).correction.approchee?.(v) ?? null) : null),
  diagnostiquer: (e, p, v) => {
    if (p === "ligne") return [v[0] === `L${numeroLigneFausse(e)}` ? "correct" : "not_equivalent"];
    if (p === "erreur") return [v[0] === e.variante ? "correct" : "not_equivalent"];
    return copie(e).correction.diagnostiquer(v);
  },
  piege: (e, p, v) => {
    if (p === "ligne") {
      const k = Number((v[0] ?? "").slice(1)) - 1;
      if (k > copie(e).ligneFausse) return [tx("Cette ligne découle de l'erreur : son calcul est juste, c'est une ligne au-dessus qui est fausse.")];
      if (k >= 0 && k < copie(e).ligneFausse) return [tx("Cette ligne est juste : la règle y est bien appliquée.")];
      return null;
    }
    if (p === "erreur") return null;
    const m = copie(e).correction.piege?.(v);
    return m ? [tx(m)] : null;
  },
  piegeChoixRevele: true,
  bonneOption: (e, p) => (p === "ligne" ? `L${numeroLigneFausse(e)}` : p === "erreur" ? e.variante : (copie(e).correction.choix?.bonne ?? "")),
  explicationChoix: (e, p) => (p === "ligne" ? `La première erreur est à la ligne ${numeroLigneFausse(e)} ; les lignes suivantes en découlent.` : p === "correction" ? (copie(e).correction.choix?.explication ?? "") : ""),
  messageIllisible: (e, p) => (p === "correction" ? copie(e).correction.illisible : ""),
  reponseAttendue: reponse,
  recap: reponse,
  correction: correctionDetective,
  apercuEnonce: (e) => [tx(`Copie d'élève de ${copie(e).lignes.length} lignes`)],
};
