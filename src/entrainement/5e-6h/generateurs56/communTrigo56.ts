import type { StatutVerification } from "../../5e-4h/moteur/statutVerification";
import { lireNombre56, nettoyer56 } from "../commun56/lecture56";

/**
 * Outils communs des variantes AJOUTÉES aux copies 56gen29–56gen37 (5e (6h), « Fonctions trigonométriques »,
 * chantier D1). Lecture des saisies : celle de `commun56/lecture56.ts` (virgule, « − », fractions, √, π, préfixe
 * « x = », unité finale), plus les unités de ce chapitre (rad, °, Hz, ms, s, V, m², ares) ; jamais de blocage de
 * frappe, `null` = illisible (refusé sans tentative).
 */

const UNITES_TRIGO = /\s*(radians?|rad|degrés?|°|hz|hertz|ms|s|v|volts?|m²|m2|cm²|cm2|ares?|cm|m)\s*$/i;

export function lireT56(texte: string): number | null {
  const t = texte.trim().replace(UNITES_TRIGO, "");
  return lireNombre56(t);
}

/** Juste si |v − cible| ≤ tol (absolu) ; tol = 1e-9 relatif par défaut (valeur exacte). */
export function statutT56(texte: string, cible: number, tol?: number): StatutVerification {
  const v = lireT56(texte);
  if (v === null) return "parse_error";
  const marge = tol ?? 1e-9 * Math.max(1, Math.abs(cible));
  return Math.abs(v - cible) <= marge + 1e-12 ? "correct" : "not_equivalent";
}

/** Saisie faite seulement de chiffres (décimale) : utile pour refuser SANS tentative une valeur approchée
 * quand la forme exacte (en π, en √) est demandée. */
export function estDecimaleSeule(texte: string): boolean {
  const t = nettoyer56(texte.trim().replace(UNITES_TRIGO, ""));
  return /^[-+]?\d+([.,]\d+)?$/.test(t);
}

/** Tolérance d'un résultat arrondi à `dec` décimales, qui peut venir de valeurs intermédiaires arrondies :
 * une unité du dernier rang demandé, ou 0,2 % de la valeur si c'est plus large. */
export function tolArrondi(x: number, dec: number): number {
  return Math.max(Math.pow(10, -dec), 0.002 * Math.abs(x));
}

/** Tolérance d'un résultat calculé DIRECTEMENT depuis les données et arrondi à `dec` décimales : un peu plus
 * d'une unité du dernier rang (arrondi ou troncature acceptés). */
export function tolDirect(dec: number): number {
  return 1.1 * Math.pow(10, -dec);
}

export function choisir56<T>(t: readonly T[]): T {
  return t[Math.floor(Math.random() * t.length)];
}

export function melange56(n: number): number[] {
  const t = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [t[i], t[j]] = [t[j], t[i]];
  }
  return t;
}

export const RAD56 = Math.PI / 180;
