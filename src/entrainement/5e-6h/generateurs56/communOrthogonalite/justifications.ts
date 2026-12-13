import type { LigneCalcul } from "../../../export/genererFeuilleExercices";
import { ligne } from "../../../export/corrigeTableau";
import type { Droite, Plan, Scene, V3 } from "./index";
import {
  P,
  SOMMETS,
  axesDiff,
  comp,
  intersection,
  memePoint,
  nomEn,
  nomPlan,
  orthogonales,
  paralleles,
  plansDesSommets,
  pointDansPlan,
  pointSurDroite,
  position,
  sommetsDuPlan,
  sub,
  typeDroite,
} from "./index";

/**
 * Justifications « comme au tableau » des générateurs 56gen126–56gen128 : position de deux droites (sécantes,
 * parallèles, gauches), orthogonalité ou non, droite perpendiculaire à un plan. Chaque ligne porte une relation
 * (⊥, ∥, ⊂, ∩) et, à droite, la propriété du cours utilisée — jamais de coordonnées : seulement les faces (rectangles),
 * les arêtes (perpendiculaires aux faces qu'elles traversent), les diagonales, et les critères du chapitre.
 * Les noms des propriétés sont ceux du cours (pas de numéro : le chapitre est autonome).
 */

export const CRITERE_DROITE_PLAN = "critère : une droite orthogonale à deux droites sécantes d'un plan est perpendiculaire à ce plan";
export const DEF_DROITE_PLAN = "une droite perpendiculaire à un plan est orthogonale à toutes les droites de ce plan";
export const ARETE_FACE = "une arête est perpendiculaire aux faces qu'elle traverse (elle est orthogonale à deux arêtes sécantes de chacune)";

const dL = (d: Droite) => `${d[0]}${d[1]}`;
const plL = (s: Scene, pl: Plan) => `(${nomPlan(s, pl)})`;

/** Sommet obtenu en « traversant » le solide selon certains axes à partir du sommet `n`. */
export function sommetVoisin(s: Scene, n: string, axes: number[]): string {
  const p = P(s, n);
  const cible = { x: p.x, y: p.y, z: p.z };
  const dims = s.dims;
  for (const i of axes) {
    const v = comp(p, i) === 0 ? dims[i] : 0;
    if (i === 0) cible.x = v;
    else if (i === 1) cible.y = v;
    else cible.z = v;
  }
  const nom = SOMMETS.find((m) => memePoint(P(s, m), cible));
  if (!nom) throw new Error("sommetVoisin : introuvable");
  return nom;
}

/** Face (4 sommets) perpendiculaire à l'axe `i` qui contient le sommet `n`. */
export function faceAxe(s: Scene, i: number, n: string): Plan {
  const c = comp(P(s, n), i);
  return SOMMETS.filter((m) => comp(P(s, m), i) === c);
}

/** Face qui contient une diagonale de face. */
function faceDeDiagonale(s: Scene, f: Droite): { face: Plan; normale: number } {
  const ax = axesDiff(s, f);
  const i = [0, 1, 2].find((k) => !ax.includes(k))!;
  return { face: faceAxe(s, i, f[0]), normale: i };
}


function nomFace(s: Scene, face: Plan): string {
  return nomPlan(s, face);
}

/* ------------------------------------------------------------------------------------------------
 * Orthogonales
 * ---------------------------------------------------------------------------------------------- */

/** Justification de d1 ⊥ d2 (les deux droites joignent des sommets et sont orthogonales). */
export function justificationOrtho(s: Scene, d1: Droite, d2: Droite): LigneCalcul[] {
  const t1 = typeDroite(s, d1);
  const t2 = typeDroite(s, d2);
  // Une arête et une droite d'une face perpendiculaire à cette arête.
  for (const [e, f] of [
    [d1, d2],
    [d2, d1],
  ] as [Droite, Droite][]) {
    if (typeDroite(s, e) !== "arete") continue;
    const i = axesDiff(s, e)[0];
    if (comp(P(s, f[0]), i) !== comp(P(s, f[1]), i)) continue;
    const face = faceAxe(s, i, f[0]);
    return [
      ligne(`${dL(e)}\\perp(${nomFace(s, face)})`, ARETE_FACE),
      ligne(`${dL(f)}\\subset(${nomFace(s, face)})`),
      ligne(`${dL(d1)}\\perp ${dL(d2)}`, DEF_DROITE_PLAN),
    ];
  }
  // Deux diagonales de faces de même orientation (faces carrées).
  if (t1 === "diagFace" && t2 === "diagFace") {
    const { face } = faceDeDiagonale(s, d1);
    if (pointDansPlan(s, P(s, d2[0]), face) && pointDansPlan(s, P(s, d2[1]), face)) {
      return [ligne(`${dL(d1)}\\perp ${dL(d2)}`, `ce sont les diagonales du carré ${nomFace(s, face)}`)];
    }
    const g = diagonaleParallele(s, face, d2);
    return [
      ligne(`${dL(d2)}\\parallel ${dL(g)}`, `diagonales correspondantes de deux faces opposées`),
      ligne(`${dL(g)}\\perp ${dL(d1)}`, `diagonales du carré ${nomFace(s, face)}`),
      ligne(`${dL(d1)}\\perp ${dL(d2)}`, `définition : la parallèle ${dL(g)} à ${dL(d2)} coupe ${dL(d1)} et lui est perpendiculaire`),
    ];
  }
  // Une diagonale de face carrée et une diagonale du solide.
  for (const [f, sd] of [
    [d1, d2],
    [d2, d1],
  ] as [Droite, Droite][]) {
    if (typeDroite(s, f) !== "diagFace" || typeDroite(s, sd) !== "diagSolide") continue;
    const c = configDiagonales(s, f, sd);
    return [
      ligne(`${dL(f)}\\perp ${dL(c.g)}`, `diagonales du carré ${nomFace(s, c.face)}`),
      ligne(`${dL(f)}\\perp ${dL(c.e)}`, `${dL(c.e)} est une arête perpendiculaire à la face ${nomFace(s, c.face)}`),
      ligne(`${dL(f)}\\perp${plL(s, c.plan)}`, `${dL(c.g)} et ${dL(c.e)} sont sécantes en ${c.p} (${CRITERE_DROITE_PLAN})`),
      ligne(`${dL(sd)}\\subset${plL(s, c.plan)}`),
      ligne(`${dL(d1)}\\perp ${dL(d2)}`, DEF_DROITE_PLAN),
    ];
  }
  throw new Error(`justificationOrtho : cas non prévu ${dL(d1)} ${dL(d2)}`);
}

/** Diagonale de `face` parallèle à la droite d. */
function diagonaleParallele(s: Scene, face: Plan, d: Droite): Droite {
  for (let i = 0; i < face.length; i++)
    for (let j = i + 1; j < face.length; j++) {
      const g: Droite = [face[i], face[j]];
      if (paralleles(s, g, d)) return [face[i], face[j]].sort() as Droite;
    }
  throw new Error("diagonaleParallele");
}

/** Diagonale de face f et diagonale du solide sd : face Q de f, extrémité p de sd dans Q, diagonale g de Q issue de p,
 * arête e issue de p perpendiculaire à Q, plan diagonal (g, e) qui contient sd. */
function configDiagonales(s: Scene, f: Droite, sd: Droite) {
  const { face, normale: i } = faceDeDiagonale(s, f);
  const p = sd.find((n) => pointDansPlan(s, P(s, n), face))!;
  const r = sd.find((n) => n !== p)!;
  const autresAxes = [0, 1, 2].filter((k) => k !== i);
  const t = sommetVoisin(s, p, autresAxes);
  const u = sommetVoisin(s, p, [i]);
  const g = [p, t].sort() as Droite;
  const e = [p, u].sort() as Droite;
  const plan = sommetsDuPlan(s, [p, t, u]);
  return { face, i, p, r, t, u, g, e, plan };
}

/* ------------------------------------------------------------------------------------------------
 * Non orthogonales
 * ---------------------------------------------------------------------------------------------- */

const triangleRectangle = (p: string, t: string, r: string): LigneCalcul[] => [
  ligne(`\\widehat{${p}${t}${r}}=90^\\circ`, `${t}${r} est dans une face perpendiculaire à l'arête ${p}${t}`),
  ligne(`0^\\circ<\\widehat{${t}${p}${r}}<90^\\circ`, `le triangle ${p}${t}${r} est rectangle en ${t} : ses deux autres angles sont aigus`),
];

export function raisonParalleles(s: Scene, d1: Droite, d2: Droite): string {
  const rect = nomPlan(s, [d1[0], d1[1], d2[0]]);
  return `côtés opposés du rectangle ${rect}`;
}

/** Justification de « d1 et d2 ne sont pas orthogonales ». */
export function justificationNonOrtho(s: Scene, d1: Droite, d2: Droite): LigneCalcul[] {
  if (paralleles(s, d1, d2)) {
    return [ligne(`${dL(d1)}\\parallel ${dL(d2)}`, raisonParalleles(s, d1, d2)), ligne(`${dL(d1)}\\not\\perp ${dL(d2)}`, "deux droites parallèles ne sont pas orthogonales")];
  }
  const t1 = typeDroite(s, d1);
  const t2 = typeDroite(s, d2);
  // Une arête (axe i) et une droite qui « avance » aussi selon l'axe i.
  for (const [e, d] of [
    [d1, d2],
    [d2, d1],
  ] as [Droite, Droite][]) {
    if (typeDroite(s, e) !== "arete") continue;
    const i = axesDiff(s, e)[0];
    if (!axesDiff(s, d).includes(i)) continue;
    const p = d[0];
    const r = d[1];
    const t = sommetVoisin(s, p, [i]);
    const pt = [p, t].sort() as Droite;
    const lignes: LigneCalcul[] = [];
    const memeQueE = pointSurDroite(s, P(s, p), e) && pointSurDroite(s, P(s, t), e);
    if (!memeQueE) lignes.push(ligne(`${p}${t}\\parallel ${dL(e)}`, "arêtes parallèles du solide"));
    lignes.push(...triangleRectangle(p, t, r));
    lignes.push(ligne(`${dL(d1)}\\not\\perp ${dL(d2)}`, memeQueE ? `${dL(e)} et ${dL(d)} sont sécantes en ${p} sans angle droit` : `la parallèle ${dL(pt)} à ${dL(e)} coupe ${dL(d)} en ${p} sans angle droit (définition)`));
    return lignes;
  }
  if (t1 === "diagFace" && t2 === "diagFace") {
    const a1 = axesDiff(s, d1).join();
    const a2 = axesDiff(s, d2).join();
    if (a1 === a2) {
      // Diagonales de faces de même orientation, rectangle non carré.
      const { face } = faceDeDiagonale(s, d1);
      const raison = `les diagonales du rectangle ${nomFace(s, face)}, qui n'est pas un carré, ne sont pas perpendiculaires (sinon ce serait un losange)`;
      if (pointDansPlan(s, P(s, d2[0]), face) && pointDansPlan(s, P(s, d2[1]), face)) return [ligne(`${dL(d1)}\\not\\perp ${dL(d2)}`, raison)];
      const g = diagonaleParallele(s, face, d2);
      return [ligne(`${dL(d2)}\\parallel ${dL(g)}`, "diagonales correspondantes de deux faces opposées"), ligne(`${dL(g)}\\not\\perp ${dL(d1)}`, raison), ligne(`${dL(d1)}\\not\\perp ${dL(d2)}`, `définition : la parallèle ${dL(g)} à ${dL(d2)} coupe ${dL(d1)} sans angle droit`)];
    }
    // Faces d'orientations différentes : triangle de trois diagonales de faces.
    return triangleDiagonales(s, d1, d2);
  }
  for (const [f, sd] of [
    [d1, d2],
    [d2, d1],
  ] as [Droite, Droite][]) {
    if (typeDroite(s, f) !== "diagFace" || typeDroite(s, sd) !== "diagSolide") continue;
    const c = configDiagonales(s, f, sd);
    if (paralleles(s, f, c.g)) {
      // f est la diagonale de la face issue de l'extrémité p de sd : triangle p t r rectangle en t.
      return [...triangleRectangle(c.p, c.t, c.r), ligne(`${dL(d1)}\\not\\perp ${dL(d2)}`, `${dL(f)} et ${dL(sd)} sont sécantes en ${c.p} sans angle droit`)];
    }
    return [
      ligne(`${dL(f)}\\perp ${dL(c.e)}`, `${dL(c.e)} est une arête perpendiculaire à la face ${nomFace(s, c.face)}`),
      ligne(`${dL(f)}\\not\\perp ${dL(c.g)}`, `diagonales du rectangle ${nomFace(s, c.face)}, qui n'est pas un carré`),
      ligne(
        `${dL(f)}\\not\\perp ${dL(sd)}`,
        `sinon ${dL(f)} serait orthogonale aux droites sécantes ${dL(sd)} et ${dL(c.e)} du plan ${plL(s, c.plan)}, donc perpendiculaire à ce plan (critère), et orthogonale à ${dL(c.g)} : impossible`,
      ),
    ];
  }
  if (t1 === "diagSolide" && t2 === "diagSolide") {
    const rect = sommetsDuPlan(s, [d1[0], d1[1], d2[0]]);
    const [a, b, c] = rect;
    return [
      ligne(`${dL(d1)},\\ ${dL(d2)}\\subset(${rect.join("")})`, `les quatre extrémités forment le rectangle ${rect.join("")}`),
      ligne(`|${a}${b}|\\neq|${b}${c}|`, "un côté est une arête, l'autre une diagonale de face : ce rectangle n'est pas un carré"),
      ligne(`${dL(d1)}\\not\\perp ${dL(d2)}`, "les diagonales d'un rectangle qui n'est pas un carré ne sont pas perpendiculaires"),
    ];
  }
  throw new Error(`justificationNonOrtho : cas non prévu ${dL(d1)} ${dL(d2)}`);
}

/** Deux diagonales de faces d'orientations différentes : par une extrémité p de d1, la parallèle à d2 aboutit à un
 * sommet r ; le triangle p q r a trois diagonales de faces pour côtés (équilatéral dans un cube). */
function triangleDiagonales(s: Scene, d1: Droite, d2: Droite): LigneCalcul[] {
  const v = sub(P(s, d2[1]), P(s, d2[0]));
  for (const [p, q] of [
    [d1[0], d1[1]],
    [d1[1], d1[0]],
  ]) {
    for (const k of [1, -1]) {
      const cible = { x: P(s, p).x + k * v.x, y: P(s, p).y + k * v.y, z: P(s, p).z + k * v.z };
      const r = nomEn(s, cible);
      if (!r || !SOMMETS.includes(r as (typeof SOMMETS)[number])) continue;
      const lignes: LigneCalcul[] = [];
      const pr = [p, r].sort() as Droite;
      const memeQueD2 = pointSurDroite(s, P(s, p), d2) && pointSurDroite(s, P(s, r), d2);
      if (!memeQueD2) lignes.push(ligne(`${p}${r}\\parallel ${dL(d2)}`, "diagonales correspondantes de deux faces opposées"));
      if (s.cube) {
        lignes.push(ligne(`|${p}${q}|=|${p}${r}|=|${q}${r}|`, "trois diagonales de faces du cube"));
        lignes.push(ligne(`\\widehat{${q}${p}${r}}=60^\\circ`, `le triangle ${p}${q}${r} est équilatéral`));
      } else {
        const c2 = (a: string, b: string) => {
          const w = sub(P(s, a), P(s, b));
          return w.x * w.x + w.y * w.y + w.z * w.z;
        };
        const pq = c2(p, q);
        const prL = c2(p, r);
        const qr = c2(q, r);
        lignes.push(ligne(`|${p}${q}|^{2}+|${p}${r}|^{2}=${pq}+${prL}=${pq + prL}`, "Pythagore dans deux faces"));
        lignes.push(ligne(`|${q}${r}|^{2}=${qr}\\neq ${pq + prL}`, `réciproque de Pythagore : le triangle ${p}${q}${r} n'est pas rectangle en ${p}`));
      }
      lignes.push(ligne(`${dL(d1)}\\not\\perp ${dL(d2)}`, memeQueD2 ? `sécantes en ${p} sans angle droit` : `la parallèle ${dL(pr)} à ${dL(d2)} coupe ${dL(d1)} en ${p} sans angle droit (définition)`));
      return lignes;
    }
  }
  throw new Error("triangleDiagonales");
}

/* ------------------------------------------------------------------------------------------------
 * Position (sécantes, parallèles, gauches)
 * ---------------------------------------------------------------------------------------------- */

export function justificationPosition(s: Scene, d1: Droite, d2: Droite): LigneCalcul[] {
  const pos = position(s, d1, d2);
  if (pos === "paralleles") return [ligne(`${dL(d1)}\\parallel ${dL(d2)}`, raisonParalleles(s, d1, d2))];
  if (pos === "secantes") {
    const x = intersection(s, d1, d2)!;
    const nom = nomEn(s, x);
    if (nom) return [ligne(`${dL(d1)}\\cap ${dL(d2)}=\\{${nom}\\}`, `elles ont le point ${nom} en commun`)];
    const rect = nomPlan(s, [d1[0], d1[1], d2[0]]);
    return [ligne(`${dL(d1)},\\ ${dL(d2)}\\subset(${rect})`, `ce sont les diagonales du rectangle ${rect} : elles se coupent en son centre`)];
  }
  const g = planTemoinGauches(s, d1, d2);
  if (!g) throw new Error(`justificationPosition : pas de plan témoin pour ${dL(d1)} ${dL(d2)}`);
  return [
    ligne(`${dL(g.d)}\\subset(${nomPlan(s, g.plan)})`),
    ligne(`${dL(g.autre)}\\cap(${nomPlan(s, g.plan)})=\\{${g.u}\\}`, `${g.v} n'est pas dans ce plan`),
    ligne(`${g.u}\\notin ${dL(g.d)}`, `${dL(g.autre)} ne coupe pas ${dL(g.d)} (le seul point commun possible serait ${g.u})`),
    ligne(`${dL(g.autre)}\\nparallel ${dL(g.d)}`, `${dL(g.autre)} perce un plan qui contient ${dL(g.d)}`),
  ];
}

/** Plan (face ou plan diagonal) qui contient l'une des droites et que l'autre perce en un sommet hors de la première. */
export function planTemoinGauches(s: Scene, d1: Droite, d2: Droite): { d: Droite; autre: Droite; plan: Plan; u: string; v: string } | null {
  // Faces et plans diagonaux d'abord ; un plan de triangle (BDE) au besoin (BD et EG, diagonales de faces opposées).
  const grands = plansDesSommets(s).sort((a, b) => b.length - a.length);
  for (const [d, autre] of [
    [d1, d2],
    [d2, d1],
  ] as [Droite, Droite][]) {
    for (const pl of grands) {
      if (!pointDansPlan(s, P(s, d[0]), pl) || !pointDansPlan(s, P(s, d[1]), pl)) continue;
      const dedans = autre.filter((n) => pointDansPlan(s, P(s, n), pl));
      if (dedans.length !== 1) continue;
      const u = dedans[0];
      if (pointSurDroite(s, P(s, u), d)) continue;
      return { d, autre, plan: pl, u, v: autre.find((n) => n !== u)! };
    }
  }
  return null;
}

/* ------------------------------------------------------------------------------------------------
 * Droite perpendiculaire à un plan
 * ---------------------------------------------------------------------------------------------- */

/** Deux droites sécantes du plan (joignant des sommets), orthogonales à d — de préférence une arête et une autre. */
export function deuxDroitesDuPlanOrthogonales(s: Scene, d: Droite, pl: Plan, droites: Droite[]): [Droite, Droite] | null {
  const ortho = droites.filter((g) => orthogonales(s, g, d));
  let meilleur: [Droite, Droite] | null = null;
  let score = -1;
  for (let i = 0; i < ortho.length; i++)
    for (let j = i + 1; j < ortho.length; j++) {
      const a = ortho[i];
      const b = ortho[j];
      if (position(s, a, b) !== "secantes") continue;
      const commun = a.find((n) => b.includes(n));
      const sc = (commun ? 2 : 0) + (typeDroite(s, a) === "arete" ? 1 : 0) + (typeDroite(s, b) === "arete" ? 1 : 0);
      if (sc > score) {
        score = sc;
        meilleur = [a, b];
      }
    }
  void pl;
  return meilleur;
}

/** Justification de d ⊥ (pl) par le critère, avec deux droites sécantes du plan. */
export function justificationPerpPlan(s: Scene, d: Droite, pl: Plan, droitesPlan: Droite[]): LigneCalcul[] {
  const paire = deuxDroitesDuPlanOrthogonales(s, d, pl, droitesPlan);
  if (!paire) throw new Error("justificationPerpPlan");
  const [a, b] = paire;
  // Arête et face : une ligne suffit.
  if (typeDroite(s, d) === "arete" && sommetsDuPlan(s, pl).length === 4) {
    const i = axesDiff(s, d)[0];
    const dansFace = SOMMETS.filter((n) => pointDansPlan(s, P(s, n), pl)).every((n) => comp(P(s, n), i) === comp(P(s, pl[0]), i));
    if (dansFace) return [ligne(`${dL(d)}\\perp(${nomPlan(s, pl)})`, ARETE_FACE)];
  }
  const commun = a.find((n) => b.includes(n));
  return [
    ...justificationOrtho(s, d, a),
    ...justificationOrtho(s, d, b),
    ligne(`${dL(d)}\\perp(${nomPlan(s, pl)})`, `${dL(a)} et ${dL(b)} sont deux droites sécantes${commun ? ` (en ${commun})` : ""} de ce plan (${CRITERE_DROITE_PLAN})`),
  ];
}

export function memeV(a: V3, b: V3) {
  return memePoint(a, b);
}
