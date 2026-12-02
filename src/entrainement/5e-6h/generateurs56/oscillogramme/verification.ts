import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { ExerciceOscillogramme } from "./index";
import { frequence, omegaSurPi, tMs } from "./index";
import type { PhaseOscillo } from "./format";
import { i0 } from "./format";
import { ecritureDecimale, lireAvecUnite, lireNombreOndes, proche, statutNombre, statutRelatif } from "../communOndes/outilsOndes";

/**
 * Vérification de `56gen50`. Amplitude exacte ; période en secondes à 0,6 % près (saisie en ms : message de
 * conversion, sans tentative) ; fréquence à 0,6 % près ; ω exacte (π tapé) ; φ exact dans ]−π ; π] (à 2π près hors
 * de l'intervalle : « à reprendre ») ; valeur décimale proche de ω ou de φ : « approchée » (sans tentative) ; i(0)
 * exacte (10⁻⁶) ou arrondie au centième.
 */

type E = ExerciceOscillogramme;
const PI = Math.PI;
const REL = 0.006;
const omega = (e: E) => omegaSurPi(e) * PI;
const phiV = (e: E) => (e.phi.n / e.phi.d) * PI;

function statutPeriode(brut: string, e: E): StatutVerification {
  const l = lireAvecUnite(brut);
  if (l.valeur === null) return "parse_error";
  return Math.abs(l.valeur - e.Tms / 1000) <= (e.Tms / 1000) * REL ? "correct" : "not_equivalent";
}

export function diagnostiquer(e: E, phase: PhaseOscillo, v: string[]): StatutVerification[] {
  switch (phase) {
    case "amplitude":
      return [statutNombre(v[0], e.a, 1e-9)];
    case "periode":
      return [statutPeriode(v[0], e), statutRelatif(v[1], frequence(e), REL)];
    case "pulsation":
      return [statutRelatif(v[0], omega(e), 1e-7)];
    case "phase":
      return [statutNombre(v[0], phiV(e), 1e-9)];
    case "valeur0":
      return [statutNombre(v[0], i0(e), ecritureDecimale(v[0]) ? 0.006 : 1e-6)];
  }
}

export function approchee(e: E, phase: PhaseOscillo, v: string[]): string | null {
  if (phase === "periode") {
    const l = lireAvecUnite(v[0]);
    if (l.valeur !== null && (l.unite === "ms" || Math.abs(l.valeur - e.Tms) < 1e-9)) return "La période est demandée en secondes : convertis (1 ms = 0,001 s). Cette saisie ne compte pas comme une tentative.";
    return null;
  }
  if (phase === "pulsation" && ecritureDecimale(v[0]) && proche(v[0], omega(e), omega(e) * 0.01) && !proche(v[0], omega(e), omega(e) * 1e-7))
    return "Donne la valeur exacte de ω, avec π (par exemple 500π), pas une valeur décimale. Cette saisie ne compte pas comme une tentative.";
  if (phase === "phase" && ecritureDecimale(v[0]) && proche(v[0], phiV(e), 0.01) && !proche(v[0], phiV(e), 1e-9))
    return "Donne la valeur exacte de φ, avec π (par exemple −π/4), pas une valeur décimale. Cette saisie ne compte pas comme une tentative.";
  return null;
}

export function aReprendre(e: E, phase: PhaseOscillo, v: string[]): Frag[] | null {
  if (phase !== "phase") return null;
  const x = lireNombreOndes(v[0]);
  if (x === null || Math.abs(x - phiV(e)) < 1e-9) return null;
  const k = (x - phiV(e)) / (2 * PI);
  if (Math.abs(k - Math.round(k)) > 1e-9) return null;
  return [tx("Ton angle est juste à un tour près, mais il n'est pas dans "), lx("\\left]-\\pi\\,;\\pi\\right]"), tx(" : ajoute ou retire "), lx("2\\pi"), tx(".")];
}

export function piege(e: E, phase: PhaseOscillo, v: string[]): Frag[] | null {
  const st = diagnostiquer(e, phase, v);
  if (!st.includes("not_equivalent")) return null;
  switch (phase) {
    case "amplitude": {
      const x = lireNombreOndes(v[0]);
      if (x === null) return null;
      if (Math.abs(x - 2 * e.a) < 1e-9) return [tx("C'est l'écart entre le maximum et le minimum : l'amplitude en est la moitié.")];
      if (e.variante === "oscillogramme" && Math.abs(x - e.a / e.pasY) < 1e-9 && e.pasY !== 1) return [tx("C'est le nombre de divisions : multiplie-le par la sensibilité verticale.")];
      return null;
    }
    case "periode": {
      const x = lireNombreOndes(v[0]);
      const msg: Frag[] = [];
      if (st[0] === "not_equivalent" && x !== null && Math.abs(x - e.Tms / 2000) < 1e-9) msg.push(tx("C'est une demi-période : une période va d'un maximum au maximum suivant. "));
      const y = lireNombreOndes(v[1]);
      if (st[1] === "not_equivalent" && y !== null && Math.abs(y - 1 / e.Tms) < 1e-9) msg.push(tx("Pour des hertz, la période doit être en secondes. "));
      return msg.length ? msg : null;
    }
    case "pulsation": {
      const x = lireNombreOndes(v[0]);
      if (x === null) return null;
      if (Math.abs(x - omega(e) / 2) < 1e-6 * x) return [tx("N'oublie pas le facteur 2 : "), lx("\\omega=\\dfrac{2\\pi}{T}"), tx(".")];
      if (Math.abs(x - omega(e) / 1000) < 1e-6 * x) return [tx("La période doit être en secondes, pas en millisecondes.")];
      if (Math.abs(x - frequence(e)) < 1e-6) return [tx("C'est la fréquence ; la pulsation vaut "), lx("2\\pi f"), tx(".")];
      return null;
    }
    case "phase": {
      const x = lireNombreOndes(v[0]);
      if (x === null) return null;
      const wt = omega(e) * (tMs(e) / 1000);
      const memeAngle = (y: number) => {
        const k = (x - y) / (2 * PI);
        return Math.abs(k - Math.round(k)) < 1e-9;
      };
      if (memeAngle(wt - PI / 2)) return [tx("Le signe est inversé : "), lx("\\varphi=\\dfrac{\\pi}{2}-\\omega t_M"), tx(".")];
      if (memeAngle(-wt) && wt !== 0) return [tx("Au maximum, l'angle vaut "), lx("\\dfrac{\\pi}{2}"), tx(", pas 0.")];
      if (memeAngle(PI / 2 - omega(e) * tMs(e)) && tMs(e) !== 0) return [tx("Prends l'abscisse de M en secondes, pas en millisecondes.")];
      return null;
    }
    case "valeur0": {
      const x = lireNombreOndes(v[0]);
      if (x === null) return null;
      if (Math.abs(x - e.a * Math.cos(phiV(e))) < 1e-6 && Math.abs(Math.cos(phiV(e)) - Math.sin(phiV(e))) > 1e-6) return [tx("C'est un sinus : "), lx("i(0)=I_{\\max}\\sin\\varphi"), tx(".")];
      return null;
    }
  }
}
