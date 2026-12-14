/* Solveurs INDÉPENDANTS des générateurs 64gen57–62 (6e (4h), « Probabilité », chantier GÉNÉRATEURS A, 14/12/2026) : chaque
 * réponse attendue est recalculée ICI en fractions exactes depuis les données brutes de l'instance (effectifs, nombres de
 * boules, faces, rayons…), sans appeler le code du générateur. Utilisé par `ch5-A-pur.ts` (réponses tapées et jugées justes)
 * et par `ch5-A-verif.mjs` (réponses tapées à l'écran). Chaque écran rend une liste de réponses : une chaîne par champ (ou
 * l'identifiant du bouton juste pour un choix fermé). */

export type Fr = [number, number];
const pg = (a: number, b: number): number => (b === 0 ? Math.abs(a) : pg(b, a % b));
export const red = ([n, d]: Fr): Fr => {
  if (n === 0) return [0, 1];
  const g = pg(Math.abs(n), Math.abs(d));
  return d < 0 ? [-n / g, -d / g] : [n / g, d / g];
};
export const add = (a: Fr, b: Fr): Fr => red([a[0] * b[1] + b[0] * a[1], a[1] * b[1]]);
export const sub = (a: Fr, b: Fr): Fr => red([a[0] * b[1] - b[0] * a[1], a[1] * b[1]]);
export const mul = (a: Fr, b: Fr): Fr => red([a[0] * b[0], a[1] * b[1]]);
export const div = (a: Fr, b: Fr): Fr => red([a[0] * b[1], a[1] * b[0]]);
export const eq = (a: Fr, b: Fr): boolean => a[0] * b[1] === b[0] * a[1];
export const fs = (f: Fr): string => {
  const [n, d] = red(f);
  return d === 1 ? String(n) : `${n}/${d}`;
};
/** Écriture décimale française si la fraction est un décimal court (≤ 4 décimales), sinon null. */
export function dec(f: Fr): string | null {
  const v = f[0] / f[1];
  const r = Math.round(v * 1e4) / 1e4;
  if (Math.abs(v - r) > 1e-12) return null;
  return String(r).replace(".", ",");
}

export interface Reponses {
  /** Une chaîne par champ (fraction exacte) ; `choix` : l'identifiant du bouton juste. */
  champs?: string[];
  choix?: string;
  /** Valeurs exactes (pour les variantes d'écriture). */
  exactes?: Fr[];
}

// ---------------------------------------------------------------------------------------------------------------
// 64gen57 ← 6gen30
// ---------------------------------------------------------------------------------------------------------------
type Case = "AB" | "ABb" | "AbB" | "AbBb";
const CASES: Record<string, Case[]> = { A: ["AB", "ABb"], Abar: ["AbB", "AbBb"], B: ["AB", "AbB"], Bbar: ["ABb", "AbBb"], AetB: ["AB"], AetBbar: ["ABb"], AbaretB: ["AbB"], AbaretBbar: ["AbBb"] };
export function solveur57(e: any, phase: string): Reponses {
  if (e.famille === "A") {
    const N = e.denominateur;
    const c: Record<Case, number> = { AB: e.nAetB, ABb: e.nA - e.nAetB, AbB: e.nB - e.nAetB, AbBb: N - e.nA - e.nB + e.nAetB };
    const p = (k: number): Fr => [k, N];
    if (phase === "aEcran1") {
      const ou = p(e.nA + e.nB - e.nAetB);
      const liste: Fr[] = e.troisiemeDonnee === "PAetB" ? [ou, p(c.ABb), p(c.AbB), p(c.AbBb)] : e.troisiemeDonnee === "PAouB" ? [p(c.AB), p(c.ABb), p(c.AbB), p(c.AbBb)] : [p(c.AB), p(c.ABb), p(c.AbB)];
      return { champs: liste.map(fs), exactes: liste };
    }
    if (phase === "aEcran2") {
      const f: Fr = e.demandeEcran2 === "AetBbar" ? p(c.ABb) : e.demandeEcran2 === "AbaretB" ? p(c.AbB) : e.demandeEcran2 === "condAsachantB" ? [c.AB, e.nB] : [c.AB, e.nA];
      return { champs: [fs(f)], exactes: [f] };
    }
    if (e.sousTypeEcran3 === "relation") {
      const [x, y] = e.paireEcran3;
      const n = (cs: Case[]) => cs.reduce((s, k) => s + c[k], 0);
      const nX = n(CASES[x]);
      const nY = n(CASES[y]);
      const nXY = n(CASES[x].filter((k) => CASES[y].includes(k)));
      return { choix: nXY === 0 ? "incompatibles" : nXY * N === nX * nY ? "independants" : "ni_l_un_ni_l_autre" };
    }
    // P(A|B̄) comparée à P(A|B).
    const d = sub([c.ABb, N - e.nB], [c.AB, e.nB]);
    return { choix: d[0] === 0 ? "egal" : d[0] > 0 ? "superieur" : "inferieur" };
  }
  if (e.famille === "B") {
    const N = e.denominateur;
    const nA = e.eventA.count;
    const nB = e.eventB.count;
    const nAB = e.countAetB;
    if (phase === "bEcran1") return { champs: [fs([nA, N]), fs([nB, N])], exactes: [[nA, N], [nB, N]] };
    if (phase === "bEcran2") {
      const f: Fr = e.demandeEcran2 === "intersection" ? [nAB, N] : [nA + nB - nAB, N];
      return { champs: [fs(f)], exactes: [f] };
    }
    if (phase === "bEcran3") return { champs: [fs([nAB, nB])], exactes: [[nAB, nB]] };
    return { choix: nAB * N === nA * nB ? "independants" : "non_independants" };
  }
  // Famille C : 8 zones (indices A, B, C dans la chaîne « 110 »…).
  const z = e.zones as Record<string, number>;
  const tout = Object.keys(z);
  const nb = (s: string) => [...s].filter((x) => x === "1").length;
  const somme = (f: (s: string) => boolean) => tout.filter(f).reduce((s, k) => s + z[k], 0);
  if (phase === "cEcran1") return { champs: ["111", "110", "101", "011"].map((k) => String(z[k])) };
  if (phase === "cEcran2") return { champs: ["100", "010", "001", "000"].map((k) => String(z[k])) };
  if (phase === "cEcran3") {
    const f: Fr = [somme((s) => (e.demandeEcran3 === "union" ? s !== "000" : e.demandeEcran3 === "exactementUn" ? nb(s) === 1 : nb(s) >= 2)), e.total];
    return { champs: [fs(f)], exactes: [f] };
  }
  const k = e.conditionnelle;
  const cond = (s: string) => (k.type === "XsachantNonY" ? s[k.y] === "0" : nb(s) >= 2);
  const f: Fr = [somme((s) => cond(s) && s[k.x] === "1"), somme(cond)];
  return { champs: [fs(f)], exactes: [f] };
}

// ---------------------------------------------------------------------------------------------------------------
// 64gen58 ← 6gen75 (règle de décision DONNÉE dans l'énoncé : seuils 50 %, 25 %, 18 %, 12 %)
// ---------------------------------------------------------------------------------------------------------------
const seuil = (n: number) => (n < 100 ? 0.5 : n <= 400 ? 0.25 : n <= 1000 ? 0.18 : 0.12);
export function solveur58(e: any, phase: string): Reponses {
  let modele: Fr | null = null;
  let eff = 0;
  if (e.famille === "A") {
    modele = [e.evenement.faces.length, 6];
    eff = e.evenement.faces.reduce((s: number, f: number) => s + e.effectifs[f - 1], 0);
  } else if (e.famille === "B") {
    let fav = 0;
    for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (e.evenement.sommes.includes(a + b)) fav++;
    modele = [fav, 36];
    eff = e.evenement.sommes.reduce((s: number, x: number) => s + e.effectifs[x - 2], 0);
  } else {
    eff = e.effectif;
  }
  const f: Fr = [eff, e.n];
  const p: Fr = modele ?? [e.affirmation.num, e.affirmation.den];
  if (phase === "ecran1") return e.famille === "C" ? { choix: "impossible" } : { champs: [fs(p)], exactes: [p] };
  if (phase === "ecran2") return { champs: [fs(f)], exactes: [f] };
  const ecart = (q: Fr) => Math.abs(f[0] / f[1] - q[0] / q[1]) / (q[0] / q[1]);
  const compatible = ecart(p) <= seuil(e.n);
  const naif = e.famille === "B" ? ecart([e.evenement.sommes.length, 11]) <= seuil(e.n) : false;
  const verdict = compatible ? "compatible" : naif ? "piege" : "incompatible";
  if (phase === "ecran3") return { choix: verdict };
  const base = e.famille !== "C" && compatible ? p : f;
  const v = (e.nouveauxEssais * base[0]) / base[1];
  // Accepté à une unité près (consigne) : pas de « fraction voisine » ; la saisie + 3 est jugée fausse.
  return { champs: [String(Math.round(v))] };
}

// ---------------------------------------------------------------------------------------------------------------
// 64gen59 ← 6gen74 (l'ORDRE des champs vient de l'écran ; les valeurs, des effectifs)
// ---------------------------------------------------------------------------------------------------------------
export function solveur59(e: any, phase: string, ordre: string[]): Reponses {
  const n = e.effectifs;
  // Le tableau doit être cohérent (lignes, colonnes, total).
  const ok = n.AB + n.AnB === n.A && n.nAB + n.nAnB === n.nA && n.AB + n.nAB === n.B && n.AnB + n.nAnB === n.nB && n.A + n.nA === n.N && n.B + n.nB === n.N;
  if (!ok) throw new Error("tableau incohérent");
  const br: Record<string, Fr> = { A: [n.A, n.N], nA: [n.nA, n.N], B_A: [n.AB, n.A], nB_A: [n.AnB, n.A], B_nA: [n.nAB, n.nA], nB_nA: [n.nAnB, n.nA] };
  if (phase === "arbre") return { champs: ordre.map((k) => fs(br[k])), exactes: ordre.map((k) => br[k]) };
  if (phase === "tableau") return { champs: ordre.map((k) => String(n[k])) };
  if (phase === "conditionnelles") return { champs: [fs([n.AB, n.A]), fs([n.AB, n.B])], exactes: [[n.AB, n.A], [n.AB, n.B]] };
  return { choix: n.AB * n.N === n.A * n.B ? "oui" : "non" };
}

// ---------------------------------------------------------------------------------------------------------------
// 64gen60 ← 6gen160
// ---------------------------------------------------------------------------------------------------------------
export function solveur60(e: any, phase: string): Reponses {
  let pA: Fr, pB: Fr, pAB: Fr;
  if (e.variante === "valeurs") {
    pA = [e.pA.n, e.pA.d];
    pB = [e.pB.n, e.pB.d];
    pAB = [e.pAB.n, e.pAB.d];
  } else {
    pA = [e.nA, e.N];
    pB = [e.nB, e.N];
    pAB = [e.nAB, e.N];
  }
  if (phase === "probas") return { champs: [fs(pA), fs(pB)], exactes: [pA, pB] };
  if (phase === "inter") return { champs: [fs(pAB)], exactes: [pAB] };
  if (phase === "produit") return { champs: [fs(mul(pA, pB))], exactes: [mul(pA, pB)] };
  return { choix: pAB[0] === 0 ? "incompatibles" : eq(pAB, mul(pA, pB)) ? "independants" : "ni" };
}

// ---------------------------------------------------------------------------------------------------------------
// 64gen61 ← 6gen31 (arbres énumérés, permutations de 3 objets énumérées)
// ---------------------------------------------------------------------------------------------------------------
function chemins(k: number): number[][] {
  let c: number[][] = [[]];
  for (let i = 0; i < k; i++) c = c.flatMap((x) => [[...x, 0], [...x, 1]]);
  return c;
}
function pChemin(n1: number, n2: number, remise: boolean, ch: number[]): Fr {
  let r = [n1, n2];
  let p: Fr = [1, 1];
  for (const x of ch) {
    p = mul(p, [r[x], r[0] + r[1]]);
    if (!remise) r = r.map((v, i) => (i === x ? v - 1 : v));
  }
  return p;
}
function perms(n: number): number[][] {
  if (n === 0) return [[]];
  return perms(n - 1).flatMap((p) => Array.from({ length: n }, (_, i) => [...p.slice(0, i), n - 1, ...p.slice(i)]));
}
export function solveur61(e: any, phase: string): Reponses {
  const un = (f: Fr): Reponses => ({ champs: [fs(f)], exactes: [f] });
  if (e.famille === "A") {
    const tous = chemins(e.k);
    const P = (f: (c: number[]) => boolean) => tous.filter(f).reduce((s: Fr, c) => add(s, pChemin(e.n1, e.n2, e.avecRemise, c)), [0, 1] as Fr);
    const p1 = P((c) => c.every((x) => x === 0));
    const p2 = P((c) => c.every((x) => x === 1));
    if (phase === "aEcran1") return { champs: [fs(p1), fs(p2)], exactes: [p1, p2] };
    if (phase === "aEcran2") return un(add(p1, p2));
    return un(e.questionEcran3 === "auMoinsUne" ? P((c) => c.includes(0)) : P((c) => c.filter((x) => x === 0).length === e.m));
  }
  if (e.famille === "B") {
    const ps = perms(e.n);
    const bien = (p: number[]) => p.filter((v, i) => v === i).length;
    const P = (f: (p: number[]) => boolean): Fr => [ps.filter(f).length, ps.length];
    if (phase === "bEcran1") return un(P((p) => e.positionsEcran1.every((pos: number) => p[pos - 1] === pos - 1)));
    if (phase === "bEcran2") return un(P((p) => bien(p) === e.n));
    if (phase === "bEcran3") return un(P((p) => bien(p) === e.k));
    return un(e.demandeEcran4 === "auMoinsTrois" ? P((p) => bien(p) >= 3) : P((p) => bien(p) === 0));
  }
  if (e.famille === "C") {
    const n = e.faces ?? 6;
    const p0: Fr = e.sousType === "special" ? [e.p0.num, e.p0.den] : [0, 1];
    let p: Fr, q: Fr;
    if (e.sousType === "special") {
      p = div(sub([1, 1], p0), [n - 1, 1]);
      q = p;
    } else {
      // h·(fort + faible) = 1 et fort = r·faible.
      const h = n / 2;
      const faible: Fr = [1, h * (e.r + 1)];
      const fort = mul([e.r, 1], faible);
      const pair = (e.plusProbable ?? "pair") === "pair";
      p = pair ? fort : faible;
      q = pair ? faible : fort;
    }
    const proba = (face: number): Fr => (e.sousType === "special" ? (face === e.faceSpeciale ? p0 : p) : face % 2 === 0 ? p : q);
    if (phase === "cEcran1") {
      if (e.sousType === "special") return { champs: [`${fs(p0)}+${n - 1}p=1`] };
      const rel = (e.plusProbable ?? "pair") === "pair" ? `p=${e.r}q` : `q=${e.r}p`;
      return { champs: [rel, `${n / 2}p+${n / 2}q=1`] };
    }
    if (phase === "cEcran2") return e.sousType === "special" ? un(p) : { champs: [fs(p), fs(q)], exactes: [p, q] };
    const cible = e.sousType === "special" ? (e.ecran3Cible ?? "deuxFaces") : e.ecran3Cible;
    const faces = Array.from({ length: n }, (_, i) => i + 1).filter((f) =>
      cible === "pair" ? f % 2 === 0 : cible === "impair" ? f % 2 === 1 : e.sousType === "special" ? f === e.faceSpeciale || f === e.autreFace : (e.sousEnsemble ?? []).includes(f),
    );
    return un(faces.reduce((s: Fr, f) => add(s, proba(f)), [0, 1] as Fr));
  }
  // Famille D : arbre à deux tirages.
  const N = e.n1 + e.n2;
  if (phase === "dEcran1") {
    const b: Fr[] = e.avecRemise
      ? [[e.n1, N], [e.n2, N], [e.n1, N], [e.n2, N], [e.n1, N], [e.n2, N]]
      : [[e.n1, N], [e.n2, N], [e.n1 - 1, N - 1], [e.n2, N - 1], [e.n1, N - 1], [e.n2 - 1, N - 1]];
    return { champs: b.map(fs), exactes: b.map(red) };
  }
  if (phase === "dEcran2") return un(pChemin(e.n1, e.n2, e.avecRemise, e.chemin));
  if (phase === "dEcran3") return un(add(pChemin(e.n1, e.n2, e.avecRemise, [0, 1]), pChemin(e.n1, e.n2, e.avecRemise, [1, 0])));
  const autre = e.couleurCible === 0 ? 1 : 0;
  return un(sub([1, 1], pChemin(e.n1, e.n2, e.avecRemise, [autre, autre])));
}

// ---------------------------------------------------------------------------------------------------------------
// 64gen62 ← 6gen162, famille `cible` (aires en π)
// ---------------------------------------------------------------------------------------------------------------
export function solveur62(e: any, phase: string): Reponses {
  if (e.variante !== "cible") throw new Error(`variante retirée : ${e.variante}`);
  if (phase === "totale") return { champs: [`${e.R * e.R}pi`] };
  const k = e.r2 * e.r2 - e.r1 * e.r1;
  if (phase === "favorable") return { champs: [`${k}π`] };
  const f = red([k, e.R * e.R]);
  return { champs: [fs(f)], exactes: [f] };
}
