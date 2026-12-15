// Copie 6e (4h) de `6e-6h/ui6e/formatVarianceLoiDiscrete.ts` (64gen84 ← 6gen110, « Variables aléatoires et lois de probabilités », chantier GÉNÉRATEURS A du chapitre 7, 15/12/2026) — copiée pour que les deux années puissent diverger.
import type { Exercice110, Loi110, Phase110 } from "../core/varianceLoiDiscrete";
import { ecartType, esperance, esperanceCarres, phases110, s1, s2, v10000, variance } from "../core/varianceLoiDiscrete";
import type { AideEcran, ChampEcran, Frag, TableauDonnees } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import { dl, dlp, dt } from "../../../../6e-6h/ui6e/outilsVariablesAleatoiresLotH1";
import { A_COURS_ESPERANCE_64 } from "../../../commun64/coursPointsLois64";

/**
 * Couche C — textes de `6gen110` « Variance et écart-type d'une loi discrète » (6e ch. 8, § 1) :
 * situation, tableau de la loi (écran : `tableau` ; papier : tableau KaTeX), consignes, champs, aides à
 * deux niveaux (formule du cours, puis posée pour l'instance — jamais le résultat), réponses
 * attendues. Notation du cours : E(X) = Σ xᵢ P(X = xᵢ), V(X) = E(X²) − [E(X)]², σ(X) = √V(X).
 */

type E = Exercice110;
type P = Phase110;
const t = tx;
const l = lx;
const C1 = A_COURS_ESPERANCE_64;

const probaTexte = (p: number) => dt(p / 100);
const probaLatex = (p: number) => dl(p / 100);

export function situation110(e: E): Frag[] {
  switch (e.contexte) {
    case "gain":
      return [t("Un jeu de hasard rapporte un gain X (en euros ; un gain négatif est une perte), dont la loi de probabilité est donnée ci-dessous.")];
    case "pannes":
      return [t("Le nombre X de pannes d'une machine en une semaine suit la loi de probabilité ci-dessous.")];
    case "buts":
      return [t("Le nombre X de buts marqués par une équipe lors d'un match suit la loi de probabilité ci-dessous.")];
  }
}

/** Tableau de l'écran (rangées horizontales). */
export function tableau110(e: E): TableauDonnees {
  return { horizontal: true, entetes: [[l("x_i")], [l("P(X=x_i)")]], lignes: e.loi.valeurs.map((x, i) => [dt(x), probaTexte(e.loi.probas[i]!)]) };
}

/** Tableau papier (KaTeX). */
export function tableauLatex110(e: E): string {
  const ligne = (nom: string, xs: number[], n: number) => `${nom}&${Array.from({ length: n }, (_, i) => (i < xs.length ? dl(xs[i]!) : "")).join("&")}`;
  const proba = (nom: string, ps: number[], n: number) => `${nom}&${Array.from({ length: n }, (_, i) => (i < ps.length ? probaLatex(ps[i]!) : "")).join("&")}`;
  const n = e.loi.valeurs.length;
  return `\\begin{array}{c|${"c".repeat(n)}}${ligne("x_i", e.loi.valeurs, n)}\\\\\\hline ${proba("P(X=x_i)", e.loi.probas, n)}\\end{array}`;
}

export const consigneGlobale110 = (_e: E): Frag[] => [t("Calcule l'espérance "), l("E(X)"), t(", puis "), l("E(X^2)"), t(", la variance "), l("V(X)"), t(" par la formule "), l("V(X)=E(X^2)-[E(X)]^2"), t(", et enfin l'écart-type "), l("\\sigma(X)"), t(" de cette loi.")];

export const consigneGenerale110 = (e: E): Frag[] => [...situation110(e), t(" "), ...consigneGlobale110(e)];

export function libelle110(_e: E, p: P): string {
  switch (p) {
    case "esperance":
      return "Espérance";
    case "carres":
      return "E(X²)";
    case "variance":
      return "Variance";
    case "ecartType":
      return "Écart-type";
  }
}

export function consigne110(_e: E, p: P): Frag[] {
  switch (p) {
    case "esperance":
      return [t("Calcule l'espérance "), l("E(X)"), t(" (valeur exacte).")];
    case "carres":
      return [t("Calcule "), l("E(X^2)"), t(", l'espérance du carré de X (valeur exacte).")];
    case "variance":
      return [t("Calcule la variance "), l("V(X)"), t(" par la formule "), l("V(X)=E(X^2)-[E(X)]^2"), t(" (valeur exacte).")];
    case "ecartType":
      return [t("Calcule l'écart-type "), l("\\sigma(X)"), t(" (c'est un nombre décimal : donne-le sans racine).")];
  }
}

export function champs110(_e: E, p: P): ChampEcran[] {
  switch (p) {
    case "esperance":
      return [{ label: "E(X)", labelLatex: "E(X)=", placeholder: "ex : 17/37" }];
    case "carres":
      return [{ label: "E(X²)", labelLatex: "E(X^2)=", placeholder: "ex : 17/37" }];
    case "variance":
      return [{ label: "V(X)", labelLatex: "V(X)=", placeholder: "ex : 17/37" }];
    case "ecartType":
      return [{ label: "σ(X)", labelLatex: "\\sigma(X)=", placeholder: "ex : 37,13" }];
  }
}


// ---------------------------------------------------------------------------
// Écritures des sommes (aides, corrigé)
// ---------------------------------------------------------------------------

/** « 2\times0{,}15+3\times0{,}25+… » (`carre` : xᵢ²), `nb` premiers termes puis « + … » si tronqué. */
export function sommeProduits(loi: Loi110, carre: boolean, nb = loi.valeurs.length): string {
  const termes = loi.valeurs.slice(0, nb).map((x, i) => `${carre ? `${dlp(x)}^2` : dlp(x)}\\times ${probaLatex(loi.probas[i]!)}`);
  return termes.join("+") + (nb < loi.valeurs.length ? "+\\ldots" : "");
}


export function reponse110(e: E, p: P): Frag[] {
  const L = e.loi;
  switch (p) {
    case "esperance":
      return [l(`E(X)=${dl(esperance(L))}`)];
    case "carres":
      return [l(`E(X^2)=${dl(esperanceCarres(L))}`)];
    case "variance":
      return [l(`V(X)=${dl(variance(L))}`)];
    case "ecartType":
      return [l(`\\sigma(X)=${dl(ecartType(L))}`)];
  }
}

export const recap110 = (e: E, p: P): Frag[] => reponse110(e, p);

export function messageIllisible110(_e: E, p: P): string {
  if (p === "ecartType") return "Nombre non reconnu : écris un nombre décimal, par exemple 1,5. Cette saisie ne compte pas comme une tentative.";
  return "Nombre non reconnu : écris un nombre, par exemple 3,85, −1,2 ou 7/4. Cette saisie ne compte pas comme une tentative.";
}

export function aide1_110(_e: E, p: P): AideEcran {
  switch (p) {
    case "esperance":
      return { texte: [t(`Espérance ${C1} : la moyenne des valeurs, pondérée par leurs probabilités :`)], latex: "E(X)=\\sum x_i\\times P(X=x_i)" };
    case "carres":
      return { texte: [t(`Même somme pondérée ${C1}, mais avec les carrés des valeurs :`)], latex: "E(X^2)=\\sum x_i^2\\times P(X=x_i)" };
    case "variance":
      return { texte: [t(`Formule de calcul de la variance ${C1} :`)], latex: "V(X)=E(X^2)-[E(X)]^2" };
    case "ecartType":
      return { texte: [t(`L'écart-type ${C1} est la racine carrée de la variance :`)], latex: "\\sigma(X)=\\sqrt{V(X)}" };
  }
}

export function aide2_110(e: E, p: P): AideEcran | null {
  const L = e.loi;
  switch (p) {
    case "esperance":
      return { texte: [t("Ici, commence la somme :")], latex: `E(X)=${sommeProduits(L, false, 2)}` };
    case "carres":
      return { texte: [t(L.valeurs[0]! < 0 ? "Ici, commence la somme (attention au carré d'une valeur négative) :" : "Ici, commence la somme :")], latex: `E(X^2)=${sommeProduits(L, true, 2)}` };
    case "variance":
      return { texte: [t("Ici, avec les deux valeurs trouvées :")], latex: `V(X)=${dl(esperanceCarres(L))}-${dlp(esperance(L))}^2` };
    case "ecartType":
      return { texte: [t("Ici, cherche le nombre positif dont le carré vaut la variance :")], latex: `\\sigma(X)=\\sqrt{${dl(variance(L))}}` };
  }
}

export { phases110, s1, s2, v10000 };
