// Copie 6e (4h) de `src/entrainement/6e-6h/generateurs6e/approximationNormale/corrigeDetaille.ts` (64gen94, « Variables aléatoires et lois de probabilités », chantier GÉNÉRATEURS B du 15/12/2026).
import type { EtapeCorrection, FragmentConsigne, LigneCalcul } from "../../../../../export/genererFeuilleExercices";
import { calcul, latex, ligne, piege, resultat, texte, utilise, verification } from "../../../../../export/corrigeTableau";
import type { ExerciceAN } from "../../core6e/approximationNormale";
import { bornes, mu, pDe, probaExacte, probaTable, sigma, sigma2, zArrondis } from "../../core6e/approximationNormale";
import { phiTable } from "../../../../../6e-6h/core6e/tablePhi";
import { evenementL, evenementYL, pL, reponse } from "../../ui6e/formatApproximationNormale";
import { clocheSvg, nombreSvg } from "../../../../../6e-6h/ui6e/figureCloche";
import { nL, p4L, phiL, zL } from "../../../../../6e-6h/ui6e/textesLoisLotH2";
import { B_RENVOI_APPROXIMATION_64, B_RENVOI_BINOMIALE_64 } from "../../../../commun64/coursPointsLois64";

/**
 * Corrigé détaillé « comme au tableau » de `64gen94` (copie de `6gen118` sans la correction de continuité), partagé
 * par l'appli et le papier — une lettre par écran. Approximable : a) conditions ; b) μ et σ ; c) on remplace X par Y
 * (mêmes bornes) et on standardise ; d) Φ lue dans la table, cloche de l'aire, et en vérification la valeur exacte de
 * la loi binomiale. Non approximable : a) conditions ; b) la condition en défaut ; c) la loi binomiale exacte.
 */

type E = ExerciceAN;
const t = texte;
const f = latex;
const fr = (x: unknown) => x as FragmentConsigne[];

function lignesConditions(e: E): LigneCalcul[] {
  return [
    ligne(`n=${e.n}${e.n > 30 ? ">" : "\\le "}30`, e.n > 30 ? "condition remplie" : "condition non remplie (inégalité stricte)"),
    ligne(`p=${pL(e)}`, e.pc > 30 && e.pc < 70 ? "strictement entre 0,3 et 0,7 : remplie" : "pas strictement entre 0,3 et 0,7 : non remplie"),
  ];
}

function lignesExactes(e: E): LigneCalcul[] {
  const q = nL(1 - pDe(e));
  const terme = `C_{${e.n}}^{i}\\,(${pL(e)})^{i}\\,(${q})^{${e.n}-i}`;
  const v = p4L(Math.round(probaExacte(e) * 1e4) / 1e4);
  switch (e.variante) {
    case "auPlus":
      return [ligne(`P(X\\le ${e.k})=\\sum_{i=0}^{${e.k}}${terme}`, "somme des termes"), ligne(`\\approx ${v}`, "loi binomiale cumulée")];
    case "auMoins":
      return [ligne(`P(X\\ge ${e.k})=1-P(X\\le ${e.k - 1})`, "événement contraire"), ligne(`\\approx ${v}`, "loi binomiale cumulée")];
    case "entre":
      return [ligne(`P(${e.k}\\le X\\le ${e.k2})=P(X\\le ${e.k2})-P(X\\le ${e.k - 1})`, "différence de deux cumuls"), ligne(`\\approx ${v}`, "loi binomiale cumulée")];
  }
}


function clocheAN(e: E): string {
  const z = zArrondis(e);
  const zones = e.variante === "auMoins" ? [{ de: z[0]!, a: Infinity }] : z.length === 2 ? [{ de: z[0]!, a: z[1]! }] : [{ de: -Infinity, a: z[0]! }];
  return clocheSvg({ zones, reperes: [{ z: 0, etiquette: "0" }, ...z.map((x) => ({ z: x, etiquette: nombreSvg(x), trait: true }))].filter((_r, i, a) => i === 0 ? !a.slice(1).some((s) => Math.abs(s.z) < 0.3) : true), largeur: 300, titre: "Courbe de Gauss de Z, aire de la probabilité estimée" });
}

export function correctionDetailleeAN(e: E): EtapeCorrection[] {
  const etapes: EtapeCorrection[] = [
    utilise("a", [t("Conditions du cours (une convention) pour approcher "), f("\\mathcal{B}(n\\,;p)"), t(" par une loi normale : "), f("n>30"), t(" et "), f("0{,}3<p<0{,}7"), t(", inégalités strictes.")]),
    calcul("a", lignesConditions(e)),
    resultat("a", fr(reponse(e, "verdict"))),
  ];
  if (!e.approximable) {
    etapes.push(
      utilise("b", [t("Les deux conditions doivent être remplies en même temps.")]),
      { label: "Raisonnement", sousQuestion: "b", fragments: e.echec === "n" ? [t("Une seule condition suffit à empêcher l'approximation : ici "), f(`n=${e.n}`), t(" n'est pas strictement supérieur à 30.")] : [t("Une seule condition suffit à empêcher l'approximation : ici "), f(`p=${pL(e)}`), t(" n'est pas dans "), f("]0{,}3\\,;0{,}7["), t(".")] },
      resultat("b", fr(reponse(e, "condition"))),
      utilise("c", [t(`On calcule alors avec la loi binomiale elle-même (${B_RENVOI_BINOMIALE_64}) : `), f("P(X=i)=C_n^i\\,p^i(1-p)^{n-i}"), t(".")]),
      calcul("c", lignesExactes(e)),
      resultat("c", fr(reponse(e, "exacte"))),
      verification("c", [t("C'est bien une probabilité :")], [ligne(`0\\le ${p4L(Math.round(probaExacte(e) * 1e4) / 1e4)}\\le 1`)]),
      piege("c", [t("Approcher quand même par une loi normale : les conditions du cours sont des inégalités strictes ("), f("n=30"), t(", "), f("p=0{,}3"), t(" ou "), f("p=0{,}7"), t(" ne conviennent pas).")]),
    );
    return etapes;
  }
  const s = sigma(e);
  const z = zArrondis(e);
  const b = bornes(e);
  const sR = Math.round(s * 100) / 100;
  const sExactL = Math.abs(s * 100 - Math.round(s * 100)) < 1e-9 ? nL(s) : `\\sqrt{${nL(sigma2(e))}}`;
  const lignesZ: LigneCalcul[] = b.flatMap((x, i) => {
    const nom = b.length === 2 ? `z_${i + 1}` : "z";
    return [ligne(`${nom}=\\dfrac{${nL(x)}-${nL(mu(e))}}{${sExactL}}`, "standardisation"), ligne(`\\approx ${zL(z[i]!)}`, "au centième")];
  });
  const phis = z.map((x) => ligne(`${phiL(x)}=${p4L(phiTable(x))}`, x < 0 ? "table et Φ(−z) = 1 − Φ(z)" : "lu dans la table"));
  const P = probaTable(e);
  const ecr = e.variante === "auMoins" ? `1-${p4L(phiTable(z[0]!))}` : z.length === 2 ? `${p4L(phiTable(z[1]!))}-${p4L(phiTable(z[0]!))}` : p4L(phiTable(z[0]!));
  etapes.push(
    utilise("b", [t("La loi normale qui approche "), f("\\mathcal{B}(n\\,;p)"), t(" a la même espérance et le même écart-type : "), f("\\mu=np"), t(", "), f("\\sigma=\\sqrt{np(1-p)}"), t(".")]),
    calcul("b", [ligne(`\\mu=${e.n}\\times ${pL(e)}=${nL(mu(e))}`), ligne(`\\sigma=\\sqrt{${e.n}\\times ${pL(e)}\\times ${nL(1 - pDe(e))}}=\\sqrt{${nL(sigma2(e))}}`), ...(Math.abs(s * 100 - Math.round(s * 100)) < 1e-9 ? [ligne(`=${nL(s)}`)] : [ligne(`\\approx ${nL(sR, 2)}`, "au centième")])]),
    resultat("b", fr(reponse(e, "parametres"))),
    utilise("c", [t("On approche "), f(evenementL(e)), t(" par "), f(evenementYL(e)), t(` avec les mêmes bornes (${B_RENVOI_APPROXIMATION_64}). Puis `), f("Z=\\dfrac{Y-\\mu}{\\sigma}"), t(" suit "), f("\\mathcal{N}(0\\,;1)"), t(" ; "), f("z"), t(" au centième pour lire la table.")]),
    calcul("c", lignesZ),
    resultat("c", fr(reponse(e, "z"))),
    utilise("d", [t("Table de "), f("\\Phi"), t(" ; "), f("P(Y\\ge b)=1-\\Phi(z)"), t(" ; "), f("\\Phi(-z)=1-\\Phi(z)"), t(".")]),
    { ...calcul("d", [...phis, ligne(`${evenementL(e)}\\approx ${ecr}`, "on remplace"), ligne(`=${p4L(P)}`)]), figureHtml: clocheAN(e) },
    resultat("d", fr(reponse(e, "proba"))),
    verification("d", [t("Valeur exacte (loi binomiale, calculatrice) : "), f(`${evenementL(e)}\\approx ${p4L(Math.round(probaExacte(e) * 1e4) / 1e4)}`), t(" : la loi normale en donne une valeur approchée.")]),
    piege("d", [t("Diviser par la variance "), f("np(1-p)"), t(" au lieu de l'écart-type "), f("\\sqrt{np(1-p)}"), t(e.variante === "auMoins" ? ", ou oublier que P(Y ≥ b) = 1 − Φ(z)." : ".")]),
  );
  return etapes;
}
