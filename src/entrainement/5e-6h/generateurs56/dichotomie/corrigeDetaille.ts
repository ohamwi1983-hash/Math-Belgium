import type { EtapeCorrection } from "../../../export/genererFeuilleExercices";
import { calcul, latex, lettreEtape, ligne, piege, resultat, texte, utilise, verification } from "../../../export/corrigeTableau";
import { nbL } from "../../commun56/lecture56";
import type { ExerciceDicho } from "./index";
import type { PhaseDicho } from "./format";
import { COURS_5, intervalleL, numL, phasesDicho, precisionL, reponse, valeurL } from "./format";

/**
 * Corrigé détaillé « comme au tableau » de `56gen79`, une lettre par écran : images aux bornes, hypothèses de Bolzano,
 * deux pas de dichotomie, nombre de pas, valeur approchée ; cas impossible : minoration de f.
 */

const t = texte;
const f = latex;
type E = ExerciceDicho;

const raisonContinuite = (e: E) =>
  e.continuite === "polynôme" ? "f est un polynôme : continue sur ℝ" : e.continuite === "tan" ? "tan est continue sur ]−π/2 ; π/2[, qui contient l'intervalle" : e.continuite === "racine" ? "somme de fonctions continues sur ℝ" : "sin et cos sont continues sur ℝ";

/** Amplitude b − a écrite en fraction de puissance de 2. */
function lignesNombrePas(e: E) {
  const n = e.nombrePas;
  const amp = e.b - e.a;
  return [
    ligne(`\\dfrac{${numL(amp)}}{2^{${n - 1}}}=${nbL(amp / 2 ** (n - 1), 7)}\\geqslant ${precisionL(e.precision)}`, `${n - 1} pas : pas assez`),
    ligne(`\\dfrac{${numL(amp)}}{2^{${n}}}=${nbL(amp / 2 ** n, 7)}<${precisionL(e.precision)}`, `${n} pas suffisent`),
  ];
}

function etape(e: E, p: PhaseDicho, l: string): EtapeCorrection[] {
  switch (p) {
    case "depart":
      return [
        utilise(l, [t(e.variante === "trigo" ? "On remplace x par chaque borne (calculatrice en mode radian)." : "On remplace x par chaque borne.")]),
        calcul(l, [ligne(`f(${numL(e.a)})${valeurL(e, e.fa)}`, "borne de gauche"), ligne(`f(${numL(e.b)})${valeurL(e, e.fb)}`, "borne de droite")]),
        resultat(l, reponse(e, p)),
        piege(l, [t(e.variante === "trigo" ? "Calculer en degrés : les angles sont en radians." : "Se tromper de signe sur une puissance impaire d'un nombre négatif.")]),
      ];
    case "commencer":
      return [
        utilise(l, [t(`Théorème de Bolzano ${COURS_5} : f continue sur [a ; b] et f(a) · f(b) < 0 garantissent au moins un zéro dans ]a ; b[.`)]),
        calcul(l, [ligne(`f(x)=${e.fL}`, raisonContinuite(e)), ligne(`f(${numL(e.a)})\\cdot f(${numL(e.b)})${e.impossible ? ">" : "<"}0`, e.impossible ? "même signe" : "signes contraires")]),
        resultat(l, reponse(e, p)),
        piege(l, [t("Commencer la dichotomie sans vérifier que les images aux bornes sont de signes contraires.")]),
      ];
    case "pas1":
    case "pas2": {
      const s = e.pas[p === "pas1" ? 0 : 1];
      const nouv = s.gauche ? intervalleL(s.g, s.m) : intervalleL(s.m, s.d);
      return [
        utilise(l, [t("On coupe l'intervalle en deux et on garde la moitié où f change de signe.")]),
        calcul(l, [
          ligne(`m=\\dfrac{${numL(s.g)}+${s.d < 0 ? `(${numL(s.d)})` : numL(s.d)}}{2}=${numL(s.m)}`, "milieu"),
          ligne(`f(${numL(s.m)})\\approx ${nbL(s.fm, 4)}${s.fm > 0 ? ">" : "<"}0`, "signe de f(m)"),
          ligne(`f(${numL(s.gauche ? s.g : s.d)})\\cdot f(${numL(s.m)})<0`, `le changement de signe est dans ${s.gauche ? "la moitié gauche" : "la moitié droite"}`),
        ]),
        resultat(l, [t("Nouvel intervalle : "), f(nouv)]),
        piege(l, [t("Garder la moitié où f garde le même signe.")]),
      ];
    }
    case "nombrePas":
      return [
        utilise(l, [t("Chaque pas divise l'amplitude par 2 : après n pas, elle vaut (b − a) ⁄ 2ⁿ.")]),
        calcul(l, lignesNombrePas(e)),
        resultat(l, reponse(e, p)),
        piege(l, [t("Prendre un pas de moins : l'amplitude doit être strictement plus petite que la précision.")]),
      ];
    case "valeur":
      return [
        utilise(l, [t("Après le dernier pas, tout nombre du dernier intervalle est à moins de la précision du zéro.")]),
        calcul(l, [ligne(`x_{0}\\in [${nbL(e.final[0], 9)}\\,;\\,${nbL(e.final[1], 9)}]`, `intervalle après ${e.nombrePas} pas`), ligne(`x_{0}\\approx ${nbL(e.zero, e.precision)}`, `valeur à ${precisionL(e.precision).replace("{,}", ",")} près`)]),
        resultat(l, reponse(e, p)),
        verification(l, [t("Contrôle : "), f(`f(${nbL(e.zero, e.precision)})\\approx ${nbL(e.f(Number(e.zero.toFixed(e.precision))), 5)}`), t(", presque 0.")]),
        piege(l, [t("Arrêter trop tôt : l'amplitude doit être plus petite que la précision demandée.")]),
      ];
    case "zeros":
      return [
        utilise(l, [t("Si f(a) · f(b) > 0, le théorème de Bolzano ne dit rien. On montre directement que f(x) ne s'annule jamais.")]),
        calcul(l, [ligne(e.minoration, "on minore chaque terme (un carré est positif, sin et cos valent au moins −1)")]),
        resultat(l, reponse(e, p)),
        piege(l, [t("Conclure « aucun zéro » seulement parce que f(a) · f(b) > 0 : ce n'est pas une preuve.")]),
      ];
  }
}

export function correctionDetailleeDicho(e: E): EtapeCorrection[] {
  return phasesDicho(e).flatMap((p, i) => etape(e, p, lettreEtape(i)));
}
