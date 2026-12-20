// Copie 6e (4h) de `5e-6h/generateurs56/pointCube/index.ts` (64gen30 ← 56gen135, chantier GÉNÉRATEURS A du chapitre 3 « Calcul vectoriel dans l'espace », 14/12/2026) — copiée pour que les deux années puissent diverger.
/**
 * `64gen30` — « Placer un point dans un cube » (6e (4h), « Calcul vectoriel dans l'espace », vecteurs de l'espace, somme
 * et produit par un réel ; manuel 4h : synthèse 3, exercices 2 (« placer I, J, K tels que AI = EH + BF, AJ = DC + ½EG,
 * BK = AH + ½GE » dans un cube) et 3 b (« AM = CG + ½FG », « EP = ½AB + ½AC », « AN = ½BF + BC »)). Copie de 56gen135
 * (5e (6h)), lui-même copie 3D de 4e gen23 « Construction vectorielle ». Les DEUX familles sont gardées : `demi` (un
 * coefficient ½ ou deux, ex. 2 b, 2 c, 3 b) et `entiers` (coefficients ±1 : ex. 2 a ; un coefficient −1 = un vecteur
 * soustrait, comme ex. 4 d « u + v − t »). Les relations à TROIS termes (ex. 2 d « DL = BF + DB + GC ») ne sont pas
 * tirées (deux termes seulement, comme l'original). Chantier GÉNÉRATEURS A du 14/12/2026.
 *
 * DÉCOMPOSITION
 * - Raisonnement : (1) le premier terme : partir de X, suivre la direction et le sens du vecteur, sur α fois sa longueur
 *   (½ : jusqu'au milieu) — un vecteur égal qui part de X ; (2) le second terme à partir du point atteint (Chasles).
 * - Pièges : sens inversé (coefficient négatif), coefficient ½ oublié, vecteur tracé à sa place d'origine au lieu de
 *   partir de X, termes pris dans le mauvais ordre sans enchaîner.
 * - Écrans : DEUX désignations (touchées sur la figure) — le point atteint après le premier terme, puis M.
 * - Aides : 1) la méthode (vecteur égal qui part de X, puis Chasles) ; 2) posée pour l'instance (vecteur égal nommé) —
 *   jamais le point.
 * - Vérification : point désigné = point exact (coordonnées internes entières, arête 6).
 */
import type { FigureSommets } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { Scene } from "../../../5e-6h/generateurs56/communOrthogonalite";
import { P, SOMMETS, creerScene, melanger, parmi, sub } from "../../../5e-6h/generateurs56/communOrthogonalite";
import { construireFigure } from "../../../5e-6h/generateurs56/communOrthogonalite/figure";
import type { V3 } from "../../../5e-6h/generateurs56/communVectorielle";
import { add, cross, egauxV, mul, v3 } from "../../../5e-6h/generateurs56/communVectorielle";

export const CATALOGUE_VARIANTES: { id: string; label: string }[] = [
  { id: "demi", label: "Avec un coefficient ½ : milieu ou centre" },
  { id: "entiers", label: "Coefficients ±1 et un coefficient négatif" },
];

const COTE = 6;
const CUBE = creerScene([COTE, COTE, COTE]);

export interface Terme {
  coef: number;
  /** Représentant écrit (deux sommets). */
  rep: [string, string];
}

export interface ExercicePC {
  variante: string;
  depart: string;
  termes: [Terme, Terme];
  scene: Scene;
  /** Point atteint après le premier terme, et M (positions internes). */
  t1: V3;
  m: V3;
  svg: string;
  touchable: FigureSommets;
  exemple: string;
}

const dans = (p: V3) => [p.x, p.y, p.z].every((c) => c >= -1e-9 && c <= COTE + 1e-9);
export const vecteurRep = (rep: [string, string]) => sub(P(CUBE, rep[1]), P(CUBE, rep[0]));
const VECTEURS: [string, string][] = [];
for (const x of SOMMETS)
  for (const y of SOMMETS) {
    if (x === y) continue;
    const d = sub(P(CUBE, y), P(CUBE, x));
    const n = [d.x, d.y, d.z].filter((c) => c !== 0).length;
    if (n <= 2) VECTEURS.push([x, y]);
  }

/** Nom d'un sommet en (x, y, z) internes, sinon `null`. */
export function sommetEn(p: V3): string | null {
  return SOMMETS.find((n) => egauxV(P(CUBE, n), p)) ?? null;
}

function construire(variante: string): ExercicePC {
  for (;;) {
    const depart = parmi(SOMMETS);
    const coefs: [number, number] = variante === "demi" ? parmi<[number, number]>([[1, 0.5], [0.5, 1], [1, -0.5], [-1, 0.5], [0.5, 0.5], [-0.5, 1]]) : parmi<[number, number]>([[1, -1], [-1, 1], [1, 1], [-1, -1]]);
    const r1 = parmi(VECTEURS);
    const r2 = parmi(VECTEURS);
    // Deux directions différentes (deux vecteurs colinéaires rendraient la relation artificielle).
    const c = cross(vecteurRep(r1), vecteurRep(r2));
    if (c.x === 0 && c.y === 0 && c.z === 0) continue;
    const u1 = mul(vecteurRep(r1), coefs[0]);
    const u2 = mul(vecteurRep(r2), coefs[1]);
    const X = P(CUBE, depart);
    const t1 = add(X, u1);
    const m = add(t1, u2);
    if (!dans(t1) || !dans(m) || egauxV(t1, X) || egauxV(m, t1) || egauxV(m, X)) continue;
    // Le premier vecteur n'est pas déjà écrit à partir de X (sinon il n'y a rien à faire).
    if (r1[0] === depart) continue;
    // Variante « entiers » : M est un sommet ; « demi » : M n'est pas un sommet.
    if (variante === "demi" && sommetEn(m)) continue;
    // Points en plus : t1 et M s'ils ne sont pas des sommets, plus des leurres (erreurs typiques), jusqu'à 4 ou 5.
    const leurres = [
      add(X, mul(u1, -1)),
      add(add(X, mul(u1, -1)), u2),
      add(add(X, u1), mul(u2, -1)),
      add(add(X, vecteurRep(r1)), u2),
      add(add(X, u1), vecteurRep(r2)),
      add(P(CUBE, r1[0]), u1),
      add(add(P(CUBE, r1[0]), u1), u2),
    ].filter((p) => dans(p) && [p.x, p.y, p.z].every((c) => c % 3 === 0));
    const extrasPos: V3[] = [];
    const ajouter = (p: V3) => {
      if (sommetEn(p) || extrasPos.some((q) => egauxV(q, p))) return;
      extrasPos.push(p);
    };
    ajouter(t1);
    ajouter(m);
    for (const p of melanger(leurres)) if (extrasPos.length < 4) ajouter(p);
    const autres: V3[] = [];
    for (const a of [0, 3, 6]) for (const b of [0, 3, 6]) for (const c of [0, 3, 6]) autres.push(v3(a, b, c));
    for (const p of melanger(autres)) if (extrasPos.length < 4) ajouter(p);
    const noms = melanger(["I", "J", "K", "L", "N"]).slice(0, extrasPos.length).sort();
    const ordre = melanger(extrasPos);
    const extras: Record<string, V3> = {};
    ordre.forEach((p, i) => (extras[noms[i]] = p));
    const scene = creerScene([COTE, COTE, COTE], extras);
    const { svg, touchable } = construireFigure(scene);
    const nomEn = (p: V3) => Object.keys(scene.points).find((n) => egauxV(scene.points[n], p))!;
    const exemple = Object.keys(scene.points).filter((n) => n !== nomEn(m) && n !== nomEn(t1) && n !== depart)[0];
    return { variante, depart, termes: [{ coef: coefs[0], rep: r1 }, { coef: coefs[1], rep: r2 }], scene, t1, m, svg, touchable, exemple };
  }
}

export function construireAvecVarianteId(id: string): ExercicePC {
  return construire(CATALOGUE_VARIANTES.some((c) => c.id === id) ? id : "demi");
}
export function genererExercicePC(): ExercicePC {
  return construire(Math.random() < 0.7 ? "demi" : "entiers");
}

/** Nom du point de la scène en p (sommet ou point en plus). */
export const nomPoint = (e: ExercicePC, p: V3) => Object.keys(e.scene.points).find((n) => egauxV(e.scene.points[n], p)) ?? "?";

/** Description d'un point de la scène : sommet, milieu d'arête, centre de face, centre du cube. */
export function description(e: ExercicePC, nom: string): string {
  const p = e.scene.points[nom];
  const milieux = [p.x, p.y, p.z].map((c) => c === 3);
  const n = milieux.filter(Boolean).length;
  if (n === 0) return `le sommet ${nom}`;
  if (n === 3) return "le centre du cube";
  if (n === 1) {
    const i = milieux.indexOf(true);
    const a = v3(i === 0 ? 0 : p.x, i === 1 ? 0 : p.y, i === 2 ? 0 : p.z);
    const b = v3(i === 0 ? 6 : p.x, i === 1 ? 6 : p.y, i === 2 ? 6 : p.z);
    const na = sommetEn(a)!;
    const nb = sommetEn(b)!;
    return `le milieu de [${[na, nb].sort().join("")}]`;
  }
  const i = milieux.indexOf(false);
  const face = SOMMETS.filter((s) => [P(CUBE, s).x, P(CUBE, s).y, P(CUBE, s).z][i] === [p.x, p.y, p.z][i]);
  return `le centre de la face ${ordreFace(face)}`;
}

function ordreFace(face: string[]): string {
  const ordre = [[...face].sort()[0]];
  while (ordre.length < 4) {
    const der = P(CUBE, ordre[ordre.length - 1]);
    const suivants = face.filter((x) => !ordre.includes(x) && Math.abs(Math.hypot(P(CUBE, x).x - der.x, P(CUBE, x).y - der.y, P(CUBE, x).z - der.z) - COTE) < 1e-9).sort();
    ordre.push(suivants[0]);
  }
  return ordre.join("");
}
