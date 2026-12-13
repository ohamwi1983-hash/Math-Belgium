import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { calcul, ligne, piege, resultat, utilise } from "../../../export/corrigeTableau";
import type { EtapeV } from "../communVectorielle/etapes";
import { etapeArrivee, etapeComposantes } from "../communVectorielle/briques";
import { add, AXES, comps, l, mul, nbL, pointL, qp, sub, t } from "../communVectorielle";
import type { ExerciceMG } from "./index";
import { gravite, milieuAB, milieuBC } from "./index";

/** Couche C de `56gen139`. */
type E = ExerciceMG;

export function donnees(e: E): Frag[] {
  const rep = t("Dans un repère orthonormé de l'espace, on donne les points ");
  if (e.famille === "milieu") return [rep, l(pointL("A", e.A)), t(" et "), l(pointL("B", e.B)), t(".")];
  if (e.famille === "extremite") return [rep, l(pointL("A", e.A)), t(" et "), l(pointL("M", milieuAB(e))), t(". Le point M est le milieu du segment [AB].")];
  if (e.famille === "gravite") return [rep, l(pointL("A", e.A)), t(", "), l(pointL("B", e.B)), t(" et "), l(pointL("C", e.C)), t(".")];
  return [rep, l(pointL("A", e.A)), t(" et "), l(pointL("B", e.B)), t(". Le point "), l(pointL("G", gravite(e))), t(" est le centre de gravité du triangle ABC.")];
}

export function consignePapier(e: E): Frag[] {
  if (e.famille === "milieu") return [t("Calcule les coordonnées du milieu M du segment [AB].")];
  if (e.famille === "extremite") return [t("Calcule les coordonnées du point B.")];
  if (e.famille === "gravite") return [t("Calcule les coordonnées du centre de gravité G du triangle ABC.")];
  return [t("Calcule les coordonnées du sommet C.")];
}

/** Milieu de [PQ] (noms, points), nommé `nomM`. */
function etapeMilieu(id: string, nP: string, p: { x: number; y: number; z: number }, nQ: string, q: { x: number; y: number; z: number }, nomM: string, consigne?: Frag[]): EtapeV {
  const m = mul(add(p, q), 0.5);
  const lignes = AXES.map((ax, i) => `${ax}_{${nomM}}=\\dfrac{${nbL(comps(p)[i])}+${qp(comps(q)[i])}}{2}=${nbL(comps(m)[i])}`);
  return {
    id,
    libelle: `Milieu ${nomM}`,
    consigne: consigne ?? [t("Calcule les coordonnées du milieu "), l(nomM), t(" du segment "), l(`[${nP}${nQ}]`), t(".")],
    saisie: {
      type: "triplet",
      indice: nomM,
      nom: nomM,
      nature: "point",
      attendu: m,
      candidats: [
        { valeur: mul(sub(q, p), 0.5), message: "Pour le milieu, on additionne les coordonnées des extrémités (pas de différence), puis on divise par 2." },
        { valeur: add(p, q), message: "Tu as additionné les coordonnées : il reste à diviser par 2." },
      ],
    },
    aide1: { texte: [t("Le milieu d'un segment a pour coordonnées les moyennes des coordonnées des extrémités :")], latex: `\\left(\\dfrac{x_{${nP}}+x_{${nQ}}}{2}\\,;\\dfrac{y_{${nP}}+y_{${nQ}}}{2}\\,;\\dfrac{z_{${nP}}+z_{${nQ}}}{2}\\right)` },
    aide2: { texte: [t("Première coordonnée : "), l(lignes[0]), t(".")] },
    reponse: [l(pointL(nomM, m))],
    recap: [l(pointL(nomM, m))],
    corrige: [
      utilise(undefined, [t("Coordonnées du milieu : moyennes des coordonnées des extrémités.")]),
      calcul(undefined, lignes.map((x) => ligne(x))),
      resultat(undefined, [l(pointL(nomM, m))]),
      piege(undefined, [t("On additionne puis on divise par 2, pour les trois coordonnées.")]),
    ],
  };
}

export function etapesMG(e: E): EtapeV[] {
  if (e.famille === "milieu") return [etapeMilieu("milieu", "A", e.A, "B", e.B, "M")];
  if (e.famille === "extremite") {
    const M = milieuAB(e);
    const am = sub(M, e.A);
    const s1 = etapeComposantes("am", "A", e.A, "M", M);
    const s2 = etapeArrivee("b", "A", e.A, "B", mul(am, 2), "2\\,\\overrightarrow{AM}", {
      libelle: "Coordonnées de B",
      consigne: [t("M est le milieu de [AB], donc "), l("\\overrightarrow{AB}=2\\,\\overrightarrow{AM}"), t(". Calcule les coordonnées de B.")],
      candidats: [
        { valeur: add(M, mul(am, -1)), message: "C'est le point A : on part de M et on ajoute AM (pas l'opposé)." },
        { valeur: mul(add(e.A, M), 0.5), message: "C'est le milieu de [AM] : B est de l'autre côté de M, à la même distance que A." },
        { valeur: add(e.A, am), message: "C'est M : à partir de A, il faut avancer de deux fois le vecteur AM." },
      ],
    });
    return [s1, s2];
  }
  if (e.famille === "gravite") {
    const I = milieuBC(e);
    const G = gravite(e);
    const s1 = etapeMilieu("i", "B", e.B, "C", e.C, "I", [t("Calcule les coordonnées du milieu I du côté [BC].")]);
    const lignes = AXES.map((ax, i) => `${ax}_G=\\dfrac{${nbL(comps(e.A)[i])}+${qp(comps(e.B)[i])}+${qp(comps(e.C)[i])}}{3}=${nbL(comps(G)[i])}`);
    const s2: EtapeV = {
      id: "g",
      libelle: "Centre de gravité G",
      consigne: [t("Calcule les coordonnées du centre de gravité G du triangle ABC.")],
      saisie: {
        type: "triplet",
        indice: "G",
        nom: "G",
        nature: "point",
        attendu: G,
        candidats: [
          { valeur: I, message: "C'est le milieu I : le centre de gravité est sur la médiane [AI], aux deux tiers à partir de A." },
          { valeur: mul(add(add(e.A, e.B), e.C), 0.5), message: "Pour trois points, on divise la somme des coordonnées par 3, pas par 2." },
          { valeur: add(e.A, mul(sub(I, e.A), 1 / 3)), message: "G est aux deux tiers de [AI] à partir de A (au tiers à partir de I), pas au tiers à partir de A." },
        ],
      },
      aide1: { texte: [t("Le centre de gravité est aux deux tiers de la médiane à partir du sommet : "), l("\\overrightarrow{AG}=\\tfrac{2}{3}\\overrightarrow{AI}"), t(". Ses coordonnées sont les moyennes de celles des trois sommets :")], latex: "\\left(\\dfrac{x_A+x_B+x_C}{3}\\,;\\dfrac{y_A+y_B+y_C}{3}\\,;\\dfrac{z_A+z_B+z_C}{3}\\right)" },
      aide2: { texte: [t("Première coordonnée : "), l(lignes[0]), t(".")] },
      reponse: [l(pointL("G", G))],
      recap: [l(pointL("G", G))],
      corrige: [
        utilise(undefined, [l("\\overrightarrow{AG}=\\tfrac{2}{3}\\overrightarrow{AI}"), t(" : G = A + ⅔(I − A) = (A + B + C) ⁄ 3, coordonnée par coordonnée.")]),
        calcul(undefined, lignes.map((x) => ligne(x))),
        resultat(undefined, [l(pointL("G", G))]),
        piege(undefined, [t("Diviser par 3 (trois sommets), et garder les fractions exactes.")]),
      ],
    };
    return [s1, s2];
  }
  const G = gravite(e);
  const lignes = AXES.map((ax, i) => `${ax}_C=3\\cdot ${qp(comps(G)[i])}-${qp(comps(e.A)[i])}-${qp(comps(e.B)[i])}=${nbL(comps(e.C)[i])}`);
  const s: EtapeV = {
    id: "c",
    libelle: "Sommet C",
    consigne: [t("Calcule les coordonnées du sommet C.")],
    saisie: {
      type: "triplet",
      indice: "C",
      nom: "C",
      nature: "point",
      attendu: e.C,
      candidats: [
        { valeur: sub(mul(G, 2), add(e.A, e.B)), message: "G n'est pas un milieu : x_G = (x_A + x_B + x_C) ⁄ 3, donc x_C = 3·x_G − x_A − x_B." },
        { valeur: sub(G, add(e.A, e.B)), message: "Il faut multiplier les coordonnées de G par 3 avant de retirer celles de A et de B." },
      ],
    },
    aide1: { texte: [t("Pars de la formule du centre de gravité et isole la coordonnée de C :")], latex: "x_G=\\dfrac{x_A+x_B+x_C}{3}\\iff x_C=3x_G-x_A-x_B" },
    aide2: { texte: [t("Première coordonnée : "), l(lignes[0]), t(".")] },
    reponse: [l(pointL("C", e.C))],
    recap: [l(pointL("C", e.C))],
    corrige: [
      utilise(undefined, [l("x_G=\\dfrac{x_A+x_B+x_C}{3}"), t(", donc "), l("x_C=3x_G-x_A-x_B"), t(" (de même pour y et z).")]),
      calcul(undefined, lignes.map((x) => ligne(x))),
      resultat(undefined, [l(pointL("C", e.C))]),
    ],
  };
  return [s];
}

export function reponseBreve(e: E): Frag[] {
  const et = etapesMG(e);
  return et[et.length - 1].reponse;
}
