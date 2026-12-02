import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { ExerciceFormeSinus } from "./index";
import { decalageVariante } from "./index";
import type { PhaseFormeSinus } from "./format";
import { bonneIdentite } from "./format";
import { ecritureDecimale, lireNombreOndes, plus, proche, statutNombre, valeurPulsation, valeurRat } from "../communOndes/outilsOndes";

/**
 * Vérification de `56gen47`. A, b exacts ; ω exact (π lu) ; φ exact dans ]−π ; π] — juste à 2π près mais hors de
 * l'intervalle : « à reprendre » (sans tentative) ; valeur décimale de φ proche : « approchée » (sans tentative,
 * la valeur exacte est demandée) ; f(x₀) exacte (à 10⁻⁶) ou arrondie au centième (±0,006). Saisie illisible →
 * `parse_error` (aucune tentative).
 */

type E = ExerciceFormeSinus;
const PI = Math.PI;

const phiV = (e: E) => valeurRat(e.phi) * PI;

export function diagnostiquer(e: E, phase: PhaseFormeSinus, v: string[]): StatutVerification[] {
  switch (phase) {
    case "amplitude":
      return [statutNombre(v[0], e.A, 1e-9), statutNombre(v[1], e.b, 1e-9)];
    case "identite":
      return [v[0] === bonneIdentite(e) ? "correct" : "not_equivalent"];
    case "phase":
      return [statutNombre(v[0], valeurPulsation(e.omega), 1e-9), statutNombre(v[1], phiV(e), 1e-9)];
    case "verifier": {
      const tol = ecritureDecimale(v[0]) ? 0.006 : 1e-6;
      return [statutNombre(v[0], e.valeurX0, tol)];
    }
  }
}

/** φ (ou ω) donné en valeur décimale proche : on demande la valeur exacte (multiple de π). */
export function approchee(e: E, phase: PhaseFormeSinus, v: string[]): string | null {
  if (phase !== "phase") return null;
  const msgs: string[] = [];
  if (ecritureDecimale(v[1]) && proche(v[1], phiV(e), 0.01) && !proche(v[1], phiV(e), 1e-9)) msgs.push("φ");
  if (e.omega.pi && ecritureDecimale(v[0]) && proche(v[0], valeurPulsation(e.omega), 0.01) && !proche(v[0], valeurPulsation(e.omega), 1e-9)) msgs.push("ω");
  if (!msgs.length) return null;
  return `Donne la valeur exacte de ${msgs.join(" et de ")}, avec π (par exemple −π/6), pas une valeur décimale. Cette saisie ne compte pas comme une tentative.`;
}

/** φ juste à un tour près mais hors de ]−π ; π] : à ramener, sans tentative. */
export function aReprendre(e: E, phase: PhaseFormeSinus, v: string[]): Frag[] | null {
  if (phase !== "phase") return null;
  const x = lireNombreOndes(v[1]);
  if (x === null || Math.abs(x - phiV(e)) < 1e-9) return null;
  const k = (x - phiV(e)) / (2 * PI);
  if (Math.abs(k - Math.round(k)) > 1e-9) return null;
  return [tx("Ton angle est juste à un tour près, mais il n'est pas dans "), lx("\\left]-\\pi\\,;\\pi\\right]"), tx(" : ajoute ou retire "), lx("2\\pi"), tx(".")];
}

export function piege(e: E, phase: PhaseFormeSinus, v: string[]): Frag[] | null {
  switch (phase) {
    case "amplitude": {
      const msg: Frag[] = [];
      if (proche(v[0], -e.A, 1e-9) && e.A !== 0) msg.push(tx("L'amplitude est toujours positive : le signe « − » sera pris en compte par l'angle, à l'écran suivant. "));
      if (proche(v[1], -e.b, 1e-9) && e.b !== 0) msg.push(tx("Regarde le signe du terme constant : c'est lui, le décalage vertical. "));
      if (proche(v[0], e.b, 1e-9) && proche(v[1], e.A, 1e-9) && e.A !== e.b) msg.push(tx("Tu as échangé : A multiplie la fonction trigonométrique, b est ajouté. "));
      return msg.length ? msg : null;
    }
    case "identite": {
      if (v[0] === "cosMoins") return [tx("En "), lx("u=0"), tx(" : "), lx("\\sin\\left(-\\dfrac{\\pi}{2}\\right)=-1"), tx(", alors que "), lx("\\cos 0=1"), tx(" : cette égalité est fausse.")];
      if (v[0] === "distribuer" && e.variante !== "factorisee") return [tx("Il n'y a rien à distribuer ici : il faut d'abord changer le cosinus (ou le signe « − ») en sinus.")];
      return null;
    }
    case "phase": {
      const x = lireNombreOndes(v[1]);
      if (x === null || Math.abs(x - phiV(e)) < 1e-9) return null;
      const ecart = (y: number) => {
        const k = (x - y) / (2 * PI);
        return Math.abs(k - Math.round(k)) < 1e-9;
      };
      if (e.variante === "factorisee") {
        const h = valeurRat(e.h) * PI;
        if (Math.abs(x + h) < 1e-9) return [tx("Distribue ω : "), lx("\\omega(x-h)=\\omega x-\\omega h"), tx(", donc "), lx("\\varphi=-\\omega h"), tx(", pas "), lx("-h"), tx(".")];
        if (ecart(-phiV(e))) return [tx("Attention au signe : "), lx("x-h"), tx(" donne un angle "), lx("-\\omega h"), tx(".")];
        return null;
      }
      const psi = valeurRat(e.psi) * PI;
      if (ecart(psi)) return [tx("Tu as gardé l'angle de l'expression de départ : il faut encore ajouter le décalage de l'égalité des angles associés.")];
      const autre = valeurRat(plus(e.psi, { n: -decalageVariante(e.variante).n, d: decalageVariante(e.variante).d })) * PI;
      if (ecart(autre)) return [tx("Le décalage est dans l'autre sens : vérifie l'égalité choisie en "), lx("u=0"), tx(".")];
      return null;
    }
    case "verifier": {
      const x = lireNombreOndes(v[0]);
      if (x === null || diagnostiquer(e, phase, v)[0] === "correct") return null;
      if (Math.abs(x - e.b) < 1e-6 && Math.abs(e.valeurX0 - e.b) > 1e-6) return [tx("Le sinus ou le cosinus ne vaut pas 0 ici : calcule-le avant d'ajouter "), lx("b"), tx(".")];
      return [tx("Calcule d'abord la valeur exacte avec l'expression de départ (valeurs remarquables du cercle trigonométrique).")];
    }
  }
}
