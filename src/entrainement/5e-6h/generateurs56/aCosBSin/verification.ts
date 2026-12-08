import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lireNombre56 } from "../../commun56/lecture56";
import { FIN, approcheeExact, estEcritureDecimale, statutExact } from "../communEquationsTrigo";
import { AUCUNE, TOL_CENTIEME, TOL_EXACTE, lireSeries, memesReunionsTol, seriesApprochees, statutSeries } from "../communEquationsTrigo/series";
import type { ExerciceACB } from "./index";
import { normV } from "./index";
import type { PhaseACB } from "./format";

/**
 * Vérification de `56gen124`. r : valeur exacte (toute écriture équivalente), un décimal proche = « valeur approchée »
 * sans tentative. θ : à 2π près ; exact si remarquable (décimal proche refusé sans tentative), sinon au centième.
 * Équation : choix, une tentative. Solutions : réunion des séries (comme 5gen10), exacte ou au centième.
 */

type E = ExerciceACB;
type P = PhaseACB;

const ecartAngle = (x: number, cible: number) => Math.abs(normV(x - cible));
const tolSeries = (e: E) => (e.exact ? TOL_EXACTE : TOL_CENTIEME);

function statutTheta(e: E, brut: string): StatutVerification {
  const x = lireNombre56(brut ?? "");
  if (x === null) return "parse_error";
  return ecartAngle(x, e.thetaV) <= (e.exact ? 1e-9 : 0.0051) ? "correct" : "not_equivalent";
}

export function diagnostiquer(e: E, p: P, v: string[]): StatutVerification[] {
  switch (p) {
    case "r":
      return [statutExact(v[0], e.rV)];
    case "theta":
      return [statutTheta(e, v[0])];
    case "equation":
      return [v[0] === "juste" ? "correct" : "not_equivalent"];
    case "solutions":
      return [statutSeries(v[0] ?? "", e.series, tolSeries(e))];
  }
}

export function approchee(e: E, p: P, v: string[]): string | null {
  if (p === "r" && approcheeExact(v[0], e.rV)) return `C'est une valeur approchée : on demande la valeur exacte de r (avec une racine si besoin, par exemple √13).${FIN}`;
  if (p === "theta" && e.exact && estEcritureDecimale(v[0])) {
    const x = lireNombre56(v[0]);
    if (x !== null && ecartAngle(x, e.thetaV) > 1e-9 && ecartAngle(x, e.thetaV) < 0.02) return `C'est une valeur approchée : θ est un angle remarquable, donne sa valeur exacte (par exemple π/3).${FIN}`;
  }
  if (p === "theta" && !e.exact) {
    const x = lireNombre56(v[0]);
    if (x !== null && ecartAngle(x, e.thetaV) > 0.0051 && ecartAngle(x, e.thetaV) < 0.06 && /^[-+]?\d+([.,]\d)?$/.test(v[0].trim())) return `Ta valeur est trop arrondie : arrondis θ au centième (deux décimales).${FIN}`;
  }
  if (p === "solutions" && e.exact && seriesApprochees(v[0] ?? "", e.series)) return `C'est une valeur approchée : ici, les solutions s'écrivent avec des valeurs exactes (par exemple π/12 + 2kπ).${FIN}`;
  return null;
}

export function piege(e: E, p: P, v: string[]): Frag[] | null {
  if (diagnostiquer(e, p, v).every((s) => s === "correct")) return null;
  switch (p) {
    case "r": {
      const x = lireNombre56(v[0] ?? "");
      if (x === null) return null;
      if (Math.abs(x - e.r2) < 1e-9) return [tx("Tu as donné "), lx("a^{2}+b^{2}"), tx(" : il manque la racine carrée.")];
      if (Math.abs(x - (Math.abs(e.aV) + Math.abs(e.bV))) < 1e-9) return [lx("r"), tx(" n'est pas la somme des coefficients : c'est l'hypoténuse, "), lx("r=\\sqrt{a^{2}+b^{2}}"), tx(".")];
      return [tx("Élève au carré chaque coefficient (le carré d'un nombre négatif est positif), additionne, puis prends la racine carrée.")];
    }
    case "theta": {
      const x = lireNombre56(v[0] ?? "");
      if (x === null) return null;
      const tol = e.exact ? 1e-6 : 0.0151;
      if (ecartAngle(x, e.thetaV + Math.PI) <= tol) return [lx("\\tan\\theta=\\dfrac{a}{b}"), tx(" ne suffit pas : la calculatrice donne un angle de "), lx("\\left]-\\dfrac{\\pi}{2}\\,;\\dfrac{\\pi}{2}\\right["), tx(". Ici, regarde le signe de "), lx("\\cos\\theta"), tx(" (celui de b) : il faut ajouter ou retirer π.")];
      if (ecartAngle(x, Math.atan2(e.bV, e.aV)) <= tol) return [tx("Tu as échangé a et b : c'est le coefficient de "), lx("\\cos x"), tx(" qui donne "), lx("\\sin\\theta=\\dfrac{a}{r}"), tx(".")];
      if (ecartAngle(x, -e.thetaV) <= tol) return [tx("Attention au signe : "), lx("\\sin\\theta"), tx(" a le signe de a.")];
      return [tx("Cherche l'angle dont le sinus vaut a ⁄ r et le cosinus b ⁄ r (mode Radian).")];
    }
    case "equation":
      if (v[0] === "carre") return [tx("Devant le sinus, c'est "), lx("r=\\sqrt{a^{2}+b^{2}}"), tx(", pas "), lx("a^{2}+b^{2}"), tx(".")];
      if (v[0] === "moins") return [lx("r\\sin x\\cos\\theta+r\\cos x\\sin\\theta=r\\sin(x+\\theta)"), tx(" : c'est une somme, x + θ.")];
      if (v[0] === "cos") return [tx("La formule d'addition utilisée est celle de "), lx("\\sin(x+\\theta)"), tx(", pas celle du cosinus.")];
      return null;
    case "solutions": {
      const brut = v[0] ?? "";
      if (brut === AUCUNE) return [lx("c^{2}\\leqslant a^{2}+b^{2}"), tx(" : "), lx("\\dfrac{c}{r}"), tx(" est entre −1 et 1, l'équation a des solutions.")];
      if (e.aucune) return [lx("c^{2}>a^{2}+b^{2}"), tx(" : "), lx("\\dfrac{c}{r}"), tx(" n'est pas entre −1 et 1, et un sinus ne peut pas valoir ce nombre.")];
      const l = lireSeries(brut);
      if (l === null || l === "nonSerie") return [tx("Écris chaque série sous la forme d'une valeur, puis + et un multiple de k, par exemple π/12 + 2kπ.")];
      const tol = e.exact ? 1e-6 : TOL_CENTIEME;
      if (e.series.length === 2 && e.series.some((s) => memesReunionsTol(l, [s], tol))) return [tx("Il manque une série : "), lx("\\sin X=s"), tx(" donne "), lx("X=\\alpha+2k\\pi"), tx(" et "), lx("X=\\pi-\\alpha+2k\\pi"), tx(".")];
      const sansTheta = e.series.map((s) => ({ c: s.c + e.thetaV, p: s.p }));
      if (memesReunionsTol(l, sansTheta, tol)) return [tx("Ces valeurs sont celles de "), lx("x+\\theta"), tx(" : retranche "), lx("\\theta"), tx(" pour trouver x.")];
      const plusTheta = e.series.map((s) => ({ c: s.c + 2 * e.thetaV, p: s.p }));
      if (memesReunionsTol(l, plusTheta, tol)) return [tx("Pour isoler x, on retranche θ (on ne l'ajoute pas).")];
      if (l.some((s) => Math.abs(s.p - Math.PI) < 1e-6)) return [tx("Les solutions d'une équation en sinus se répètent tous les "), lx("2\\pi"), tx(", pas tous les "), lx("\\pi"), tx(".")];
      return null;
    }
  }
}

