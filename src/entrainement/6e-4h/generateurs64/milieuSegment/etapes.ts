// Copie 6e (4h) de `5e-6h/generateurs56/milieuGravite/etapes.ts` (64gen34 ← 56gen139, chantier GÉNÉRATEURS A du chapitre 3 « Calcul vectoriel dans l'espace », 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { calcul, ligne, piege, resultat, utilise } from "../../../export/corrigeTableau";
import type { EtapeV } from "../../../5e-6h/generateurs56/communVectorielle/etapes";
import { etapeArrivee, etapeComposantes } from "../../../5e-6h/generateurs56/communVectorielle/briques";
import { add, AXES, comps, l, mul, nbL, pointL, qp, sub, t } from "../../../5e-6h/generateurs56/communVectorielle";
import type { ExerciceMG } from "./index";
import { milieuAB } from "./index";

/** Couche C de `64gen34` (copie de 56gen139 : milieu et extrémité seulement). */
type E = ExerciceMG;

export function donnees(e: E): Frag[] {
  const rep = t("Dans un repère orthonormé de l'espace, on donne les points ");
  if (e.famille === "milieu") return [rep, l(pointL("A", e.A)), t(" et "), l(pointL("B", e.B)), t(".")];
  return [rep, l(pointL("A", e.A)), t(" et "), l(pointL("M", milieuAB(e))), t(". Le point M est le milieu du segment [AB].")];
}

export function consignePapier(e: E): Frag[] {
  if (e.famille === "milieu") return [t("Calcule les coordonnées du milieu M du segment [AB].")];
  return [t("Calcule les coordonnées du point B.")];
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

export function reponseBreve(e: E): Frag[] {
  const et = etapesMG(e);
  return et[et.length - 1].reponse;
}
