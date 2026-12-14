/* Réponses des détectives 56gen177–56gen180 RECALCULÉES À PART (sans les fonctions du modèle) et contrôles propres à
 * chaque type d'erreur : la ligne fausse est vraiment fausse, les lignes qui la précèdent justes, la valeur de la copie
 * découle de l'erreur. Utilisé par `collecteur.ts`. */
import type { AdaptateurFeuilleExercices } from "@src/entrainement/export/genererFeuilleExercices";
import type { DefinitionEcrans } from "@src/entrainement/5e-4h/ui5e/ecransTrigo.types";
import type { CopieDetective, ExerciceDetective56, PhaseDetective } from "@src/entrainement/5e-6h/generateurs56/communDetective56";
import * as DC from "@src/entrainement/5e-6h/generateurs56/detectiveContinuite";
import { DEFINITION_DC, copieDC } from "@src/entrainement/5e-6h/generateurs56/detectiveContinuite/definition";
import { adaptateurEvaluationDetectiveContinuite } from "@src/entrainement/5e-6h/generateurs56/detectiveContinuite/exportEvaluation";
import * as DT from "@src/entrainement/5e-6h/generateurs56/detectiveEquationsTrigo";
import { DEFINITION_DT, copieDT } from "@src/entrainement/5e-6h/generateurs56/detectiveEquationsTrigo/definition";
import { adaptateurEvaluationDetectiveEquationsTrigo } from "@src/entrainement/5e-6h/generateurs56/detectiveEquationsTrigo/exportEvaluation";
import * as DO from "@src/entrainement/5e-6h/generateurs56/detectiveOrthogonalite";
import { DEFINITION_DO, copieDO } from "@src/entrainement/5e-6h/generateurs56/detectiveOrthogonalite/definition";
import { adaptateurEvaluationDetectiveOrthogonalite } from "@src/entrainement/5e-6h/generateurs56/detectiveOrthogonalite/exportEvaluation";
import * as DV from "@src/entrainement/5e-6h/generateurs56/detectiveVectorielle";
import { DEFINITION_DV, copieDV } from "@src/entrainement/5e-6h/generateurs56/detectiveVectorielle/definition";
import { adaptateurEvaluationDetectiveVectorielle } from "@src/entrainement/5e-6h/generateurs56/detectiveVectorielle/exportEvaluation";

export interface Sol {
  genre: "champs" | "choix";
  justes: string[][];
  faux: string[][];
  copie?: string[];
  designation?: boolean;
  controles?: string[];
}
export interface Gen {
  id: string;
  adaptateur: AdaptateurFeuilleExercices<any>;
  def: DefinitionEcrans<any, PhaseDetective>;
  copie: (e: any) => CopieDetective;
  catalogue: { id: string; label: string }[];
  genererVariante: (id: string) => ExerciceDetective56;
  genererLibre: () => ExerciceDetective56;
  solveur: (e: any) => Sol;
}

export const v = (x: number) => String(Number(x.toFixed(10))).replace(".", ",");
export const vm = (x: number) => v(x).replace(/^-/, "−");
const proche = (a: number, b: number) => Math.abs(a - b) < 1e-9;

/* ----------------------------------- 56gen177 continuité ----------------------------------- */
function solContinuite(e: DC.ExerciceDC): Sol {
  const d = e.d;
  const ctl: string[] = [];
  switch (e.variante) {
    case "domaineOublie": {
      if (!proche(d.a * d.a + d.c, d.m * d.a + d.q)) ctl.push("limites à gauche et à droite différentes");
      return { genre: "choix", justes: [], faux: [], controles: ctl };
    }
    case "pointIsole": {
      const L = d.a * d.a + d.b * d.a + d.c;
      if (!proche(L, d.L)) ctl.push("limite fausse");
      if (proche(L, d.v)) ctl.push("f(a) = limite : f continue");
      return { genre: "choix", justes: [], faux: [], controles: ctl };
    }
    case "parametreDivision": {
      const cont = (m: number) => proche(m * m * d.c + d.u, d.k * m * d.c + d.u);
      if (!cont(0) || !cont(d.k) || cont(d.k + 1) || cont(-d.k)) ctl.push("valeurs de m");
      return { genre: "champs", justes: [[`0 ; ${d.k}`], [`${vm(d.k)} ; 0`], [`0 ; ${d.k} ; 0`]], faux: [[`${d.k}`], ["0"], ["\u0002aucune"], [`0 ; ${d.k} ; ${d.k + 1}`]], copie: [`${d.k}`], controles: ctl };
    }
    case "factorisation": {
      const N = (x: number) => x * x - (d.a + d.r) * x + d.a * d.r;
      const k = N(d.a + 1e-7) / 1e-7;
      const bonne = Math.round(k);
      if (Math.abs(k - bonne) > 1e-4) ctl.push("limite non entière");
      if (Math.abs((0 - d.a) * (0 + d.r) - N(0)) < 1e-9) ctl.push("factorisation de la copie juste");
      if (Math.abs(N(d.a)) > 1e-9) ctl.push("pas de forme 0/0");
      return { genre: "champs", justes: [[`${bonne}`], [`${bonne * 2}/2`], [`k = ${vm(bonne)}`]], faux: [[`${d.a + d.r}`], ["0"], [`${bonne + 1}`]], copie: [`${d.a + d.r}`], controles: ctl };
    }
    case "epsilonDelta": {
      const am = Math.abs(d.m);
      const dMax = d.eps / am;
      const dc = am * d.eps;
      const f = (x: number) => d.m * x + d.p;
      const x = d.a + dc * 0.9;
      if (Math.abs(f(x) - f(d.a)) < d.eps) ctl.push("δ de la copie convient");
      const y = d.a + dMax * 0.999;
      if (Math.abs(f(y) - f(d.a)) >= d.eps) ctl.push("δ juste ne convient pas");
      return { genre: "champs", justes: [[v(dMax)], [`${v(d.eps)}/${am}`], [v(dMax / 2)], ["0,0001"]], faux: [[v(dMax * 1.5)], ["0"], ["-0,01"], [v(d.eps)]], copie: [v(dc)], controles: ctl };
    }
    case "bolzanoSansContinuite": {
      const f = (x: number) => (x - d.z) / (x - d.c);
      if (!(d.a < d.c && d.c < d.b)) ctl.push("c hors de ]a ; b[");
      if (d.z >= d.a && d.z <= d.b) ctl.push("z dans [a ; b]");
      if (!(f(d.a) * f(d.b) < 0)) ctl.push("f(a)·f(b) ≥ 0");
      return { genre: "choix", justes: [], faux: [], controles: ctl };
    }
    case "produitPositif": {
      const f = (x: number) => (x - d.r1) * (x - d.r2);
      if (!(f(d.a) * f(d.b) > 0)) ctl.push("f(a)·f(b) ≤ 0");
      if (!(d.a < d.r1 && d.r2 < d.b && d.r1 < d.r2)) ctl.push("racines hors de ]a ; b[");
      return { genre: "choix", justes: [], faux: [], controles: ctl };
    }
    case "dichotomie": {
      const f = (x: number) => x ** 3 + d.p * x + d.q;
      let g = d.a;
      let h = d.a + 1;
      // zéro par une dichotomie fine indépendante
      let lo = d.a;
      let hi = d.a + 1;
      for (let i = 0; i < 60; i++) {
        const m = (lo + hi) / 2;
        if (f(lo) * f(m) <= 0) hi = m;
        else lo = m;
      }
      const z = lo;
      for (let i = 0; i < 3; i++) {
        const m = (g + h) / 2;
        if (z < m) h = m;
        else g = m;
      }
      // copie : première moitié fausse, puis règle appliquée
      let gc = d.a;
      let hc = d.a + 1;
      for (let i = 0; i < 3; i++) {
        const m = (gc + hc) / 2;
        let gauche = f(gc) * f(m) < 0;
        if (i === 0) gauche = !gauche;
        if (gauche) hc = m;
        else gc = m;
      }
      if (z >= gc && z <= hc) ctl.push("le zéro est dans l'intervalle de la copie");
      return { genre: "champs", justes: [[v(g), v(h)], [`${Math.round(g * 8)}/8`, `${Math.round(h * 8)}/8`], [vm(g), vm(h)]], faux: [[v(h), v(g + 2)], [v(g - 0.125), v(h - 0.125)]], copie: [v(gc), v(hc)], controles: ctl };
    }
  }
}

/* ----------------------------------- 56gen178 équations trigonométriques ----------------------------------- */
const PI = Math.PI;
const VR = [0.5, -0.5, Math.SQRT2 / 2, -Math.SQRT2 / 2, Math.sqrt(3) / 2, -Math.sqrt(3) / 2];
const TR = [Math.sqrt(3) / 3, -Math.sqrt(3) / 3, 1, -1, Math.sqrt(3), -Math.sqrt(3)];
const mod2 = (x: number) => ((x % (2 * PI)) + 2 * PI) % (2 * PI);
/** x écrit « n*pi/d » si c'est un multiple rationnel simple de π, sinon en décimal. */
function piEcrit(x: number): string {
  for (let d = 1; d <= 48; d++) {
    const n = Math.round((x / PI) * d);
    if (Math.abs(x - (n * PI) / d) < 1e-9) return n === 0 ? "0" : `${n}*pi/${d}`;
  }
  return v(x);
}
/** Zéros de g dans [0 ; L[ : minima locaux de |g| affinés (zéros simples ET doubles). */
function zeros(g: (x: number) => number, L = 2 * PI): number[] {
  const n = 24000;
  const h = L / n;
  const res: number[] = [];
  const a = (x: number) => Math.abs(g(x));
  for (let i = 0; i < n; i++) {
    const x0 = i * h;
    if (a(x0) <= a(x0 - h) && a(x0) < a(x0 + h)) {
      let lo = x0 - h;
      let hi = x0 + h;
      for (let k = 0; k < 80; k++) {
        const m1 = lo + (hi - lo) / 3;
        const m2 = hi - (hi - lo) / 3;
        if (a(m1) < a(m2)) hi = m2;
        else lo = m1;
      }
      let z = (lo + hi) / 2;
      const zs = Math.round((z / PI) * 48) * (PI / 48);
      if (Math.abs(zs - z) < 1e-5 && a(zs) < 1e-9) z = zs;
      if (a(z) < 1e-7) {
        let zz = mod2(z) % L;
        if (Math.abs(zz - L) < 1e-9) zz = 0;
        if (!res.some((r) => Math.abs(r - zz) < 1e-6 || Math.abs(Math.abs(r - zz) - L) < 1e-6)) res.push(zz);
      }
    }
  }
  return res.sort((p, q) => p - q);
}
const lignesSeries = (xs: number[], per = 2 * PI) => xs.map((x) => `${piEcrit(x)} + ${piEcrit(per).replace(/^1\*pi\/1$/, "pi").replace(/\*pi\/1$/, "*pi")}*k`.replace("+ pi*k", "+ k*pi")).join(" ; ");
const lignesDec = (xs: number[]) => xs.map((x) => `${v(x)} + 2kπ`).join(" ; ");

function solTrig(e: DT.ExerciceDT): Sol {
  const d = e.d;
  const ctl: string[] = [];
  const fn = (x: number) => (d.fn === 0 ? Math.sin(x) : Math.cos(x));
  let g: (x: number) => number;
  let copie: number[];
  let perCopie = 2 * PI;
  switch (e.variante) {
    case "secondeFamille": {
      const c = VR[d.c]!;
      g = (x) => 2 * fn(x) - 2 * c;
      const a = d.fn === 0 ? Math.asin(c) : Math.acos(c);
      copie = d.fn === 0 ? [a, -a] : [a, PI - a];
      break;
    }
    case "periodeNonDivisee": {
      const c = VR[d.c]!;
      g = (x) => (d.fn === 0 ? Math.sin(d.n * x) : Math.cos(d.n * x)) - c;
      const a = d.fn === 0 ? Math.asin(c) : Math.acos(c);
      copie = d.fn === 0 ? [a / d.n, (PI - a) / d.n] : [a / d.n, -a / d.n];
      break;
    }
    case "tangentePeriode": {
      const c = TR[d.t]!;
      const phi = (d.pn / d.pd) * PI;
      g = (x) => Math.tan(x + phi) - c;
      copie = [Math.atan(c) - phi];
      break;
    }
    case "tanMoins": {
      const u = (d.un / d.ud) * PI;
      const w = (d.wn / d.wd) * PI;
      g = (x) => Math.tan(d.p * x + u) + Math.tan(d.q * x + w);
      copie = [(w - u) / (d.p - d.q)];
      perCopie = PI / (d.p - d.q);
      break;
    }
    case "divisionCos": {
      const c = VR[d.c]!;
      g = (x) => Math.sin(2 * x) - 2 * c * Math.cos(x);
      copie = [Math.asin(c), PI - Math.asin(c)];
      break;
    }
    case "duplicationFausse": {
      g = (x) => Math.cos(2 * x) + d.s * fn(x);
      // copie : formule de mauvais signe → racines de l'autre trinôme
      const copieF = (x: number) => (d.fn === 0 ? 2 * Math.sin(x) ** 2 - 1 : 1 - 2 * Math.cos(x) ** 2) + d.s * fn(x);
      copie = zeros(copieF);
      if (copie.some((x) => Math.abs(g(x)) < 1e-9 && zeros(g).length === copie.length && zeros(g).every((y, i) => Math.abs(y - copie[i]!) < 1e-6))) ctl.push("copie = réponse juste");
      break;
    }
    case "extremumNegatif": {
      const phi = (d.pn / d.pd) * PI;
      const f = (x: number) => d.A * Math.sin(d.n * x + phi) + d.b;
      g = (x) => f(x) - (Math.abs(d.A) + d.b);
      copie = [(PI / 2 - phi) / d.n];
      perCopie = (2 * PI) / d.n;
      break;
    }
    case "inequationArc": {
      const c = VR[d.c]!;
      const vrai = (x: number) => (d.sens === 0 ? (d.strict ? fn(x) > c : fn(x) >= c - 1e-12) : d.strict ? fn(x) < c : fn(x) <= c + 1e-12);
      let x1: number, x2: number;
      if (d.fn === 0) {
        const a = Math.asin(c);
        [x1, x2] = d.sens === 0 ? [a, PI - a] : [PI - a, 2 * PI + a];
      } else {
        const b = Math.acos(c);
        [x1, x2] = d.sens === 0 ? [-b, b] : [b, 2 * PI - b];
      }
      if (!vrai((x1 + x2) / 2)) ctl.push("milieu de l'arc juste : inégalité fausse");
      if (vrai((x2 + x1 + 2 * PI) / 2)) ctl.push("milieu de l'autre arc : inégalité vraie");
      if (vrai(x1 - 0.01) || vrai(x2 + 0.01)) ctl.push("bornes de l'arc");
      return {
        genre: "champs",
        justes: [[piEcrit(x1), piEcrit(x2)], [piEcrit(x1 + 2 * PI), piEcrit(x2 + 2 * PI)], [piEcrit(x1).replace("pi", "π"), piEcrit(x2).replace("pi", "π")]],
        faux: [[piEcrit(x2), piEcrit(x1 + 2 * PI)], [piEcrit(x2), piEcrit(x1)], ["0", "pi/7"]],
        copie: [piEcrit(x2), piEcrit(x1 + 2 * PI)],
        controles: ctl,
      };
    }
  }
  const sol = zeros(g!);
  if (sol.length === 0) ctl.push("aucune solution trouvée");
  // La réponse de la copie n'est pas l'ensemble juste.
  const ens = (xs: number[], per: number) => {
    const t: number[] = [];
    for (const x of xs) for (let k = -40; k <= 40; k++) {
      const y = x + k * per;
      if (y >= -1e-9 && y < 2 * PI - 1e-9) t.push(mod2(y));
    }
    return t.sort((p, q) => p - q).filter((x, i, a) => i === 0 || x - a[i - 1]! > 1e-6);
  };
  const ec = ens(copie, perCopie);
  if (ec.length === sol.length && ec.every((x, i) => Math.abs(x - sol[i]!) < 1e-6)) ctl.push("la copie donne l'ensemble juste");
  if (ec.length && ec.every((x) => Math.abs(g!(x)) < 1e-7) && e.variante !== "extremumNegatif" && e.variante !== "duplicationFausse" && ec.length === sol.length) ctl.push("copie juste");
  const perCopieTxt = piEcrit(perCopie).replace(/\/1$/, "");
  return {
    genre: "champs",
    justes: [[lignesSeries(sol)], [lignesDec(sol)], [lignesSeries(sol).replace(/\*pi/g, "π").replace(/\*k/g, "k")]],
    faux: [...(sol.length > 1 ? [[lignesSeries(sol.slice(1))]] : [[lignesSeries([sol[0]! + 0.5])]]), [lignesSeries([...sol, sol[0]! + 0.3])], ["\u0002aucune"]],
    copie: [copie.map((x) => `${piEcrit(x)} + ${perCopieTxt}*k`).join(" ; ")],
    controles: ctl,
  };
}

/* ----------------------------------- 56gen179 orthogonalité ----------------------------------- */
type P3 = [number, number, number];
const CUBE: Record<string, P3> = { A: [0, 0, 0], B: [1, 0, 0], C: [1, 1, 0], D: [0, 1, 0], E: [0, 0, 1], F: [1, 0, 1], G: [1, 1, 1], H: [0, 1, 1] };
const NOMS = Object.keys(CUBE);
const sub3 = (a: P3, b: P3): P3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot3 = (a: P3, b: P3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross3 = (a: P3, b: P3): P3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const n3 = (a: P3) => Math.sqrt(dot3(a, a));
/** Symétrie (même convention de tirage que le générateur : perm 0–5, flip 0–7), recodée ici. */
function sym(perm: number, flip: number) {
  const ps = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]][perm]!;
  return (n: string) => {
    const c = CUBE[n]!;
    const q = [0, 1, 2].map((i) => ((flip >> i) & 1 ? 1 - c[ps[i]!]! : c[ps[i]!]!));
    return NOMS.find((k) => CUBE[k]!.every((x, i) => x === q[i]))!;
  };
}
const pt = (n: string) => CUBE[n]!;
const dirL = (d: string) => sub3(pt(d[1]!), pt(d[0]!));
const normalePlan = (p: string) => cross3(sub3(pt(p[1]!), pt(p[0]!)), sub3(pt(p[2]!), pt(p[0]!)));
const dansPlan = (n: string, p: string) => Math.abs(dot3(normalePlan(p), sub3(pt(n), pt(p[0]!)))) < 1e-9;
const orth = (a: string, b: string) => Math.abs(dot3(dirL(a), dirL(b))) < 1e-9;
const par = (a: string, b: string) => n3(cross3(dirL(a), dirL(b))) < 1e-9;
const copl = (a: string, b: string) => Math.abs(dot3(cross3(dirL(a), dirL(b)), sub3(pt(b[0]!), pt(a[0]!)))) < 1e-9;
const gauches = (a: string, b: string) => !par(a, b) && !copl(a, b);
const secantes = (a: string, b: string) => !par(a, b) && copl(a, b);
const perpPlan = (d: string, p: string) => n3(cross3(dirL(d), normalePlan(p))) < 1e-9;
const exact = (a: number, r: number, q: number) => [`${a}*sqrt(${r})/${q}`, `${a}√${r}/${q}`, `sqrt(${a * a * r})/${q}`, `${a}√${r}/${q} cm`];

function solOrtho(e: DO.ExerciceDO): Sol {
  const d = e.d;
  const R = sym(d.perm, d.flip);
  const N = (s: string) => s.split("").map(R).join("");
  const ctl: string[] = [];
  const a = d.a;
  switch (e.variante) {
    case "uneSeuleDroite": {
      const cfg = [["AB", "BCG", "BC"], ["AE", "ABC", "AB"], ["AC", "BDH", "BD"], ["EG", "BDH", "FH"], ["AG", "BDE", "BD"], ["BH", "ACF", "AC"]][d.cfg]!;
      const [dd, pl, l1] = cfg.map(N) as [string, string, string];
      if (!perpPlan(dd, pl)) ctl.push("d n'est pas perpendiculaire au plan");
      if (!orth(dd, l1) || !dansPlan(l1[0]!, pl) || !dansPlan(l1[1]!, pl)) ctl.push("première droite fausse");
      const dansP = NOMS.filter((n) => dansPlan(n, pl));
      const lignes: string[] = [];
      for (let i = 0; i < dansP.length; i++) for (let j = i + 1; j < dansP.length; j++) lignes.push(dansP[i]! + dansP[j]!);
      const valides = lignes.filter((g) => orth(g, dd) && secantes(g, l1));
      if (!valides.length) ctl.push("aucune deuxième droite");
      const hors = NOMS.flatMap((x) => NOMS.map((y) => x + y)).filter((g) => g[0] !== g[1] && !(dansPlan(g[0]!, pl) && dansPlan(g[1]!, pl)))[0]!;
      const paralleles = lignes.filter((g) => par(g, l1) && g !== l1 && g !== l1[1]! + l1[0]!);
      return {
        genre: "champs",
        designation: true,
        justes: [...valides.map((g) => [g]), ...valides.map((g) => [`(${g.toLowerCase()})`]), ...valides.map((g) => [g[1]! + g[0]!])],
        faux: [[l1], [hors], ...paralleles.map((g) => [g])],
        controles: ctl,
      };
    }
    case "parallelesEspace": {
      const cfg = [["AD", "BF", "AB"], ["AE", "BC", "AB"]][d.cfg]!;
      const [m, n, l] = cfg.map(N) as [string, string, string];
      if (!orth(m, l) || !orth(n, l) || !gauches(m, n) || !orth(m, n)) ctl.push("configuration fausse");
      return { genre: "choix", justes: [], faux: [], controles: ctl };
    }
    case "gauchesOrthogonales": {
      const cfg = [["DC", "EB"], ["AD", "BG"]][d.cfg]!;
      const [m, n] = cfg.map(N) as [string, string];
      const ang = (Math.acos(Math.abs(dot3(dirL(m), dirL(n))) / (n3(dirL(m)) * n3(dirL(n)))) * 180) / Math.PI;
      if (!gauches(m, n) || orth(m, n) || Math.abs(ang - 45) > 1e-6) ctl.push("configuration fausse");
      return { genre: "choix", justes: [], faux: [], controles: ctl };
    }
    case "plansSansDroite": {
      const beta = N(["BDE", "BDG"][d.cfg]!);
      const alpha = N("ABC");
      if (Math.abs(dot3(normalePlan(alpha), normalePlan(beta))) < 1e-9) ctl.push("plans perpendiculaires");
      if (!orth(N("AC"), N("BD"))) ctl.push("droites non perpendiculaires");
      if (perpPlan(N("AC"), beta)) ctl.push("(AC) ⟂ β");
      return { genre: "choix", justes: [], faux: [], controles: ctl };
    }
    case "distanceOblique": {
      const pl = N(d.cfg === 0 ? "BDH" : "BDE");
      const A = pt(N("A"));
      const nn = normalePlan(pl);
      const dist = (Math.abs(dot3(nn, sub3(A, pt(pl[0]!)))) / n3(nn)) * a;
      const [r, q] = d.cfg === 0 ? [2, 2] : [3, 3];
      if (Math.abs(dist - (a * Math.sqrt(r)) / q) > 1e-9) ctl.push(`distance ${dist}`);
      const copieV = d.cfg === 0 ? a : (a * Math.SQRT2) / 2;
      if (Math.abs(copieV - dist) < 1e-9) ctl.push("copie juste");
      // la droite de la copie n'est pas perpendiculaire au plan
      if (d.cfg === 0 && perpPlan(N("AB"), pl)) ctl.push("(AB) ⟂ plan");
      return { genre: "champs", justes: exact(a, r, q).map((x) => [x]), faux: [[`${a + 1}`], [`${a}*sqrt(${r + 2})`]], copie: [d.cfg === 0 ? `${a}` : `${a}*sqrt(2)/2`], controles: ctl };
    }
    case "perpendiculaireCommune": {
      const [m, n, f] = [["AE", "BD", "AB"], ["DE", "CH", "DC"]][d.cfg]!.map(N) as [string, string, string];
      const w = cross3(dirL(m), dirL(n));
      const dist = (Math.abs(dot3(sub3(pt(n[0]!), pt(m[0]!)), w)) / n3(w)) * a;
      const [r, q] = d.cfg === 0 ? [2, 2] : [3, 3];
      if (Math.abs(dist - (a * Math.sqrt(r)) / q) > 1e-9) ctl.push(`distance ${dist}`);
      if (!gauches(m, n)) ctl.push("droites non gauches");
      if (orth(f, m) && orth(f, n)) ctl.push("la droite de la copie est perpendiculaire commune");
      return { genre: "champs", justes: exact(a, r, q).map((x) => [x]), faux: [[`${a + 1}`], [`${a}*sqrt(${r + 2})`]], copie: [`${a}`], controles: ctl };
    }
    case "planMediateur": {
      const A = pt(N("A"));
      const C = pt(N("C"));
      const equi = NOMS.filter((x) => Math.abs(n3(sub3(pt(x), A)) - n3(sub3(pt(x), C))) < 1e-9);
      if (equi.length !== 4) ctl.push(`${equi.length} sommets à égale distance`);
      const G = N("G");
      if (equi.includes(G)) ctl.push("G à égale distance");
      const triples: string[] = [];
      for (let i = 0; i < equi.length; i++) for (let j = i + 1; j < equi.length; j++) for (let k = j + 1; k < equi.length; k++) triples.push(equi[i]! + equi[j]! + equi[k]!);
      return { genre: "champs", designation: true, justes: triples.map((x) => [x]), faux: [[N("BDG")], [N("ABC")], [equi[0]! + equi[1]! + G]], copie: [N("BDG")], controles: ctl };
    }
  }
}

/* ----------------------------------- 56gen180 géométrie vectorielle ----------------------------------- */
function solVect(e: DV.ExerciceDV): Sol {
  const d = e.d;
  const ctl: string[] = [];
  const pt3 = (p: string): P3 => [d[`${p}x`]!, d[`${p}y`]!, d[`${p}z`]!];
  const add3 = (a: P3, b: P3): P3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const rad = (x: number) => (x * PI) / 180;
  switch (e.variante) {
    case "ordreAB": {
      const [A, B, C] = [pt3("a"), pt3("b"), pt3("c")];
      const D = add3(A, sub3(C, B));
      const Dc = add3(A, sub3(B, C));
      const mAC = add3(A, C).map((x) => x / 2);
      const mBD = add3(B, D).map((x) => x / 2);
      if (!mAC.every((x, i) => proche(x, mBD[i]!))) ctl.push("diagonales : milieux différents");
      if (Dc.every((x, i) => x === D[i])) ctl.push("copie juste");
      return { genre: "champs", justes: [D.map(String), D.map(vm), D.map((x) => `${x * 2}/2`)], faux: [Dc.map(String), [String(D[0]), String(D[1]), String(D[2] + 1)]], copie: Dc.map(String), controles: ctl };
    }
    case "coteOubliee": {
      const n = d.dx * d.dx + d.dy * d.dy + d.dz * d.dz;
      const nc = d.dx * d.dx + d.dy * d.dy;
      return { genre: "champs", justes: [[`sqrt(${n})`], [`√${n}`], [v(Math.sqrt(n))]], faux: [[`sqrt(${n + 1})`], [`${n}`]], copie: [`sqrt(${nc})`], controles: ctl };
    }
    case "colineariteDeux": {
      const u: P3 = [d.ux, d.uy, d.uz];
      const w: P3 = [d.k * d.ux, d.k * d.uy, d.k * d.uz + d.delta];
      if (n3(cross3(u, w)) < 1e-9) ctl.push("points alignés");
      if (!proche(w[0] / u[0], w[1] / u[1])) ctl.push("deux premiers rapports différents");
      return { genre: "choix", justes: [], faux: [], controles: ctl };
    }
    case "coplanariteTroisieme": {
      const u: P3 = [d.ux, d.uy, d.uz];
      const w: P3 = [d.vx, d.vy, d.vz];
      const ad: P3 = [d.r * u[0] + d.s * w[0], d.r * u[1] + d.s * w[1], d.r * u[2] + d.s * w[2] + d.delta];
      if (Math.abs(dot3(cross3(u, w), ad)) < 1e-9) ctl.push("points coplanaires");
      const det = u[0] * w[1] - u[1] * w[0];
      const r = (ad[0] * w[1] - ad[1] * w[0]) / det;
      const s2 = (u[0] * ad[1] - u[1] * ad[0]) / det;
      if (!proche(r, d.r) || !proche(s2, d.s)) ctl.push("r, s des deux premières équations");
      return { genre: "choix", justes: [], faux: [], controles: ctl };
    }
    case "travailSinus": {
      const W = d.F * d.dist * Math.cos(rad(d.theta));
      const Wc = d.F * d.dist * Math.sin(rad(d.theta));
      if (Math.abs(W - Wc) < 1.5) ctl.push("copie trop proche");
      return { genre: "champs", justes: [[String(Math.round(W))], [vm(Number(W.toFixed(2)))], [`${Math.round(W)} J`]], faux: [[String(Math.round(W) + 2)], [String(Math.round(-W) + (W < 0 ? 3 : -3))]], copie: [String(Math.round(Wc))], controles: ctl };
    }
    case "angleSupplementaire": {
      const [A, B, C] = [pt3("a"), pt3("b"), pt3("c")];
      const ba = sub3(A, B);
      const bc = sub3(C, B);
      const ang = (Math.acos(dot3(ba, bc) / (n3(ba) * n3(bc))) * 180) / PI;
      return { genre: "champs", justes: [[v(Number(ang.toFixed(1)))], [v(Number(ang.toFixed(3)))], [`${v(Number(ang.toFixed(1)))}°`]], faux: [[v(Number(ang.toFixed(1)) + 1)]], copie: [v(Number((180 - ang).toFixed(1)))], controles: ctl };
    }
    case "orthoParColinearite": {
      const a1 = d.t * d.b1;
      const a3 = d.t * d.b3;
      const m = -(a1 * d.b1 + a3 * d.b3) / d.b2;
      if (!proche(a1 * d.b1 + m * d.b2 + a3 * d.b3, 0)) ctl.push("produit scalaire non nul");
      return { genre: "champs", justes: [[`${-(a1 * d.b1 + a3 * d.b3)}/${d.b2}`], [`m = ${-(a1 * d.b1 + a3 * d.b3) * 2}/${d.b2 * 2}`]], faux: [[`${m + 1}`], [`${-m}`]], copie: [`${d.t * d.b2}`], controles: ctl };
    }
    case "alKashiSigne": {
      const a = Math.sqrt(d.b * d.b + d.c * d.c - 2 * d.b * d.c * Math.cos(rad(d.A)));
      const ac = Math.sqrt(d.b * d.b + d.c * d.c + 2 * d.b * d.c * Math.cos(rad(d.A)));
      if (Math.abs(a - ac) < 0.2) ctl.push("copie trop proche");
      return { genre: "champs", justes: [[v(Number(a.toFixed(1)))], [v(Number(a.toFixed(3)))], [`${v(Number(a.toFixed(1)))} cm`]], faux: [[v(Number(a.toFixed(1)) + 0.3)]], copie: [v(Number(ac.toFixed(1)))], controles: ctl };
    }
  }
}

export const GENS: Gen[] = [
  {
    id: "56gen177",
    adaptateur: adaptateurEvaluationDetectiveContinuite,
    def: DEFINITION_DC,
    copie: copieDC,
    catalogue: DC.CATALOGUE_VARIANTES,
    genererVariante: DC.construireAvecVariante,
    genererLibre: DC.genererExerciceDC,
    solveur: solContinuite,
  },
  {
    id: "56gen178",
    adaptateur: adaptateurEvaluationDetectiveEquationsTrigo,
    def: DEFINITION_DT,
    copie: copieDT,
    catalogue: DT.CATALOGUE_VARIANTES,
    genererVariante: DT.construireAvecVariante,
    genererLibre: DT.genererExerciceDT,
    solveur: solTrig,
  },
  {
    id: "56gen179",
    adaptateur: adaptateurEvaluationDetectiveOrthogonalite,
    def: DEFINITION_DO,
    copie: copieDO,
    catalogue: DO.CATALOGUE_VARIANTES,
    genererVariante: DO.construireAvecVariante,
    genererLibre: DO.genererExerciceDO,
    solveur: solOrtho,
  },
  {
    id: "56gen180",
    adaptateur: adaptateurEvaluationDetectiveVectorielle,
    def: DEFINITION_DV,
    copie: copieDV,
    catalogue: DV.CATALOGUE_VARIANTES,
    genererVariante: DV.construireAvecVariante,
    genererLibre: DV.genererExerciceDV,
    solveur: solVect,
  },
];
