import type { EtapeCorrection } from "../../../export/genererFeuilleExercices";
import { calcul, latex, ligne, piege, resultat, texte, utilise, verification } from "../../../export/corrigeTableau";
import { latexF, valF } from "../../commun56/fraction56";
import type { ExerciceLagrange } from "./index";
import { decL, sApplique } from "./index";
import { COURS_7, grandeur, ouvertL, raisonContinuite, raisonDerivabilite, reponse, tauxL } from "./format";
import { nbL } from "../../commun56/lecture56";

/**
 * Corrigé détaillé « comme au tableau » de `56gen104`, une lettre par écran.
 */

const t = texte;
const f = latex;
type E = ExerciceLagrange;
const parL = (s: string) => (s.startsWith("-") ? `(${s})` : s);

function etapesValeursC(e: E, lettre: string, rolle: boolean): EtapeCorrection[] {
  const lignes = [ligne(rolle ? "f'(c)=0" : `f'(c)=${latexF(e.taux)}`, rolle ? "tangente horizontale" : "tangente parallèle à la sécante"), ligne(e.equationL, "on remplace f′(c) et on réduit")];
  const toutes = [...e.solutions, ...e.rejetees].sort((x, y) => x.v - y.v);
  if (toutes.length > 0) lignes.push(ligne(toutes.length === 1 ? `c=${toutes[0].l}` : toutes.map((s) => `c=${s.l}`).join("\\ \\text{ ou }\\ "), e.gabarit === "sin" || e.gabarit === "cos" ? "seule solution dans l'intervalle ouvert" : "on résout l'équation"));
  for (const r of e.rejetees) lignes.push(ligne(`${r.l}\\notin ${ouvertL(e)}`, "on la rejette"));
  const c0 = e.solutions[0];
  return [
    utilise(lettre, [t(rolle ? `Théorème de Rolle ${COURS_7} : on cherche c dans l'intervalle ouvert tel que f′(c) = 0.` : `Théorème de Lagrange ${COURS_7} : on cherche c dans l'intervalle ouvert tel que f′(c) soit égal au taux moyen.`)]),
    calcul(lettre, lignes),
    resultat(lettre, reponse(e, "valeursC")),
    verification(lettre, [t("Contrôle : "), f(`f'(${c0.l})\\approx ${nbL(e.fp(c0.v), 4)}`), t(rolle ? ", c'est bien 0." : `, c'est bien le taux ${nbL(valF(e.taux), 4).replace("-", "−")}.`)]),
    piege(lettre, e.rejetees.length > 0 ? [t("Garder une solution qui n'est pas dans l'intervalle ouvert.")] : e.solutions.length === 2 ? [t("Oublier une des deux solutions.")] : [t("Prendre le milieu de l'intervalle sans résoudre : ce n'est vrai que pour un polynôme du 2e degré.")]),
  ];
}

export function correctionDetailleeLagrange(e: E): EtapeCorrection[] {
  switch (e.variante) {
    case "hypotheses":
      return [
        utilise("a", [t("Une fonction n'est pas continue là où elle n'est pas définie, ou là où son graphique fait un saut.")]),
        calcul("a", [ligne(`f(x)=${e.fL}`, raisonContinuite(e))]),
        resultat("a", reponse(e, "continuite")),
        piege("a", [t("Oublier de vérifier les bornes : la continuité est demandée sur l'intervalle FERMÉ.".replace("FERMÉ", "fermé"))]),
        utilise("b", [t("Une fonction n'est pas dérivable en un point anguleux, en un point à tangente verticale, ou là où elle n'est pas continue.")]),
        calcul("b", [ligne(`f(x)=${e.fL}`, raisonDerivabilite(e))]),
        resultat("b", reponse(e, "derivabilite")),
        piege("b", [t("Exiger la dérivabilité aux bornes : le théorème la demande seulement sur l'intervalle ouvert.")]),
        utilise("c", [t(`Théorème de Lagrange ${COURS_7} : continue sur [a ; b] et dérivable sur ]a ; b[, alors il existe c dans ]a ; b[ tel que f′(c) = (f(b) − f(a)) ⁄ (b − a).`)]),
        calcul("c", [ligne(sApplique(e) ? `f'(c)=${tauxL(e)}` : `\\text{une hypothèse manque}\\implies \\text{aucune conclusion}`, sApplique(e) ? "pour au moins un réel c de l'intervalle ouvert : les deux hypothèses sont vérifiées" : "le théorème ne s'applique pas")]),
        resultat("c", reponse(e, "conclusion")),
        piege("c", [t(sApplique(e) ? "Croire que le théorème donne exactement un réel c : il en garantit au moins un." : "Conclure qu'aucun c n'existe : sans les hypothèses, le théorème ne dit rien.")]),
      ];
    case "trouverC":
      return [
        utilise("a", [t("Le taux moyen entre a et b est la pente de la sécante : (f(b) − f(a)) ⁄ (b − a).")]),
        calcul("a", [ligne(`f(${e.aL})=${latexF(e.fa)}`, "on remplace x par a"), ligne(`f(${e.bL})=${latexF(e.fb)}`, "on remplace x par b"), ligne(`${tauxL(e)}=\\dfrac{${latexF(e.fb)}-${parL(latexF(e.fa))}}{${e.bL}-${parL(e.aL)}}=${latexF(e.taux)}`, "on calcule")]),
        resultat("a", reponse(e, "taux")),
        piege("a", [t("Inverser la fraction : la différence des images est au numérateur.")]),
        utilise("b", [t("Dérivées usuelles et règles de calcul (points 3 et 4).")]),
        calcul("b", [ligne(`f'(x)=${e.fpL}`, "on dérive")]),
        resultat("b", reponse(e, "deriveeF")),
        piege("b", [t("Oublier un terme ou un exposant en dérivant.")]),
        ...etapesValeursC(e, "c", false),
      ];
    case "rolle":
      return [
        utilise("a", [t(`Théorème de Rolle ${COURS_7} : il faut f continue sur [a ; b], dérivable sur ]a ; b[, et f(a) = f(b).`)]),
        calcul("a", [ligne(`f(${e.aL})=${latexF(e.fa)}`, "on remplace x par a"), ligne(`f(${e.bL})=${latexF(e.fb)}`, "on remplace x par b"), ligne(`f(${e.aL})=f(${e.bL})`, "les hypothèses de Rolle sont vérifiées")]),
        resultat("a", reponse(e, "images")),
        piege("a", [t("Oublier de vérifier f(a) = f(b) avant d'utiliser le théorème de Rolle.")]),
        utilise("b", [t("Dérivées usuelles et règles de calcul (points 3 et 4).")]),
        calcul("b", [ligne(`f'(x)=${e.fpL}`, "on dérive")]),
        resultat("b", reponse(e, "deriveeF")),
        piege("b", [t(e.gabarit === "cos" ? "Oublier le « − » de la dérivée du cosinus." : "Oublier un terme ou un exposant en dérivant.")]),
        ...etapesValeursC(e, "c", true),
      ];
    case "contexte": {
      const g = grandeur(e);
      const d = e.donnees;
      const calc =
        e.contexte === "toboggan"
          ? ligne(`p_{\\text{moy}}=\\dfrac{0-${decL(d[0])}}{${decL(d[1])}-0}=${decL(valF(e.taux))}`, "hauteur finale moins hauteur initiale, sur la longueur")
          : e.contexte === "tgv"
            ? ligne(`a_{\\text{moy}}=\\dfrac{${d[3]}-${d[2]}}{${d[1]}-${d[0]}}=${decL(valF(e.taux))}`, "variation de vitesse sur la durée")
            : ligne(`v_{\\text{moy}}=\\dfrac{${d[0]}}{${decL(d[1])}}=${decL(valF(e.taux))}`, "distance sur durée");
      return [
        utilise("a", [t("Une moyenne de variation est un taux moyen : la variation de la grandeur divisée par la variation de la variable.")]),
        calcul("a", [calc]),
        resultat("a", [f(`${g.labelLatex}${g.valeurL}`)]),
        piege("a", [t(e.contexte === "toboggan" ? "Oublier le signe : le toboggan descend, la pente est négative." : "Diviser dans le mauvais sens.")]),
        utilise("b", [t(`Théorème de Lagrange ${COURS_7} : la fonction est continue et dérivable, donc la valeur instantanée (dérivée) égale la moyenne au moins une fois.`)]),
        calcul("b", [ligne(`${e.contexte === "toboggan" ? "h'" : e.contexte === "tgv" ? "v'" : "d'"}(c)=${decL(valF(e.taux))}`, "pour au moins un c de l'intervalle ouvert : le théorème s'applique")]),
        resultat("b", reponse(e, "conclusionContexte")),
        piege("b", [t("Croire que ce point est au milieu : le théorème dit qu'il existe, pas où il est.")]),
      ];
    }
  }
}
