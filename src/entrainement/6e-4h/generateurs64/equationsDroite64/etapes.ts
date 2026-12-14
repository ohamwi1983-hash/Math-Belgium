// Copie 6e (4h) de `5e-6h/generateurs56/equationsDroite3D/etapes.ts` (64gen43 ← 56gen153, chantier GÉNÉRATEURS A du chapitre 4 « Géométrie analytique de l'espace », 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { calcul, ligne, piege, resultat, utilise } from "../../../export/corrigeTableau";
import type { EtapeA } from "../../../5e-6h/generateurs56/communAnalytique/etapes";
import { EX_COMPOSANTE, etapeCartDroite, etapeDirection, etapeParamDroite } from "../../../5e-6h/generateurs56/communAnalytique/briques";
import { add, AXES, cartDroiteL, comps, ecartL, l, mul, nbL, paramDroiteL, pointL, qp, sub, t, vecColL } from "../../../5e-6h/generateurs56/communAnalytique";
import type { LettreDroite } from "../../commun64/parametresDroiteK64";
import type { ExerciceED64 } from "./index";

/** Couche C de `64gen43`. Les textes des briques partagées (λ) passent par `avecParametresLettre` (définition). */
type E = ExerciceED64;

const NOM_COORD = ["abscisse", "ordonnée", "cote"];
/** « l'abscisse », « l'ordonnée », « la cote ». */
const leCoord = (i: number) => (i === 2 ? "la cote" : `l'${NOM_COORD[i]}`);
/** Lettre du paramètre : k pour la droite AB définie par deux points (manuel 4h, synthèse 2), r sinon. */
export const lettreED = (e: E): LettreDroite => (e.famille === "deuxPoints" ? "k" : "r");

/** Rapport de la coordonnée i dans les équations cartésiennes canoniques (dénominateur 1 non écrit, comme le manuel). */
function rapportL(e: E, i: number): string {
  const num = ecartL(AXES[i], comps(e.dr.A)[i]);
  const den = comps(e.dr.u)[i];
  return den === 1 ? num : `\\dfrac{${num}}{${nbL(den)}}`;
}

export function donnees(e: E): Frag[] {
  const rep = t("Dans un repère orthonormé de l'espace, on donne ");
  if (e.famille === "deuxPoints") return [rep, t("les points "), l(pointL("A", e.dr.A)), t(" et "), l(pointL("B", e.B)), t(". On note d la droite AB.")];
  if (e.famille === "droiteParallele") return [rep, t("le point "), l(pointL("A", e.dr.A)), t(" et la droite "), l(`d'\\equiv ${cartDroiteL({ A: e.B, u: e.dr.u })}`), t(". La droite d comprend A et est parallèle à d′.")];
  if (e.famille === "pointDeDroite") {
    const d = e.forme === "param" ? paramDroiteL(e.dr, "r") : cartDroiteL(e.dr);
    return [rep, t("la droite "), l(`d\\equiv ${d}`), t(`. Le point P de d a pour ${NOM_COORD[e.coordonnee]} `), l(nbL(comps(e.P)[e.coordonnee])), t(".")];
  }
  return [rep, t("la droite d comprenant le point "), l(pointL("A", e.dr.A)), t(" et de vecteur directeur "), l(vecColL("u", e.dr.u)), t(".")];
}

export function consignePapier(e: E): Frag[] {
  if (e.famille === "pointDeDroite") return [t("Calcule les coordonnées du point P.")];
  return [t("Écris une équation vectorielle, un système d'équations paramétriques et des équations cartésiennes de la droite d.")];
}

/** `pointDeDroite`, écran 1 : la valeur de r lue sur la coordonnée donnée. */
function etapeR(e: E): EtapeA {
  const { A, u } = e.dr;
  const i = e.coordonnee;
  const a = AXES[i];
  const val = comps(e.P)[i];
  const ai = comps(A)[i];
  const ui = comps(u)[i];
  const param = e.forme === "param";
  const equationI = `${nbL(val)}=${nbL(ai)}+r\\cdot ${qp(ui)}`;
  const rapportVal = ui === 1 ? `${nbL(val)}-${qp(ai)}` : `\\dfrac{${nbL(val)}-${qp(ai)}}{${nbL(ui)}}`;
  const candidats = [
    { valeurs: [-e.r], message: `Attention au signe : r est l'écart entre la coordonnée de P et celle de A, divisé par la composante du vecteur directeur.` },
    { valeurs: [ui / (val - ai)], message: "Le rapport est pris à l'envers : divise l'écart des coordonnées (celle de P moins celle de A) par la composante du vecteur directeur." },
  ].filter((c) => Math.abs(c.valeurs[0] - e.r) > 1e-9);
  return {
    id: "r",
    libelle: param ? "La valeur de r" : "La valeur des rapports",
    consigne: param
      ? [t(`Remplace ${a} par ${leCoord(i)} de P dans l'équation de ${a}. Quelle valeur de r obtiens-tu ?`)]
      : [t(`Remplace ${a} par ${leCoord(i)} de P. Quelle est la valeur commune des trois rapports ?`)],
    saisie: {
      type: "nombres",
      champs: [{ label: param ? "Valeur de r" : "Valeur commune des rapports", labelLatex: param ? "r=" : `${rapportL(e, i)}=`, placeholder: EX_COMPOSANTE, attendu: e.r }],
      candidats,
    },
    aide1: {
      texte: param
        ? [t("P est sur d : ses coordonnées vérifient les trois équations pour une même valeur de r. Commence par l'équation dont tu connais le premier membre.")]
        : [t("Les trois rapports égaux des équations cartésiennes valent tous le paramètre r des équations paramétriques. Remplace la coordonnée connue dans son rapport.")],
    },
    aide2: { texte: param ? [l(equationI), t(" : résous cette équation en r.")] : [t("Calcule "), l(rapportVal), t(".")] },
    reponse: [l(`r=${nbL(e.r)}`)],
    recap: [l(`r=${nbL(e.r)}`)],
    corrige: [
      utilise(undefined, param ? [t(`P ∈ d : ${leCoord(i)} de P vérifie l'équation de ${a}.`)] : [t("Les trois rapports égaux valent r.")]),
      calcul(undefined, param ? [ligne(equationI), ligne(`r=${nbL(e.r)}`)] : [ligne(`r=${rapportVal}=${nbL(e.r)}`)]),
      resultat(undefined, [l(`r=${nbL(e.r)}`)]),
    ],
  };
}

/** `pointDeDroite`, écran 2 : les coordonnées de P = A + r·u. */
function etapePoint(e: E): EtapeA {
  const { A, u } = e.dr;
  const lignes = AXES.map((a, i) => `${a}_P=${nbL(comps(A)[i])}+${qp(e.r)}\\cdot ${qp(comps(u)[i])}=${nbL(comps(e.P)[i])}`);
  return {
    id: "point",
    libelle: "Le point P",
    consigne: [t("Calcule les coordonnées du point P.")],
    saisie: {
      type: "triplet",
      indice: "P",
      nom: "P",
      nature: "point",
      attendu: e.P,
      candidats: [
        { valeur: add(A, mul(u, -e.r)), message: "Ce point correspond à l'opposé de r : vérifie le signe de r." },
        { valeur: add(u, mul(A, e.r)), message: "Le point et le vecteur directeur sont échangés : chaque coordonnée vaut « coordonnée de A + r × composante du vecteur »." },
      ].filter((c) => sub(c.valeur, e.P).x !== 0 || sub(c.valeur, e.P).y !== 0 || sub(c.valeur, e.P).z !== 0),
    },
    aide1: {
      texte: [t(e.forme === "param" ? "Remplace r par la valeur trouvée dans les trois équations paramétriques." : "Avec la valeur de r, chaque coordonnée vaut « coordonnée du point de d + r × composante du vecteur directeur » (lus sur les rapports).")],
      latex: "x=x_A+r\\,x_u,\\ y=y_A+r\\,y_u,\\ z=z_A+r\\,z_u",
    },
    aide2: { texte: [t("Ici, "), l(pointL("A", A)), t(", "), l(vecColL("u", u)), t(" et "), l(`r=${nbL(e.r)}`), t(". Calcule les trois coordonnées (celle qui est donnée sert de contrôle).")] },
    reponse: [l(pointL("P", e.P))],
    recap: [l(pointL("P", e.P))],
    corrige: [
      utilise(undefined, e.forme === "param" ? [t("On remplace r dans les équations paramétriques.")] : [t("Les rapports donnent le point "), l(pointL("A", A)), t(" et le vecteur directeur "), l(vecColL("u", u)), t(" : x = x_A + r·x_u, etc.")]),
      calcul(undefined, lignes.map((x) => ligne(x))),
      resultat(undefined, [l(pointL("P", e.P))]),
      piege(undefined, [t("La coordonnée donnée doit se retrouver : c'est un contrôle du calcul.")]),
    ],
  };
}

export function etapesED64(e: E): EtapeA[] {
  if (e.famille === "pointDeDroite") return [etapeR(e), etapePoint(e)];
  const param = etapeParamDroite("param", "d", e.dr);
  const cart = etapeCartDroite("cart", "d", e.dr);
  if (e.famille === "droiteParallele") {
    const dir = etapeDirection("directeur", {
      indice: "\\vec{u}",
      nom: "vecteur directeur",
      nature: "directeur",
      attendu: e.dr.u,
      libelle: "Un vecteur directeur",
      consigne: [t("Donne les composantes d'un vecteur directeur "), l("\\vec{u}"), t(" de la droite d.")],
      aide1: [t("Deux droites parallèles ont des vecteurs directeurs colinéaires : un vecteur directeur de d′ est un vecteur directeur de d.")],
      aide2: [t("Dans les équations cartésiennes canoniques de d′, les dénominateurs sont les composantes d'un vecteur directeur (un dénominateur absent vaut 1, un signe « − » devant y compte).")],
      utilise: [t("d ∥ d′ : un vecteur directeur de d′ est un vecteur directeur de d. On le lit sur les dénominateurs de "), l(`d'\\equiv ${cartDroiteL({ A: e.B, u: e.dr.u })}`), t(".")],
      calculs: [],
      leurres: [[e.B, "Ce sont les coordonnées du point de d′ (les nombres dans les numérateurs), pas les composantes de son vecteur directeur."]],
    });
    return [dir, param, cart];
  }
  if (e.famille !== "deuxPoints") return [param, cart];
  const ab = sub(e.B, e.dr.A);
  const dir = etapeDirection("directeur", {
    indice: "\\vec{u}",
    nom: "vecteur directeur",
    nature: "directeur",
    attendu: ab,
    libelle: "Un vecteur directeur",
    consigne: [t("Donne les composantes d'un vecteur directeur "), l("\\vec{u}"), t(" de la droite AB.")],
    aide1: [t("Deux points distincts A et B d'une droite définissent un vecteur directeur : "), l("\\overrightarrow{AB}"), t(", de composantes « extrémité − origine ».")],
    aide1Latex: "\\overrightarrow{AB}\\begin{pmatrix}x_B-x_A\\\\y_B-y_A\\\\z_B-z_A\\end{pmatrix}",
    aide2: [t("Ici, "), l(pointL("A", e.dr.A)), t(" et "), l(pointL("B", e.B)), t(" : calcule les trois différences.")],
    utilise: [t("Un vecteur directeur de AB : "), l("\\overrightarrow{AB}"), t(" (extrémité − origine).")],
    calculs: AXES.map((a, i) => `${a}_{\\overrightarrow{AB}}=${nbL(comps(e.B)[i])}-${qp(comps(e.dr.A)[i])}=${nbL(comps(ab)[i])}`),
  });
  return [dir, param, cart];
}

export function reponseBreve(e: E): Frag[] {
  if (e.famille === "pointDeDroite") return [l(`r=${nbL(e.r)}`), t(" ; "), l(pointL("P", e.P))];
  const L = lettreED(e);
  const vect = e.famille === "deuxPoints" ? `d\\equiv\\overrightarrow{AP}=k\\,\\overrightarrow{AB}` : `d\\equiv\\overrightarrow{AP}=r\\,\\vec{u}`;
  return [l(vect), t(" ; "), l(`d\\equiv ${paramDroiteL(e.dr, L)}`), t(" ; "), l(`d\\equiv ${cartDroiteL(e.dr)}`)];
}
