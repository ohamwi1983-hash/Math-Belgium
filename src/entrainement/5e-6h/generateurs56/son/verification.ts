import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { ExerciceSon } from "./index";
import { frequenceDe, lambdaDe, periodeS } from "./index";
import type { PhaseSon } from "./format";
import { bonneOption } from "./format";
import { ecritureDecimale, lireAvecUnite, lireNombreOndes, proche, statutNombre, statutRelatif } from "../communOndes/outilsOndes";

/**
 * Vérification de `56gen48`. Période en secondes à 0,6 % près (une saisie en ms — unité « ms » tapée, ou nombre
 * égal à la période en ms — est refusée SANS tentative avec un message de conversion) ; fréquence à 0,6 % près ;
 * longueur d'onde au centième (±0,006, ou 0,6 %) ; amplitude exacte ; ω exacte (π tapé, à 10⁻⁶ relatif) — une
 * valeur décimale proche est « approchée », sans tentative ; choix fermés jugés une fois.
 */

type E = ExerciceSon;
const REL = 0.006;

function statutPeriode(brut: string, Tms: number): StatutVerification {
  const l = lireAvecUnite(brut);
  if (l.valeur === null) return "parse_error";
  return Math.abs(l.valeur - periodeS(Tms)) <= periodeS(Tms) * REL ? "correct" : "not_equivalent";
}
const statutF = (brut: string, Tms: number) => statutRelatif(brut, frequenceDe(Tms), REL);
const statutLambda = (brut: string, Tms: number) => statutNombre(brut, lambdaDe(Tms), Math.max(0.006, lambdaDe(Tms) * REL));
const omega = (Tms: number) => 2 * Math.PI * frequenceDe(Tms);
function statutOmega(brut: string, Tms: number): StatutVerification {
  const v = lireNombreOndes(brut);
  if (v === null) return "parse_error";
  return Math.abs(v - omega(Tms)) <= omega(Tms) * 1e-6 ? "correct" : "not_equivalent";
}

export function diagnostiquer(e: E, phase: PhaseSon, v: string[]): StatutVerification[] {
  const g = e.sons;
  switch (phase) {
    case "periode":
      return [statutPeriode(v[0], g[0].Tms)];
    case "frequence":
      return [statutF(v[0], g[0].Tms)];
    case "longueur":
      return [statutLambda(v[0], g[0].Tms)];
    case "expression":
      return [statutNombre(v[0], g[0].A, 1e-9), statutOmega(v[1], g[0].Tms)];
    case "pulsation":
      return [statutOmega(v[0], g[0].Tms)];
    case "periodes":
      return [statutPeriode(v[0], g[0].Tms), statutPeriode(v[1], g[1].Tms)];
    case "frequences":
      return [statutF(v[0], g[0].Tms), statutF(v[1], g[1].Tms)];
    case "longueurs":
      return [statutLambda(v[0], g[0].Tms), statutLambda(v[1], g[1].Tms)];
    case "aigu":
    case "comparer":
      return [v[0] === bonneOption(e, phase) ? "correct" : "not_equivalent"];
  }
}

/** Période donnée en millisecondes (ou ω décimal) : message sans tentative. */
export function approchee(e: E, phase: PhaseSon, v: string[]): string | null {
  const g = e.sons;
  if (phase === "periode" || phase === "periodes") {
    const ids = phase === "periode" ? [0] : [0, 1];
    for (const i of ids) {
      const l = lireAvecUnite(v[i]);
      if (l.valeur === null) continue;
      const enMs = l.unite === "ms" || (Math.abs(l.valeur - g[i].Tms) < 1e-9 && Math.abs(g[i].Tms - periodeS(g[i].Tms)) > 1e-9);
      if (enMs) return "La période est demandée en secondes : convertis (1 ms = 0,001 s). Cette saisie ne compte pas comme une tentative.";
    }
    return null;
  }
  const iOmega = phase === "expression" ? 1 : phase === "pulsation" ? 0 : -1;
  if (iOmega >= 0 && ecritureDecimale(v[iOmega]) && proche(v[iOmega], omega(g[0].Tms), omega(g[0].Tms) * 0.01) && !proche(v[iOmega], omega(g[0].Tms), omega(g[0].Tms) * 1e-6)) {
    return "Donne la valeur exacte de ω, avec π (par exemple 500π), pas une valeur décimale. Cette saisie ne compte pas comme une tentative.";
  }
  return null;
}

export function piege(e: E, phase: PhaseSon, v: string[]): Frag[] | null {
  const g = e.sons;
  const statuts = diagnostiquer(e, phase, v);
  const faux = (i: number) => statuts[i] === "not_equivalent";
  switch (phase) {
    case "periode":
    case "periodes": {
      const i = faux(0) ? 0 : faux(1) ? 1 : -1;
      if (i < 0) return null;
      const x = lireNombreOndes(v[i]);
      if (x === null) return null;
      if (Math.abs(x - periodeS(g[i].Tms) / 2) < 1e-9) return [tx("C'est une demi-période (d'un maximum à un minimum) : une période va d'un maximum au maximum suivant.")];
      if (Math.abs(x - frequenceDe(g[i].Tms)) < 1e-6) return [tx("C'est la fréquence : la période est son inverse.")];
      return null;
    }
    case "frequence":
    case "frequences": {
      const i = faux(0) ? 0 : phase === "frequences" && faux(1) ? 1 : -1;
      if (i < 0) return null;
      const x = lireNombreOndes(v[i]);
      if (x === null) return null;
      if (Math.abs(x - 1 / g[i].Tms) < 1e-6) return [tx("Pour obtenir des hertz, la période doit être en secondes, pas en millisecondes.")];
      if (Math.abs(x - periodeS(g[i].Tms)) < 1e-9) return [tx("C'est la période : la fréquence est son inverse, "), lx("f=\\dfrac{1}{T}"), tx(".")];
      return null;
    }
    case "longueur":
    case "longueurs": {
      const i = faux(0) ? 0 : phase === "longueurs" && faux(1) ? 1 : -1;
      if (i < 0) return null;
      const x = lireNombreOndes(v[i]);
      if (x === null) return null;
      if (Math.abs(x - 344 * g[i].Tms) < 1e-6) return [tx("La période doit être en secondes : "), lx("\\lambda=344\\cdot T"), tx(" avec "), lx("T"), tx(" en s.")];
      if (Math.abs(x - 344 * frequenceDe(g[i].Tms)) < 1e-3 || Math.abs(x - 344 / g[i].Tms) < 1e-6 * 344) return [tx("On multiplie la vitesse par la période (ou on la divise par la fréquence), pas par la fréquence.")];
      return null;
    }
    case "expression":
    case "pulsation": {
      const iO = phase === "expression" ? 1 : 0;
      if (!faux(iO)) return phase === "expression" && faux(0) ? [tx("L'amplitude est la hauteur d'un maximum, lue sur l'axe vertical (en pascals).")] : null;
      const x = lireNombreOndes(v[iO]);
      if (x === null) return null;
      if (Math.abs(x - Math.PI * frequenceDe(g[0].Tms)) < 1e-6 * x) return [tx("N'oublie pas le facteur 2 : "), lx("\\omega=2\\pi f"), tx(".")];
      if (Math.abs(x - 2 * frequenceDe(g[0].Tms)) < 1e-6) return [tx("N'oublie pas π : "), lx("\\omega=2\\pi f"), tx(".")];
      if (Math.abs(x - frequenceDe(g[0].Tms)) < 1e-6) return [tx("C'est la fréquence ; la pulsation vaut "), lx("2\\pi f"), tx(".")];
      return null;
    }
    case "aigu": {
      if (v[0] === "egal") return [tx("Les deux courbes n'ont pas la même période : les sons n'ont pas la même hauteur.")];
      if (v[0] === bonneOption(e, phase)) return null;
      const plusFort = g[0].A > g[1].A ? "0" : "1";
      if (v[0] === plusFort) return [tx("Le son de plus grande amplitude est le plus fort, pas forcément le plus aigu : la hauteur dépend de la fréquence.")];
      return [tx("Le plus aigu a la fréquence la plus grande, donc la période la plus courte.")];
    }
    case "comparer": {
      if (v[0] === bonneOption(e, phase)) return null;
      if (v[0] === "egal") return [tx("Les deux sons n'ont pas la même fréquence.")];
      return e.variante === "frequence"
        ? [tx("Compare les périodes dans la même unité : le plus aigu a la période la plus courte.")]
        : [tx("La plus grande longueur d'onde va avec la plus petite fréquence : "), lx("\\lambda=\\dfrac{v}{f}"), tx(".")];
    }
  }
}
