import type { EtapeCorrection, LigneCalcul } from "../../../export/genererFeuilleExercices";
import { calcul, latex, ligne, piege, resultat, texte, utilise, verification } from "../../../export/corrigeTableau";
import { nbL } from "../communTrigo56/outilsTrigo56";
import type { Assoc, ExerciceAA, ExerciceCercle, ExerciceSimplifier, ExerciceValeur, ExerciceVF } from "./index";
import { angleAssocie, regle, valeurFn } from "./index";
import { appelEL, appelValeurL, argL, COURS, combinaisonL, decompositionL, egaliteVraieL, figureCercle, refL, reponse, resultatL, SYMETRIE, termeL, thetaL, valeurL, valeurRefL } from "./ui/format";

/**
 * Corrigé détaillé « comme au tableau » de `56gen45` (cours, point 6), une lettre par écran.
 * Vrai ou faux : symétrie du cours, égalité juste, contrôle en a = π/6. Valeur exacte : décomposition,
 * signe par le quadrant, angle associé puis valeur remarquable. Simplifier : chaque terme, puis la
 * somme regroupée et un contrôle en a = 0,5. Cercle : symétrie de M, coordonnées du point.
 */

const t = texte;
const f = latex;
const LETTRES = "abc";

function corrigeVF(e: ExerciceVF): EtapeCorrection[] {
  return e.items.flatMap((it, i) => {
    const l = LETTRES[i];
    const vrai = regle(it.fn, it.assoc)!;
    const a = Math.PI / 6;
    const lignes: LigneCalcul[] = [ligne(egaliteVraieL(it), `le point image de ${nomCourt(it.assoc)} est ${SYM_COURTE[it.assoc]}`)];
    if (!it.vrai) lignes.push(ligne(`${termeL(it.droite)}\\neq ${termeL(vrai)}`, "dès que cette valeur n'est pas nulle"));
    return [
      utilise(l, [t(`Le point image de ${nomCourt(it.assoc)} se déduit de celui de a par une symétrie du cercle ${COURS}.`)]),
      calcul(l, lignes),
      resultat(l, reponse(e, (["vf1", "vf2", "vf3"] as const)[i])),
      verification(l, [t("Pour "), f("a=\\dfrac{\\pi}{6}"), t(" : le membre de gauche vaut environ "), f(nbL(valeurFn(it.fn, angleAssocie(it.assoc, a)), 3)), t(", celui de droite environ "), f(nbL(it.droite.signe * valeurFn(it.droite.fn, a), 3)), t(".")]),
      piege(l, [t(it.assoc.startsWith("demi") ? "Garder la même fonction : avec π/2, sinus et cosinus s'échangent." : "Se tromper de signe : seule la coordonnée qui change de côté devient opposée.")]),
    ];
  });
}

/** « le symétrique de celui de a par rapport à l'axe vertical »… */
const SYM_COURTE: Record<Assoc, string> = {
  moins: "le symétrique de celui de a par rapport à l'axe horizontal",
  piMoins: "le symétrique de celui de a par rapport à l'axe vertical",
  piPlus: "le symétrique de celui de a par rapport au centre O",
  demiPiMoins: "le symétrique de celui de a par rapport à la droite y = x",
  demiPiPlus: "l'image de celui de a par un quart de tour",
};

const nomCourt = (as: Assoc): string => ({ moins: "−a", piMoins: "π − a", piPlus: "π + a", demiPiMoins: "π/2 − a", demiPiPlus: "π/2 + a" })[as];

function corrigeValeur(e: ExerciceValeur): EtapeCorrection[] {
  const quadrant = { piMoins: "deuxième", piPlus: "troisième", moins: "quatrième" }[e.assoc];
  const signe = e.positif ? ">" : "<";
  const appelAssoc = `\\${e.fn}\\left(${argL(e.assoc).slice(0, -1)}${refL(e)}\\right)`;
  const lignesC: LigneCalcul[] = [ligne(`${appelValeurL(e)}=\\${e.fn}\\left(${decompositionL(e)}\\right)`, "on fait apparaître l'angle aigu")];
  if (e.forme === "aMoinsPi" || e.forme === "deuxPiMoins") lignesC.push(ligne(`\\${e.fn}\\left(${decompositionL(e)}\\right)=${appelAssoc}`, e.forme === "aMoinsPi" ? "on ajoute un tour de 2π" : "on retire un tour de 2π"));
  const regleTerme = regle(e.fn, e.assoc)!;
  lignesC.push(ligne(`${appelAssoc}=${regleTerme.signe < 0 ? "-" : ""}\\${e.fn}${refL(e)}`, `angle associé : ${nomCourt(e.assoc)}`));
  lignesC.push(ligne(`${regleTerme.signe < 0 ? "-" : ""}\\${e.fn}${refL(e)}=${valeurL(e)}`, `valeur remarquable : ${e.fn}(π/${e.ref.d}) = ${valeurRefTexte(e)}`));
  return [
    utilise("a", [t("On repère le point image de θ, puis l'angle aigu a qui le sépare de l'axe horizontal.")]),
    calcul("a", [ligne(`${thetaL(e)}=${decompositionL(e)}`, "décomposition")]),
    resultat("a", reponse(e, "reference")),
    piege("a", [t("Prendre l'angle avec l'axe vertical (le complémentaire) : la valeur trouvée serait celle de l'autre fonction.")]),
    utilise("b", [t("Le sinus est positif en haut, le cosinus à droite ; la tangente est positive quand ils ont le même signe.")]),
    calcul("b", [ligne(`${appelValeurL(e)}${signe}0`, `point image dans le ${quadrant} quadrant`)]),
    resultat("b", reponse(e, "signe")),
    piege("b", [t("Oublier le signe : la valeur remarquable seule est toujours positive.")]),
    utilise("c", [f(egaliteVraieL({ fn: e.fn, assoc: e.assoc })), t(` ${COURS}, puis le tableau des valeurs remarquables.`)]),
    calcul("c", lignesC),
    resultat("c", reponse(e, "valeur")),
    verification("c", [t("À la calculatrice : "), f(`${appelValeurL(e)}\\approx ${nbL(e.valeur, 4)}`), t(".")]),
    piege("c", [t("Écrire une valeur approchée : la valeur exacte s'écrit avec une fraction ou une racine.")]),
  ];
}

const valeurRefTexte = (e: ExerciceValeur): string => valeurRefL(e).replace(/\\dfrac\{(.+?)\}\{(\d)\}/, "$1/$2").replace("\\sqrt{2}", "√2").replace("\\sqrt{3}", "√3");

function corrigeSimplifier(e: ExerciceSimplifier): EtapeCorrection[] {
  const r1 = regle(e.t1.fn, e.t1.assoc)!;
  const r2 = regle(e.t2.fn, e.t2.assoc)!;
  const etapeTerme = (l: string, te: ExerciceSimplifier["t1"], phase: "terme1" | "terme2"): EtapeCorrection[] => [
    utilise(l, [t(`Le point image de ${nomCourt(te.assoc)} est ${SYMETRIE[te.assoc]} ${COURS}.`)]),
    calcul(l, [ligne(egaliteVraieL(te), "angle associé")]),
    resultat(l, reponse(e, phase)),
    piege(l, [t(te.assoc.startsWith("demi") ? "Garder la même fonction : avec π/2, sinus et cosinus s'échangent." : "Échanger sinus et cosinus : avec −a, π − a ou π + a, la fonction reste la même.")]),
  ];
  const second = termeL(r2);
  const remplace = `E=${termeL(r1)}${e.signe2 > 0 ? "+" : "-"}${second.startsWith("-") ? `\\left(${second}\\right)` : second}`;
  const a = 0.5;
  const valE = valeurFn(e.t1.fn, angleAssocie(e.t1.assoc, a)) + e.signe2 * valeurFn(e.t2.fn, angleAssocie(e.t2.assoc, a));
  return [
    ...etapeTerme("a", e.t1, "terme1"),
    ...etapeTerme("b", e.t2, "terme2"),
    utilise("c", [t("On remplace chaque terme par sa forme simplifiée, puis on regroupe les termes semblables.")]),
    calcul("c", [ligne(remplace, "on remplace"), ligne(`E=${resultatL(e)}`, "on regroupe")]),
    resultat("c", reponse(e, "resultat")),
    verification("c", [t("Pour "), f("a=0{,}5"), t(" : "), f(`${appelEL(e.t1)}${e.signe2 > 0 ? "+" : "-"}${appelEL(e.t2)}\\approx ${nbL(valE, 3)}`), t(" et "), f(`${combinaisonL(e.cs, e.cc)}\\approx ${nbL(e.cs * Math.sin(a) + e.cc * Math.cos(a), 3)}`), t(".")]),
    piege("c", [t("Oublier que le signe placé devant le second terme porte sur toute sa forme simplifiée.")]),
  ];
}

const COORDONNEES: Record<Assoc, string> = {
  moins: "\\cos(-a)=\\cos a,\\ \\sin(-a)=-\\sin a",
  piMoins: "\\cos(\\pi-a)=-\\cos a,\\ \\sin(\\pi-a)=\\sin a",
  piPlus: "\\cos(\\pi+a)=-\\cos a,\\ \\sin(\\pi+a)=-\\sin a",
  demiPiMoins: "\\cos\\left(\\dfrac{\\pi}{2}-a\\right)=\\sin a,\\ \\sin\\left(\\dfrac{\\pi}{2}-a\\right)=\\cos a",
  demiPiPlus: "\\cos\\left(\\dfrac{\\pi}{2}+a\\right)=-\\sin a,\\ \\sin\\left(\\dfrac{\\pi}{2}+a\\right)=\\cos a",
};

function corrigeCercle(e: ExerciceCercle): EtapeCorrection[] {
  return e.cibles.flatMap((as, i) => {
    const l = LETTRES[i];
    const res = resultat(l, reponse(e, (["c1", "c2", "c3"] as const)[i]));
    return [
      utilise(l, [t(`Le point image de ${nomCourt(as)} est ${SYM_COURTE[as].replace("celui de a", "M")} ${COURS}.`)]),
      calcul(l, [ligne(COORDONNEES[as], "coordonnées du point cherché")]),
      i === 2 ? { ...res, figureHtml: figureCercle(e) } : res,
      piege(l, [t(as === "demiPiMoins" ? "Confondre π/2 − a avec a : les deux points sont symétriques par rapport à la droite y = x, pas confondus." : "Confondre les symétries par rapport aux deux axes.")]),
    ];
  });
}

export function correctionDetailleeAA(e: ExerciceAA): EtapeCorrection[] {
  switch (e.variante) {
    case "vraiFaux":
      return corrigeVF(e);
    case "valeurExacte":
      return corrigeValeur(e);
    case "simplifier":
      return corrigeSimplifier(e);
    case "cercle":
      return corrigeCercle(e);
  }
}

