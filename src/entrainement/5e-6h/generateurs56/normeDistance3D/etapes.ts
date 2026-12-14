import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { calcul, ligne, piege, resultat, utilise } from "../../../export/corrigeTableau";
import type { EtapeV } from "../communVectorielle/etapes";
import { etapeComposantes, etapeNorme } from "../communVectorielle/briques";
import { comps, FIN, l, nbL, norme2, pointL, qp, sub, t, vecColL } from "../communVectorielle";
import type { ExerciceND, Nature } from "./index";

/** Couche C de `56gen138`. */
type E = ExerciceND;
const LET = ["x", "y", "z"];

const mMoinsA = (a: number) => (a === 0 ? "m" : a < 0 ? `m+${-a}` : `m-${a}`);
const pointML = (nom: string, p: { x: number; y: number; z: number }, axe: number) => `${nom}(${comps(p).map((c, i) => (i === axe ? "m" : nbL(c))).join("\\,;")})`;

export const NATURES: Record<Nature, string> = {
  quelconque: "quelconque",
  isocele: "isocèle (non rectangle)",
  rectangle: "rectangle (non isocèle)",
  rectangleIsocele: "rectangle et isocèle",
  equilateral: "équilatéral",
};

export function donnees(e: E): Frag[] {
  const rep = t("Dans un repère orthonormé de l'espace, on donne ");
  if (e.famille === "distance") return [rep, t("les points "), l(pointL("A", e.A)), t(" et "), l(pointL("B", e.B)), t(".")];
  if (e.famille === "norme") return [rep, t("le vecteur "), l(vecColL("u", e.u)), t(".")];
  if (e.famille === "triangle") return [rep, t("les points "), l(pointL("A", e.A)), t(", "), l(pointL("B", e.B)), t(" et "), l(pointL("C", e.C)), t(".")];
  return [rep, t("les points "), l(pointL("A", e.A)), t(" et "), l(pointML("B", e.B, e.axe)), t(", avec m réel.")];
}

export function consignePapier(e: E): Frag[] {
  if (e.famille === "distance") return [t("Calcule la distance "), l("|AB|"), t(" (valeur exacte).")];
  if (e.famille === "norme") return [t("Calcule "), l("\\|\\vec{u}\\|"), t(" (valeur exacte).")];
  if (e.famille === "triangle") return [t("Quelle est la nature du triangle ABC ? Justifie.")];
  return [t("Pour quelle(s) valeur(s) de m a-t-on "), l(`|AB|=${e.N}`), t(" ?")];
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
      illisible: `Nombre non reconnu : écris le carré de chaque longueur, un entier comme 107.${FIN}`,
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

function etapesParametre(e: E): EtapeV[] {
  const a = comps(e.A)[e.axe];
  const b = comps(e.B);
  const idx = [0, 1, 2].filter((i) => i !== e.axe);
  const ecarts = idx.map((i) => b[i] - comps(e.A)[i]);
  const somme = ecarts[0] ** 2 + ecarts[1] ** 2;
  const val = e.N * e.N - somme;
  const eqL = `(${mMoinsA(a)})^{2}+${qp(ecarts[0])}^{2}+${qp(ecarts[1])}^{2}=${e.N}^{2}`;
  const s1: EtapeV = {
    id: "carre",
    libelle: "Le carré qui contient m",
    consigne: [t("Écris "), l(`|AB|^{2}=${e.N}^{2}`), t(" et isole le carré qui contient m : calcule "), l(`(${mMoinsA(a)})^{2}`), t(".")],
    saisie: {
      type: "nombres",
      champs: [{ label: "Valeur du carré", labelLatex: `(${mMoinsA(a)})^{2}=`, placeholder: "ex : 13/7", attendu: val }],
      candidats: [
        { valeurs: [e.N - somme], message: `Il faut comparer à ${e.N}², pas à ${e.N} : on travaille avec |AB|².` },
        { valeurs: [e.N * e.N + somme], message: "On retire les deux autres carrés de chaque côté de l'égalité." },
      ],
    },
    aide1: { texte: [t("Écris le carré de la distance avec m, puis égale-le à "), l(`${e.N}^{2}`), t(" :")], latex: eqL },
    aide2: { texte: [t("Les deux autres carrés valent "), l(`${qp(ecarts[0])}^{2}+${qp(ecarts[1])}^{2}=${somme}`), t(". Retire-les de "), l(`${e.N * e.N}`), t(".")] },
    reponse: [l(`(${mMoinsA(a)})^{2}=${val}`)],
    recap: [l(`(${mMoinsA(a)})^{2}=${val}`)],
    corrige: [
      utilise(undefined, [l(`|AB|=${e.N}\\iff|AB|^{2}=${e.N * e.N}`), t(" (une distance est positive).")]),
      calcul(undefined, [ligne(eqL), ligne(`(${mMoinsA(a)})^{2}+${somme}=${e.N * e.N}`), ligne(`(${mMoinsA(a)})^{2}=${val}`)]),
      resultat(undefined, [l(`(${mMoinsA(a)})^{2}=${val}`)]),
    ],
  };
  const sol = e.solutions;
  const solL = sol.length === 0 ? "aucune valeur" : sol.map((x) => `m=${nbL(x)}`).join("\\ \\text{ ou }\\ ");
  const r = Math.sqrt(Math.max(val, 0));
  const s2: EtapeV = {
    id: "valeurs",
    libelle: "Valeurs de m",
    consigne: [t("Donne la ou les valeurs de m.")],
    saisie: {
      type: "liste",
      label: "Valeur de m",
      lettre: "m",
      placeholder: "ex : 13/7",
      attendu: sol,
      leurres: sol.length === 2 ? [[[r], `Il y a aussi la valeur négative : (${mMoinsA(a)})² = ${val} donne ${mMoinsA(a)} = ${nbL(r)} ou ${mMoinsA(a)} = −${nbL(r)}.`]] : [],
    },
    aide1: { texte: [t("Un carré égal à un nombre positif d : deux solutions (√d et −√d) ; égal à 0 : une solution ; égal à un nombre négatif : aucune.")] },
    aide2: { texte: [l(`(${mMoinsA(a)})^{2}=${val}`), t(val < 0 ? " : un carré peut-il être négatif ?" : val === 0 ? " : un carré nul." : ` donne ${mMoinsA(a).replace("-", "−")} = ${nbL(r)} ou ${mMoinsA(a).replace("-", "−")} = −${nbL(r)}.`)] },
    reponse: [l(solL)],
    recap: [l(solL)],
    corrige: [
      calcul(undefined, val < 0 ? [ligne(`(${mMoinsA(a)})^{2}=${val}<0`, "un carré n'est jamais négatif")] : val === 0 ? [ligne(`${mMoinsA(a)}=0`), ligne(`m=${nbL(a)}`)] : [ligne(`${mMoinsA(a)}=${nbL(r)}\\ \\text{ ou }\\ ${mMoinsA(a)}=-${nbL(r)}`), ligne(solL)]),
      resultat(undefined, sol.length === 0 ? [t("Aucune valeur de m ne convient.")] : [l(solL)]),
      piege(undefined, [t("Ne pas oublier la solution négative de l'équation au carré.")]),
    ],
  };
  return [s1, s2];
}

export function etapesND(e: E): EtapeV[] {
  if (e.famille === "distance") return [etapeComposantes("ab", "A", e.A, "B", e.B), etapeNorme("distance", "|AB|", sub(e.B, e.A), { libelle: "Distance AB", consigne: [t("Calcule la distance "), l("|AB|"), t(" (valeur exacte).")] })];
  if (e.famille === "norme") return [etapeNorme("norme", "\\|\\vec{u}\\|", e.u)];
  if (e.famille === "triangle") return etapesTriangle(e);
  return etapesParametre(e);
}

export function reponseBreve(e: E): Frag[] {
  const et = etapesND(e);
  return et[et.length - 1].reponse;
}
void LET;
