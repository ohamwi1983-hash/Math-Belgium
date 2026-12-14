// Copie 6e (4h) de `5e-6h/generateurs56/ensemblesParticuliers/index.ts` (64gen47 ← 56gen157, chantier GÉNÉRATEURS A du chapitre 4 « Géométrie analytique de l'espace », 14/12/2026) — copiée pour que les deux années puissent diverger.
/**
 * `64gen47` — « Plans et droites particuliers » (6e (4h), « Géométrie analytique de l'espace », plans et droites
 * parallèles aux axes ⁄ aux plans du repère ; manuel 4h : exploration 1 (ensembles de points z = 2, x = 1…), synthèse 4
 * (« un ou deux coefficients nuls : le plan est parallèle à un axe ou à un plan du repère »), exercices 1 (écrire les
 * équations des plans et des axes, d'un plan parallèle au plan xOy…, d'une droite parallèle à l'axe Oz…) et 9 (séries 1 et
 * 2 : quelle figure représentent x − 2 = 0, x + z = 0, {x = 0 ; y = 0}… ?)). Copie de 56gen157 (5e (6h)).
 *
 * Familles : `lire`, `ecrire` et `figure` GARDÉES toutes les trois (ex. 9 : nature de l'ensemble ; ex. 1 : écrire ; ex. 9 à
 * l'envers : reconnaître l'équation du plan ou de la droite dessinés) — tirages identiques à 56gen157. Seul changement :
 * les plans du repère s'écrivent comme dans le manuel 4h, xOy, yOz, xOz (5e (6h) : Oxy, Oyz, Oxz).
 *
 * DÉCOMPOSITION
 * - Raisonnement : (1) une équation du premier degré en x, y, z décrit un PLAN ; une variable absente → le plan est
 *   parallèle à l'axe de cette variable ; une seule variable (x = k) → plan parallèle au plan des deux autres (yOz), le
 *   plan lui-même si k = 0 ; (2) deux équations → une DROITE (intersection de deux plans) : deux coordonnées fixes → droite
 *   parallèle à l'axe de la troisième, l'axe lui-même si les deux sont nulles ; (3) écrire l'équation d'un tel plan ou
 *   d'une telle droite en lisant la coordonnée fixe sur le point donné ; (4) reconnaître l'équation d'un plan ou d'une
 *   droite dessinés dans le repère.
 * - Pièges : (1) « x = 2 » pris pour une droite (réflexe du plan) ; « ax + by = c » pris pour une droite du plan xOy ;
 *   (2) { x = 1 ; y = 2 } pris pour un point ; axe ⁄ droite parallèle à l'axe ; (3) la mauvaise coordonnée fixée ; (4) x et y
 *   échangés (Ox vient vers nous).
 * - Écrans : `lire` 2 (nature de l'ensemble — choix ; un point de l'ensemble — choix parmi quatre) ; `ecrire` 2 (équation
 *   d'un plan particulier, équations d'une droite particulière) ; `figure` 1 (l'équation d'un plan ou d'une droite dessinés).
 * - Aides : 1) la règle (variable absente, coordonnée fixe) ; 2) appliquée à l'instance — jamais la réponse.
 * - Vérification : choix jugés ✗ ⁄ ✓ ; équation du plan à un facteur près ; équations de droite : chaque plan contient la
 *   droite (deux plans non parallèles).
 */
import type { V3 } from "../../../5e-6h/generateurs56/communAnalytique";
import { ent, entNonNul, melanger, parmi, selonPoids, v3 } from "../../../5e-6h/generateurs56/communAnalytique";

export type FamilleEPa64 = "lire" | "ecrire" | "figure";
export const CATALOGUE_VARIANTES: { id: FamilleEPa64; label: string }[] = [
  { id: "lire", label: "Que représente cette équation ?" },
  { id: "ecrire", label: "Écrire l'équation d'un plan ou d'une droite particuliers" },
  { id: "figure", label: "Reconnaître l'équation d'un plan ou d'une droite dessinés" },
];

/** Ensemble particulier : un plan (coefficients n, second membre d) ou une droite (deux coordonnées fixes). */
export type Ensemble = { genre: "plan"; n: V3; d: number } | { genre: "droite"; fixes: [number, number][] };

export interface ExerciceEPa64 {
  famille: FamilleEPa64;
  ens: Ensemble;
  /** `lire` : options de nature (texte) et bonne ; points proposés et bon. */
  natures: string[];
  bonneNature: number;
  points: V3[];
  bonPoint: number;
  /** `ecrire` : plan (axe fixé i, point P) et droite (axe libre j, point Q). */
  axePlan: number;
  P: V3;
  axeDroite: number;
  Q: V3;
  /** Formulation du plan : « parallèle au plan … comprenant P » ou « perpendiculaire à l'axe … au point … ». */
  formulation: "parallele" | "perpendiculaire";
  formulationDroite: "parallele" | "perpendiculaire";
  /** `figure` : équations proposées (ensembles) et bonne. */
  options: Ensemble[];
  bonne: number;
}

export const AXE_NOM = ["Ox", "Oy", "Oz"];
/** Plans du repère, notation du manuel 4h (« le plan xOy »). */
export const PLAN_NOM = ["yOz", "xOz", "xOy"];

/** Description exacte d'un ensemble (sans ambiguïté : jamais « parallèle » pour le plan ou l'axe lui-même). */
export function nature(e: Ensemble): string {
  if (e.genre === "droite") {
    const libre = [0, 1, 2].find((i) => !e.fixes.some(([j]) => j === i))!;
    return e.fixes.every(([, v]) => v === 0) ? `l'axe ${AXE_NOM[libre]}` : `une droite parallèle à l'axe ${AXE_NOM[libre]}`;
  }
  const c = [e.n.x, e.n.y, e.n.z];
  const non = [0, 1, 2].filter((i) => c[i] !== 0);
  if (non.length === 1) return e.d === 0 ? `le plan ${PLAN_NOM[non[0]]}` : `un plan parallèle au plan ${PLAN_NOM[non[0]]}`;
  const abs = [0, 1, 2].find((i) => c[i] === 0)!;
  return `un plan parallèle à l'axe ${AXE_NOM[abs]}`;
}

/** Natures fausses mais plausibles (jamais une autre description vraie). */
function distracteurs(e: Ensemble): string[] {
  if (e.genre === "droite") {
    const libre = [0, 1, 2].find((i) => !e.fixes.some(([j]) => j === i))!;
    const axeAutre = AXE_NOM[e.fixes[0][0]];
    if (e.fixes.every(([, v]) => v === 0)) return [`l'origine O`, `le plan ${PLAN_NOM[libre]}`, `une droite parallèle à l'axe ${axeAutre}`, `le plan ${PLAN_NOM[e.fixes[0][0]]}`];
    return [`un point du plan ${PLAN_NOM[libre]}`, `un plan parallèle à l'axe ${AXE_NOM[libre]}`, `l'axe ${AXE_NOM[libre]}`, `une droite parallèle à l'axe ${axeAutre}`];
  }
  const c = [e.n.x, e.n.y, e.n.z];
  const non = [0, 1, 2].filter((i) => c[i] !== 0);
  if (non.length === 1) {
    const i = non[0];
    if (e.d === 0) return [`l'axe ${AXE_NOM[i]}`, `l'axe ${AXE_NOM[(i + 1) % 3]}`, `une droite parallèle à l'axe ${AXE_NOM[i]}`, `le plan ${PLAN_NOM[(i + 1) % 3]}`];
    return [`une droite parallèle à l'axe ${AXE_NOM[i]}`, `un plan parallèle à l'axe ${AXE_NOM[i]}`, `le plan ${PLAN_NOM[i]}`, `un plan parallèle au plan ${PLAN_NOM[(i + 1) % 3]}`];
  }
  const abs = [0, 1, 2].find((i) => c[i] === 0)!;
  return [`une droite du plan ${PLAN_NOM[abs]}`, `un plan parallèle au plan ${PLAN_NOM[abs]}`, `une droite parallèle à l'axe ${AXE_NOM[abs]}`, `un plan parallèle à l'axe ${AXE_NOM[non[0]]}`];
}

export const appartient = (e: Ensemble, p: V3) => {
  const c = [p.x, p.y, p.z];
  if (e.genre === "droite") return e.fixes.every(([i, v]) => Math.abs(c[i] - v) < 1e-9);
  return Math.abs(e.n.x * p.x + e.n.y * p.y + e.n.z * p.z - e.d) < 1e-9;
};

function ensembleAleatoire(pourFigure: boolean): Ensemble {
  const g = selonPoids(["plan1", "plan2", "droite"], pourFigure ? [45, 20, 35] : [35, 35, 30]);
  if (g === "plan1") {
    const i = parmi([0, 1, 2]);
    const k = pourFigure ? parmi([1, 2, 3]) : Math.random() < 0.2 ? 0 : entNonNul(-4, 4);
    const c = [0, 0, 0];
    c[i] = 1;
    return { genre: "plan", n: v3(c[0], c[1], c[2]), d: k };
  }
  if (g === "plan2") {
    const abs = parmi([0, 1, 2]);
    const [i, j] = [0, 1, 2].filter((x) => x !== abs);
    // Plan par deux points des axes : (p sur l'axe i, q sur l'axe j) → q·x_i + p·x_j = p·q.
    const p = pourFigure ? parmi([2, 3]) : entNonNul(-4, 4);
    const q = pourFigure ? parmi([2, 3]) : entNonNul(-4, 4);
    const c = [0, 0, 0];
    c[i] = q;
    c[j] = p;
    const g2 = Math.abs(p) === Math.abs(q) ? Math.abs(p) : 1;
    return { genre: "plan", n: v3(c[0] / g2, c[1] / g2, c[2] / g2), d: (p * q) / g2 };
  }
  const libre = parmi([0, 1, 2]);
  const [i, j] = [0, 1, 2].filter((x) => x !== libre);
  if (!pourFigure && Math.random() < 0.2) return { genre: "droite", fixes: [[i, 0], [j, 0]] };
  if (!pourFigure) return { genre: "droite", fixes: [[i, entNonNul(-4, 4)], [j, ent(-4, 4)]] };
  // Figure : la droite dessinée ne doit pas se confondre avec l'axe qui lui est parallèle (perspective cavalière à 30°,
  // coefficient 0,5) — écart à l'écran d'au moins 0,8 unité, sinon un autre couple de valeurs.
  for (;;) {
    const a = parmi([1, 2, 3]);
    const b = parmi([1, 2, 3]);
    const q = [0, 0, 0];
    q[i] = a;
    q[j] = b;
    const P = { x: q[1] - 0.25 * Math.sqrt(3) * q[0], y: -q[2] + 0.25 * q[0] };
    const e = [{ x: -0.25 * Math.sqrt(3), y: 0.25 }, { x: 1, y: 0 }, { x: 0, y: -1 }][libre];
    const ecart = Math.abs(P.x * e.y - P.y * e.x) / Math.hypot(e.x, e.y);
    if (ecart >= 0.8) return { genre: "droite", fixes: [[i, a], [j, b]] };
  }
}

/** Un point de l'ensemble (coordonnées entières) et trois points qui n'en sont pas (dont l'ordre x ⁄ y échangé). */
function pointsProposes(e: Ensemble): { points: V3[]; bon: number } {
  for (;;) {
    let p = v3(ent(-4, 4), ent(-4, 4), ent(-4, 4));
    if (e.genre === "droite") {
      const c = [p.x, p.y, p.z];
      for (const [i, v] of e.fixes) c[i] = v;
      p = v3(c[0], c[1], c[2]);
    } else {
      const c = [p.x, p.y, p.z];
      const nn = [e.n.x, e.n.y, e.n.z];
      const k = nn.findIndex((x) => x !== 0);
      const reste = e.d - nn.reduce((s, x, i) => (i === k ? s : s + x * c[i]), 0);
      if (reste % nn[k] !== 0) continue;
      c[k] = reste / nn[k];
      if (Math.abs(c[k]) > 6) continue;
      p = v3(c[0], c[1], c[2]);
    }
    const faux: V3[] = [v3(p.y, p.x, p.z), v3(p.z, p.y, p.x), v3(p.x, p.z, p.y), v3(p.x + 1, p.y, p.z), v3(p.x, p.y - 1, p.z), v3(p.x, p.y, p.z + 2)].filter((q) => !appartient(e, q));
    const uniques = faux.filter((q, i) => faux.findIndex((r) => r.x === q.x && r.y === q.y && r.z === q.z) === i);
    if (uniques.length < 3) continue;
    const pts = melanger([p, ...uniques.slice(0, 3)]);
    return { points: pts, bon: pts.indexOf(p) };
  }
}

export const memeEnsemble = (a: Ensemble, b: Ensemble) => JSON.stringify(a) === JSON.stringify(b);

function construire(famille: FamilleEPa64): ExerciceEPa64 {
  const vide = v3(0, 0, 0);
  const base = { natures: [], bonneNature: 0, points: [], bonPoint: 0, axePlan: 0, P: vide, axeDroite: 0, Q: vide, formulation: "parallele" as const, formulationDroite: "parallele" as const, options: [], bonne: 0 };
  if (famille === "lire") {
    const ens = ensembleAleatoire(false);
    const nat = melanger([nature(ens), ...melanger(distracteurs(ens)).slice(0, 3)]);
    const { points, bon } = pointsProposes(ens);
    return { ...base, famille, ens, natures: nat, bonneNature: nat.indexOf(nature(ens)), points, bonPoint: bon };
  }
  if (famille === "ecrire") {
    const axePlan = parmi([0, 1, 2]);
    const P = v3(entNonNul(-5, 5), entNonNul(-5, 5), entNonNul(-5, 5));
    const axeDroite = parmi([0, 1, 2]);
    const Q = v3(entNonNul(-5, 5), entNonNul(-5, 5), entNonNul(-5, 5));
    const c = [0, 0, 0];
    c[axePlan] = 1;
    const formulation = Math.random() < 0.5 ? "parallele" : "perpendiculaire";
    const formulationDroite = Math.random() < 0.5 ? "parallele" : "perpendiculaire";
    const ens: Ensemble = { genre: "plan", n: v3(c[0], c[1], c[2]), d: [P.x, P.y, P.z][axePlan] };
    return { ...base, famille, ens, axePlan, P, axeDroite, Q, formulation, formulationDroite };
  }
  const ens = ensembleAleatoire(true);
  const opts: Ensemble[] = [ens];
  for (let essai = 0; opts.length < 4 && essai < 200; essai++) {
    let o: Ensemble;
    if (ens.genre === "droite") {
      const [[i, a], [j, b]] = ens.fixes;
      o = parmi<Ensemble>([
        { genre: "droite", fixes: [[i, b], [j, a]] },
        { genre: "droite", fixes: [[i, a], [3 - i - j, b]] },
        { genre: "plan", n: v3(i === 0 ? 1 : 0, i === 1 ? 1 : 0, i === 2 ? 1 : 0), d: a },
        { genre: "droite", fixes: [[3 - i - j, a], [j, b]] },
      ]);
    } else {
      const c = [ens.n.x, ens.n.y, ens.n.z];
      const perm = parmi([
        [1, 0, 2],
        [2, 1, 0],
        [0, 2, 1],
        [1, 2, 0],
      ]);
      o = parmi<Ensemble>([
        { genre: "plan", n: v3(c[perm[0]], c[perm[1]], c[perm[2]]), d: ens.d },
        { genre: "plan", n: ens.n, d: -ens.d },
        { genre: "droite", fixes: [[c.findIndex((x) => x !== 0), ens.d], [(c.findIndex((x) => x !== 0) + 1) % 3, 0]] },
      ]);
    }
    if (!opts.some((x) => memeEnsemble(x, o))) opts.push(o);
  }
  const options = melanger(opts);
  return { ...base, famille, ens, options, bonne: options.findIndex((x) => memeEnsemble(x, ens)) };
}

export function construireAvecVarianteId(id: string): ExerciceEPa64 {
  return construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "lire") as FamilleEPa64);
}
export function genererExerciceEPa64(): ExerciceEPa64 {
  return construire(selonPoids<FamilleEPa64>(["lire", "ecrire", "figure"], [40, 30, 30]));
}
