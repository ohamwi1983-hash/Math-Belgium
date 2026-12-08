import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lireNombre56 } from "../../commun56/lecture56";
import { FIN, estEcritureDecimale } from "../communEquationsTrigo";
import { AUCUNE, TOL_CENTIEME, TOL_EXACTE, lireSeries, memesReunionsTol, seriesApprochees, statutSeries } from "../communEquationsTrigo/series";
import type { ExerciceEF } from "./index";
import type { PhaseEF } from "./format";
import { bonneOption } from "./format";

/**
 * Vérification de `56gen123`. Choix : une tentative. Valeurs de t : ensemble (ordre libre, sans doublon), exactes à 10⁻⁹
 * près ; un décimal proche d'une racine irrationnelle = « valeur approchée », sans tentative. Solutions : réunion des
 * séries (comme 5gen10), exacte ou au centième (racines non remarquables de l'équation homogène).
 */

type E = ExerciceEF;
type P = PhaseEF;

const tolSeries = (e: E) => (e.exact ? TOL_EXACTE : TOL_CENTIEME);
const lireListe = (brut: string): (number | null)[] => brut.split(" ; ").map((s) => lireNombre56(s));

function statutRacines(e: E, brut: string): StatutVerification {
  const xs = lireListe(brut);
  if (xs.some((x) => x === null)) return "parse_error";
  const restants = e.racines.map((r) => r.v);
  for (const x of xs as number[]) {
    const i = restants.findIndex((r) => Math.abs(r - x) <= 1e-9 * Math.max(1, Math.abs(r)));
    if (i < 0) return "not_equivalent";
    restants.splice(i, 1);
  }
  return restants.length === 0 ? "correct" : "not_equivalent";
}

export function diagnostiquer(e: E, p: P, v: string[]): StatutVerification[] {
  switch (p) {
    case "racines":
      return [statutRacines(e, v[0] ?? "")];
    case "solutions":
      return [statutSeries(v[0] ?? "", e.series, tolSeries(e))];
    default:
      return [v[0] === bonneOption(e, p) ? "correct" : "not_equivalent"];
  }
}

export function approchee(e: E, p: P, v: string[]): string | null {
  if (p === "racines") {
    const morceaux = (v[0] ?? "").split(" ; ");
    const proche = morceaux.some((m) => {
      if (!estEcritureDecimale(m)) return false;
      const x = lireNombre56(m);
      return x !== null && e.racines.some((r) => Math.abs(r.v - x) > 1e-9 && Math.abs(r.v - x) < 0.02);
    });
    if (proche) return `C'est une valeur approchée : on demande la valeur exacte de chaque t (par exemple √3 ou 1/3).${FIN}`;
  }
  if (p === "solutions" && e.exact && seriesApprochees(v[0] ?? "", e.series)) return `C'est une valeur approchée : ici, les solutions s'écrivent avec des valeurs exactes (par exemple π/6 + kπ).${FIN}`;
  return null;
}

export function piege(e: E, p: P, v: string[]): Frag[] | null {
  if (diagnostiquer(e, p, v).every((s) => s === "correct")) return null;
  const choix = v[0];
  switch (p) {
    case "transformation":
      if (choix === "division") return [tx("Diviser par un facteur qui peut être nul fait perdre des solutions : on le met en évidence.")];
      if (choix === "sinxcosx" || choix === "oubli2") return [tx("Il manque le 2 : "), lx("\\sin 2x=2\\sin x\\cos x"), tx(".")];
      if (choix === "deuxSin") return [lx("\\sin 2x"), tx(" n'est pas "), lx("2\\sin x"), tx(" : c'est "), lx("2\\sin x\\cos x"), tx(".")];
      if (choix === "somme") return [tx("Une somme de sinus n'est pas le sinus de la somme : utilise une formule de Simpson.")];
      if (choix === "nonDivise") return [tx("Dans la formule de Simpson, on prend la demi-somme "), lx("\\dfrac{p+q}{2}"), tx(" et la demi-différence "), lx("\\dfrac{p-q}{2}"), tx(".")];
      return [tx("Relis la formule de Simpson qui correspond à cette somme (ou différence) : sinus ou cosinus, signe.")];
    case "facteurs":
      if (choix === "et") return [tx("Un seul facteur nul suffit : « ou », pas « et ».")];
      if (choix === "oubli") return [tx("Il manque un facteur : chacun peut être nul.")];
      if (choix === "signe") return [tx("Attention au signe en isolant la fonction.")];
      if (choix === "sansFonction") return [lx("\\sin X=0"), tx(" ne veut pas dire "), lx("X=0"), tx(" : il y a toute une série de solutions.")];
      return null;
    case "cosNul":
      if (choix === "toujours") return [tx("Diviser par "), lx("\\cos^{2}x"), tx(" n'est permis que si "), lx("\\cos x\\neq 0"), tx(" : il faut d'abord regarder ce cas.")];
      return e.cosNulSolutions ? [tx("Sans terme en "), lx("\\sin^{2}x"), tx(", tous les termes contiennent "), lx("\\cos x"), tx(" : ils s'annulent.")] : [tx("Avec "), lx("\\cos x=0"), tx(", il reste le terme en "), lx("\\sin^{2}x"), tx(", et "), lx("\\sin^{2}x=1"), tx(".")];
    case "poser":
      if (choix === "inverse") return [tx("On divise par "), lx("\\cos^{2}x"), tx(" : c'est "), lx("\\sin^{2}x"), tx(" qui devient "), lx("t^{2}"), tx(".")];
      if (choix === "plusUn") return [lx("\\sin^{2}x+\\cos^{2}x=1"), tx(" : on remplace par "), lx("1-\\cos^{2}x"), tx(" (signe moins).")];
      if (choix === "oubliConstante") return [tx("En remplaçant, n'oublie pas le terme constant qui apparaît (le 1 de "), lx("1-\\cos^{2}x"), tx(").")];
      if (choix === "sansMoinsUn") return [lx("\\cos 2x=2\\cos^{2}x-1"), tx(" : il manque le −1.")];
      if (choix === "formule") return [tx("Relis la formule : "), lx("\\cos 2x=2\\cos^{2}x-1=1-2\\sin^{2}x"), tx(".")];
      if (choix === "milieu") return [lx("\\dfrac{\\sin x\\cos x}{\\cos^{2}x}=\\tan x"), tx(" : le terme du milieu devient "), lx("t"), tx(".")];
      return [tx("Attention aux signes en remplaçant.")];
    case "racines": {
      const xs = lireListe(v[0] ?? "");
      if (xs.some((x) => x === null)) return null;
      const n = (xs as number[]).length;
      const toutesDedans = (xs as number[]).every((x) => e.racines.some((r) => Math.abs(r.v - x) < 1e-9));
      if (toutesDedans && n < e.racines.length) return [tx("Il manque une valeur. Garde aussi celles hors de [−1 ; 1] : on les écarte à l'étape suivante.")];
      return [tx("Vérifie en remplaçant t dans "), lx(e.polyTL), tx(".")];
    }
    case "solutions": {
      const brut = v[0] ?? "";
      if (brut === AUCUNE) return [tx("Au moins une équation simple a des solutions.")];
      const l = lireSeries(brut);
      if (l === null || l === "nonSerie") return null;
      const tol = e.exact ? 1e-6 : TOL_CENTIEME;
      if (l.length > 0 && l.every((s) => e.series.some((t) => memesReunionsTol([s], [t], tol))) && !memesReunionsTol(l, e.series, tol)) return [tx("Il manque des solutions : réunis les séries de toutes les équations simples.")];
      if (e.variante === "homogene" && e.cosNulSolutions) return [tx("N'oublie pas les solutions de "), lx("\\cos x=0"), tx(" trouvées au début.")];
      return [tx("Résous chaque équation simple séparément (deux séries pour sin et cos, une seule pour tan ou pour ±1), puis réunis-les.")];
    }
  }
}
