import type { ChampEcran, DefinitionEcrans, Frag, ModeEcran } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import type { StatutVerification } from "../../../../5e-4h/moteur/statutVerification";
import { egaux, intervalle, lireEnsemble } from "../../../../5e-4h/moteur5e/ensemblesReels";
import { lireReseau } from "../../../../5e-4h/moteur5e/reseauxSolutionsTrig";
import { expressionLibreVersLatex } from "../../../../5e-4h/ui/formatExpressionLatex";
import { MESSAGES_56 } from "../../../commun56/messages56";
import { lireNombre, npVal } from "../../communTrigo56/outilsTrigo56";
import type { ExerciceCT } from "../index";
import { DEFINITION_CT } from "./definition";
import type { PhaseCT } from "./format";
import { consigne, estTan, imageBornes, sorteRacines } from "./format";
import { approchee, aReprendre, diagnostiquer, piege } from "../moteur/verification";

/*
 * Écrans de `56gen46` (lot 4 de la saisie, `.claude/rules/saisie-reponses.md`) — la façon du professeur à la place des
 * choix fermés (le papier et les `?code=` gardent `DEFINITION_CT`, ses choix et ses consignes) :
 * - racines, valeurs exclues du domaine, asymptotes : une SÉRIE « … + k… » par ligne, « + Ajouter une série », comme
 *   5gen10 (`EtapeArgumentEquationTrig` / `EtapeIsolerXEquationTrig` : « ex : π/5 + kπ/7 », « + Ajouter une série »,
 *   aperçu KaTeX, lecture `lireReseau` du professeur ; découpage libre : « kπ » ou « 2kπ » et « π + 2kπ » sont justes) ;
 * - domaine : « ℝ (tout) » / « ℝ (sauf) » (boutons du constructeur `EnsembleReelGuideBuilder`), puis une ligne
 *   « x ≠ … » par série exclue (« + Ajouter … », comme le domaine de 5gen24, `EtapeListeNombresEtudeComplete`) ;
 * - asymptotes : « Aucune asymptote verticale » / « Au moins une asymptote verticale » (case « Aucune asymptote » de
 *   5gen22), puis l'équation tapée en entier « AV : x = … » (asymptote d'un générateur nouveau, A-4) ;
 * - amplitude : « N'existe pas » / « Existe » puis « amplitude = » (mode `existence`, comme 5gen4), pour toutes les
 *   familles (une seule façon dans le générateur) ;
 * - ensemble image : construit avec le constructeur du professeur pour toutes les familles (ℝ ou un intervalle).
 */

type E = ExerciceCT;
type P = PhaseCT;

const NEXISTE_PAS = "n'existe pas";
const R_TOUT = "ℝ";
const AUCUNE = "aucune";
const SEPARATEUR = " ; ";
const PH_SERIE = "ex : π/5 + kπ/7 ou pi/5 + kpi/7";
// Une seule écriture (sinon tronquée à 390 px derrière « AV : ») ; « pi » est rappelé juste sous le champ (AIDE_SERIE).
const PH_ASYMPTOTE = "ex : x = π/5 + kπ/7";
const AIDE_SERIE = "Saisie : π s'écrit π ou pi, k est un entier quelconque (kπ, 2kπ, kπ/3…).";

/** Série attendue c + k·p (p > 0). */
interface Serie {
  c: number;
  p: number;
}

const omega = (e: E): number => (e.variante === "reference" ? 1 : npVal(e.omega));
/** π/(2ω) + kπ/ω : zéros de cos(ωx), valeurs exclues et asymptotes de tan(ωx). */
const serieDemi = (e: E): Serie => ({ c: Math.PI / (2 * omega(e)), p: Math.PI / omega(e) });
const serieK = (e: E): Serie => ({ c: 0, p: Math.PI / omega(e) });
const serieRacines = (e: E): Serie => (sorteRacines(e) === "demi" ? serieDemi(e) : serieK(e));

const pgcd = (a: number, b: number): number => (b === 0 ? a : pgcd(b, a % b));
const proche = (x: number) => Math.abs(x - Math.round(x)) < 1e-6;

/** Lignes d'une série (« x ≠ … », « x = … » et « AV : » retirés au besoin) : `null` si une ligne est illisible,
 * `"nonSerie"` si une ligne n'est pas une série. */
function lireSeries(brut: string): { c: number; p: number }[] | null | "nonSerie" {
  const lignes = brut.split(SEPARATEUR).map((l) => l.replace(/^\s*(AV\s*:)?\s*x\s*(≠|!=|=)\s*/i, "").trim());
  const lus = lignes.map((l) => (l === "" ? null : lireReseau(l)));
  if (lus.some((r) => r === null)) return null;
  if (lus.some((r) => r === "nonAffine")) return "nonSerie";
  return (lus as { constante: number; periode: number }[]).map((r) => ({ c: r.constante, p: Math.abs(r.periode) }));
}

/** La réunion des séries soumises est-elle EXACTEMENT la série attendue ? Chaque série soumise doit en faire partie
 * (période multiple entière de p, départ sur la série) et, ensemble, elles doivent la couvrir (restes modulo le PPCM
 * des multiples). Comparaison exacte, valable aussi quand la période n'est pas un multiple de π (ω = π, π/2, 2π). */
function memeSerie(soumises: { c: number; p: number }[], attendue: Serie): boolean {
  const m: number[] = [];
  const r: number[] = [];
  for (const s of soumises) {
    const q = s.p / attendue.p;
    const d = (s.c - attendue.c) / attendue.p;
    if (!proche(q) || Math.round(q) < 1 || Math.round(q) > 24 || !proche(d)) return false;
    m.push(Math.round(q));
    r.push(Math.round(d));
  }
  const M = m.reduce((a, b) => (a * b) / pgcd(a, b), 1);
  if (M > 600) return false;
  const couverts = new Set<number>();
  m.forEach((mi, i) => {
    for (let j = 0; j < M / mi; j++) couverts.add((((r[i] + j * mi) % M) + M) % M);
  });
  return couverts.size === M;
}

function statutSeries(brut: string, attendue: Serie): StatutVerification {
  const l = lireSeries(brut);
  if (l === null) return "parse_error";
  if (l === "nonSerie") return "not_equivalent";
  return memeSerie(l, attendue) ? "correct" : "not_equivalent";
}

const apercuSerie = (t: string): string | null => {
  const s = t.replace(/^\s*(AV\s*:)?\s*x\s*(≠|!=|=)\s*/i, "").trim();
  if (!s || lireReseau(s) === null) return null;
  try {
    // « kpi » / « kπ » : produit k·π (aperçu « k\pi », jamais « kpi »).
    return expressionLibreVersLatex(s.replace(/π/g, "pi").replace(/k\s*\*?\s*pi/g, "k*pi")).replace(/k \\cdot \\pi/g, "k\\pi");
  } catch {
    return null;
  }
};

function champSeries(label: string, ajouter: string, etiquette: string, placeholder: string, aucune?: { libelle: string; auMoinsUne: string; valeur: string }): ChampEcran {
  return {
    label,
    placeholder,
    apercuLatex: apercuSerie,
    aideSaisie: AIDE_SERIE,
    saisie: { type: "liste", ajouter, etiquette: () => etiquette, joindre: (v) => v.join(SEPARATEUR), ...(aucune ? { aucune } : {}) },
  };
}

function modeEcran(e: E, p: P): ModeEcran {
  switch (p) {
    case "domaine":
      return { type: "champs", champs: [champSeries("Valeurs exclues", "+ Ajouter une série exclue", "x\\neq", PH_SERIE, { libelle: "ℝ (tout)", auMoinsUne: "ℝ (sauf)", valeur: R_TOUT })] };
    case "racines":
      return { type: "champs", champs: [champSeries("Racines", "+ Ajouter une série", "x=", PH_SERIE)] };
    case "asymptotes":
      return {
        type: "champs",
        champs: [champSeries("Asymptotes verticales", "+ Ajouter une asymptote", "\\text{AV :}", PH_ASYMPTOTE, { libelle: "Aucune asymptote verticale", auMoinsUne: "Au moins une asymptote verticale", valeur: AUCUNE })],
      };
    case "amplitude":
      return { type: "champs", champs: [{ label: "Amplitude", labelLatex: "\\text{amplitude}=", placeholder: "ex : 5/2", saisie: { type: "existence", valeur: NEXISTE_PAS } }] };
    case "image":
      return { type: "ensemble", prefixApercu: "\\text{im}\\,f=" };
    case "periode":
      return DEFINITION_CT.mode(e, p);
  }
}

function consigneEcran(e: E, p: P): Frag[] {
  switch (p) {
    case "domaine":
      return [tx("Quel est le domaine de "), lx("f"), tx(" ? S'il faut retirer des réels de "), lx("\\mathbb{R}"), tx(", écris chaque série de valeurs exclues ("), lx("k"), tx(" entier).")];
    case "racines":
      return [tx("Quelles sont les racines de "), lx("f"), tx(" (les réels où elle s'annule) ? Écris chaque série trouvée ("), lx("k"), tx(" entier).")];
    case "asymptotes":
      return [tx("Quelles sont les asymptotes verticales du graphique de "), lx("f"), tx(" ? Écris l'équation de chaque série ("), lx("k"), tx(" entier).")];
    case "amplitude":
      return [tx("Quelle est l'amplitude de "), lx("f"), tx(", si elle existe ?")];
    case "image":
      return [tx("Quel est l'ensemble image de "), lx("f"), tx(" ? Construis-le.")];
    case "periode":
      return consigne(e, p);
  }
}

/** Ensemble image attendu : ℝ (tan) ou [b − |A| ; b + |A|]. */
function imageAttendue(e: E) {
  const b = imageBornes(e);
  return b ? [intervalle(b[0], true, b[1], true)] : [intervalle(-Infinity, false, Infinity, false)];
}

function diagnostiquerEcran(e: E, p: P, valeurs: string[]): StatutVerification[] {
  const brut = valeurs[0] ?? "";
  switch (p) {
    case "domaine":
      if (brut === R_TOUT) return [estTan(e) ? "not_equivalent" : "correct"];
      {
        const s = statutSeries(brut, serieDemi(e));
        return [s === "parse_error" ? s : estTan(e) ? s : "not_equivalent"];
      }
    case "racines":
      return [statutSeries(brut, serieRacines(e))];
    case "asymptotes":
      if (brut === AUCUNE) return ["not_equivalent"];
      return [statutSeries(brut, serieDemi(e))];
    case "amplitude": {
      if (brut === NEXISTE_PAS) return [estTan(e) ? "correct" : "not_equivalent"];
      const v = lireNombre(brut);
      if (v === null) return ["parse_error"];
      const b = imageBornes(e);
      if (!b) return ["not_equivalent"];
      return [Math.abs(v - (b[1] - b[0]) / 2) < 1e-9 ? "correct" : "not_equivalent"];
    }
    case "image": {
      if (e.variante === "sinusoide") return diagnostiquer(e, p, valeurs);
      const l = lireEnsemble(brut);
      if (!l) return ["parse_error"];
      if (l.defauts.length > 0) return ["not_equivalent"];
      return [egaux(imageAttendue(e), l.ensemble) ? "correct" : "not_equivalent"];
    }
    case "periode":
      return diagnostiquer(e, p, valeurs);
  }
}

function piegeEcran(e: E, p: P, valeurs: string[]): Frag[] | null {
  const brut = valeurs[0] ?? "";
  if (diagnostiquerEcran(e, p, valeurs)[0] !== "not_equivalent") return null;
  switch (p) {
    case "domaine": {
      if (!estTan(e)) return [tx("Le sinus et le cosinus existent pour tout réel : seule tan a des valeurs interdites.")];
      const l = brut === R_TOUT ? null : lireSeries(brut);
      if (Array.isArray(l) && memeSerie(l, serieK(e))) return [tx("Ce sont les zéros du sinus : tan n'existe pas là où le COSINUS s'annule.")];
      return [tx("tan n'existe pas là où le cosinus s'annule : ce sont ces valeurs qu'on retire de "), lx("\\mathbb{R}"), tx(".")];
    }
    case "racines": {
      const l = lireSeries(brut);
      if (Array.isArray(l)) {
        const autre = sorteRacines(e) === "demi" ? serieK(e) : serieDemi(e);
        if (memeSerie(l, autre)) return [tx(sorteRacines(e) === "demi" ? "Le cosinus s'annule aux points de l'axe vertical : en π/2 + kπ, pas en kπ." : "Le sinus et la tangente s'annulent aux points de l'axe horizontal : en kπ, pas en π/2 + kπ.")];
        if (l.length === 1 && Math.abs(l[0].p - 2 * serieRacines(e).p) < 1e-6) return [tx("Il manque la moitié des racines : elles se répètent tous les demi-tours, pas tous les tours.")];
      }
      return [tx(e.variante === "reference" ? "Les racines se répètent tous les demi-tours : on ajoute kπ." : "Les racines de la fonction de référence sont divisées par ω, comme la période.")];
    }
    case "asymptotes":
      return [tx("Les asymptotes verticales sont aux valeurs exclues du domaine de tan.")];
    case "amplitude":
      if (estTan(e)) return [tx("tan n'a ni maximum ni minimum : on ne peut pas parler d'amplitude.")];
      if (brut === NEXISTE_PAS) return [tx("La fonction a un maximum et un minimum : son amplitude existe, c'est la moitié de leur écart.")];
      return piege(e, "amplitude", [brut]) ?? (e.variante === "reference" ? [tx("Le maximum de sin x est 1 et son minimum −1 : la moitié de l'écart vaut 1.")] : null);
    case "image":
      if (e.variante === "sinusoide") return piege(e, p, valeurs);
      return [tx(estTan(e) ? "Le point T de la tangente au cercle n'est pas limité : tan prend toutes les valeurs." : "Les coordonnées d'un point du cercle de rayon 1 vont de −1 à 1, bornes comprises (en A, le cosinus vaut 1).")];
    case "periode":
      return piege(e, p, valeurs);
  }
}

function messageIllisibleEcran(e: E, p: P): string {
  if (p === "domaine" || p === "racines" || p === "asymptotes") return MESSAGES_56.serie;
  if (p === "amplitude") return MESSAGES_56.nombre;
  return DEFINITION_CT.messageIllisible(e, p);
}

/** Réponses : celles de `DEFINITION_CT` (le domaine de sin et cos s'écrit ℝ, les séries « x = … + k… (k ∈ ℤ) »). */
export const DEFINITION_ECRAN_CT: DefinitionEcrans<E, P> = {
  ...DEFINITION_CT,
  estChoix: () => false,
  mode: modeEcran,
  consigne: consigneEcran,
  diagnostiquer: diagnostiquerEcran,
  piege: piegeEcran,
  aReprendre: (e, p, v) => (p === "image" ? aReprendre(e, p, v) : null),
  approchee: (e, p, v) => (p === "periode" ? approchee(e, p, v) : null),
  messageIllisible: messageIllisibleEcran,
  aidesChoixDeuxNiveaux: undefined,
  piegeChoixRevele: undefined,
  bonneOption: undefined,
  explicationChoix: undefined,
};

