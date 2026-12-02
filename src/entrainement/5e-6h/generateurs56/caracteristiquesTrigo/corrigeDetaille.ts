import type { EtapeCorrection, LigneCalcul } from "../../../export/genererFeuilleExercices";
import { calcul, lettreEtape, ligne, piege, resultat, texte, utilise } from "../../../export/corrigeTableau";
import { npL, qL } from "../communTrigo56/outilsTrigo56";
import type { ExerciceCT } from "./index";
import { absQ } from "./index";
import type { PhaseCT } from "./ui/format";
import { amplitudeL, appelSansCoefL, argL, coursDe, estTan, familleDe, imageBornes, nombreQL, periodeL, phases, reponse, sorteRacines } from "./ui/format";

/**
 * Corrigé détaillé « comme au tableau » de `56gen46` (cours, points 6 et 7), une lettre par écran :
 * chaque caractéristique justifiée par le cercle trigonométrique (fonctions de référence) ou par la
 * transformation de la fonction de référence (période divisée par |ω|, bornes multipliées par |A| puis
 * décalées de b, racines divisées par ω).
 */

const t = texte;

const fnDe = (e: ExerciceCT): string => (e.variante === "reference" ? e.fn : e.variante === "tangente" ? "tan" : e.fn);

function etape(e: ExerciceCT, p: PhaseCT, l: string): EtapeCorrection[] {
  const c = coursDe(e);
  const fn = fnDe(e);
  const ref = e.variante === "reference";
  const arg = ref ? "x" : argL(e.omega);
  const w = ref ? "1" : npL(e.omega);
  switch (p) {
    case "domaine": {
      if (!estTan(e)) return [utilise(l, [t(`Le point image d'un réel existe toujours ${c}.`)]), calcul(l, [ligne(`\\text{dom}\\,f=\\mathbb{R}`, "aucune valeur interdite")]), resultat(l, reponse(e, p)), piege(l, [t("Confondre domaine et ensemble image : [−1 ; 1] est l'ensemble image.")])];
      const lignes: LigneCalcul[] = [ligne(`\\tan(${arg})=\\dfrac{\\sin(${arg})}{\\cos(${arg})}`, "quotient : il faut cos ≠ 0")];
      lignes.push(ligne(`\\cos(${arg})=0\\iff ${arg}=\\dfrac{\\pi}{2}+k\\pi`, "le point image est en haut ou en bas du cercle"));
      if (!ref) lignes.push(ligne(familleDe(e, "demi"), "on divise par ω"));
      return [utilise(l, [t(`tan x = sin x / cos x n'existe que si cos x ≠ 0 ${c}.`)]), calcul(l, lignes), resultat(l, reponse(e, p)), piege(l, [t("Retirer les multiples de π : ce sont les racines de tan, pas ses valeurs interdites.")])];
    }
    case "periode": {
      if (ref) {
        return [
          utilise(l, [t(fn === "tan" ? `Deux points diamétralement opposés du cercle ont la même tangente ${c}.` : `Après un tour complet, on retrouve le même point du cercle ${c}.`)]),
          calcul(l, [ligne(fn === "tan" ? "\\tan(x+\\pi)=\\tan x" : `\\${fn}(x+2\\pi)=\\${fn} x`, fn === "tan" ? "demi-tour" : "un tour")]),
          resultat(l, reponse(e, p)),
          piege(l, [t(fn === "tan" ? "Répondre 2π : π suffit déjà pour la tangente." : "Répondre π : après un demi-tour, le sinus et le cosinus changent de signe.")]),
        ];
      }
      const base = estTan(e) ? "\\pi" : "2\\pi";
      return [
        utilise(l, [t(`Multiplier x par ω divise la période de la fonction de référence par |ω| ${c}.`)]),
        calcul(l, [ligne(`T=\\dfrac{${base}}{|\\omega|}=\\dfrac{${base}}{${w}}=${periodeL(e)}`, `période de ${fn} : ${estTan(e) ? "π" : "2π"}`)]),
        resultat(l, reponse(e, p)),
        piege(l, [t("Multiplier par ω au lieu de diviser : plus ω est grand, plus la courbe se répète vite.")]),
      ];
    }
    case "image": {
      if (estTan(e)) return [utilise(l, [t(`Le point T de la tangente au cercle en A parcourt toute la droite ${c}.`)]), calcul(l, [ligne("\\text{im}\\,f=\\mathbb{R}", "tan prend toutes les valeurs réelles")]), resultat(l, reponse(e, p)), piege(l, [t("Répondre [−1 ; 1] : seuls le sinus et le cosinus sont bornés.")])];
      if (ref) return [utilise(l, [t(`sin x et cos x sont les coordonnées d'un point du cercle de rayon 1 ${c}.`)]), calcul(l, [ligne(`-1\\leq\\${fn} x\\leq 1`, "bornes atteintes")]), resultat(l, reponse(e, p)), piege(l, [t("Ouvrir les crochets : les valeurs −1 et 1 sont atteintes.")])];
      if (e.variante !== "sinusoide") return [];
      const [mn, mx] = imageBornes(e)!;
      const A = qL(e.A);
      const a = qL(absQ(e.A));
      const appelF = appelSansCoefL(e);
      const lignes: LigneCalcul[] = [ligne(`-1\\leq ${appelF}\\leq 1`, "fonction de référence")];
      lignes.push(ligne(`-${a}\\leq ${A === "1" ? "" : A === "-1" ? "-" : A}${appelF}\\leq ${a}`, e.A.n < 0 ? "on multiplie par A < 0 : les bornes s'échangent" : "on multiplie par A"));
      lignes.push(ligne(`${nombreQL(mn)}\\leq f(x)\\leq ${nombreQL(mx)}`, `on ajoute b = ${e.b}`.replace("-", "−")));
      return [utilise(l, [t(`On part des bornes de la fonction de référence, on multiplie par A, puis on ajoute b ${c}.`)]), calcul(l, lignes), resultat(l, reponse(e, p)), piege(l, [t("Oublier d'ajouter b aux deux bornes, ou garder le signe de A.")])];
    }
    case "racines": {
      const sorte = sorteRacines(e);
      const lignes: LigneCalcul[] = [];
      if (ref) lignes.push(ligne(sorte === "demi" ? "\\cos x=0\\iff x=\\dfrac{\\pi}{2}+k\\pi" : `\\${fn} x=0\\iff x=k\\pi`, sorte === "demi" ? "points en haut et en bas du cercle" : "points de l'axe horizontal"));
      else {
        lignes.push(ligne(`f(x)=0\\iff ${appelSansCoefL(e)}=0`, e.variante === "sinusoide" ? "A ≠ 0 et b = 0" : "A ≠ 0"));
        lignes.push(ligne(`${appelSansCoefL(e)}=0\\iff ${arg}=${sorte === "demi" ? "\\dfrac{\\pi}{2}+k\\pi" : "k\\pi"}`, `racines de ${fn}`));
        lignes.push(ligne(familleDe(e, sorte), "on divise par ω"));
      }
      return [utilise(l, [t(sorte === "demi" ? `Le cosinus s'annule en π/2 + kπ (k entier) ${c}.` : `${fn === "tan" ? "La tangente" : "Le sinus"} s'annule en kπ (k entier) ${c}.`)]), calcul(l, lignes), resultat(l, reponse(e, p)), piege(l, [t(ref ? "Ajouter 2kπ au lieu de kπ : il y a deux racines par tour." : "Oublier de diviser le pas kπ par ω, en plus du premier terme.")])];
    }
    case "amplitude": {
      if (estTan(e)) return [utilise(l, [t(`L'amplitude est la moitié de l'écart entre le maximum et le minimum ${c}.`)]), calcul(l, [ligne("\\text{im}\\,f=\\mathbb{R}", "ni maximum ni minimum")]), resultat(l, reponse(e, p)), piege(l, [t("Donner une amplitude à tan : sa courbe monte et descend sans limite.")])];
      if (ref) return [utilise(l, [t(`L'amplitude est la moitié de l'écart entre le maximum et le minimum ${c}.`)]), calcul(l, [ligne("\\dfrac{1-(-1)}{2}=1", "maximum 1, minimum −1")]), resultat(l, reponse(e, p)), piege(l, [t("Répondre 2 : c'est l'écart entier, pas sa moitié.")])];
      return [utilise(l, [t(`L'amplitude d'une fonction A sin(ωx) + b ou A cos(ωx) + b est |A| ${c}.`)]), calcul(l, [ligne(`|A|=\\left|${e.variante === "sinusoide" ? qL(e.A) : ""}\\right|=${amplitudeL(e)}`, "valeur absolue")]), resultat(l, reponse(e, p)), piege(l, [t("Garder le signe de A : une amplitude est toujours positive.")])];
    }
    case "asymptotes":
      return [utilise(l, [t(`Le graphique de tan a une asymptote verticale en chaque valeur exclue de son domaine ${c}.`)]), calcul(l, [ligne("\\cos x=0\\iff x=\\dfrac{\\pi}{2}+k\\pi", "tan n'y est pas définie")]), resultat(l, reponse(e, p)), piege(l, [t("Prendre les racines x = kπ : la courbe y coupe l'axe, elle ne s'y envole pas.")])];
  }
}

export function correctionDetailleeCT(e: ExerciceCT): EtapeCorrection[] {
  return phases(e).flatMap((p, i) => etape(e, p, lettreEtape(i)));
}
