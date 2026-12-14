import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { calcul, ligne, piege, resultat, utilise } from "../../../export/corrigeTableau";
import type { EtapeV } from "../../../5e-6h/generateurs56/communVectorielle/etapes";
import { etapeComposantes, etapeNorme } from "../../../5e-6h/generateurs56/communVectorielle/briques";
import { EX_EXACT, FIN, l, nbL, norme2, pointL, qp, racineL, sub, t, vecColL } from "../../../5e-6h/generateurs56/communVectorielle";
import type { ExerciceND, Nature } from "./index";

/** Couche C de `64gen36` (copie de `56gen138` ; famille `parametre` retirée, `origine` ajoutée). */
type E = ExerciceND;


export const NATURES: Record<Nature, string> = {
  quelconque: "quelconque",
  isocele: "isocèle (non rectangle)",
  rectangle: "rectangle (non isocèle)",
  rectangleIsocele: "rectangle et isocèle",
  equilateral: "équilatéral",
};

export function donnees(e: E): Frag[] {
  const rep = t("Dans un repère orthonormé de l'espace, on donne ");
  if (e.famille === "origine") return [rep, t("le point "), l(pointL("P", e.B)), t(". On note O l'origine du repère.")];
  if (e.famille === "distance") return [rep, t("les points "), l(pointL("A", e.A)), t(" et "), l(pointL("B", e.B)), t(".")];
  if (e.famille === "norme") return [rep, t("le vecteur "), l(vecColL("u", e.u)), t(".")];
  return [rep, t("les points "), l(pointL("A", e.A)), t(", "), l(pointL("B", e.B)), t(" et "), l(pointL("C", e.C)), t(".")];
}

export function consignePapier(e: E): Frag[] {
  if (e.famille === "origine") return [t("Calcule la distance "), l("|OP|"), t(" du point P à l'origine (valeur exacte).")];
  if (e.famille === "distance") return [t("Calcule la distance "), l("|AB|"), t(" (valeur exacte).")];
  if (e.famille === "norme") return [t("Calcule "), l("\\|\\vec{u}\\|"), t(" (valeur exacte).")];
  return [t("Quelle est la nature du triangle ABC ? Justifie.")];
}

/** `origine` (ajustement de `distance` pour l'exercice 1 d et la propriété 3.1) : |OP| en un écran, comme `etapeNorme`. */
function etapeOrigine(e: E): EtapeV {
  const P = e.B;
  const q = norme2(P);
  const somme = `${qp(P.x)}^{2}+${qp(P.y)}^{2}+${qp(P.z)}^{2}`;
  const r = racineL(q);
  return {
    id: "origine",
    libelle: "Distance à l'origine",
    consigne: [t("Calcule la distance "), l("|OP|"), t(" du point P à l'origine O (valeur exacte).")],
    saisie: {
      type: "exact",
      label: "Distance OP",
      labelLatex: "|OP|=",
      placeholder: EX_EXACT,
      attendu: Math.sqrt(q),
      leurres: [
        [Math.abs(P.x) + Math.abs(P.y) + Math.abs(P.z), "La distance n'est pas la somme des coordonnées : c'est la racine de la somme de leurs carrés."],
        [Math.sqrt(P.x * P.x + P.y * P.y), "Dans l'espace, il y a trois carrés sous la racine : la cote compte aussi."],
      ],
    },
    aide1: { texte: [t("Dans un repère orthonormé de l'espace, Pythagore appliqué deux fois donne :")], latex: "|OP|=\\sqrt{x_P^2+y_P^2+z_P^2}" },
    aide2: { texte: [t("Ici, la somme des carrés des coordonnées de P est "), l(somme), t(". Calcule-la, puis prends la racine.")] },
    reponse: [l(`|OP|=${r}`)],
    recap: [l(`|OP|=${r}`)],
    corrige: [
      utilise(undefined, [t("Distance d'un point à l'origine dans un repère orthonormé : racine de la somme des carrés des trois coordonnées.")]),
      calcul(undefined, [ligne(`|OP|=\\sqrt{${somme}}`), ligne(`=\\sqrt{${nbL(q)}}`), ...(r !== `\\sqrt{${nbL(q)}}` ? [ligne(`=${r}`)] : [])]),
      resultat(undefined, [l(`|OP|=${r}`)]),
      piege(undefined, [t("Une coordonnée négative donne un carré positif ; on garde la valeur exacte.")]),
    ],
  };
}

function etapesTriangle(e: E): EtapeV[] {
  const ab = norme2(sub(e.B, e.A));
  const ac = norme2(sub(e.C, e.A));
  const bc = norme2(sub(e.C, e.B));
  const carre = (n1: string, p: { x: number; y: number; z: number }, n2: string, q: { x: number; y: number; z: number }) => {
    const d = sub(q, p);
    return `|${n1}${n2}|^{2}=${qp(d.x)}^{2}+${qp(d.y)}^{2}+${qp(d.z)}^{2}=${norme2(d)}`;
  };
  const lignes = [carre("A", e.A, "B", e.B), carre("A", e.A, "C", e.C), carre("B", e.B, "C", e.C)];
  const s1: EtapeV = {
    id: "carres",
    libelle: "Carrés des côtés",
    consigne: [t("Calcule les carrés des longueurs des trois côtés.")],
    saisie: {
      type: "nombres",
      enLigne: true,
      illisible: `Nombre non reconnu : écris le carré de chaque longueur, un nombre entier, par exemple 107.${FIN}`,
      champs: [
        { label: "Carré de AB", labelLatex: "|AB|^{2}=", placeholder: "ex : 107", attendu: ab },
        { label: "Carré de AC", labelLatex: "|AC|^{2}=", placeholder: "ex : 107", attendu: ac },
        { label: "Carré de BC", labelLatex: "|BC|^{2}=", placeholder: "ex : 107", attendu: bc },
      ],
      candidats: [{ valeurs: [Math.sqrt(ab), Math.sqrt(ac), Math.sqrt(bc)], message: "Ce sont les longueurs : on demande leurs carrés (sans racine), plus faciles à comparer." }],
    },
    aide1: { texte: [t("Le carré d'une distance est la somme des carrés des trois écarts, sans racine :")], latex: "|AB|^2=(x_B-x_A)^2+(y_B-y_A)^2+(z_B-z_A)^2" },
    aide2: { texte: [t("Premier côté : "), l(lignes[0]), t(".")] },
    reponse: [l(`|AB|^{2}=${ab},\\ |AC|^{2}=${ac},\\ |BC|^{2}=${bc}`)],
    recap: [l(`|AB|^{2}=${ab},\\ |AC|^{2}=${ac},\\ |BC|^{2}=${bc}`)],
    corrige: [utilise(undefined, [t("Carré d'une distance dans un repère orthonormé de l'espace.")]), calcul(undefined, lignes.map((x) => ligne(x))), resultat(undefined, [l(`|AB|^{2}=${ab},\\ |AC|^{2}=${ac},\\ |BC|^{2}=${bc}`)])],
  };
  const n = e.nature!;
  const t3 = [ab, ac, bc].sort((x, y) => x - y);
  const pyth = `${t3[0]}+${t3[1]}${t3[0] + t3[1] === t3[2] ? "=" : "\\neq"}${t3[2]}`;
  const messages: Record<string, string> = {};
  const rect = n === "rectangle" || n === "rectangleIsocele";
  const iso = n === "isocele" || n === "rectangleIsocele" || n === "equilateral";
  for (const o of Object.keys(NATURES) as Nature[]) {
    if (o === n) continue;
    const oRect = o === "rectangle" || o === "rectangleIsocele";
    const oIso = o === "isocele" || o === "rectangleIsocele" || o === "equilateral";
    if (oRect && !rect) messages[o] = "Le plus grand carré n'est pas la somme des deux autres : pas d'angle droit.";
    else if (!oRect && rect) messages[o] = "Le plus grand carré est la somme des deux autres : réciproque de Pythagore.";
    else if (o === "equilateral") messages[o] = "Les trois carrés ne sont pas égaux.";
    else if (n === "equilateral") messages[o] = "Les trois carrés sont égaux : les trois côtés ont la même longueur.";
    else if (oIso && !iso) messages[o] = "Les trois carrés sont différents : aucun côté n'est égal à un autre.";
    else messages[o] = "Deux carrés sont égaux : deux côtés ont la même longueur.";
  }
  const s2: EtapeV = {
    id: "nature",
    libelle: "Nature du triangle",
    consigne: [t("Quelle est la nature du triangle ABC ?")],
    saisie: {
      type: "choix",
      options: (Object.keys(NATURES) as Nature[]).map((o) => ({ id: o, fragments: [t(`Triangle ${NATURES[o]}`)] })),
      bonne: n,
      messages,
      explication: `Le triangle est ${NATURES[n]}.`,
    },
    aide1: { texte: [t("Deux carrés égaux : deux côtés égaux (isocèle). Le plus grand carré égal à la somme des deux autres : rectangle (réciproque de Pythagore).")] },
    aide2: { texte: [t("Range les trois carrés : "), l(`${t3[0]}\\leqslant ${t3[1]}\\leqslant ${t3[2]}`), t(", puis compare la somme des deux plus petits au plus grand.")] },
    reponse: [t(`Triangle ${NATURES[n]}.`)],
    recap: [t(NATURES[n])],
    corrige: [
      utilise(undefined, [t("Côtés égaux ⟺ carrés égaux ; réciproque du théorème de Pythagore.")]),
      calcul(undefined, [ligne(pyth, t3[0] + t3[1] === t3[2] ? "réciproque de Pythagore : angle droit" : "pas d'angle droit"), ligne(`${t3[0]}${t3[0] === t3[1] ? "=" : "\\neq"}${t3[1]},\\quad ${t3[1]}${t3[1] === t3[2] ? "=" : "\\neq"}${t3[2]}`, iso ? "deux côtés au moins sont égaux" : "les trois côtés sont différents")]),
      resultat(undefined, [t(`Le triangle ABC est ${NATURES[n]}.`)]),
      piege(undefined, [t("On compare les carrés exacts, jamais des longueurs arrondies ; un triangle peut être à la fois rectangle et isocèle.")]),
    ],
  };
  return [s1, s2];
}

export function etapesND(e: E): EtapeV[] {
  if (e.famille === "distance") return [etapeComposantes("ab", "A", e.A, "B", e.B), etapeNorme("distance", "|AB|", sub(e.B, e.A), { libelle: "Distance AB", consigne: [t("Calcule la distance "), l("|AB|"), t(" (valeur exacte).")] })];
  if (e.famille === "norme") return [etapeNorme("norme", "\\|\\vec{u}\\|", e.u)];
  if (e.famille === "origine") return [etapeOrigine(e)];
  return etapesTriangle(e);
}

export function reponseBreve(e: E): Frag[] {
  const et = etapesND(e);
  return et[et.length - 1].reponse;
}
