/* Solveurs INDÉPENDANTS des générateurs 64gen70–75 (6e (4h), « Analyse combinatoire », chantier GÉNÉRATEURS A, 14/12/2026).
 * Rien n'est importé des générateurs : les réponses sont recalculées depuis les données brutes de l'instance (chiffres,
 * mot, effectifs, contexte en prose), en entiers EXACTS (BigInt), par dénombrement direct (énumération) quand la taille le
 * permet, sinon par les formules du cours. Chaque solveur rend, pour un écran : le choix attendu, ou une liste de champs
 * (écriture principale) et, au besoin, d'autres écritures justes. */

export interface Reponses {
  choix?: string;
  champs?: string[];
  /** Autres écritures justes, champ par champ (milliers séparés, produit, …). */
  autres?: string[][];
  /** Valeur exacte de chaque champ numérique (pour fabriquer des réponses fausses). */
  valeurs?: bigint[];
}

// ---------------------------------------------------------------------------------------------------------------------
// Outils
// ---------------------------------------------------------------------------------------------------------------------
export function fact(n: number): bigint {
  let r = 1n;
  for (let i = 2; i <= n; i++) r *= BigInt(i);
  return r;
}
export const A = (n: number, p: number): bigint => (p > n || p < 0 ? 0n : fact(n) / fact(n - p));
export const C = (n: number, p: number): bigint => (p > n || p < 0 ? 0n : fact(n) / (fact(p) * fact(n - p)));
export const Q = (n: number, eff: number[]): bigint => eff.reduce((a, k) => a / fact(k), fact(n));
/** « 10 518 300 » (milliers séparés par une espace). */
export const espaces = (v: bigint): string => v.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
const ecritures = (v: bigint): string[] => (v >= 1000n ? [espaces(v)] : []);

/** Suites de longueur n d'éléments DISTINCTS (indices) de `elements`. */
function* arrangements<T>(elements: T[], n: number, debut: T[] = [], utilises: boolean[] = elements.map(() => false)): Generator<T[]> {
  if (debut.length === n) {
    yield debut;
    return;
  }
  for (let i = 0; i < elements.length; i++) {
    if (utilises[i]) continue;
    utilises[i] = true;
    yield* arrangements(elements, n, [...debut, elements[i]], utilises);
    utilises[i] = false;
  }
}
/** Mots distincts formés avec toutes les lettres de `mot` (énumération, mots ≤ 8 lettres). */
function motsDistincts(mot: string): Set<string> {
  const s = new Set<string>();
  for (const a of arrangements([...mot], mot.length)) s.add(a.join(""));
  return s;
}
const comptes = (mot: string): number[] => [...new Set(mot)].map((c) => [...mot].filter((x) => x === c).length);
const nb = (v: bigint) => v.toString();

// ---------------------------------------------------------------------------------------------------------------------
// 64gen70 — dénombrement fondamental
// ---------------------------------------------------------------------------------------------------------------------
function compteA(x: any): bigint {
  // Énumération de tous les nombres de x.n chiffres distincts, premier ≠ 0, puis la contrainte de l'énoncé.
  const ens = x.sousType === "parite" ? x.chiffres.filter((c: number) => (x.labelEnsemble === "pair" ? c % 2 === 0 : c % 5 === 0)) : [];
  let k = 0n;
  for (const s of arrangements<number>(x.chiffres, x.n)) {
    if (s[0] === 0) continue;
    let ok = true;
    if (x.sousType === "positionFixee") for (const f of x.fixes) ok &&= s[f.position - 1] === f.valeur;
    if (x.sousType === "contientUnChiffre") ok = s.includes(x.chiffre);
    if (x.sousType === "borneSuperieure") ok = s[0] < x.borne;
    if (x.sousType === "parite") ok = ens.includes(s[s.length - 1]);
    if (ok) k++;
  }
  return k;
}
const decroit = (depart: number, combien: number) => Array.from({ length: combien }, (_, i) => depart - i);
const prod = (l: number[]) => l.reduce((a, b) => a * BigInt(b), 1n);

/** Valeurs attendues de chaque écran de la famille A (raisonnement des cases), contrôlées par l'énumération. */
export function ecransA(x: any): bigint[][] {
  const m = x.chiffres.length;
  const z = x.chiffres.includes(0);
  const total = compteA(x);
  switch (x.sousType) {
    case "total":
    case "borneSuperieure": {
      const premier = x.chiffres.filter((c: number) => c !== 0 && (x.sousType === "total" || c < x.borne)).length;
      const reste = decroit(m - 1, x.n - 1);
      if (BigInt(premier) * prod(reste) !== total) throw new Error("A total : cases ≠ énumération");
      return [[BigInt(premier)], [...reste.map(BigInt), total]];
    }
    case "positionFixee": {
      if (x.variante === "dernier") {
        const d = x.fixes[0].valeur;
        const premier = x.chiffres.filter((c: number) => c !== 0 && c !== d).length;
        const milieu = decroit(m - 2, x.n - 2);
        if (BigInt(premier) * prod(milieu) !== total) throw new Error("A dernier : cases ≠ énumération");
        return [[1n, BigInt(premier)], [...milieu.map(BigInt), total]];
      }
      const k = x.fixes.length;
      const libres = decroit(m - k, x.n - k);
      if (prod(libres) !== total) throw new Error("A premiers : cases ≠ énumération");
      return [[...libres.map(BigInt), total]];
    }
    case "contientUnChiffre": {
      const sans = x.chiffres.filter((c: number) => c !== x.chiffre);
      const premier = sans.filter((c: number) => c !== 0).length;
      const reste = decroit(sans.length - 1, x.n - 1);
      const nbSans = BigInt(premier) * prod(reste);
      const tous = compteA({ ...x, sousType: "total" });
      if (tous - nbSans !== total) throw new Error("A contient : complément ≠ énumération");
      return [[BigInt(premier)], [...reste.map(BigInt), nbSans], [total]];
    }
    case "parite": {
      void z;
      return [[BigInt(m - 1), BigInt(m - 2)], decroit(m - 2, x.n - 2).map(BigInt), [total]];
    }
  }
  throw new Error(`A : sous-type ${x.sousType}`);
}

/** Famille C : formule et (n, p) relus dans le CONTEXTE (prose), puis le nombre. */
export function lireC(x: any): { choix: string; valeur: bigint } {
  const t: string = x.contexte;
  const num = (re: RegExp) => Number(re.exec(t)![1]);
  switch (x.sousType) {
    case "cartesContraintes": {
      const N = num(/jeu de (\d+) cartes/);
      const k = num(/main de (\d+) cartes/);
      const m = /l'as de cœur et l'as de pique/.test(t) ? 2 : 1;
      const inclues = /contiennent/.test(t);
      return { choix: "combinaison", valeur: C(N - m, inclues ? k - m : k) };
    }
    case "motsLettresDistinctes": {
      const mot = /du mot ([A-Z]+)/.exec(t)![1];
      return { choix: "permutation", valeur: BigInt(motsDistincts(mot).size) };
    }
    case "motsPositionFixee": {
      const mot = /du mot ([A-Z]+)/.exec(t)![1];
      const deux = /et finissent par ([A-Z])/.exec(t);
      const debut = /commencent par ([A-Z])/.exec(t)![1];
      let k = 0n;
      for (const w of motsDistincts(mot)) if (w[0] === debut && (!deux || w[w.length - 1] === deux[1])) k++;
      return { choix: "permutation", valeur: k };
    }
    case "motsRepetition": {
      if (/cadenas/.test(t)) return { choix: "arrangementRepetition", valeur: 10n ** BigInt(num(/possède (\d+) molettes/)) };
      if (/signaux/.test(t)) return { choix: "arrangementRepetition", valeur: BigInt(num(/parmi (\d+) couleurs/)) ** BigInt(num(/suite de (\d+) signaux/)) };
      return { choix: "arrangementRepetition", valeur: BigInt(num(/avec les (\d+) premières lettres/)) ** BigInt(num(/« mots » de (\d+) lettres/)) };
    }
    case "arrangement": {
      if (/association/.test(t)) return { choix: "arrangement", valeur: A(num(/association de (\d+) membres/), 3) };
      if (/chevaux/.test(t)) return { choix: "arrangement", valeur: A(num(/^(\d+) chevaux/), 3) };
      return { choix: "arrangement", valeur: A(num(/^(\d+) /), num(/les (\d+) premiers/)) };
    }
  }
  throw new Error(`C : sous-type ${x.sousType}`);
}

function blocsD(x: any): { unites: number; total: bigint } {
  if (x.sousType === "grouper") {
    const tailles: number[] = x.groupes.map((g: any) => g.taille);
    return { unites: tailles.length, total: fact(tailles.length) * tailles.reduce((a, t) => a * fact(t), 1n) };
  }
  const mot: string = x.mot;
  const bloc: string = x.lettresConsecutives;
  const unites = mot.length - bloc.length + 1;
  if (mot.length <= 7) {
    // Énumération : mots où les lettres du bloc sont côte à côte (dans l'ordre imposé, ou dans un ordre quelconque).
    let k = 0n;
    const ensemble = new Set(bloc);
    for (const w of motsDistincts(mot)) {
      const pos = [...w].map((c, i) => (ensemble.has(c) ? i : -1)).filter((i) => i >= 0);
      const contigu = pos[pos.length - 1] - pos[0] === bloc.length - 1;
      if (!contigu) continue;
      if (x.sousType === "consecutivesOrdreFixe" && w.slice(pos[0], pos[0] + bloc.length) !== bloc) continue;
      k++;
    }
    return { unites, total: k };
  }
  return { unites, total: fact(unites) * (x.sousType === "consecutivesOrdreFixe" ? 1n : fact(bloc.length)) };
}

export function solveur70(x: any, p: string): Reponses {
  if (x.famille === "A") {
    const v = ecransA(x)[Number(p.slice(1)) - 1];
    return { champs: v.map(nb), valeurs: v, autres: v.map(ecritures) };
  }
  if (x.famille === "B") {
    const v = BigInt((x.n * (x.n - 1)) / 2 - x.n);
    return { champs: [nb(v)], valeurs: [v], autres: [ecritures(v)] };
  }
  if (x.famille === "C") {
    const c = lireC(x);
    if (p === "c1") return { choix: c.choix };
    return { champs: [nb(c.valeur)], valeurs: [c.valeur], autres: [ecritures(c.valeur)] };
  }
  const d = blocsD(x);
  const v = p === "d1" ? BigInt(d.unites) : p === "d2" ? fact(d.unites) : d.total;
  return { champs: [nb(v)], valeurs: [v], autres: [ecritures(v)] };
}

// ---------------------------------------------------------------------------------------------------------------------
// 64gen71 — quelle formule ?
// ---------------------------------------------------------------------------------------------------------------------
const TYPE_PAR_CONTEXTE: Record<string, string> = {
  podium: "arrangement",
  bureau: "arrangement",
  codeDistinct: "arrangement",
  comite: "combinaison",
  cartes: "combinaison",
  pizza: "combinaison",
  poignees: "combinaison",
  livres: "permutation",
  oral: "permutation",
  photo: "permutation",
  pin: "arrRep",
  motsLettres: "arrRep",
  urneRemise: "arrRep",
  mot: "permRep",
  boules: "permRep",
  groupes: "permRep",
  saison: "permRep",
};
export function valeur71(x: any): bigint {
  const ty = TYPE_PAR_CONTEXTE[x.contexte];
  if (ty === "arrangement") return A(x.n, x.p);
  if (ty === "combinaison") return C(x.n, x.p);
  if (ty === "permutation") return fact(x.n);
  if (ty === "arrRep") return BigInt(x.n) ** BigInt(x.p);
  const eff = x.contexte === "mot" ? comptes(x.mot) : x.effectifs;
  if (x.contexte === "mot" && x.mot.length <= 8) return BigInt(motsDistincts(x.mot).size);
  return Q(eff.reduce((a: number, b: number) => a + b, 0), eff);
}
export function solveur71(x: any, p: string): Reponses {
  const ty = TYPE_PAR_CONTEXTE[x.contexte];
  if (!ty) throw new Error(`contexte inconnu ${x.contexte}`);
  if (p === "ordre") return { choix: ty === "combinaison" ? "non" : "oui" };
  if (p === "repetition") return { choix: ty === "arrRep" || ty === "permRep" ? "oui" : "non" };
  if (p === "tous") return { choix: ty === "permutation" || ty === "permRep" ? "oui" : "non" };
  if (p === "type") return { choix: ty };
  const v = valeur71(x);
  return { champs: [nb(v)], valeurs: [v], autres: [ecritures(v)] };
}
/** Écrans attendus, d'après le schéma du manuel 4h (questions 2 et 3 seulement si l'ordre compte). */
export const phases71 = (x: any): string[] => (TYPE_PAR_CONTEXTE[x.contexte] === "combinaison" ? ["ordre", "type", "calcul"] : ["ordre", "repetition", "tous", "type", "calcul"]);

// ---------------------------------------------------------------------------------------------------------------------
// 64gen72 — factorielles
// ---------------------------------------------------------------------------------------------------------------------
const plus = (s: number) => (s === 0 ? "n" : s > 0 ? `(n+${s})` : `(n${s})`);
export function solveur72(x: any, p: string): Reponses {
  const haut = x.sol + x.s;
  if (p === "polynome") {
    if (x.variante === "quotient") {
      const b = 2 * x.s - 1;
      const g = x.s * x.s - x.s;
      return { champs: [`${plus(x.s)}${plus(x.s - 1)}`], autres: [[`n^2${b >= 0 ? "+" : ""}${b}n${g >= 0 ? "+" : ""}${g}`, `${plus(x.s)}*${plus(x.s - 1)}`]] };
    }
    if (x.variante === "arrangement") return { champs: ["n(n-1)"], autres: [["n^2-n", "n*(n-1)"]] };
    return { champs: ["n(n-1)/2"], autres: [["(n^2-n)/2", "0,5n^2-0,5n"]] };
  }
  const v = x.variante === "quotient" ? fact(haut) / fact(haut - 2) : x.variante === "arrangement" ? A(haut, 2) : C(haut, 2);
  return { champs: [nb(v)], valeurs: [v], autres: [[`${haut}*${haut - 1}${x.variante === "combinaison" ? "/2" : ""}`]] };
}

// ---------------------------------------------------------------------------------------------------------------------
// 64gen73 — anagrammes
// ---------------------------------------------------------------------------------------------------------------------
const VOY = new Set(["A", "E", "I", "O", "U", "Y"]);
function nbMots(mot: string): bigint {
  return mot.length <= 8 ? BigInt(motsDistincts(mot).size) : Q(mot.length, comptes(mot));
}
export function solveur73(x: any, p: string): Reponses {
  const m: string = x.mot;
  let v: bigint;
  switch (p) {
    case "total":
      v = nbMots(m);
      break;
    case "anagrammes":
      v = nbMots(m) - 1n;
      break;
    case "fixe": {
      if (m.length <= 8) {
        v = 0n;
        for (const w of motsDistincts(m)) if (w[0] === x.lettre) v++;
      } else {
        const i = m.indexOf(x.lettre);
        v = nbMots(m.slice(0, i) + m.slice(i + 1));
      }
      break;
    }
    case "interne":
      v = nbMots([...m].filter((c) => VOY.has(c)).join(""));
      break;
    case "externe":
      v = nbMots([...m].filter((c) => !VOY.has(c)).join("") + "#");
      break;
    case "produit": {
      if (m.length <= 8) {
        v = 0n;
        for (const w of motsDistincts(m)) {
          const pos = [...w].map((c, i) => (VOY.has(c) ? i : -1)).filter((i) => i >= 0);
          if (pos[pos.length - 1] - pos[0] === pos.length - 1) v++;
        }
      } else v = nbMots([...m].filter((c) => VOY.has(c)).join("")) * nbMots([...m].filter((c) => !VOY.has(c)).join("") + "#");
      break;
    }
    default:
      throw new Error(`écran ${p}`);
  }
  return { champs: [nb(v)], valeurs: [v], autres: [ecritures(v)] };
}

// ---------------------------------------------------------------------------------------------------------------------
// 64gen74 — au moins un : le contraire
// ---------------------------------------------------------------------------------------------------------------------
export function solveur74(x: any, p: string): Reponses {
  const { a, b, k, j } = x;
  const N = a + b;
  const exact = (i: number) => C(a, i) * C(b, k - i);
  if (p === "strategie") return { choix: x.evenement === "auMoinsUn" ? "complement" : x.evenement === "auPlusUn" ? "somme" : "direct" };
  if (p === "termes") {
    const t = x.evenement === "auMoinsUn" ? [C(N, k), C(b, k)] : x.evenement === "auPlusUn" ? [exact(0), exact(1)] : [C(a, j), C(b, k - j)];
    return { champs: t.map(nb), valeurs: t, autres: t.map(ecritures) };
  }
  let v = 0n;
  for (let i = 0; i <= Math.min(a, k); i++) if (x.evenement === "auMoinsUn" ? i >= 1 : x.evenement === "auPlusUn" ? i <= 1 : i === j) v += exact(i);
  return { champs: [nb(v)], valeurs: [v], autres: [ecritures(v)] };
}

// ---------------------------------------------------------------------------------------------------------------------
// 64gen75 — sélections avec contraintes
// ---------------------------------------------------------------------------------------------------------------------
export function solveur75(x: any, p: string): Reponses {
  if (x.famille === "A") {
    const v = Q(x.n, x.tailles);
    if (x.tailles.reduce((s: number, t: number) => s + t, 0) !== x.n) throw new Error("A : tailles ≠ n");
    if (p === "aEcran1") return { champs: [`${x.n}!/(${x.tailles.map((t: number) => `${t}!`).join("*")})`], autres: [[x.tailles.slice(0, -1).map((t: number, i: number) => `C(${x.n - x.tailles.slice(0, i).reduce((s: number, u: number) => s + u, 0)};${t})`).join("*")]] };
    return { champs: [nb(v)], valeurs: [v], autres: [ecritures(v)] };
  }
  if (x.famille === "B") {
    if (p === "bEcran1") return { choix: x.sousType };
    const v = x.sousType === "roleDistingue" ? BigInt(x.n) * C(x.n - 1, x.k) : x.sousType === "poolsSepares" ? C(x.n1, x.k1) * C(x.n2, x.k2) : x.sousType === "memeContrainte" ? C(x.n1, x.k) + C(x.n2, x.k) : C(x.n, x.k);
    return { champs: [nb(v)], valeurs: [v], autres: [ecritures(v)] };
  }
  // D : deux personnes X, Y parmi n ; on choisit k.
  const { n, k } = x;
  const aucun = C(n - 2, k);
  const unSeul = 2n * C(n - 2, k - 1);
  const lesDeux = C(n - 2, k - 2);
  if (p === "dEcran1") return { choix: x.typeContrainte };
  if (p === "dEcran2") {
    const t = x.typeContrainte === "exclusion" ? [C(n, k), lesDeux] : [lesDeux, aucun];
    return { champs: t.map(nb), valeurs: t, autres: t.map(ecritures) };
  }
  const v = x.typeContrainte === "exclusion" ? aucun + unSeul : lesDeux + aucun;
  return { champs: [nb(v)], valeurs: [v], autres: [ecritures(v)] };
}
