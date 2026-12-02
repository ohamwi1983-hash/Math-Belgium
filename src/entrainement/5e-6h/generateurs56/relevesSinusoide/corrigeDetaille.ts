// Copie 5e (6h) de `5e-4h/generateurs5e/relevesSinusoide/corrigeDetaille.ts` (56gen41 ← 5gen57, chantier D2 du 02/12/2026) — copiée pour que les deux années puissent diverger.
import type { EtapeCorrection, LigneCalcul } from "../../../export/genererFeuilleExercices";
import { calcul, latex, ligne, piege, resultat, texte, utilise, verification } from "../../../export/corrigeTableau";
import type { ExerciceRelevesSinusoide } from "./core/relevesSinusoide";
import { modele } from "./core/relevesSinusoide";
import { exactA, nbL } from "../../../5e-4h/ui5e/nombresTrigo";
import { modeleL, nomF, omegaExactL, pL, reponse, TL, uniteLongue, vL } from "./ui/formatRelevesSinusoide";
import { MOIS, UCCLE } from "./index";

/**
 * Corrigé détaillé « comme au tableau » de `56gen41` (cours, point 10) : a) extrêmes et période ; b) A, b, ω ;
 * c) φ = π/2 − ω·t_max, modèle et contrôle au minimum ; d) prévision (argument écrit à quatre décimales, valeur
 * calculée sans arrondi intermédiaire) ; e) (Uccle, douzièmes) écart entre le tableau et le modèle, avec la
 * comparaison sur quatre lignes du tableau. Valeurs approchées depuis les valeurs exactes.
 */

type E = ExerciceRelevesSinusoide;
const t = texte;
const f = latex;
const COURS = "(cours, point 10)";
const egal = (x: number, d: number) => (exactA(x, d) ? `=${nbL(x, d)}` : `\\approx ${nbL(x, d, true)}`);
const par = (s: string) => (s.startsWith("-") ? `(${s})` : s);

function etapeLecture(e: E): EtapeCorrection[] {
  const sq = "a";
  const lignes: LigneCalcul[] = [];
  if (e.variante === "juneau") {
    lignes.push(ligne(`\\max=18+\\dfrac{16}{60}+\\dfrac{50}{3600}${egal(e.max, 4)}`, "18 h 16 min 50 s en heures décimales"));
    lignes.push(ligne(`\\min=6+\\dfrac{22}{60}+\\dfrac{50}{3600}${egal(e.min, 4)}`, "6 h 22 min 50 s en heures décimales"));
    lignes.push(ligne(`T=365`, "une année de 365 jours"));
  } else if (e.variante === "temp24h") {
    lignes.push(ligne(`\\max=${vL(e, e.max, 0)}`, "donné dans l'énoncé"));
    lignes.push(ligne(`\\min=${vL(e, e.min, 0)}`, "donné dans l'énoncé"));
    lignes.push(ligne(`T=24`, "une journée"));
  } else {
    const rMax = e.releves.find((r) => r.valeur === e.max)!;
    const rMin = e.releves.find((r) => r.valeur === e.min)!;
    const maree = e.variante === "maree" || e.variante === "maree12";
    lignes.push(ligne(`\\max=${vL(e, e.max)}`, maree ? `pleine mer (${rMax.heure})` : `plus grande valeur du tableau (${rMax.libelle})`));
    lignes.push(ligne(`\\min=${vL(e, e.min)}`, maree ? `basse mer (${rMin.heure})` : `plus petite valeur du tableau (${rMin.libelle})`));
    if (e.variante === "maree") {
      const [p1, , p2] = e.releves;
      lignes.push(ligne(`T=${nbL(p2.t, 1)}-${nbL(p1.t, 1)}=${TL(e)}`, "entre deux pleines mers"));
    } else if (e.variante === "maree12") {
      lignes.push(ligne(`T=2\\times(${nbL(e.releves[6].t, 1)}-${nbL(e.releves[0].t, 1)})=${TL(e)}`, "la marée montante dure une demi-période"));
    } else lignes.push(ligne(`T=${TL(e)}`, "un an"));
  }
  return [
    utilise(sq, [t("Le maximum et le minimum sont les valeurs extrêmes ; la période est la durée d'un cycle complet, entre deux maximums "), t(COURS), t(".")]),
    calcul(sq, lignes),
    resultat(sq, reponse(e, "lecture")),
    piege(sq, e.variante === "juneau" ? [t("Écrire 18,16 pour 18 h 16 min : une minute vaut "), f("\\dfrac{1}{60}"), t(" h, pas un centième d'heure.")] : [t("Prendre pour période la durée entre un maximum et un minimum : ce n'est qu'une demi-période.")]),
  ];
}

function etapeParametres(e: E): EtapeCorrection[] {
  const sq = "b";
  const d = e.variante === "juneau" ? 4 : e.variante === "temp24h" ? 0 : e.decimales;
  const mx = nbL(e.max, d);
  const mn = par(nbL(e.min, d));
  return [
    utilise(sq, [t("Amplitude et décalage vertical à partir des extrêmes, pulsation à partir de la période "), t(COURS), t(" : "), f("A=\\dfrac{\\max-\\min}{2}"), t(", "), f("b=\\dfrac{\\max+\\min}{2}"), t(", "), f("\\omega=\\dfrac{2\\pi}{T}"), t(".")]),
    calcul(sq, [
      ligne(`A=\\dfrac{${mx}-${mn}}{2}${egal(e.A, 4)}`, "demi-écart des extrêmes"),
      ligne(`b=\\dfrac{${mx}+${mn}}{2}${egal(e.b, 4)}`, "moyenne des extrêmes"),
      ligne(`\\omega=${omegaExactL(e)}\\approx ${nbL(e.omega, 4, true)}`, "en radians par unité de temps"),
    ]),
    resultat(sq, reponse(e, "parametres")),
    piege(sq, [t("Prendre "), f("A=\\max-\\min"), t(" ou "), f("\\omega=\\dfrac{T}{2\\pi}"), t(".")]),
  ];
}

function lignesTMax24h(e: E): LigneCalcul[] {
  const i = e.indice24h!;
  if (i.type === "min") return [ligne(`t_{\\max}=${i.h}+12=${e.tMax}`, "le maximum vient une demi-période (12 h) après le minimum")];
  return [ligne(`t_{\\max}=${i.h}+6=${e.tMax}`, i.type === "moyenne" ? "en montant, la courbe passe par la moyenne un quart de période (6 h) avant le maximum" : "la courbe monte à cette heure (maximum l'après-midi) : le maximum vient 6 h plus tard")];
}

function etapePhase(e: E): EtapeCorrection[] {
  const sq = "c";
  const tm = nbL(e.tMax, 1);
  const fmin = modele(e, e.tMin);
  const lignes: LigneCalcul[] = e.variante === "temp24h" ? lignesTMax24h(e) : [];
  const brut = Math.PI / 2 - e.omega * e.tMax;
  if (Math.abs(brut - e.phi) < 1e-9) lignes.push(ligne(`\\varphi=\\dfrac{\\pi}{2}-${omegaExactL(e)}\\cdot ${tm}\\approx ${nbL(e.phi, 4, true)}`, `maximum en t = ${tm.replace("{,}", ",")}`));
  else {
    lignes.push(ligne(`\\dfrac{\\pi}{2}-${omegaExactL(e)}\\cdot ${tm}\\approx ${nbL(brut, 4, true)}`, `maximum en t = ${tm.replace("{,}", ",")}`));
    lignes.push(ligne(`\\varphi\\approx ${nbL(brut, 4, true)}${brut < e.phi ? "+" : "-"}2\\pi\\approx ${nbL(e.phi, 4, true)}`, brut < e.phi ? "on ajoute un tour pour revenir dans ]−π ; π]" : "on retire un tour pour revenir dans ]−π ; π]"));
  }
  return [
    utilise(sq, [t("Au maximum, le sinus vaut 1 : l'argument vaut "), f("\\dfrac{\\pi}{2}"), t(", d'où "), f("\\varphi=\\dfrac{\\pi}{2}-\\omega\\, t_{\\max}"), t(" "), t(COURS), t(".")]),
    calcul(sq, lignes),
    resultat(sq, [f(`\\varphi\\approx ${nbL(e.phi, 2, true)}`), t(", d'où "), f(modeleL(e))]),
    verification(sq, [t("Au minimum, une demi-période plus tard, le modèle redonne le minimum :")], [ligne(`${nomF(e)}(${nbL(e.tMin, 2)})=${pL(e.A)}\\sin\\left(\\dfrac{3\\pi}{2}\\right)+${pL(e.b)}${egal(fmin, 4)}`, "argument π/2 + π")]),
    piege(sq, [t("Écrire "), f("\\varphi=\\omega\\, t_{\\max}-\\dfrac{\\pi}{2}"), t(" (signe inversé) ou oublier "), f("\\dfrac{\\pi}{2}"), t(".")]),
  ];
}

function etapePrevision(e: E): EtapeCorrection[] {
  const sq = "d";
  const nom = nomF(e);
  const arg = e.omega * e.tPrev + e.phi;
  return [
    utilise(sq, [t("On remplace "), f("t"), t(` par ${e.tPrev} dans le modèle (calculatrice en mode radian, sans arrondir φ ni ω).`)]),
    calcul(sq, [
      ligne(`${nom}(${e.tPrev})=${pL(e.A)}\\sin\\left(${omegaExactL(e)}\\cdot ${e.tPrev}+\\varphi\\right)+${pL(e.b)}`, "le modèle"),
      ligne(`\\approx ${pL(e.A)}\\sin(${nbL(arg, 5, true)})+${pL(e.b)}`, "argument en radians"),
      ligne(`\\approx ${nbL(e.prevision, e.decimalesPrev, true)}`),
    ]),
    resultat(sq, reponse(e, "prevision")),
    verification(sq, [t(e.releves.length > 0 ? "La valeur est bien entre le minimum et le maximum, et proche des valeurs voisines du tableau." : "La valeur est bien entre le minimum et le maximum.")]),
    piege(sq, [t("Calculer le sinus en mode degré.")]),
  ];
}

function etapeEcart(e: E): EtapeCorrection[] {
  const sq = "e";
  const g = e.ecart!;
  const nom = nomF(e);
  const tl = nbL(g.t, 1);
  const lignes: LigneCalcul[] = [
    ligne(`${nom}(${tl})\\approx ${pL(e.A)}\\sin(${nbL(e.omega * g.t + e.phi, 5, true)})+${pL(e.b)}\\approx ${nbL(g.modele, 4, true)}`, "valeur du modèle"),
    ligne(`\\text{écart}=${nbL(g.valeurTable, e.decimales)}-${nbL(g.modele, 4, true)}${egal(g.ecart, 2)}`, e.variante === "uccle" ? "relevé − modèle" : "règle des douzièmes − modèle"),
  ];
  let comparaison: LigneCalcul[];
  if (e.variante === "uccle") {
    comparaison = [3, 6, 9, 12].map((m) => ligne(`${nom}(${m})\\approx ${nbL(modele(e, m), 2, true)}`, `relevé de ${MOIS[m - 1]} : ${nbL(UCCLE[m - 1], 1).replace("{,}", ",")} °C`));
  } else {
    comparaison = [1, 2, 4, 5].map((k) => {
      const r = e.releves[k];
      return ligne(`${nom}(${nbL(r.t, 1)})\\approx ${nbL(modele(e, r.t), 2, true)}`, `règle des douzièmes : ${nbL(r.valeur, 2).replace("{,}", ",")} m`);
    });
  }
  return [
    utilise(sq, [t(e.variante === "uccle" ? "On compare la valeur du modèle au relevé réel du même mois." : "On compare la valeur du modèle à la hauteur donnée par la règle des douzièmes au même instant.")]),
    calcul(sq, lignes),
    resultat(sq, reponse(e, "ecart")),
    verification(
      sq,
      [
        t(
          e.variante === "uccle"
            ? "Sur quatre mois, le modèle suit l'allure des relevés. Les écarts vont de quelques dixièmes à plus d'un degré : de vraies températures ne suivent pas exactement une sinusoïde."
            : "Sur quatre heures-marée, la règle et le modèle restent très proches. L'écart est nul après 2 et 4 heures-marée : la règle des douzièmes approche la sinusoïde.",
        ),
      ],
      comparaison,
    ),
    piege(sq, [t("Soustraire dans l'autre sens, ou comparer des valeurs prises à des instants différents.")]),
  ];
}

export function correctionDetailleeRelevesSinusoide(e: E): EtapeCorrection[] {
  return [...etapeLecture(e), ...etapeParametres(e), ...etapePhase(e), ...etapePrevision(e), ...(e.ecart ? etapeEcart(e) : [])];
}

export { uniteLongue };
