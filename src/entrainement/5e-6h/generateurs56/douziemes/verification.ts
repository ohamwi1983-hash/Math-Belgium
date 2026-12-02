import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { ExerciceDouziemes } from "./index";
import { CUMUL_DOUZIEMES, fractionCumulee, hauteurModele, hauteurRegle, heureMaree, instant, marnage } from "./index";
import type { PhaseDouziemes } from "./format";
import { ecritureDecimale, lireNombreOndes, proche, statutNombre } from "../communOndes/outilsOndes";
import { normaliserSigneMoins } from "../../../../lib/normaliserSaisie";

/**
 * Vérification de `56gen49`. Durée en minutes (« 372 », « 372 min », « 6 h 12 », « 6h12min ») et heure-marée
 * exactes ; marnage au centième ; fraction cumulée exacte (« 3/12 », « 1/4 ») — une valeur décimale proche est
 * « approchée », sans tentative ; heure (« 8 h 59 », « 8h59 », « 8:59 ») exacte ; hauteurs au centième (±0,006).
 */

type E = ExerciceDouziemes;
const TOL = 0.006;

/** Durée lue en minutes, ou `null`. */
export function lireDuree(brut: string): number | null {
  const s = normaliserSigneMoins(brut ?? "").trim().toLowerCase().replace(/^.*[=≈]\s*/, "");
  const hm = /^(\d+)\s*h(?:eures?)?\s*(\d+)?\s*(?:min(?:utes?)?)?$/.exec(s);
  if (hm) return Number(hm[1]) * 60 + (hm[2] ? Number(hm[2]) : 0);
  const m = /^(\d+(?:[.,]\d+)?)\s*(?:min(?:utes?)?|mn)?$/.exec(s);
  if (m) return Number(m[1].replace(",", "."));
  return null;
}

/** Heure lue en minutes depuis minuit, ou `null`. */
export function lireHeure(brut: string): number | null {
  const s = (brut ?? "").trim().toLowerCase().replace(/^.*=\s*/, "");
  const r = /^(\d{1,2})\s*(?:h|:)\s*(\d{1,2})?\s*(?:min)?$/.exec(s);
  if (!r) return null;
  const h = Number(r[1]);
  const mi = r[2] ? Number(r[2]) : 0;
  if (h > 23 || mi > 59) return null;
  return h * 60 + mi;
}

function statutDuree(brut: string, cible: number): StatutVerification {
  const v = lireDuree(brut);
  if (v === null) return "parse_error";
  return Math.abs(v - cible) < 1e-9 ? "correct" : "not_equivalent";
}
function statutHeure(brut: string, cible: number): StatutVerification {
  const v = lireHeure(brut);
  if (v === null) return "parse_error";
  return v === ((cible % 1440) + 1440) % 1440 ? "correct" : "not_equivalent";
}

export function diagnostiquer(e: E, phase: PhaseDouziemes, v: string[]): StatutVerification[] {
  switch (phase) {
    case "duree":
      return [statutDuree(v[0], e.D), statutDuree(v[1], heureMaree(e))];
    case "marnage":
      return [statutNombre(v[0], marnage(e), TOL), statutNombre(v[1], fractionCumulee(e), 1e-9)];
    case "hauteur":
      return [statutHeure(v[0], instant(e)), statutNombre(v[1], hauteurRegle(e), TOL)];
    case "modele":
      return [statutNombre(v[0], hauteurModele(e), TOL)];
  }
}

/** Fraction écrite en décimal arrondi : on demande la fraction exacte. */
export function approchee(e: E, phase: PhaseDouziemes, v: string[]): string | null {
  if (phase !== "marnage") return null;
  const c = fractionCumulee(e);
  if (ecritureDecimale(v[1]) && proche(v[1], c, 0.01) && !proche(v[1], c, 1e-9)) return "Donne la fraction exacte (par exemple 3/12 ou 1/4), pas une valeur décimale arrondie. Cette saisie ne compte pas comme une tentative.";
  return null;
}

export function piege(e: E, phase: PhaseDouziemes, v: string[]): Frag[] | null {
  const st = diagnostiquer(e, phase, v);
  switch (phase) {
    case "duree": {
      const d = lireDuree(v[0]);
      if (st[0] === "not_equivalent" && d !== null) {
        const h = Math.floor(e.D / 60);
        const mi = e.D % 60;
        if (Math.abs(d - (h * 100 + mi)) < 1e-9 || Math.abs(d - (h + mi / 100)) < 1e-9) return [tx("Une heure compte 60 minutes : convertis la durée en minutes avant de diviser.")];
      }
      const hm = lireDuree(v[1]);
      if (st[1] === "not_equivalent" && hm !== null && Math.abs(hm - e.D / 12) < 1e-9) return [tx("Il y a six heures-marée dans une marée : divise par 6.")];
      return null;
    }
    case "marnage": {
      const msg: Frag[] = [];
      const f = lireNombreOndes(v[1]);
      if (st[1] === "not_equivalent" && f !== null) {
        const parHeure = (CUMUL_DOUZIEMES[e.k] - CUMUL_DOUZIEMES[e.k - 1]) / 12;
        if (Math.abs(f - parHeure) < 1e-9 && e.k > 1) msg.push(tx(`C'est la variation pendant la ${e.k}e heure-marée seulement : additionne les douzièmes depuis le début.`));
        else if (Math.abs(f - e.k / 12) < 1e-9 && e.k > 1) msg.push(tx("La mer ne varie pas d'un douzième à chaque heure-marée : 1, 2, 3, 3, 2, 1 douzièmes."));
      }
      const m = lireNombreOndes(v[0]);
      if (st[0] === "not_equivalent" && m !== null && Math.abs(m - (e.basse + e.pleine)) < 1e-6) msg.push(tx("Le marnage est une différence : pleine mer moins basse mer."));
      return msg.length ? msg : null;
    }
    case "hauteur": {
      const h = lireNombreOndes(v[1]);
      if (st[1] !== "not_equivalent" || h === null) return null;
      const delta = fractionCumulee(e) * marnage(e);
      if (Math.abs(h - delta) < TOL) return [tx(`C'est la variation de hauteur : ajoute-la à la hauteur de départ (ou retire-la si la mer descend).`)];
      const autre = e.variante === "montante" ? e.pleine - delta : e.basse + delta;
      if (Math.abs(h - autre) < TOL) return [tx("Pars de la hauteur du début de la marée, pas de celle de la fin.")];
      return null;
    }
    case "modele": {
      const h = lireNombreOndes(v[0]);
      if (st[0] !== "not_equivalent" || h === null) return null;
      // Calculatrice en degrés : l'angle πt/D (un nombre proche de 1) est lu comme des degrés.
      const t = e.k * heureMaree(e);
      const deg = (e.pleine + e.basse) / 2 + (e.variante === "montante" ? -1 : 1) * (marnage(e) / 2) * Math.cos(((Math.PI * t) / e.D) * (Math.PI / 180));
      if (Math.abs(h - deg) < TOL) return [tx("Mets la calculatrice en radians : "), lx("\\dfrac{\\pi t}{D}"), tx(" est un angle en radians.")];
      return null;
    }
  }
}
