import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lireNombre56 } from "../../commun56/lecture56";
import { FIN, estEcritureDecimale, mixteV } from "../communEquationsTrigo";
import { AUCUNE, TOL_EXACTE, lireSeries, memesReunionsTol, seriesApprochees, statutSeries } from "../communEquationsTrigo/series";
import type { ExerciceIC } from "./index";
import type { PhaseIC } from "./format";

/**
 * Vérification de `56gen125`. Choix (nature, crochets) : une tentative. Arc : u₁ à une période près, u₂ tel que
 * u₂ − u₁ soit la longueur de l'arc (u₁ < u₂, un seul tour) ; retour : x₁ à T près, x₂ − x₁ juste, T exacte. Exact à
 * 10⁻⁹ près quand la valeur est remarquable (un décimal proche = « valeur approchée », sans tentative), sinon au centième.
 */

type E = ExerciceIC;
type P = PhaseIC;

const ecart = (x: number, y: number, per: number) => {
  const d = (((x - y) % per) + per) % per;
  return Math.min(d, per - d);
};
const tolU = (e: E) => (e.exact ? 1e-9 : 0.0051);
const tolX = (e: E) => (e.exact ? 1e-9 : 0.0101);

function statutsArc(e: E, v: string[]): StatutVerification[] {
  const a = lireNombre56(v[0] ?? "");
  const b = lireNombre56(v[1] ?? "");
  const t = tolU(e);
  const s1: StatutVerification = a === null ? "parse_error" : ecart(a, e.u1.v, e.periodeU) <= t ? "correct" : "not_equivalent";
  // u₂ jugé avec u₁ : même tour (u₂ − u₁ = longueur de l'arc).
  let s2: StatutVerification = b === null ? "parse_error" : ecart(b, e.u2.v, e.periodeU) <= t ? "correct" : "not_equivalent";
  if (s2 === "correct" && (a === null || Math.abs(b! - a - (e.u2.v - e.u1.v)) > 2 * t)) s2 = "not_equivalent";
  return [s1, s2];
}

function statutsRetour(e: E, v: string[]): StatutVerification[] {
  const [a, b, T] = [0, 1, 2].map((i) => lireNombre56(v[i] ?? ""));
  const t = tolX(e);
  const s3: StatutVerification = T === null ? "parse_error" : Math.abs(T - e.T) <= 1e-9 ? "correct" : "not_equivalent";
  const s1: StatutVerification = a === null ? "parse_error" : ecart(a, e.x1.v, e.T) <= t ? "correct" : "not_equivalent";
  let s2: StatutVerification = b === null ? "parse_error" : ecart(b, e.x2.v, e.T) <= t ? "correct" : "not_equivalent";
  if (s2 === "correct" && (a === null || Math.abs(b! - a - (e.x2.v - e.x1.v)) > 2 * t)) s2 = "not_equivalent";
  return [s1, s2, s3];
}

export function diagnostiquer(e: E, p: P, v: string[]): StatutVerification[] {
  switch (p) {
    case "cas":
      return [v[0] === e.cas ? "correct" : "not_equivalent"];
    case "crochets":
      return [v[0] === `${e.gaucheFerme ? "f" : "o"}${e.droiteFerme ? "f" : "o"}` ? "correct" : "not_equivalent"];
    case "arc":
      return statutsArc(e, v);
    case "retour":
      return statutsRetour(e, v);
    case "point": {
      const a = lireNombre56(v[0] ?? "");
      return [a === null ? "parse_error" : ecart(a, e.u0.v, 2 * Math.PI) <= 1e-9 ? "correct" : "not_equivalent"];
    }
    case "solutions":
      return [statutSeries(v[0] ?? "", [{ c: e.serieX.c, p: e.serieX.p }], TOL_EXACTE)];
  }
}

const MSG_APPROCHEE = `C'est une valeur approchée : ici, on demande la valeur exacte (par exemple 5π/6).${FIN}`;

export function approchee(e: E, p: P, v: string[]): string | null {
  const proches = (vals: number[], per: number, idx: number[]) =>
    idx.some((i) => {
      if (!estEcritureDecimale(v[i] ?? "")) return false;
      const x = lireNombre56(v[i]);
      return x !== null && ecart(x, vals[i], per) > 1e-9 && ecart(x, vals[i], per) < 0.02;
    });
  if (p === "arc" && proches([e.u1.v, e.u2.v], e.periodeU, e.exact ? [0, 1] : [0, 1].filter((i) => !(i === 0 ? e.u1 : e.u2).l.includes("{,}")))) return MSG_APPROCHEE;
  if (p === "retour" && (proches([e.x1.v, e.x2.v, e.T], 1e9, [2]) || (e.exact && proches([e.x1.v, e.x2.v], e.T, [0, 1])))) return MSG_APPROCHEE;
  if (p === "point" && proches([e.u0.v], 2 * Math.PI, [0])) return MSG_APPROCHEE;
  if (p === "solutions" && seriesApprochees(v[0] ?? "", [{ c: e.serieX.c, p: e.serieX.p }])) return MSG_APPROCHEE;
  return null;
}

export function piege(e: E, p: P, v: string[]): Frag[] | null {
  if (diagnostiquer(e, p, v).every((s) => s === "correct")) return null;
  switch (p) {
    case "cas":
      if (v[0] === "arc" && e.cas !== "arc") return [tx("Un sinus ou un cosinus est toujours compris entre −1 et 1 : compare "), lx(e.aL), tx(" à ces bornes.")];
      if (v[0] === "tout" || v[0] === "aucun") return e.fn === "tan" ? [tx("La tangente prend toutes les valeurs réelles : il y a des solutions, mais pas toutes.")] : [tx("Ici, la valeur visée est accessible : relis le sens de l'inégalité et compare-la à −1 et à 1.")];
      if (v[0] === "point") return [tx("Un seul point ne convient que si l'inégalité n'est possible qu'avec l'égalité "), lx("\\sin u=\\pm 1"), tx(" ou "), lx("\\cos u=\\pm 1"), tx(".")];
      return null;
    case "crochets":
      return e.fn === "tan"
        ? [tx("En "), lx("\\dfrac{\\pi}{2}+k\\pi"), tx(", la tangente n'existe pas : ce côté reste ouvert ; l'autre suit l'inégalité (large : fermé).")]
        : [tx(e.symbole === "<" || e.symbole === ">" ? "L'inégalité est stricte : les extrémités ne sont pas des solutions." : "L'inégalité est large : les extrémités sont des solutions.")];
    case "arc": {
      const a = lireNombre56(v[0] ?? "");
      const b = lireNombre56(v[1] ?? "");
      if (a === null || b === null) return null;
      const t = e.exact ? 1e-6 : 0.0151;
      if (ecart(a, e.u2.v, e.periodeU) <= t && ecart(b, e.u1.v, e.periodeU) <= t) return [tx("Ces extrémités délimitent l'arc des points qui ne conviennent pas. Relis le sens de l'inégalité.")];
      if (b < a) return [tx("On parcourt l'arc dans le sens trigonométrique : "), lx("u_2"), tx(" doit être plus grand que "), lx("u_1"), tx(". Ajoute "), lx(e.periodeUL), tx(" à "), lx("u_2"), tx(" si besoin.")];
      if (ecart(a, e.u1.v, e.periodeU) <= t && b - a > e.u2.v - e.u1.v + t) return [tx("L'arc fait plus d'un tour : choisis "), lx("u_2"), tx(" moins de "), lx(e.periodeUL), tx(" après "), lx("u_1"), tx(".")];
      if (e.fn === "sin" && (ecart(a, -e.u1.v, 2 * Math.PI) <= t || ecart(b, -e.u2.v, 2 * Math.PI) <= t)) return [tx("Les deux points de sinus "), lx(e.aL), tx(" sont symétriques par rapport à l'axe vertical : "), lx("\\alpha"), tx(" et "), lx("\\pi-\\alpha"), tx(".")];
      if (e.fn === "cos" && (ecart(a, Math.PI - e.u2.v, 2 * Math.PI) <= t || ecart(b, Math.PI - e.u1.v, 2 * Math.PI) <= t)) return [tx("Les deux points de cosinus "), lx(e.aL), tx(" sont symétriques par rapport à l'axe horizontal : "), lx("\\beta"), tx(" et "), lx("-\\beta"), tx(".")];
      if (e.fn === "tan") return [tx("Sur l'axe des tangentes, place la graduation "), lx(e.aL), tx(", puis repère les deux extrémités de l'arc solution (l'une est "), lx("\\pm\\dfrac{\\pi}{2}"), tx(").")];
      return [tx("Trace la droite "), lx(e.fn === "cos" ? `x=${e.aL}` : `y=${e.aL}`), tx(" et repère les deux extrémités de l'arc solution.")];
    }
    case "retour": {
      const [a, , T] = [0, 1, 2].map((i) => lireNombre56(v[i] ?? ""));
      if (T !== null && Math.abs(T - e.periodeU) < 1e-6 && e.m !== 1) return [tx("La période se divise aussi par le coefficient de x : "), lx(`T=\\dfrac{${e.periodeUL}}{${e.m}}`), tx(".")];
      const pv = mixteV(e.p);
      if (a !== null && ecart(a, e.u1.v / e.m - pv, e.T) <= 1e-6 && Math.abs(pv) > 1e-9) return [tx("On retranche le déphasage avant de diviser par le coefficient de x.")];
      if (a !== null && ecart(a, (e.u1.v + pv) / e.m, e.T) <= 1e-6 && Math.abs(pv) > 1e-9) return [tx("Attention au signe : pour isoler x, on fait passer le déphasage de l'autre côté avec le signe contraire.")];
      return null;
    }
    case "point":
      return [tx(e.fn === "sin" ? "Le sinus est l'ordonnée du point : il vaut 1 en haut du cercle, −1 en bas." : "Le cosinus est l'abscisse du point : il vaut 1 à droite du cercle, −1 à gauche.")];
    case "solutions": {
      const brut = v[0] ?? "";
      if (brut === AUCUNE) return [tx("Il y a un point du cercle qui convient : l'équation a des solutions.")];
      const l = lireSeries(brut);
      if (l === null || l === "nonSerie") return null;
      if (memesReunionsTol(l, [{ c: e.serieX.c, p: 2 * Math.PI }], 1e-6) && e.m !== 1) return [tx("La période se divise aussi par le coefficient de x.")];
      return [tx("Écris "), lx(`${e.argL}=${e.u0.l}+2k\\pi`), tx(", puis isole x.")];
    }
  }
}
