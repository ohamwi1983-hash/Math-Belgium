import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lireFonction, memesValeurs, varX } from "../communDerivees56";
import type { ExerciceComposee } from "./index";
import { fonctionsDe } from "./index";
import type { PhaseComposee } from "./format";

/**
 * Vérification de `56gen103`. Toute expression est comparée en six à huit points du domaine (toute écriture équivalente
 * est juste) ; cibles calculées par les nombres duaux. Décomposition : juste dès que g(u(x)) = f(x) avec u et g non
 * triviales (u ≠ x, g ≠ u) — une autre décomposition valable est acceptée (les écrans suivants rappellent celle du
 * cours). Illisible → `parse_error`, sans tentative ; une lettre x dans g(u) (ou u dans u(x)) est une réponse fausse ciblée.
 */

type E = ExerciceComposee;
type P = PhaseComposee;

/** Valeurs de u pour comparer g et g′ : les u(x) aux points du domaine. */
const pointsU = (e: E) => e.points.map((x) => fonctionsDe(e).u(varX(x)).v);

const cibleU = (e: E) => (x: number) => fonctionsDe(e).u(varX(x)).v;
const cibleUp = (e: E) => (x: number) => fonctionsDe(e).u(varX(x)).d;
const cibleG = (e: E) => (u: number) => fonctionsDe(e).g(varX(u)).v;
const cibleGp = (e: E) => (u: number) => fonctionsDe(e).g(varX(u)).d;
const cibleF = (e: E) => (x: number) => fonctionsDe(e).f(varX(x)).v;
const cibleFp = (e: E) => (x: number) => fonctionsDe(e).f(varX(x)).d;

function decompositionValable(e: E, uS: (x: number) => number, gS: (u: number) => number): boolean {
  const comp = (x: number) => gS(uS(x));
  if (!memesValeurs(comp, cibleF(e), e.points, 5)) return false;
  const uTriviale = e.points.every((x) => Math.abs(uS(x) - x) < 1e-9);
  const pts = e.points.map((x) => uS(x));
  const gTriviale = pts.every((u) => Math.abs(gS(u) - u) < 1e-9 * Math.max(1, Math.abs(u)));
  return !uTriviale && !gTriviale;
}

export function diagnostiquer(e: E, p: P, v: string[]): StatutVerification[] {
  if (p === "decomposer") {
    const uS = lireFonction(v[0] ?? "", "x");
    const gS = lireFonction(v[1] ?? "", "u");
    const s: StatutVerification[] = [uS === null ? "parse_error" : "not_equivalent", gS === null ? "parse_error" : "not_equivalent"];
    if (s.includes("parse_error")) return s;
    if (typeof uS === "function" && typeof gS === "function" && decompositionValable(e, uS, gS)) return ["correct", "correct"];
    return [typeof uS === "function" && memesValeurs(uS, cibleU(e), e.points, 5) ? "correct" : "not_equivalent", typeof gS === "function" && memesValeurs(gS, cibleG(e), pointsU(e), 5) ? "correct" : "not_equivalent"];
  }
  const variable = p === "deriveeG" ? "u" : "x";
  const f = lireFonction(v[0] ?? "", variable);
  if (f === null) return ["parse_error"];
  if (f === "autre") return ["not_equivalent"];
  if (p === "deriveeU") return [memesValeurs(f, cibleUp(e), e.points, 5) ? "correct" : "not_equivalent"];
  if (p === "deriveeG") return [memesValeurs(f, cibleGp(e), pointsU(e), 5) ? "correct" : "not_equivalent"];
  return [memesValeurs(f, cibleFp(e), e.points, 5) ? "correct" : "not_equivalent"];
}

export function piege(e: E, p: P, v: string[]): Frag[] | null {
  const d = diagnostiquer(e, p, v);
  if (d.every((s) => s === "correct")) return null;
  if (p === "decomposer") {
    const uS = lireFonction(v[0] ?? "", "x");
    const gS = lireFonction(v[1] ?? "", "u");
    if (gS === "autre") return [tx("Écris "), lx("g"), tx(" avec la lettre "), lx("u"), tx(" : c'est la fonction qui reçoit "), lx("u(x)"), tx(".")];
    if (uS === "autre") return [tx("Écris "), lx("u(x)"), tx(" avec la lettre "), lx("x"), tx(".")];
    if (typeof uS === "function" && typeof gS === "function" && memesValeurs((x) => uS(x), (x) => cibleG(e)(x), e.points, 4)) return [tx("Tu as échangé les deux fonctions : la fonction intérieure "), lx("u"), tx(" est celle que l'on calcule en premier.")];
    if (typeof uS === "function" && e.points.every((x) => Math.abs(uS(x) - x) < 1e-9)) return [tx("Avec "), lx("u(x)=x"), tx(", rien n'est décomposé : cherche ce qui est à l'intérieur.")];
    return [tx("Vérifie : en remplaçant "), lx("u"), tx(" par "), lx("u(x)"), tx(" dans "), lx("g(u)"), tx(", retrouves-tu "), lx("f(x)"), tx(" ?")];
  }
  const variable = p === "deriveeG" ? "u" : "x";
  const f = lireFonction(v[0] ?? "", variable);
  if (f === "autre") return p === "deriveeG" ? [tx("Écris "), lx("g'(u)"), tx(" avec la lettre "), lx("u"), tx(" : on remplacera "), lx("u"), tx(" par "), lx("u(x)"), tx(" à l'écran suivant.")] : [tx("Écris ta réponse avec la lettre "), lx("x"), tx(" : remplace "), lx("u"), tx(" par "), lx(e.uL), tx(".")];
  if (typeof f !== "function") return null;
  const { u, g } = fonctionsDe(e);
  if (p === "deriveeU") {
    if (memesValeurs(f, (x) => -cibleUp(e)(x), e.points, 4)) return [tx("Attention au signe : "), lx("(\\cos x)'=-\\sin x"), tx(".")];
    if (e.gabarit === "T-sin2" || e.gabarit === "T-cos3" || e.gabarit === "M-cbrtSin") return [tx("Ici, "), lx("u"), tx(" contient une fonction trigonométrique d'un argument : n'oublie pas de multiplier par la dérivée de cet argument.")];
    return null;
  }
  if (p === "deriveeG") {
    const pts = pointsU(e);
    if (memesValeurs(f, (t) => -cibleGp(e)(t), pts, 4)) return [tx("Attention au signe : "), lx("(\\cos u)'=-\\sin u"), tx(".")];
    if (e.exterieure === "racine" && memesValeurs(f, (t) => 2 * cibleGp(e)(t), pts, 4)) return [tx("Il manque le 2 : "), lx("\\left(\\sqrt{u}\\right)'=\\dfrac{1}{2\\sqrt{u}}"), tx(".")];
    return [tx("Relis la dérivée usuelle de "), lx(e.gL), tx(" (avec la lettre "), lx("u"), tx(").")];
  }
  // f′(x)
  if (memesValeurs(f, (x) => g(varX(u(varX(x)).v)).d, e.points, 4)) return [tx("Il manque le facteur "), lx(`u'(x)=${e.upL}`), tx(" : dans la règle de la chaîne, on multiplie toujours par la dérivée de la fonction intérieure.")];
  if (memesValeurs(f, (x) => g(varX(x)).d * u(varX(x)).d, e.points, 4)) return [tx("Dans "), lx("g'"), tx(", remplace "), lx("u"), tx(" par "), lx("u(x)"), tx(", pas par "), lx("x"), tx(" : on calcule "), lx("g'\\big(u(x)\\big)"), tx(".")];
  if (memesValeurs(f, (x) => -cibleFp(e)(x), e.points, 4)) return [tx("Attention au signe : vérifie la dérivée du cosinus et les signes des facteurs.")];
  return null;
}
