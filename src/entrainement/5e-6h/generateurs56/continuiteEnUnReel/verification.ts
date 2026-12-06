import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { approcheeValeur, lireValeurLimite, memeValeur, PAS_DE_LIMITE, statutValeur } from "../communLimitesCalcul/outils";
import { piegeConclusion } from "../communContinuite";
import type { ExerciceContinuite } from "./index";
import type { PhaseContinuite } from "./format";
import { aL } from "./format";

/**
 * Vérification de `56gen75`. Image : nombre exact ou « n'existe pas » (bouton) ; limites : nombre exact, ±∞ (boutons)
 * ou « pas de limite » (bouton) ; conclusion : choix fermé. Illisible → `parse_error`, sans tentative.
 */

type E = ExerciceContinuite;
type P = PhaseContinuite;

export function diagnostiquer(e: E, p: P, v: string[]): StatutVerification[] {
  if (p === "conclusion") return [v[0] === e.verdict ? "correct" : "not_equivalent"];
  if (p === "image") return [statutValeur(v[0] ?? "", e.image ?? PAS_DE_LIMITE)];
  return [statutValeur(v[0] ?? "", e.gauche), statutValeur(v[1] ?? "", e.droite)];
}

export function approchee(e: E, p: P, v: string[]): string | null {
  const att = p === "image" ? (e.image ? [e.image] : []) : p === "limites" ? [e.gauche, e.droite] : [];
  if (!att.some((a, i) => approcheeValeur(v[i] ?? "", a))) return null;
  return "C'est une valeur approchée : on demande la valeur exacte (une fraction comme 2/3). Cette saisie ne compte pas comme une tentative.";
}

const lu = (s: string | undefined) => lireValeurLimite(s ?? "");

export function piege(e: E, p: P, v: string[]): Frag[] | null {
  const d = diagnostiquer(e, p, v);
  if (d.every((s) => s === "correct")) return null;
  if (p === "conclusion") return piegeConclusion(v[0] ?? "", e.verdict, aL(e));
  if (p === "image") {
    const x = lu(v[0]);
    if (x === null) return null;
    if (e.image && Number.isNaN(x)) return [tx("La définition donne une valeur pour "), lx(`x=${aL(e)}`), tx(" : cherche la bonne ligne.")];
    if (!e.image) return [tx("Remplace "), lx("x"), tx(" par "), lx(aL(e)), tx(" : le dénominateur vaut 0, et on ne divise jamais par 0.")];
    if (e.ferme === "gauche" || e.ferme === "droite") {
      const autre = e.ferme === "gauche" ? e.droite : e.gauche;
      if (memeValeur(x, autre.v) && !memeValeur(autre.v, e.image.v)) return [tx("Tu as utilisé la mauvaise ligne : regarde où est le signe « = » ("), lx("\\leqslant"), tx(" ou "), lx("\\geqslant"), tx(").")];
    }
    if (e.ferme === "point" && Number.isFinite(e.gauche.v) && memeValeur(x, e.gauche.v)) return [tx("C'est la limite en "), lx(aL(e)), tx(". L'image se lit sur la ligne « si "), lx(`x=${aL(e)}`), tx(" ».")];
    return null;
  }
  const g = lu(v[0]);
  const dr = lu(v[1]);
  if (g === null || dr === null) return null;
  if (e.ferme === "point" && e.image && !memeValeur(e.image.v, e.gauche.v) && (memeValeur(g, e.image.v) || memeValeur(dr, e.image.v)))
    return [tx("Tu as donné "), lx(`f(${aL(e)})`), tx(". La limite regarde les valeurs de "), lx("f(x)"), tx(" pour "), lx("x"), tx(" proche de "), lx(aL(e)), tx(", mais différent de "), lx(aL(e)), tx(".")];
  if (memeValeur(g, e.droite.v) && memeValeur(dr, e.gauche.v) && !memeValeur(e.gauche.v, e.droite.v)) return [tx("Tu as échangé la gauche et la droite.")];
  if (e.famille === "sin1x" && (!Number.isNaN(g) || !Number.isNaN(dr))) return [tx("Les valeurs de "), lx("f(x)"), tx(" ne se rapprochent d'aucun nombre : elles prennent toutes les valeurs de −1 à 1 tout près de 0.")];
  if ((e.famille === "inverse" || e.famille === "carre") && (Number.isFinite(g) || Number.isFinite(dr))) return [tx("Le dénominateur tend vers 0 et le numérateur non : la limite est infinie.")];
  if (e.famille === "inverse" && g === dr) return [tx("Le dénominateur change de signe en "), lx(aL(e)), tx(" : les deux limites sont de signes opposés.")];
  if (e.famille === "sinus" && (memeValeur(g, 1) || memeValeur(dr, 1)) && !memeValeur(e.gauche.v, 1)) return [tx("Attention : il faut le même nombre en haut (dans le sinus) et en bas pour avoir une limite égale à 1.")];
  if (e.famille === "quotient" && (Number.isNaN(g) || !Number.isFinite(g))) return [tx("Forme 0 ⁄ 0 : ce n'est pas une limite infinie. Simplifie d'abord la fraction.")];
  return null;
}
