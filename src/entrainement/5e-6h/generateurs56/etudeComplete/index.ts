// Copie 5e (6h) de `5e-4h/generateurs5e/etudeComplete/index.ts` (56gen64 ← 5gen24, chantier D2 « Limites et asymptotes » du 04/12/2026) — copiée pour que les deux années puissent diverger.
/**
 * Couche A (5e) — génération pour 5gen24 ("Étude complète"). Dimensions COMBINABLES tirées
 * indépendamment (nombre/type d'exclusions, comportement à l'infini, cas spécial rare), construites
 * "à l'envers" — voir `core5e/etudeComplete.types.ts` pour le contrat complet et la justification de
 * la séparation `M(x)/D_vraie(x)`. N'importe jamais rien de `moteur5e/`.
 */
import type {
  ComportementInfiniEtude,
  Exclusion,
  ExerciceEtudeComplete,
  ExerciceEtudeCompleteBonus,
  ExerciceEtudeCompletePipeline,
  ProprietesConstructionInverse,
  TypeExclusion,
} from "./core/etudeComplete.types";
import { polyAdd, polyDegre, polyEval, polyFacteur, polyMul, polyMulTous } from "./poly";

function entierAleatoire(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function entierNonNul(min: number, max: number): number {
  let v = 0;
  while (v === 0) v = entierAleatoire(min, max);
  return v;
}

function signe(v: number): 1 | -1 {
  return v >= 0 ? 1 : -1;
}

// ============================================================================
// Tirage des exclusions.
// ============================================================================

function tirerNombreExclusions(force?: 1 | 2): 1 | 2 {
  if (force) return force;
  return Math.random() < 0.45 ? 1 : 2;
}

/** Positions distinctes, triées, séparation ≥2 (lisibilité) — même patron que 5gen22. */
function tirerPositions(n: number): number[] {
  if (n === 1) return [entierAleatoire(-4, 4)];
  const SEPARATION_MIN = 2;
  for (let tentative = 0; tentative < 50; tentative++) {
    const a = entierAleatoire(-5, 2);
    const b = entierAleatoire(a + SEPARATION_MIN, 6);
    if (b - a >= SEPARATION_MIN) return [a, b];
  }
  return [-3, 3];
}

function tirerTypeSeul(): "vaSimple" | "vaDouble" {
  return Math.random() < 0.55 ? "vaSimple" : "vaDouble";
}

function tirerTypeParmiTrois(): TypeExclusion {
  const r = Math.random();
  if (r < 0.4) return "vaSimple";
  if (r < 0.7) return "vaDouble";
  return "pointVide";
}

function degreVraie(t: TypeExclusion): number {
  return t === "vaDouble" ? 2 : t === "vaSimple" ? 1 : 0;
}

/** Une exclusion isolée n'est jamais "pointVide" (dégénère en fonction constante — voir
 * `core5e/etudeComplete.types.ts`) ; si 2 exclusions, jamais toutes deux "pointVide" pour la même
 * raison ; `deg(D_vraie)` plafonné à 4 (double+double, seule combinaison qui l'atteint — nécessaire
 * pour exercer la règle d'affichage "P2·P2" du degré 4, `prompt5gen24refontecomplete.md`). */
function tirerTypes(nombreExclusions: 1 | 2, forceTypes?: TypeExclusion[]): TypeExclusion[] {
  if (forceTypes) return forceTypes;
  if (nombreExclusions === 1) return [tirerTypeSeul()];
  let t1 = tirerTypeParmiTrois();
  let t2 = tirerTypeParmiTrois();
  if (t1 === "pointVide" && t2 === "pointVide") t2 = "vaSimple";
  if (degreVraie(t1) + degreVraie(t2) > 4) t2 = "vaSimple";
  return [t1, t2];
}

// ============================================================================
// Construction "à l'envers" — voir docs/historique-5e-limites.md pour la dérivation complète.
// ============================================================================

type SousCasInfini = "ahZero" | "ahNonNul" | "ao" | "aucune";

interface ConfigInfini {
  sousCas: SousCasInfini;
  avecCasSpecial: boolean;
}

function tirerConfigInfini(degDVraie: number, forceSousCas?: SousCasInfini, forceCasSpecial?: boolean): ConfigInfini {
  let sousCas: SousCasInfini;
  if (forceSousCas) {
    sousCas = forceSousCas;
  } else {
    const r = Math.random();
    sousCas = r < 0.3 ? "ahZero" : r < 0.65 ? "ahNonNul" : r < 0.85 ? "ao" : "aucune";
  }
  const eligibleCasSpecial = (sousCas === "ao" || sousCas === "ahNonNul") && degDVraie >= 2;
  const avecCasSpecial = forceCasSpecial ?? (eligibleCasSpecial && Math.random() < 0.18);
  return { sousCas, avecCasSpecial: eligibleCasSpecial && avecCasSpecial };
}

type OptionsEtude = { nombreExclusions?: 1 | 2; types?: TypeExclusion[]; sousCasInfini?: SousCasInfini; casSpecial?: boolean };

/** Plus grand coefficient (en valeur absolue) du numérateur/dénominateur AFFICHÉS — borne de
 * lisibilité (audit 5e ch. 4, décision J). */
function coefficientMax(p: number[]): number {
  return p.reduce((m, c) => Math.max(m, Math.abs(c)), 0);
}

/** Dénominateur réduit d'un rationnel M(a)/D(a) (deux entiers). */
function denominateurReduit(num: number, den: number): number {
  const pgcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : pgcd(b, a % b));
  const g = pgcd(Math.round(num), Math.round(den)) || 1;
  return Math.abs(Math.round(den) / g);
}

const COEFFICIENT_MAX = 30;
const COEFFICIENT_MAX_DENOMINATEUR = 40;

/** Exercice lisible (décision J) : coefficients du numérateur ≤ 30 (dénominateur ≤ 40) en valeur
 * absolue ; valeur du point vide entière ou de dénominateur 2, 4 ou 5 (décimal fini, jamais 31/11). */
function estLisible(ex: ExerciceEtudeCompletePipeline): boolean {
  if (coefficientMax(ex.coeffsN) > COEFFICIENT_MAX || coefficientMax(ex.coeffsD) > COEFFICIENT_MAX_DENOMINATEUR) return false;
  const pointVide = ex.exclusions.find((e) => e.type === "pointVide");
  if (pointVide && ex.coeffsM && ex.coeffsDVraie) {
    const d = denominateurReduit(polyEval(ex.coeffsM, pointVide.position), polyEval(ex.coeffsDVraie, pointVide.position));
    if (![1, 2, 4, 5].includes(d)) return false;
  }
  return true;
}

/** Tirage par rejet sur `estLisible` — toutes les familles restent atteignables (vérifié sur
 * ≥ 10 000 tirages par famille) ; repli : le tirage le moins chargé rencontré. */
export function genererExerciceEtudeComplete(options: OptionsEtude = {}): ExerciceEtudeCompletePipeline {
  let meilleur: ExerciceEtudeCompletePipeline | null = null;
  for (let essai = 0; essai < 4000; essai++) {
    const ex = genererExerciceEtudeCompleteBrut(options);
    if (estLisible(ex)) return ex;
    if (!meilleur || coefficientMax(ex.coeffsN) < coefficientMax(meilleur.coeffsN)) meilleur = ex;
  }
  return meilleur as ExerciceEtudeCompletePipeline;
}

function genererExerciceEtudeCompleteBrut(options: OptionsEtude): ExerciceEtudeCompletePipeline {
  const nombreExclusions = tirerNombreExclusions(options.nombreExclusions);
  const positions = tirerPositions(nombreExclusions);
  const types = tirerTypes(nombreExclusions, options.types);

  const exclusionsBrutes = positions.map((position, i) => ({ position, type: types[i] }));

  const facteursVraie = exclusionsBrutes
    .filter((e) => e.type !== "pointVide")
    .map((e) => polyMulTous(new Array(e.type === "vaDouble" ? 2 : 1).fill(polyFacteur(e.position))));
  const dVraie = polyMulTous(facteursVraie.length > 0 ? facteursVraie : [[1]]);
  const degDVraie = polyDegre(dVraie);

  const facteursPointVide = exclusionsBrutes.filter((e) => e.type === "pointVide").map((e) => polyFacteur(e.position));
  const dPointVide = polyMulTous(facteursPointVide.length > 0 ? facteursPointVide : [[1]]);

  const positionsOccupees = positions;
  function tirerS(): number {
    for (let t = 0; t < 30; t++) {
      const s = entierAleatoire(-6, 6);
      if (!positionsOccupees.includes(s)) return s;
    }
    return 7;
  }

  const config = tirerConfigInfini(degDVraie, options.sousCasInfini, options.casSpecial);
  const kPetit = entierNonNul(1, 3);

  let m: number[];
  let infini: ComportementInfiniEtude;
  let casSpecial: { x: number; y: number } | undefined;

  if (config.sousCas === "ahZero") {
    m = [entierNonNul(1, 4)];
    infini = { type: "horizontale", limite: 0 };
  } else if (config.sousCas === "ahNonNul") {
    const kAH = entierNonNul(-4, 4);
    if (config.avecCasSpecial) {
      const s = tirerS();
      const kR = entierNonNul(1, 2);
      m = polyAdd(polyMul(dVraie, [kAH]), polyMul([kR], polyFacteur(s)));
      casSpecial = { x: s, y: kAH };
    } else {
      m = polyAdd(polyMul(dVraie, [kAH]), [kPetit]);
    }
    infini = { type: "horizontale", limite: kAH };
  } else if (config.sousCas === "ao") {
    const a = entierNonNul(-3, 3);
    const b = entierAleatoire(-5, 5);
    if (config.avecCasSpecial) {
      const s = tirerS();
      const kR = entierNonNul(1, 2);
      m = polyAdd(polyMul(dVraie, [b, a]), polyMul([kR], polyFacteur(s)));
      casSpecial = { x: s, y: a * s + b };
    } else {
      m = polyAdd(polyMul(dVraie, [b, a]), [kPetit]);
    }
    infini = { type: "oblique", pente: a, ordonnee: b };
  } else {
    const gap = Math.random() < 0.6 ? 2 : 3;
    const kAucune = entierNonNul(1, 3);
    const bump = new Array(gap + 1).fill(0);
    bump[gap] = 1;
    bump[0] = kAucune;
    m = polyAdd(polyMul(dVraie, bump), [kPetit]);
    const grand = 100000;
    infini = {
      type: "aucune",
      signePlusInfini: signe(polyEval(m, grand) / polyEval(dVraie, grand)),
      signeMoinsInfini: signe(polyEval(m, -grand) / polyEval(dVraie, -grand)),
      // a = lim f(x)/x — toujours ±∞ lui aussi dans ce sous-cas (deg(M)-deg(D_vraie)≥2, voir
      // core5e/etudeComplete.types.ts), distingue l'écran 6 de "oblique" où a est une pente finie.
      signeCoefDirecteurPlus: signe(polyEval(m, grand) / (grand * polyEval(dVraie, grand))),
      signeCoefDirecteurMoins: signe(polyEval(m, -grand) / (-grand * polyEval(dVraie, -grand))),
    };
  }

  const coeffsN = polyMul(dPointVide, m);
  const coeffsD = polyMul(dPointVide, dVraie);
  // M(x)/D_vraie(x) — cible de vérification de l'écran spécial A "Simplification", présente
  // uniquement si un point vide existe réellement (sinon N/D sont déjà M/D_vraie eux-mêmes).
  const aUnPointVide = facteursPointVide.length > 0;
  const coeffsM = aUnPointVide ? m : undefined;
  const coeffsDVraie = aUnPointVide ? dVraie : undefined;

  // Limites latérales en une vraie AV r : f = M/D_vraie avec D_vraie = (x−r)^k · Q(x). Le signe
  // près de r est EXACT, lu sur la factorisation : signe(M(r)/Q(r)) × signe((x−r)^k), soit (−1)^k à
  // gauche et +1 à droite — plus jamais une évaluation numérique à x = r ± ε, fausse quand le terme
  // polynomial l'emportait encore sur le pôle (audit 5e ch. 4, 5gen24 point 2).
  const vraies = exclusionsBrutes.filter((e) => e.type !== "pointVide");
  const exclusions: Exclusion[] = exclusionsBrutes.map((e) => {
    if (e.type === "pointVide") {
      return { position: e.position, type: e.type, valeurPointVide: polyEval(m, e.position) / polyEval(dVraie, e.position) };
    }
    const k = e.type === "vaDouble" ? 2 : 1;
    const q = vraies.filter((o) => o !== e).reduce((acc, o) => acc * (e.position - o.position) ** (o.type === "vaDouble" ? 2 : 1), 1);
    const signeLocal = signe(polyEval(m, e.position) / q);
    return { position: e.position, type: e.type, signeGauche: (signeLocal * (k % 2 === 0 ? 1 : -1)) as 1 | -1, signeDroit: signeLocal };
  });

  return { mode: "etude", coeffsN, coeffsD, coeffsM, coeffsDVraie, exclusions, infini, casSpecial };
}

// ============================================================================
// Variante bonus — "construction inverse" (ex.15 du corrigé source).
// ============================================================================

export function genererProprietesConstructionInverse(): ProprietesConstructionInverse {
  const racineDenominateur = entierAleatoire(-5, 5);
  const asymptote: ProprietesConstructionInverse["asymptote"] =
    Math.random() < 0.5
      ? { type: "horizontale", limite: entierNonNul(-4, 4) }
      : { type: "oblique", pente: entierNonNul(-3, 3), ordonnee: entierAleatoire(-4, 4) };
  return { racineDenominateur, asymptote };
}

export function genererExerciceEtudeCompleteBonus(): ExerciceEtudeCompleteBonus {
  return { mode: "constructionInverse", proprietes: genererProprietesConstructionInverse() };
}

// ============================================================================
// Panneau dev — combos représentatifs (instances tirées ALÉATOIREMENT dans la config forcée, même
// patron que 5gen23 : `construireAvecFamilleId` force la DIMENSION, jamais les nombres exacts).
// ============================================================================

export const CATALOGUE_FAMILLES: { id: string; label: string }[] = [
  { id: "1-vaSimple-ahZero", label: "Une racine simple — asymptote y = 0" },
  { id: "1-vaSimple-ahNonNul", label: "Une racine simple — asymptote y = k, k ≠ 0" },
  { id: "1-vaSimple-ao", label: "Une racine simple — asymptote oblique" },
  { id: "1-vaSimple-aucune", label: "Une racine simple — pas d'asymptote en ±∞" },
  { id: "1-vaDouble-ahNonNul", label: "Une racine double — asymptote y = k, k ≠ 0" },
  { id: "1-vaDouble-ao-special", label: "Une racine double — asymptote oblique coupée" },
  { id: "2-vaSimple-vaSimple-ah", label: "Deux racines simples — asymptote horizontale" },
  { id: "2-vaSimple-vaSimple-ao", label: "Deux racines simples — asymptote oblique" },
  { id: "2-vaSimple-vaDouble-ahNonNul-special", label: "Racines simple et double — asymptote horizontale coupée" },
  { id: "2-vaDouble-vaDouble-ao", label: "Deux racines doubles — asymptote oblique" },
  { id: "2-pointVide-vaSimple-ahNonNul", label: "Point vide et racine simple — asymptote y = k, k ≠ 0" },
  { id: "2-pointVide-vaDouble-ao", label: "Point vide et racine double — asymptote oblique" },
  { id: "2-pointVide-vaSimple-aucune", label: "Point vide et racine simple — pas d'asymptote en ±∞" },
  { id: "bonus", label: "Propriétés données — trouver une fonction" },
  // Lots B–D : variantes AJOUTÉES EN FIN (les codes `?code=` imprimés gardent leur indice) pour que
  // chaque structure visible (nombre d'exclusions, comportement à l'infini, recoupement annoncé) ait
  // au moins deux natures d'exclusion possibles — groupes à verdict de l'évaluation.
  { id: "1-vaDouble-ahZero", label: "Une racine double — asymptote y = 0" },
  { id: "1-vaDouble-ao", label: "Une racine double — asymptote oblique" },
  { id: "1-vaDouble-aucune", label: "Une racine double — pas d'asymptote en ±∞" },
  { id: "2-vaSimple-vaSimple-aucune", label: "Deux racines simples — pas d'asymptote en ±∞" },
  { id: "2-vaSimple-vaSimple-ahNonNul-special", label: "Deux racines simples — asymptote horizontale coupée" },
  // Copie 5e (6h) (chantier D2, 04/12/2026) : variante AJOUTÉE EN FIN (indice 19), codes 0–18 inchangés.
  { id: "manuel", label: "Fonctions du manuel — exercice « À la limite ? »" },
];

// ============================================================================
// Variante « manuel » (5e (6h)) : les fonctions rationnelles de l'exercice « À la limite ? » du manuel dont le
// dénominateur se factorise en (x − r) — f₁, f₂, f₆, f₇, f₈, f₁₁. f₁₀ (dénominateur sans racine) et f₁₂ (dénominateur
// 2 − x) sortent du cadre des écrans (une ou deux valeurs exclues, dénominateur unitaire). Nombres recalculés :
// f₁ AV 5, AH 2 ; f₂ AV −4 et 4, AH 0 ; f₆ AV −3 et 2, AH 3 ; f₇ AV −2, AO y = 2x − 1 ; f₈ AV double 3, AH 0 ;
// f₁₁ point vide (−3 ; −5/6), AV 3, AO y = x + 3.
// ============================================================================

interface DefinitionManuel {
  nom: string;
  /** M(x) : numérateur après simplification des points vides (indice = degré). */
  m: number[];
  vraies: { r: number; k: 1 | 2 }[];
  vides: number[];
}

export const FONCTIONS_MANUEL: DefinitionManuel[] = [
  { nom: "f1", m: [1, 2], vraies: [{ r: 5, k: 1 }], vides: [] },
  { nom: "f2", m: [0, 3], vraies: [{ r: -4, k: 1 }, { r: 4, k: 1 }], vides: [] },
  { nom: "f6", m: [1, 0, 3], vraies: [{ r: -3, k: 1 }, { r: 2, k: 1 }], vides: [] },
  { nom: "f7", m: [-1, 3, 2], vraies: [{ r: -2, k: 1 }], vides: [] },
  { nom: "f8", m: [-4, 1], vraies: [{ r: 3, k: 2 }], vides: [] },
  { nom: "f11", m: [-4, 0, 1], vraies: [{ r: 3, k: 1 }], vides: [-3] },
];

/** Construit l'instance d'une fonction du manuel avec les MÊMES règles que le tirage (signes latéraux lus sur la
 * factorisation, asymptote par division euclidienne de M par D_vraie). */
export function construireDepuisManuel(def: DefinitionManuel): ExerciceEtudeCompletePipeline {
  const dVraie = polyMulTous(def.vraies.length > 0 ? def.vraies.flatMap((v) => new Array(v.k).fill(polyFacteur(v.r))) : [[1]]);
  const dPointVide = polyMulTous(def.vides.length > 0 ? def.vides.map((r) => polyFacteur(r)) : [[1]]);
  const m = def.m;
  const dm = polyDegre(m);
  const dd = polyDegre(dVraie);
  let infini: ComportementInfiniEtude;
  if (dm < dd) infini = { type: "horizontale", limite: 0 };
  else if (dm === dd) infini = { type: "horizontale", limite: m[dm] / dVraie[dd] };
  else {
    // M = (pente·x + ordonnee)·D_vraie + reste (D_vraie unitaire, dm = dd + 1).
    const pente = m[dm];
    const ordonnee = m[dm - 1] - pente * dVraie[dd - 1];
    infini = { type: "oblique", pente, ordonnee };
  }
  const positions = [...def.vraies.map((v) => ({ position: v.r, type: (v.k === 2 ? "vaDouble" : "vaSimple") as TypeExclusion })), ...def.vides.map((r) => ({ position: r, type: "pointVide" as TypeExclusion }))].sort((a, b) => a.position - b.position);
  const exclusions: Exclusion[] = positions.map((e) => {
    if (e.type === "pointVide") return { position: e.position, type: e.type, valeurPointVide: polyEval(m, e.position) / polyEval(dVraie, e.position) };
    const k = e.type === "vaDouble" ? 2 : 1;
    const q = def.vraies.filter((o) => o.r !== e.position).reduce((acc, o) => acc * (e.position - o.r) ** o.k, 1);
    const signeLocal = signe(polyEval(m, e.position) / q);
    return { position: e.position, type: e.type, signeGauche: (signeLocal * (k % 2 === 0 ? 1 : -1)) as 1 | -1, signeDroit: signeLocal };
  });
  const aUnPointVide = def.vides.length > 0;
  return {
    mode: "etude",
    coeffsN: polyMul(dPointVide, m),
    coeffsD: polyMul(dPointVide, dVraie),
    coeffsM: aUnPointVide ? m : undefined,
    coeffsDVraie: aUnPointVide ? dVraie : undefined,
    exclusions,
    infini,
    manuel: def.nom,
  } as ExerciceEtudeCompletePipeline;
}

export function genererExerciceManuel(): ExerciceEtudeCompletePipeline {
  return construireDepuisManuel(FONCTIONS_MANUEL[Math.floor(Math.random() * FONCTIONS_MANUEL.length)]);
}

/** Tirage libre de l'appli 5e (6h) : une fonction du manuel une fois sur cinq, sinon le tirage de 5gen24 (adaptateur
 * et codes inchangés : `genererExerciceEtudeComplete`). */
export function genererExercice56gen64Libre(): ExerciceEtudeComplete {
  if (Math.random() < 1 / 5) return genererExerciceManuel();
  return genererExerciceEtudeComplete();
}

export function construireAvecFamilleId(id: string): ExerciceEtudeComplete {
  switch (id) {
    case "1-vaSimple-ahZero":
      return genererExerciceEtudeComplete({ nombreExclusions: 1, types: ["vaSimple"], sousCasInfini: "ahZero" });
    case "1-vaSimple-ahNonNul":
      return genererExerciceEtudeComplete({ nombreExclusions: 1, types: ["vaSimple"], sousCasInfini: "ahNonNul" });
    case "1-vaSimple-ao":
      return genererExerciceEtudeComplete({ nombreExclusions: 1, types: ["vaSimple"], sousCasInfini: "ao" });
    case "1-vaSimple-aucune":
      return genererExerciceEtudeComplete({ nombreExclusions: 1, types: ["vaSimple"], sousCasInfini: "aucune" });
    case "1-vaDouble-ahNonNul":
      return genererExerciceEtudeComplete({ nombreExclusions: 1, types: ["vaDouble"], sousCasInfini: "ahNonNul" });
    case "1-vaDouble-ao-special":
      return genererExerciceEtudeComplete({ nombreExclusions: 1, types: ["vaDouble"], sousCasInfini: "ao", casSpecial: true });
    case "2-vaSimple-vaSimple-ah":
      return genererExerciceEtudeComplete({ nombreExclusions: 2, types: ["vaSimple", "vaSimple"], sousCasInfini: "ahNonNul" });
    case "2-vaSimple-vaSimple-ao":
      return genererExerciceEtudeComplete({ nombreExclusions: 2, types: ["vaSimple", "vaSimple"], sousCasInfini: "ao" });
    case "2-vaSimple-vaDouble-ahNonNul-special":
      return genererExerciceEtudeComplete({ nombreExclusions: 2, types: ["vaSimple", "vaDouble"], sousCasInfini: "ahNonNul", casSpecial: true });
    case "2-vaDouble-vaDouble-ao":
      return genererExerciceEtudeComplete({ nombreExclusions: 2, types: ["vaDouble", "vaDouble"], sousCasInfini: "ao" });
    case "2-pointVide-vaSimple-ahNonNul":
      return genererExerciceEtudeComplete({ nombreExclusions: 2, types: ["pointVide", "vaSimple"], sousCasInfini: "ahNonNul" });
    case "2-pointVide-vaDouble-ao":
      return genererExerciceEtudeComplete({ nombreExclusions: 2, types: ["pointVide", "vaDouble"], sousCasInfini: "ao" });
    case "2-pointVide-vaSimple-aucune":
      return genererExerciceEtudeComplete({ nombreExclusions: 2, types: ["pointVide", "vaSimple"], sousCasInfini: "aucune" });
    case "bonus":
      return genererExerciceEtudeCompleteBonus();
    case "1-vaDouble-ahZero":
      return genererExerciceEtudeComplete({ nombreExclusions: 1, types: ["vaDouble"], sousCasInfini: "ahZero" });
    case "1-vaDouble-ao":
      return genererExerciceEtudeComplete({ nombreExclusions: 1, types: ["vaDouble"], sousCasInfini: "ao", casSpecial: false });
    case "1-vaDouble-aucune":
      return genererExerciceEtudeComplete({ nombreExclusions: 1, types: ["vaDouble"], sousCasInfini: "aucune" });
    case "2-vaSimple-vaSimple-aucune":
      return genererExerciceEtudeComplete({ nombreExclusions: 2, types: ["vaSimple", "vaSimple"], sousCasInfini: "aucune" });
    case "2-vaSimple-vaSimple-ahNonNul-special":
      return genererExerciceEtudeComplete({ nombreExclusions: 2, types: ["vaSimple", "vaSimple"], sousCasInfini: "ahNonNul", casSpecial: true });
    case "manuel":
      return genererExerciceManuel();
    default:
      throw new Error(`construireAvecFamilleId : id inconnu "${id}"`);
  }
}
