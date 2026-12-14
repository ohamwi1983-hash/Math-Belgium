import type { AideEcran, Frag, ModeEcran } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import { FIN, arrL, champsComposantes, colL, composantes, lireNombreV, nbL, norme, norme2, parN, proche, statutArrondi, statutsComposantes } from "../communProduitScalaire";
import type { ExerciceEF } from "./index";

/** Couche C — textes et vérification de `56gen151` (équilibre de trois forces dans l'espace ; recopie 3D de gen90). */

type E = ExerciceEF;
export type PhaseEF = "composantes" | "intensite";
export const phasesEF = (_e: E): PhaseEF[] => ["composantes", "intensite"];

const F = (i: number) => `\\vec{F_${i}}`;

export function consigneGenerale(e: E): Frag[] {
  const rep = tx(" Repère orthonormé de l'espace, axe z vertical vers le haut, composantes en newtons.");
  if (e.famille === "lustre")
    return [tx("Un lustre est suspendu, immobile, à trois câbles. Son poids est "), lx(`${F(1)}${colL(e.F1, 3)}`), tx(" ; deux câbles exercent les forces "), lx(`${F(2)}${colL(e.F2, 3)}`), tx(" et "), lx(F(3)), tx(" (inconnue)."), rep];
  return [tx("Un anneau est tenu immobile par trois cordes. Deux d'entre elles exercent les forces "), lx(`${F(1)}${colL(e.F1, 3)}`), tx(" et "), lx(`${F(2)}${colL(e.F2, 3)}`), tx(" ; la troisième exerce la force inconnue "), lx(F(3)), tx("."), rep];
}

export const libelle = (_e: E, p: PhaseEF) => (p === "composantes" ? "Les composantes de F3" : "L'intensité de F3");

export function consigne(_e: E, p: PhaseEF): Frag[] {
  if (p === "composantes") return [tx("Calcule les composantes de la force "), lx(F(3)), tx(".")];
  return [tx("Calcule l'intensité "), lx(`\\|${F(3)}\\|`), tx(" en newtons (arrondis au dixième).")];
}

export function mode(_e: E, p: PhaseEF): ModeEcran {
  if (p === "composantes") return { type: "champs", champs: champsComposantes(F(3), 3, "ex : −987") };
  return { type: "champs", champs: [{ label: "Intensité", labelLatex: `\\|${F(3)}\\|\\ (\\text{en N})=`, placeholder: "ex : 0,4" }] };
}

export function aide1(_e: E, p: PhaseEF): AideEcran {
  if (p === "composantes") return { texte: [tx("Un objet immobile est en équilibre : la somme des forces est nulle.")], latex: `${F(1)}+${F(2)}+${F(3)}=\\vec{0}\\iff ${F(3)}=-\\left(${F(1)}+${F(2)}\\right)` };
  return { texte: [tx("L'intensité d'une force est la norme du vecteur (repère orthonormé) :")], latex: `\\|${F(3)}\\|=\\sqrt{x^{2}+y^{2}+z^{2}}` };
}

export function aide2(e: E, p: PhaseEF): AideEcran | null {
  if (p === "composantes") return { texte: [tx("Calcule d'abord "), lx(`${F(1)}+${F(2)}`), tx(", puis prends l'opposé de chaque composante. Première composante : "), lx(`-(${nbL(e.F1.x)}+${parN(e.F2.x)})`), tx(".")] };
  return { texte: [tx("Sous la racine :")], latex: `${parN(e.F3.x)}^{2}+${parN(e.F3.y)}^{2}+${parN(e.F3.z)}^{2}` };
}

export function messageIllisible(_e: E, p: PhaseEF): string {
  if (p === "composantes") return `Nombre non reconnu : écris un nombre de newtons, par exemple −40 (l'unité N est facultative).${FIN}`;
  return `Nombre non reconnu : écris un nombre de newtons, par exemple 128,1 (l'unité N est facultative).${FIN}`;
}

export function diagnostiquer(e: E, p: PhaseEF, v: string[]): StatutVerification[] {
  if (p === "composantes") return statutsComposantes(v, e.F3, 3);
  return [statutArrondi(v[0] ?? "", norme(e.F3), 1)];
}

export function piege(e: E, p: PhaseEF, v: string[]): Frag[] | null {
  if (diagnostiquer(e, p, v).every((x) => x === "correct")) return null;
  if (p === "composantes") {
    const lus = v.map((t) => lireNombreV(t));
    if (lus.every((c, i) => c !== null && proche(c, -composantes(e.F3, 3)[i]))) return [tx("C'est la somme "), lx(`${F(1)}+${F(2)}`), tx(" : la troisième force est son OPPOSÉ.")];
    return null;
  }
  const x = lireNombreV(v[0] ?? "");
  if (x === null) return null;
  if (proche(x, norme2(e.F3))) return [tx("C'est le carré de l'intensité : prends la racine carrée.")];
  if (Math.abs(x - (norme(e.F1) + norme(e.F2))) < 0.051) return [tx("Les intensités ne s'additionnent pas : calcule la norme de "), lx(F(3)), tx(" avec ses composantes.")];
  return null;
}

export function reponse(e: E, p: PhaseEF): Frag[] {
  if (p === "composantes") return [lx(`${F(3)}=${colL(e.F3, 3)}`)];
  return [lx(`\\|${F(3)}\\|=\\sqrt{${norme2(e.F3)}}\\approx ${arrL(norme(e.F3), 1)}\\text{ N}`)];
}
export const recap = reponse;
export const reponseBreve = (e: E): Frag[] => [...reponse(e, "composantes"), tx(" ; "), ...reponse(e, "intensite")];
export { F };
