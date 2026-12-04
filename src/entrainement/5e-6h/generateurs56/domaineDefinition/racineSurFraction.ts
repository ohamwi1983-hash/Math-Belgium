// Copie 5e (6h) de `5e-4h/generateurs5e/domaineDefinition/racineSurFraction.ts` (56gen51 ← 5gen1, chantier D1 « Limites et asymptotes » du 04/12/2026) — copiée pour que les deux années puissent diverger.
import type { EnsembleReelGuide, ExerciceRacineSurFraction, SlotCE, StructureRacineSurFraction } from "../../../5e-4h/core5e/domaineDefinition.types";
import { entierAleatoire, entierNonNulAleatoire, deuxEntiersDistincts, signeAleatoire } from "../../../5e-4h/generateurs5e/domaineDefinition/aleatoire";
import { formatPolynomeLatex, polynomeLineaire, polynomeQuadratiqueDepuisRacines } from "../../../5e-4h/generateurs5e/domaineDefinition/polynome";
import { excluPointDeMorceaux, resoudreLineaireSigne, resoudreQuadratiqueSigne } from "./resolutionSigne";

function numerateurConstant(): string {
  return String(entierNonNulAleatoire(1, 9));
}

/**
 * Construction "points cibles d'abord" (même principe que gen54/gen58 côté 4e) : la valeur exclue
 * `d` du dénominateur est choisie EN PREMIER, puis le radicande N(x) est construit pour que `d`
 * tombe délibérément dedans ou dehors de sa zone solution — jamais un tirage indépendant suivi
 * d'une vérification a posteriori, qui biaiserait la répartition 50/50 exigée par la spec.
 *
 * Le signe directeur de N(x) est TIRÉ (audit 5e ch. 1, point 7) : en linéaire, a < 0 renverse le
 * sens (« −2x + 6 ≥ 0 ⇔ x ≤ 3 ») ; en quadratique, a > 0 donne une solution « à l'extérieur des
 * racines ». La position de `d` (dedans/dehors) est construite en conséquence. D(x) reste
 * linéaire.
 */
function construireLineaire(d: number, dedans: boolean): { coeffs: number[]; latex: string; resolution: EnsembleReelGuide } {
  const offset = entierAleatoire(1, 5);
  const signe = signeAleatoire();
  const k = entierNonNulAleatoire(1, 2);
  // signe > 0 : solution [seuil ; +∞[ ; signe < 0 : ]−∞ ; seuil].
  const seuil = (signe > 0) === dedans ? d - offset : d + offset;
  const a = signe * k;
  const coeffs = polynomeLineaire(a, -a * seuil);
  return { coeffs, latex: formatPolynomeLatex(coeffs), resolution: resoudreLineaireSigne(a, -a * seuil, "≥") };
}

function construireQuadratique(d: number, dedans: boolean): { coeffs: number[]; latex: string; resolution: EnsembleReelGuide } {
  const offset1 = entierAleatoire(1, 4);
  const offset2 = entierAleatoire(1, 4);
  const signe = signeAleatoire();
  // signe < 0 : solution [rmin ; rmax] ; signe > 0 : extérieur des racines. `d` est mis
  // strictement entre les racines (ou strictement d'un côté) selon ce qu'on veut obtenir.
  const entreLesRacines = (signe < 0) === dedans;
  const [rmin, rmax] = entreLesRacines ? [d - offset1, d + offset2] : [d + offset1, d + offset1 + offset2];
  const coeffs = polynomeQuadratiqueDepuisRacines(signe, rmin, rmax);
  return { coeffs, latex: formatPolynomeLatex(coeffs), resolution: resoudreQuadratiqueSigne(signe, rmin, rmax, "≥") };
}

/** D(x) > 0 STRICT, D EST le radicande (sous-variante "nSurRacineD", point 7) — jamais une valeur
 * particulière exclue à construire, contrairement à `construireLineaire`/`construireQuadratique`
 * (qui ciblent une exclusion de dénominateur SÉPARÉE du radicande) : ici il n'y a qu'UNE condition. */
function construireLineaireStrict(): { coeffs: number[]; latex: string; resolution: EnsembleReelGuide } {
  const a = entierNonNulAleatoire(-3, 3);
  const b = entierAleatoire(-9, 9);
  const coeffs = polynomeLineaire(a, b);
  return { coeffs, latex: formatPolynomeLatex(coeffs), resolution: resoudreLineaireSigne(a, b, ">") };
}

function construireQuadratiqueStrict(): { coeffs: number[]; latex: string; resolution: EnsembleReelGuide } {
  const [r1, r2] = deuxEntiersDistincts(-6, 6);
  const a = signeAleatoire();
  const coeffs = polynomeQuadratiqueDepuisRacines(a, r1, r2);
  return { coeffs, latex: formatPolynomeLatex(coeffs), resolution: resoudreQuadratiqueSigne(a, r1, r2, ">") };
}

/** Sous-variante "nSurRacineD" (point 7) — 1 seule CE : D(x)>0 STRICT (jamais juste ≥0, le
 * radicande étant ici au DÉNOMINATEUR — piège central : √D=0 annulerait la fraction). */
function construireNSurRacineD(radicandeQuadratique: boolean): ExerciceRacineSurFraction {
  const d = radicandeQuadratique ? construireQuadratiqueStrict() : construireLineaireStrict();
  const slot: SlotCE = { id: "radicande", role: "radicande", latex: d.latex, texte: d.latex, coeffs: d.coeffs, symboleAttendu: ">" };
  return {
    famille: "racineSurFraction",
    structure: "nSurRacineD",
    radicandeQuadratique,
    exclusionDansIntervalle: false,
    slots: [slot],
    fLatex: `f(x) = \\dfrac{${numerateurConstant()}}{\\sqrt{${d.latex}}}`,
    resolutionRadicande: d.resolution,
    resolutionDenominateur: null,
    domf: d.resolution,
    aucuneCE: false,
  };
}

/** Sous-variante "racineSurD" (existant) — 2 CE indépendantes (radicande ≥0, dénominateur ≠0). */
function construireRacineSurD(radicandeQuadratique: boolean, exclusionDansIntervalle: boolean): ExerciceRacineSurFraction {
  const d = entierAleatoire(-6, 6);
  const n = radicandeQuadratique ? construireQuadratique(d, exclusionDansIntervalle) : construireLineaire(d, exclusionDansIntervalle);

  const cDenominateur = entierNonNulAleatoire(1, 3);
  const denCoeffs = polynomeLineaire(cDenominateur, -cDenominateur * d);
  const denLatex = formatPolynomeLatex(denCoeffs);

  const slotRadicande: SlotCE = { id: "radicande", role: "radicande", latex: n.latex, texte: n.latex, coeffs: n.coeffs, symboleAttendu: "≥" };
  const slotDenominateur: SlotCE = {
    id: "denominateur",
    role: "denominateur",
    latex: denLatex,
    texte: denLatex,
    coeffs: denCoeffs,
    symboleAttendu: "≠",
  };

  const morceauxFinaux = excluPointDeMorceaux(n.resolution.morceaux, d);

  return {
    famille: "racineSurFraction",
    structure: "racineSurD",
    radicandeQuadratique,
    exclusionDansIntervalle,
    fLatex: `f(x) = \\dfrac{\\sqrt{${n.latex}}}{${denLatex}}`,
    slots: [slotRadicande, slotDenominateur],
    resolutionRadicande: n.resolution,
    resolutionDenominateur: d,
    domf: { forme: "intervalles", points: [], morceaux: morceauxFinaux },
    aucuneCE: false,
  };
}

export function construireRacineSurFraction(structure: StructureRacineSurFraction, radicandeQuadratique: boolean, exclusionDansIntervalle: boolean): ExerciceRacineSurFraction {
  return structure === "nSurRacineD" ? construireNSurRacineD(radicandeQuadratique) : construireRacineSurD(radicandeQuadratique, exclusionDansIntervalle);
}

/** Tirage 50/50 sur la structure (point 7), équilibré (~50/50) sur `radicandeQuadratique` et
 * `exclusionDansIntervalle` (ce dernier sans objet pour "nSurRacineD", ignoré dans ce cas). */
export function genererExerciceRacineSurFraction(): ExerciceRacineSurFraction {
  const structure: StructureRacineSurFraction = Math.random() < 0.5 ? "racineSurD" : "nSurRacineD";
  return construireRacineSurFraction(structure, Math.random() < 0.5, Math.random() < 0.5);
}
