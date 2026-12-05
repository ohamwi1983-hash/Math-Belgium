import type { ExerciceEtudeCyclo } from "../core6e/etudeCyclometrique";
import type { ChampEcran, DefinitionEcrans, Frag } from "../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../5e-4h/ui5e/ecransTrigo.types";
import { avecEnsemblesConstruits } from "../../5e-4h/ui5e/ensembleGuideTexte";
import { lireBorne } from "../moteur6e/lectureCycloLotG";
import type { StatutVerification } from "../../5e-4h/moteur/statutVerification";
import type { PhaseEtudeCyclo } from "./formatEtudeCyclometrique";
import { PHASES_ETUDE, aide1, aide2, champs, consigne, consigneGenerale, libelle, messageIllisible, recap, reponse, variations } from "./formatEtudeCyclometrique";
import { approchee, diagnostiquer, piege } from "../moteur6e/verificationEtudeCyclometrique";
import { correctionDetailleeEtudeCyclo } from "../generateurs6e/etudeCyclometrique/corrigeDetaille";

type E = ExerciceEtudeCyclo;
type P = PhaseEtudeCyclo;

/*
 * Écran « variations » (lot 4 de la saisie, `.claude/rules/saisie-reponses.md`) : comme 6gen21 (`EtapeCroissanceGrilleCLog`,
 * famille C), l'élève choisit « Croissante » / « Décroissante » INTERVALLE PAR INTERVALLE (un intervalle par ligne, son
 * écriture au-dessus des deux boutons, trois tentatives). Les intervalles sont ceux du domaine coupé par les zéros de f′
 * (trouvés aux écrans précédents). Le papier et les `?code=` gardent la phrase des variations (`reponse`) : inchangés.
 */
const CROISSANTE = "croissante";
const DECROISSANTE = "decroissante";
const OPTIONS_SENS = [
  { valeur: CROISSANTE, libelle: "Croissante" },
  { valeur: DECROISSANTE, libelle: "Décroissante" },
];
const sensAttendu = (e: E): string[] => variations(e).map((m) => (m.sens === "croissante" ? CROISSANTE : DECROISSANTE));

function champsVariations(e: E): ChampEcran[] {
  return variations(e).map((m, i) => ({ label: `Intervalle ${i + 1}`, labelLatex: m.I, placeholder: "", saisie: { type: "boutons", options: OPTIONS_SENS } }));
}

function consigneEcran(e: E, p: P): Frag[] {
  if (p !== "variations") return consigne(e, p);
  return [tx("Étudie le signe de "), lx("f'"), tx(" sur chacun des intervalles, puis choisis : "), lx("f"), tx(" est croissante ou décroissante.")];
}

function diagnostiquerEcran(e: E, p: P, v: string[]): StatutVerification[] {
  if (p !== "variations") return diagnostiquer(e, p, v);
  return sensAttendu(e).map((s, i) => (v[i] === s ? "correct" : v[i] === CROISSANTE || v[i] === DECROISSANTE ? "not_equivalent" : "parse_error"));
}

function piegeEcran(e: E, p: P, v: string[]): Frag[] | null {
  if (p !== "variations") return piege(e, p, v);
  const attendus = sensAttendu(e);
  // Tous les sens inversés : le lien entre le signe de f′ et le sens de variation.
  if (attendus.every((s, i) => v[i] !== s)) return [tx("Tous les sens sont inversés : "), lx("f"), tx(" est croissante là où "), lx("f'(x)>0"), tx(", décroissante là où "), lx("f'(x)<0"), tx(".")];
  return null;
}

/** `6gen157` sur le socle d'écrans partagé : domaine (ensemble construit), dérivée (expression), zéros (liste),
 * variations (« Croissante / Décroissante » par intervalle, comme 6gen21), valeurs du tableau (champs exacts). */
const DEFINITION_LIGNES: DefinitionEcrans<E, P> = {
  phases: () => PHASES_ETUDE,
  estChoix: () => false,
  mode: (e, p) => {
    if (p === "domaine") return { type: "intervalles", variable: "x" };
    if (p === "variations") return { type: "champs", champs: champsVariations(e) };
    return { type: "champs", champs: champs(e, p) };
  },
  libelle,
  consigneGenerale,
  consigne: consigneEcran,
  approchee,
  aide1,
  aide2,
  diagnostiquer: diagnostiquerEcran,
  piege: piegeEcran,
  messageIllisible,
  reponseAttendue: reponse,
  recap,
  correction: correctionDetailleeEtudeCyclo,
};

/** Lot 3 de la saisie : le domaine est CONSTRUIT avec le constructeur du professeur (bornes exactes), converti en lignes
 * pour la vérification d'origine. */
export const DEFINITION_ETUDE_CYCLO = avecEnsemblesConstruits(DEFINITION_LIGNES, (_e, p) => (p === "domaine" ? "\\operatorname{dom} f=" : null), { evaluer: lireBorne });
