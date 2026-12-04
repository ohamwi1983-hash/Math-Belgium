import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import { nbL } from "../../commun56/lecture56";
import type { ExerciceST, IdVarianteST } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, evaluer, genererExerciceST, imageReel, imageSuite } from "./index";
import { DEFINITION_ST } from "./ui/definition";
import type { PhaseST } from "./ui/format";
import { arrondiL, fL, puissanceL, reponse, reponseBreve, xReelL } from "./ui/format";

/**
 * Adaptateur papier de `56gen67` (socle `adaptateurEcrans56` : mêmes réponses et corrigé que l'écran).
 * Énoncé papier = la fonction + le tableau en KaTeX (affiché, donc repris en Word) + UNE consigne
 * (« Calcule l'image manquante, puis détermine… La limite de f en a existe-t-elle ? Justifie. ») ; les
 * écrans deviennent les étapes du corrigé. Le tableau est propre à l'instance : pas de regroupement.
 */

type E = ExerciceST;
type P = PhaseST;

/** Tableau en deux colonnes « x » | « f(x) » : étroit, il tient aussi dans une colonne d'une mise en page à deux
 * colonnes (en ligne, sept colonnes débordaient de 3 à 178 px). */
function colonnes(xs: string[], ys: string[]): string {
  return `\\begin{array}{c|c}x&f(x)\\\\\\hline ${xs.map((x, i) => `${x}&${ys[i]}`).join("\\\\")}\\end{array}`;
}

/** Tableau du papier : deux colonnes « x » | « f(x) » (reel, infini) ; quatre colonnes (deux suites). */
export function tableauLatex(e: E): string {
  if (e.variante === "reel") {
    const xs: string[] = [];
    const ys: string[] = [];
    for (const n of [1, 2, 3]) {
      xs.push(xReelL(e, -1, n));
      ys.push(n === 3 ? "?" : nbL(imageReel(e, -1, n), n));
    }
    for (const n of [3, 2, 1]) {
      xs.push(xReelL(e, 1, n));
      ys.push(nbL(imageReel(e, 1, n), n));
    }
    return colonnes(xs, ys);
  }
  if (e.variante === "infini") {
    const X = [-1000, -100, -10, 10, 100, 1000];
    return colonnes(X.map(puissanceL), X.map((x) => (x === 1000 ? "?" : arrondiL(evaluer(e, x)))));
  }
  const lignes = [1, 2, 3, 4].map((n) => `${nbL(10 ** -n, n)}&${nbL(imageSuite(e, 1, n), n + 1)}&${nbL(3 * 10 ** -n, n)}&${nbL(imageSuite(e, 2, n), n + 1)}`);
  return `\\begin{array}{cc|cc}x_n&f(x_n)&y_n&f(y_n)\\\\\\hline ${lignes.join("\\\\")}\\end{array}`;
}

/** Données du papier : une phrase SANS formule puis UNE formule affichée (f au-dessus du tableau) — le rendu papier
 * n'affiche une formule en bloc que si tout ce qui la précède est du texte (`fragmentsEnteteHtml`) ; sinon le tableau
 * restait en ligne, collé au texte. */
function donneesPapier(e: E): Frag[] {
  const suites = e.variante === "deuxSuites" ? "x_n=10^{-n}\\qquad y_n=3\\cdot 10^{-n}\\\\[4pt]" : "";
  const pile = (f: string) => lx(`\\begin{array}{c}f(x)=${f}\\\\[6pt]${suites}${tableauLatex(e)}\\end{array}`);
  const a = `${e.a}`.replace("-", "−");
  if (e.variante === "reel") return [tx(`On étudie la fonction f ci-dessous près de ${a}. Le tableau donne des images de nombres de plus en plus proches de ${a} :`), pile(fL(e))];
  if (e.variante === "infini") return [tx("On étudie la fonction f ci-dessous. Le tableau donne des images arrondies à quatre décimales :"), pile(fL(e))];
  return [tx("On étudie la fonction f ci-dessous près de 0 (x en radians). Le tableau donne les images de deux suites qui tendent vers 0 :"), pile(fL(e))];
}

function consignePapier(e: E): Frag[] {
  if (e.variante === "reel") return [tx("Calcule l'image manquante (valeur exacte). Détermine ensuite la limite de f à gauche et à droite de "), lx(`${e.a}`), tx(". La limite de f en "), lx(`${e.a}`), tx(" existe-t-elle ? Justifie.")];
  if (e.variante === "infini") return [tx("Calcule l'image manquante, arrondie à "), lx("10^{-4}"), tx(". Détermine ensuite les limites de f en "), lx("+\\infty"), tx(" et en "), lx("-\\infty"), tx(", et précise les asymptotes horizontales de sa courbe.")];
  return [tx("Vers quel nombre semblent tendre "), lx("f(x_n)"), tx(" et "), lx("f(y_n)"), tx(" ? La limite de f en 0 existe-t-elle ? Justifie.")];
}

function critere(e: E, p: P): { points: number; critere: Frag[] } {
  const pts: Record<P, number> = { image: 1, gauche: 0.75, droite: 0.75, existe: e.variante === "deuxSuites" ? 2 : 1.5, plusInfini: 0.75, moinsInfini: 0.75, asymptote: 1.5, suite1: 1, suite2: 1 };
  const noms: Record<P, string> = { image: "Image calculée : ", gauche: "Limite à gauche : ", droite: "Limite à droite : ", existe: "Conclusion justifiée : ", plusInfini: "Limite en +∞ : ", moinsInfini: "Limite en −∞ : ", asymptote: "Asymptotes horizontales : ", suite1: "Première suite : ", suite2: "Seconde suite : " };
  return { points: pts[p], critere: [tx(noms[p]), ...reponse(e, p)] };
}

function erreursFrequentes(e: E): { description: Frag[]; cout: string }[] {
  if (e.variante === "deuxSuites")
    return [
      { description: [tx("Conclusion tirée d'une seule suite")], cout: "0 pt sur la conclusion" },
      { description: [tx("Cosinus calculé en degrés")], cout: "−1" },
    ];
  return [
    { description: [tx("Dernière image du tableau donnée comme limite")], cout: "−0,5 par limite" },
    { description: [tx(e.variante === "reel" ? "Côtés gauche et droite confondus" : "Même limite recopiée des deux côtés")], cout: "−0,75" },
    { description: [tx("Conclusion sans comparer les deux côtés")], cout: "−1" },
  ];
}

/** `forme` = variante (jamais la famille : elle dit si la limite existe) ; `calcul` : infini
 * `calculatrice` (image arrondie), sinon rien (l'image exacte se calcule aussi à la main). */
export function profilST(e: E): ProfilInstance {
  return { casParticulier: null, forme: e.variante, ...(e.variante === "infini" ? { calcul: "calculatrice" as const } : {}) };
}

export const adaptateurEvaluationST = adaptateurEcrans56<E, P>({
  def: DEFINITION_ST,
  titreDocument: "Limite en un réel : suites et tableaux — Évaluation",
  nomFichierBase: "limite-suites-tableaux",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceST,
  genererVariante: (id) => construireAvecVarianteId(id as IdVarianteST),
  donneesPapier,
  consignePapier,
  reponseBreve,
  critere,
  erreursFrequentes,
  reponsesAcceptees: (e) => [[tx(e.variante === "infini" ? "Tout arrondi au moins à 10⁻⁴ de l'image ; « y = … » ou la valeur seule pour une asymptote" : "La limite écrite « +∞ », « −∞ » ou en nombre ; une justification par la forme de f à la place du tableau")]],
  // Lectures du tableau (limites de chaque côté), critère du cours pour conclure (méthode 1) ; aucune donnée
  // piège dans l'énoncé (le verdict n'apparaît ni dans la forme ni dans les critères).
  criteres: (e) =>
    e.variante === "reel"
      ? { methode: 1, piege: 0, nombres: 0, lectures: ["gauche", "droite"], sansCharge: true }
      : e.variante === "infini"
        ? { methode: 1, piege: 0, nombres: 1, lectures: ["plusInfini", "moinsInfini"], sansCharge: true }
        : { methode: 1, piege: 0, nombres: 0, lectures: ["suite1", "suite2"], sansCharge: true },
  profil: profilST,
});
