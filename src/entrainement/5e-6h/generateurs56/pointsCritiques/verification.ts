import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { decimalApproche, lireFonction, lireListeD, memeEnsemble, memesValeurs, proche } from "../communDerivees56";
import type { ExercicePoints } from "./index";
import { fp } from "./index";
import type { PhasePoints } from "./format";
import { NATURE_T } from "./format";

/**
 * Vérification de `56gen105`. f′ et f″ comparées en six à huit points du domaine (hors des réels critiques) ; réels
 * critiques et abscisses d'inflexion : ensembles exacts (ordre libre, fraction et √ acceptées ; décimal approché d'une
 * valeur irrationnelle refusé SANS tentative) ; nature : un bouton par réel. Illisible → `parse_error`, sans tentative.
 */

type E = ExercicePoints;
type P = PhasePoints;

export function diagnostiquer(e: E, p: P, v: string[]): StatutVerification[] {
  if (p === "nature") return e.points.map((pc, i) => (v[i] === pc.nature ? "correct" : "not_equivalent"));
  if (p === "deriveeF" || p === "deriveeSeconde") {
    const f = lireFonction(v[0] ?? "");
    if (f === null) return ["parse_error"];
    if (f === "autre") return ["not_equivalent"];
    const cible = p === "deriveeF" ? (x: number) => fp(e, x) : e.fsec;
    return [memesValeurs(f, cible, e.echantillon, 5) ? "correct" : "not_equivalent"];
  }
  const vals = lireListeD(v[0] ?? "");
  if (vals === null) return ["parse_error"];
  const att = (p === "critiques" ? e.points : e.inflexions).map((x) => x.v);
  return [memeEnsemble(vals, att) ? "correct" : "not_equivalent"];
}

export function approchee(e: E, p: P, v: string[]): string | null {
  if (p !== "critiques" && p !== "inflexions") return null;
  const att = (p === "critiques" ? e.points : e.inflexions).map((x) => x.v);
  return decimalApproche((v[0] ?? "").split(";"), att) ? "C'est une valeur approchée : on demande la valeur exacte (une fraction comme −4/3, ou une racine comme 2√3). Cette saisie ne compte pas comme une tentative." : null;
}

export function piege(e: E, p: P, v: string[]): Frag[] | null {
  const d = diagnostiquer(e, p, v);
  if (d.every((s) => s === "correct")) return null;
  if (p === "deriveeF" || p === "deriveeSeconde") {
    const f = lireFonction(v[0] ?? "");
    if (typeof f === "function" && p === "deriveeSeconde" && memesValeurs(f, (x) => fp(e, x), e.echantillon, 4)) return [tx("C'est "), lx("f'(x)"), tx(" : il faut encore la dériver une fois.")];
    return null;
  }
  if (p === "nature") {
    const i = e.points.findIndex((pc, k) => v[k] !== pc.nature);
    const pc = e.points[i];
    const choisi = v[i];
    if (pc.nature === "inflexionH" && (choisi === "max" || choisi === "min")) return [lx(`f'(${pc.l})=0`), tx(" ne suffit pas : regarde si "), lx("f'"), tx(" change de signe en "), lx(pc.l), tx(".")];
    if ((pc.nature === "max" || pc.nature === "min") && choisi === "inflexionH") return [tx("Ici, "), lx("f'"), tx(" change de signe en "), lx(pc.l), tx(" : c'est un extremum.")];
    if ((pc.nature === "max" && choisi === "min") || (pc.nature === "min" && choisi === "max")) return [tx("Revois le sens : "), lx("f'"), tx(" passe de + à − pour un maximum, de − à + pour un minimum.")];
    if (pc.nature === "verticale") return [tx("En "), lx(pc.l), tx(", le taux d'accroissement tend vers le même infini des deux côtés.")];
    if (pc.nature === "rebroussement") return [tx("En "), lx(pc.l), tx(", les pentes deviennent infinies, mais de signes contraires à gauche et à droite.")];
    if (pc.nature === "anguleux") return [tx("En "), lx(pc.l), tx(", les pentes à gauche et à droite sont finies et différentes.")];
    return [tx(`Relis la définition : ${NATURE_T[pc.nature]}.`)];
  }
  const vals = lireListeD(v[0] ?? "");
  if (vals === null) return null;
  if (p === "critiques") {
    for (const pg of e.pieges) if (vals.some((x) => proche(x, pg.v))) return pg.raison === "horsDomaine" ? [lx(pg.l), tx(" n'est pas dans le domaine de "), lx("f"), tx(" : ce n'est pas un réel critique.")] : [lx(pg.l), tx(" est une borne du domaine, pas un réel intérieur.")];
    if (e.points.some((pc) => !pc.nul && !vals.some((x) => proche(x, pc.v)))) return [tx("N'oublie pas les réels où "), lx("f'"), tx(" n'existe pas (dénominateur nul, à l'intérieur du domaine).")];
    if (vals.length === 0) return [tx("Cherche les zéros du numérateur de "), lx("f'"), tx(".")];
    return [tx("Vérifie chaque valeur : "), lx("f'"), tx(" doit s'y annuler ou ne pas y exister.")];
  }
  if (e.gabarit === "quartiqueAucun" && vals.length > 0) return [lx("f''"), tx(" s'annule, mais elle ne change pas de signe (c'est un carré) : pas de point d'inflexion.")];
  if (vals.length === 0 && e.inflexions.length > 0) return [lx("f''"), tx(" change de signe : cherche ses zéros.")];
  if (vals.length < e.inflexions.length) return [tx("Il manque au moins un point d'inflexion.")];
  return [tx("Vérifie que "), lx("f''"), tx(" change bien de signe en chacune de tes valeurs.")];
}
