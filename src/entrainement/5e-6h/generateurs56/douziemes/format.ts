import type { AideEcran, ChampEcran, Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { ExerciceDouziemes } from "./index";
import { CUMUL_DOUZIEMES, demiMarnage, fin, fractionCumulee, hauteurModele, hauteurRegle, heureMaree, instant, marnage, milieu } from "./index";
import { nombreL, rat, ratL } from "../communOndes/outilsOndes";

/**
 * Couche C — textes de `56gen49` « Règle des douzièmes : hauteur de la marée » (cours, point 11 : heure-marée = durée
 * de la marée / 6, marnage, 1-2-3-3-2-1 douzièmes, modèle sinusoïdal). Source unique de l'écran, des aides, du
 * corrigé et du papier.
 */

type E = ExerciceDouziemes;
export type PhaseDouziemes = "duree" | "marnage" | "hauteur" | "modele";
export const PHASES_DOUZIEMES: PhaseDouziemes[] = ["duree", "marnage", "hauteur", "modele"];
export const COURS_11 = "(cours, point 11)";

/** Heure (minutes depuis minuit) en texte : « 5 h 53 », « 14 h 05 ». */
export function heureT(min: number): string {
  const m = ((Math.round(min) % 1440) + 1440) % 1440;
  // Espaces insécables : « 7 h 42 » ne se coupe jamais en fin de ligne.
  return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")}`;
}
/** Heure en KaTeX : « 5\ \text{h}\ 53 ». */
export const heureL = (min: number) => heureT(min).replace(" h ", "\\ \\text{h}\\ ");
/** Durée en KaTeX : « 6\ \text{h}\ 12\ \text{min} » (et « 372\ \text{min} »). */
export const dureeHmL = (min: number) => `${Math.floor(min / 60)}\\ \\text{h}\\ ${String(min % 60).padStart(2, "0")}\\ \\text{min}`;
export const mL = (x: number) => `${nombreL(x, 2)}\\ \\text{m}`;
const monte = (e: E) => e.variante === "montante";
const verbe = (e: E) => (monte(e) ? "a monté" : "est descendue");
export const fractionL = (e: E) => ratL(rat(CUMUL_DOUZIEMES[e.k], 12));
export const hmT = (k: number) => (k === 1 ? "1 heure-marée" : `${k} heures-marée`);

/** Modèle sinusoïdal en KaTeX : « h(t)=6{,}78-4{,}53\cos\left(\dfrac{\pi t}{372}\right) ». */
export function modeleL(e: E): string {
  return `h(t)=${nombreL(milieu(e), 3)}${monte(e) ? "-" : "+"}${nombreL(demiMarnage(e), 3)}\\cos\\left(\\dfrac{\\pi t}{${e.D}}\\right)`;
}

/* ------------------------------------------------------------------------------------------------
 * Énoncé
 * ---------------------------------------------------------------------------------------------- */

export function situation(e: E): Frag[] {
  const [premier, h1, second, h2] = monte(e) ? ["basse mer", e.basse, "pleine mer", e.pleine] : ["pleine mer", e.pleine, "basse mer", e.basse];
  return [
    tx(`Dans un port, un jour donné, la ${premier} a lieu à ${heureT(e.debut)}, avec une hauteur d'eau de `),
    lx(mL(h1)),
    tx(`. La ${second} suivante a lieu à ${heureT(fin(e))}, avec une hauteur d'eau de `),
    lx(mL(h2)),
    tx(`. On utilise la règle des douzièmes pour estimer la hauteur d'eau ${hmT(e.k)} après la ${premier}.`),
  ];
}

export const consigneGenerale = situation;

export function libelle(_e: E, phase: PhaseDouziemes): string {
  switch (phase) {
    case "duree":
      return "Durée de la marée et heure-marée";
    case "marnage":
      return "Marnage et douzièmes";
    case "hauteur":
      return "Heure et hauteur d'eau";
    case "modele":
      return "Comparaison au modèle sinusoïdal";
  }
}

export function consigne(e: E, phase: PhaseDouziemes): Frag[] {
  switch (phase) {
    case "duree":
      return [tx("Calcule la durée de cette marée, puis la durée d'une heure-marée, en minutes.")];
    case "marnage":
      return [tx(`Calcule le marnage, puis la fraction du marnage dont la mer ${verbe(e)} après ${hmT(e.k)}.`)];
    case "hauteur":
      return [tx(`À quelle heure ${e.k === 1 ? "se termine la première heure-marée" : `se terminent les ${e.k} premières heures-marée`} ? Quelle est alors la hauteur d'eau selon la règle des douzièmes (au centième) ?`)];
    case "modele":
      return [
        tx("Un modèle sinusoïdal de cette marée est "),
        lx(modeleL(e)),
        tx(`, où t est le temps en minutes depuis la ${monte(e) ? "basse" : "pleine"} mer. Calcule la hauteur que donne ce modèle au même instant (au centième).`),
      ];
  }
}

export function champs(_e: E, phase: PhaseDouziemes): ChampEcran[] {
  switch (phase) {
    case "duree":
      return [
        { label: "durée de la marée", labelLatex: "\\text{durée}=", unite: "min", placeholder: "ex : 391 ou 6 h 31" },
        { label: "heure-marée", labelLatex: "\\text{heure-marée}=", unite: "min", placeholder: "ex : 137" },
      ];
    case "marnage":
      return [
        { label: "marnage", labelLatex: "\\text{marnage}=", unite: "m", placeholder: "ex : 13,77" },
        { label: "fraction du marnage", labelLatex: "\\text{fraction}=", placeholder: "ex : 13/17" },
      ];
    case "hauteur":
      return [
        { label: "heure", labelLatex: "\\text{heure}=", placeholder: "ex : 8 h 59 ou 8:59" },
        { label: "hauteur d'eau", labelLatex: "\\text{hauteur}=", unite: "m", placeholder: "ex : 4,53" },
      ];
    case "modele":
      return [{ label: "hauteur selon le modèle", labelLatex: `h(${e0(_e)})=`, unite: "m", placeholder: "ex : 4,38" }];
  }
}
const e0 = (e: E) => `${e.k * heureMaree(e)}`;

/* ------------------------------------------------------------------------------------------------
 * Aides
 * ---------------------------------------------------------------------------------------------- */

export function aide1(e: E, phase: PhaseDouziemes): AideEcran {
  switch (phase) {
    case "duree":
      return { texte: [tx(`La durée de la marée va de la ${monte(e) ? "basse" : "pleine"} mer à la ${monte(e) ? "pleine" : "basse"} mer. L'heure-marée en est le sixième ${COURS_11} :`)], latex: "\\text{heure-marée}=\\dfrac{\\text{durée de la marée}}{6}" };
    case "marnage":
      return { texte: [tx(`Le marnage est l'écart entre la pleine mer et la basse mer. Pendant les six heures-marée, la mer ${monte(e) ? "monte" : "descend"} de 1, 2, 3, 3, 2 puis 1 douzième du marnage ${COURS_11} : additionne ces douzièmes.`)] };
    case "hauteur":
      return { texte: [tx(`Ajoute les heures-marée à l'heure du début. La mer ${verbe(e)} de la fraction trouvée du marnage depuis le début :`)], latex: monte(e) ? "\\text{hauteur}=\\text{basse mer}+\\text{fraction}\\times\\text{marnage}" : "\\text{hauteur}=\\text{pleine mer}-\\text{fraction}\\times\\text{marnage}" };
    case "modele":
      return { texte: [tx("Remplace t par le nombre de minutes écoulées depuis le début de la marée. La calculatrice doit être en radians.")] };
  }
}

export function aide2(e: E, phase: PhaseDouziemes): AideEcran | null {
  switch (phase) {
    case "duree":
      return { texte: [tx(`Ici, compte le temps de ${heureT(e.debut)} à ${heureT(fin(e))}, puis divise par 6.`)] };
    case "marnage": {
      const termes = CUMUL_DOUZIEMES.slice(1, e.k + 1).map((c, i) => `${c - CUMUL_DOUZIEMES[i]}`);
      return { texte: [tx(`Ici, après ${hmT(e.k)} :`)], latex: `\\dfrac{${termes.join("+")}}{12}` };
    }
    case "hauteur":
      return {
        texte: [tx("Ici :")],
        latex: `${heureL(e.debut)}+${e.k}\\times ${heureMaree(e)}\\ \\text{min}\\qquad ${nombreL(monte(e) ? e.basse : e.pleine, 2)}${monte(e) ? "+" : "-"}${fractionL(e)}\\times ${nombreL(marnage(e), 2)}`,
      };
    case "modele":
      return { texte: [tx("Ici :")], latex: `h(${e0(e)})=${nombreL(milieu(e), 3)}${monte(e) ? "-" : "+"}${nombreL(demiMarnage(e), 3)}\\cos\\left(\\dfrac{${e0(e)}\\pi}{${e.D}}\\right)` };
  }
}

export function messageIllisible(_e: E, phase: PhaseDouziemes): string {
  if (phase === "duree") return "Durée non reconnue : écris un nombre de minutes ou une durée, par exemple 372 ou 6 h 12. Cette saisie ne compte pas comme une tentative.";
  if (phase === "hauteur") return "Heure ou hauteur non reconnue : écris l'heure, par exemple 8 h 59 (ou 8:59), et la hauteur, par exemple 4,53. Cette saisie ne compte pas comme une tentative.";
  if (phase === "marnage") return "Nombre non reconnu : écris le marnage, par exemple 9,12, et la fraction, par exemple 3/12 ou 1/4. Cette saisie ne compte pas comme une tentative.";
  return "Nombre non reconnu : écris une hauteur, par exemple 4,38. Cette saisie ne compte pas comme une tentative.";
}

/* ------------------------------------------------------------------------------------------------
 * Réponses
 * ---------------------------------------------------------------------------------------------- */

const egalOuEnv = (x: number) => (Math.abs(x * 100 - Math.round(x * 100)) < 1e-6 ? "=" : "\\approx ");

export function reponse(e: E, phase: PhaseDouziemes): Frag[] {
  switch (phase) {
    case "duree":
      return [lx(`\\text{durée}=${e.D}\\ \\text{min}`), tx(` (${Math.floor(e.D / 60)} h ${String(e.D % 60).padStart(2, "0")} min) ; `), lx(`\\text{heure-marée}=${heureMaree(e)}\\ \\text{min}`)];
    case "marnage":
      return [lx(`\\text{marnage}=${mL(marnage(e))}`), tx(" ; "), lx(`\\text{fraction}=${fractionL(e)}`)];
    case "hauteur":
      return [tx(`à ${heureT(instant(e))}, `), lx(`\\text{hauteur}${egalOuEnv(hauteurRegle(e))}${mL(hauteurRegle(e))}`)];
    case "modele":
      return [lx(`h(${e0(e)})${egalOuEnv(hauteurModele(e))}${mL(hauteurModele(e))}`), tx(ecartTexte(e))];
  }
}

/** Phrase de comparaison règle / modèle (écart au centième). */
export function ecartTexte(e: E): string {
  const ecart = Math.abs(Math.round(hauteurModele(e) * 100) - Math.round(hauteurRegle(e) * 100));
  return ecart === 0 ? " : la règle donne la même valeur, au centième." : ` : écart de ${nombreL(ecart / 100, 2).replace("{,}", ",")} m avec la règle des douzièmes.`;
}

export const recap = reponse;
export { fractionCumulee };
