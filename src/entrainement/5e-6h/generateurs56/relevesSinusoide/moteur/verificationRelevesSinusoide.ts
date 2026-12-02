// Copie 5e (6h) de `5e-4h/moteur5e/verificationRelevesSinusoide.ts` (56gen41 ← 5gen57, chantier D2 du 02/12/2026) — copiée pour que les deux années puissent diverger.
import type { ExerciceRelevesSinusoide } from "../core/relevesSinusoide";
import type { StatutVerification } from "../../../../5e-4h/moteur/statutVerification";
import type { Frag } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import type { PhaseReleves } from "../ui/formatRelevesSinusoide";
import { angleProche, lireValeur, statutAngle, statutProche, valeurProche } from "../../../../5e-4h/moteur5e/lectureValeurTrigo";

/**
 * Vérification de `56gen41`. Extrêmes à la demi-unité du tableau (Juneau : au centième d'heure) ; A, b à ±0,006 ;
 * ω à 0,1 % près (2π/T exact ou arrondi à quatre décimales) ; φ à 2π près, à ±(0,01 + 0,0002·t_max) (erreur
 * d'un ω arrondi multipliée par t_max) ; prévision et écart : tolérance PROPAGÉE (φ arrondi au centième, ω à
 * 0,05 % près) plus la demi-unité de l'arrondi demandé.
 */

type E = ExerciceRelevesSinusoide;

export const tolPhi = (e: E) => 0.01 + 0.0002 * e.tMax;

/** Écart maximal de la valeur du modèle en t quand φ est arrondi au centième et ω à 0,05 % près. */
function ecartPropage(e: E, t: number): number {
  const f = (phi: number, w: number) => e.A * Math.sin(w * t + phi) + e.b;
  const exact = f(e.phi, e.omega);
  let ecart = 0;
  for (const dp of [-0.006, 0.006]) for (const dw of [-0.0005, 0.0005]) ecart = Math.max(ecart, Math.abs(f(e.phi + dp, e.omega * (1 + dw)) - exact));
  return ecart;
}

export function tolPrevision(e: E): number {
  return 0.5 * 10 ** -e.decimalesPrev + ecartPropage(e, e.tPrev) + 1e-6;
}

export function tolEcart(e: E): number {
  return 0.005 + ecartPropage(e, e.ecart!.t) + 1e-6;
}

export function diagnostiquer(e: E, phase: PhaseReleves, v: string[]): StatutVerification[] {
  const demi = 0.5 * 10 ** -e.decimales + 1e-9;
  switch (phase) {
    case "lecture":
      return [statutProche(v[0], e.max, demi), statutProche(v[1], e.min, demi), statutProche(v[2], e.T, e.variante === "jour" || e.variante === "juneau" ? 0.5 : 0.01)];
    case "parametres":
      return [statutProche(v[0], e.A, 0.006), statutProche(v[1], e.b, 0.006), statutProche(v[2], e.omega, 0.001 * e.omega + 1e-6)];
    case "phase":
      if (e.variante === "temp24h") return [statutProche(v[0], e.tMax, 0.01), statutAngle(v[1], e.phi, tolPhi(e))];
      return [statutAngle(v[0], e.phi, tolPhi(e))];
    case "prevision":
      return [statutProche(v[0], e.prevision, tolPrevision(e))];
    case "ecart":
      return [statutProche(v[0], e.ecart!.ecart, tolEcart(e))];
  }
}

export function piege(e: E, phase: PhaseReleves, v: string[]): Frag[] | null {
  const p = (s: string, c: number, t: number) => valeurProche(s, c, t);
  switch (phase) {
    case "lecture":
      if (p(v[2], e.T / 2, 0.01)) return [tx(e.variante === "maree12" ? "C'est la durée de la marée montante : une demi-période seulement. La période est le double." : `C'est une demi-période : la période sépare deux maximums${e.variante === "maree" ? " (deux pleines mers)" : ""}, pas un maximum et un minimum.`)];
      if (p(v[0], e.min, 0.001) && p(v[1], e.max, 0.001)) return [tx("Tu as inversé le maximum et le minimum.")];
      if (e.variante === "juneau" && (p(v[0], 18.165, 0.011) || p(v[1], 6.225, 0.011))) return [tx("Une heure compte 60 minutes : 16 min font "), lx("\\dfrac{16}{60}"), tx(" h, pas 0,16 h.")];
      return null;
    case "parametres": {
      const msg: Frag[] = [];
      if (p(v[0], e.max - e.min, 0.006)) msg.push(tx("L'amplitude est la moitié de l'écart entre le maximum et le minimum. "));
      if (p(v[1], (e.max - e.min) / 2, 0.006) && Math.abs(e.A - e.b) > 0.01) msg.push(tx("b est la moyenne du maximum et du minimum. "));
      if (p(v[2], e.T / (2 * Math.PI), 0.001)) msg.push(tx("La pulsation est "), lx("\\omega=\\dfrac{2\\pi}{T}"), tx(", pas l'inverse. "));
      else if (p(v[2], 360 / e.T, 0.01)) msg.push(tx("La pulsation s'exprime en radians : "), lx("\\omega=\\dfrac{2\\pi}{T}"), tx(". "));
      return msg.length ? msg : null;
    }
    case "phase": {
      const tol = tolPhi(e);
      if (e.variante === "temp24h") {
        const tm = lireValeur(v[0]);
        if (tm !== null && Math.abs(tm - e.tMax) > 0.01) {
          const i = e.indice24h!;
          if (i.type === "min" && Math.abs(tm - (i.h + 6)) < 0.01) return [tx("Du minimum au maximum, il y a une demi-période : 12 h, pas 6 h.")];
          if (i.type !== "min" && Math.abs(tm - i.h) < 0.01) return [tx("À cette heure, la température vaut la moyenne b : le maximum vient un quart de période plus tard.")];
          if (i.type === "deuxMoyennes" && Math.abs(tm - (i.h + 18)) < 0.01) return [tx("Le maximum est atteint l'après-midi : la courbe monte à "), lx(`${i.h}`), tx(" h.")];
          return null;
        }
      }
      const s = e.variante === "temp24h" ? v[1] : v[0];
      if (angleProche(s, -e.phi, tol)) return [tx("Vérifie le signe : "), lx("\\varphi=\\dfrac{\\pi}{2}-\\omega\\, t_{\\max}"), tx(".")];
      if (angleProche(s, -e.omega * e.tMax, tol)) return [tx("Au maximum, l'argument vaut "), lx("\\dfrac{\\pi}{2}"), tx(", pas 0.")];
      if (angleProche(s, Math.PI / 2 - e.tMax, tol)) return [tx("Multiplie "), lx("t_{\\max}"), tx(" par la pulsation "), lx("\\omega"), tx(".")];
      return null;
    }
    case "prevision": {
      const x = lireValeur(v[0]);
      if (x === null) return null;
      const deg = e.A * Math.sin(((e.omega * e.tPrev + e.phi) * Math.PI) / 180) + e.b;
      if (Math.abs(x - deg) < 0.02 && Math.abs(deg - e.prevision) > 0.05) return [tx("Ta calculatrice est en mode degré : l'argument est en radians.")];
      if (x > e.max + 0.01 || x < e.min - 0.01) return [tx("Une valeur du modèle reste toujours entre le minimum et le maximum.")];
      return null;
    }
    case "ecart": {
      const x = lireValeur(v[0]);
      if (x === null) return null;
      const g = e.ecart!;
      const tol = tolEcart(e);
      if (Math.abs(x + g.ecart) < tol && Math.abs(g.ecart) > 0.02) return [tx("Vérifie l'ordre de la soustraction : valeur du tableau moins valeur du modèle.")];
      if (Math.abs(x - g.modele) < tol + 0.005) return [tx("C'est la valeur du modèle ; il reste à la retrancher de la valeur du tableau.")];
      return null;
    }
  }
}
