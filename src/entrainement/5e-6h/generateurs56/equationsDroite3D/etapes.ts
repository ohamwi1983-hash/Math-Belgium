import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { calcul, ligne, piege, resultat, utilise } from "../../../export/corrigeTableau";
import type { EtapeA } from "../communAnalytique/etapes";
import { EX_COMPOSANTE, etapeCartDroite, etapeDirection, etapeParamDroite } from "../communAnalytique/briques";
import { AXES, cartDroiteL, comps, l, nbL, paramDroiteL, pointL, qp, sub, t, vecColL } from "../communAnalytique";
import type { ExerciceED } from "./index";

/** Couche C de `56gen153`. */
type E = ExerciceED;

export function donnees(e: E): Frag[] {
  const rep = t("Dans un repère orthonormé de l'espace, on donne ");
  if (e.famille === "deuxPoints") return [rep, t("les points "), l(pointL("A", e.dr.A)), t(" et "), l(pointL("B", e.B)), t(". On note d la droite AB.")];
  if (e.famille === "appartient") return [rep, t("la droite "), l(`d\\equiv ${paramDroiteL(e.dr)}`), t(" et le point "), l(pointL("P", e.P)), t(".")];
  return [rep, t("la droite d comprenant le point "), l(pointL("A", e.dr.A)), t(" et de vecteur directeur "), l(vecColL("u", e.dr.u)), t(".")];
}

export function consignePapier(e: E): Frag[] {
  if (e.famille === "appartient") return [t("Le point P appartient-il à la droite d ? Justifie.")];
  return [t("Écris une équation vectorielle, un système d'équations paramétriques et des équations cartésiennes de la droite d.")];
}

function etapeLambda(e: E): EtapeA {
  const { A, u } = e.dr;
  const lx = (e.P.x - A.x) / u.x;
  return {
    id: "lambda",
    libelle: "La valeur de λ",
    consigne: [t("Remplace x, y et z par les coordonnées de P. Quelle valeur de λ la première équation donne-t-elle ?")],
    saisie: {
      type: "nombres",
      champs: [{ label: "Valeur de λ", labelLatex: "\\lambda=", placeholder: EX_COMPOSANTE, attendu: lx }],
      candidats: [
        { valeurs: [-lx], message: "Attention au signe : λ est l'abscisse de P moins celle de A, divisée par la première composante du vecteur directeur." },
        { valeurs: [u.x / (e.P.x - A.x || 1)], message: "Le rapport est pris à l'envers : divise l'écart des abscisses (celle de P moins celle de A) par la première composante du vecteur directeur." },
      ],
    },
    aide1: { texte: [t("P est sur d s'il existe un réel λ qui vérifie les trois équations à la fois. Commence par la première : remplace x par l'abscisse de P.")] },
    aide2: { texte: [l(`${nbL(e.P.x)}=${nbL(A.x)}+\\lambda\\cdot ${qp(u.x)}`), t(" : résous cette équation en λ.")] },
    reponse: [l(`\\lambda=${nbL(lx)}`)],
    recap: [l(`\\lambda=${nbL(lx)}`)],
    corrige: [
      utilise(undefined, [l("P\\in d"), t(" s'il existe un réel λ qui vérifie les trois équations paramétriques.")]),
      calcul(undefined, [ligne(`${nbL(e.P.x)}=${nbL(A.x)}+\\lambda\\cdot ${qp(u.x)}`, "1re équation"), ligne(`\\lambda=${nbL(lx)}`)]),
      resultat(undefined, [l(`\\lambda=${nbL(lx)}`)]),
    ],
  };
}

function etapeVerdict(e: E): EtapeA {
  const { A, u } = e.dr;
  const lx = (e.P.x - A.x) / u.x;
  const lignes = AXES.slice(1).map((a, j) => {
    const i = j + 1;
    const val = comps(A)[i] + lx * comps(u)[i];
    return `${a}=${nbL(comps(A)[i])}+${qp(lx)}\\cdot ${qp(comps(u)[i])}=${nbL(val)}${val === comps(e.P)[i] ? "" : `\\neq ${nbL(comps(e.P)[i])}`}`;
  });
  return {
    id: "verdict",
    libelle: "Le verdict",
    consigne: [t("Le point P appartient-il à la droite d ?")],
    saisie: {
      type: "choix",
      options: [
        { id: "oui", fragments: [t("Oui, P appartient à d")] },
        { id: "non", fragments: [t("Non, P n'appartient pas à d")] },
      ],
      bonne: e.appartient ? "oui" : "non",
      messages: { oui: "Avec cette valeur de λ, une des deux autres équations n'est pas vérifiée : il faut que les trois le soient.", non: "Avec cette valeur de λ, les trois équations sont vérifiées : P est sur d." },
      explication: e.appartient ? "La même valeur de λ vérifie les trois équations." : "La valeur de λ trouvée ne vérifie pas les trois équations.",
    },
    aide1: { texte: [t("Remplace λ par la valeur trouvée dans les deux autres équations et compare avec les coordonnées de P.")] },
    aide2: { texte: [t("Calcule "), l(`${nbL(A.y)}+${qp(lx)}\\cdot ${qp(u.y)}`), t(" et "), l(`${nbL(A.z)}+${qp(lx)}\\cdot ${qp(u.z)}`), t(", puis compare-les à l'ordonnée et à la cote de P.")] },
    reponse: [t(e.appartient ? "Oui : P appartient à d." : "Non : P n'appartient pas à d.")],
    recap: [t(e.appartient ? "P ∈ d" : "P ∉ d")],
    corrige: [
      calcul(undefined, lignes.map((x) => ligne(x))),
      resultat(undefined, [t(e.appartient ? "Les trois équations sont vérifiées pour λ = " : "La valeur λ = "), l(nbL(lx)), t(e.appartient ? " : P appartient à d." : " ne vérifie pas les trois équations : P n'appartient pas à d.")]),
      piege(undefined, [t("Une seule équation ne suffit pas : le même λ doit convenir aux trois.")]),
    ],
  };
}

export function etapesED(e: E): EtapeA[] {
  if (e.famille === "appartient") return [etapeLambda(e), etapeVerdict(e)];
  const param = etapeParamDroite("param", "d", e.dr);
  const cart = etapeCartDroite("cart", "d", e.dr);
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
  if (e.famille === "appartient") return [t(e.appartient ? "Oui : λ = " : "Non : λ = "), l(nbL((e.P.x - e.dr.A.x) / e.dr.u.x)), t(e.appartient ? " vérifie les trois équations." : " (première équation) ne vérifie pas les deux autres.")];
  return [l(`d\\equiv\\overrightarrow{AP}=\\lambda\\,\\vec{u}`), t(" ; "), l(`d\\equiv ${paramDroiteL(e.dr)}`), t(" ; "), l(`d\\equiv ${cartDroiteL(e.dr)}`)];
}
