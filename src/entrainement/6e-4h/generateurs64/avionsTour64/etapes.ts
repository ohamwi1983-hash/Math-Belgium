import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { calcul, ligne, piege, resultat, utilise } from "../../../export/corrigeTableau";
import type { EtapeV } from "../../../5e-6h/generateurs56/communVectorielle/etapes";
import { AXES, colL, comps, FIN, l, nbL, qp, sub, t, v3 } from "../../../5e-6h/generateurs56/communVectorielle";
import type { ExerciceAV } from "./index";

/** Couche C de `64gen37` (copie de `56gen142` : famille `drone` retirée, écran « distance à la tour » ajouté). */
type E = ExerciceAV;

const km = (x: number) => nbL(x);
const kmT = (x: number) => `${nbL(Math.abs(x)).replace("{,}", ",")} km`;
const mT = (x: number) => `${Math.abs(x).toLocaleString("fr-FR").replace(/ | /g, " ")} m`;
const ARRONDI = (x: number, d: number) => Math.round(x * 10 ** d) / 10 ** d;
const fr = (x: number, d: number) => ARRONDI(x, d).toFixed(d).replace(".", ",");

function descriptionAvion(p: { x: number; y: number; z: number }): string {
  const ew = p.x >= 0 ? `à ${kmT(p.x)} vers l'est` : `à ${kmT(p.x)} vers l'ouest`;
  const ns = p.y >= 0 ? `${kmT(p.y)} vers le nord` : `${kmT(p.y)} vers le sud`;
  return `${ew}, ${ns}, à une altitude de ${mT(Math.round(p.z * 1000))}`;
}

export function donnees(e: E): Frag[] {
  return [
    t("Depuis la tour de contrôle O, on repère deux avions dans un repère orthonormé : x vers l'est, y vers le nord, z vers le haut (l'altitude), unité : le kilomètre. Le premier avion est "),
    t(descriptionAvion(e.P1)),
    t(". Le second est "),
    t(descriptionAvion(e.P2)),
    t("."),
  ];
}

export function consignePapier(_e: E): Frag[] {
  return [t("Donne le vecteur-position du premier avion et sa distance à la tour de contrôle, puis le vecteur qui va du premier avion au second et la distance entre les deux avions (distances en km, au mètre près).")];
}

export function etapesAV(e: E): EtapeV[] {
  const p = e.P1;
  const d = sub(e.P2, e.P1);
  const dist = Math.hypot(d.x, d.y, d.z);
  const s1: EtapeV = {
    id: "position",
    libelle: "Position du premier avion",
    consigne: [t("Donne les composantes du vecteur-position "), l("\\overrightarrow{OP_1}"), t(" du premier avion, en kilomètres.")],
    saisie: {
      type: "triplet",
      indice: "\\overrightarrow{OP_1}",
      nom: "vecteur OP1",
      nature: "vecteur",
      attendu: p,
      unites: ["km"],
      candidats: [
        { valeur: v3(p.x, p.y, p.z * 1000), message: "L'altitude est en mètres dans l'énoncé : convertis-la en kilomètres (1 km = 1 000 m), comme les deux autres composantes." },
        { valeur: v3(Math.abs(p.x), Math.abs(p.y), p.z), message: "Vers l'ouest ou vers le sud, la composante est négative." },
      ],
    },
    aide1: { texte: [t("Première composante : le déplacement vers l'est (négatif vers l'ouest) ; deuxième : vers le nord (négatif vers le sud) ; troisième : l'altitude. Les trois dans la même unité, le kilomètre.")] },
    aide2: { texte: [t("Ouest et sud donnent une composante négative. Pour l'altitude, 1 km = 1 000 m : divise le nombre de mètres par 1 000.")] },
    reponse: [l(`\\overrightarrow{OP_1}${colL(p)}`)],
    recap: [l(`\\overrightarrow{OP_1}${colL(p)}`)],
    corrige: [
      utilise(undefined, [t("Repère orthonormé : une même unité (le kilomètre) sur les trois axes ; ouest et sud donnent des composantes négatives.")]),
      calcul(undefined, [ligne(`x=${km(p.x)},\\quad y=${km(p.y)},\\quad z=\\dfrac{${Math.round(p.z * 1000)}}{1000}=${km(p.z)}`)]),
      resultat(undefined, [l(`\\overrightarrow{OP_1}${colL(p)}`)]),
      piege(undefined, [t("Ne pas mélanger mètres et kilomètres.")]),
    ],
  };
  const lignes = AXES.map((ax, i) => `${ax}=${km(comps(e.P2)[i])}-${qp(comps(e.P1)[i])}=${km(comps(d)[i])}`);
  const s2: EtapeV = {
    id: "vecteur",
    libelle: "Du premier au second",
    consigne: [t("Calcule les composantes du vecteur "), l("\\overrightarrow{P_1P_2}"), t(" qui va du premier avion au second (en km).")],
    saisie: {
      type: "triplet",
      indice: "\\overrightarrow{P_1P_2}",
      nom: "vecteur P1P2",
      nature: "vecteur",
      attendu: d,
      unites: ["km"],
      candidats: [{ valeur: sub(e.P1, e.P2), message: "C'est le vecteur du second avion au premier : on calcule « position d'arrivée − position de départ »." }],
    },
    aide1: { texte: [t("Le vecteur qui va d'une position à l'autre est la différence des vecteurs-positions :")], latex: "\\overrightarrow{P_1P_2}=\\overrightarrow{OP_2}-\\overrightarrow{OP_1}" },
    aide2: { texte: [t("Première composante : "), l(lignes[0]), t(".")] },
    reponse: [l(`\\overrightarrow{P_1P_2}${colL(d)}`)],
    recap: [l(`\\overrightarrow{P_1P_2}${colL(d)}`)],
    corrige: [
      utilise(undefined, [l("\\overrightarrow{P_1P_2}=\\overrightarrow{OP_2}-\\overrightarrow{OP_1}"), t(" (relation de Chasles).")]),
      calcul(undefined, lignes.map((x) => ligne(x))),
      resultat(undefined, [l(`\\overrightarrow{P_1P_2}${colL(d)}`)]),
    ],
  };
  const q = d.x * d.x + d.y * d.y + d.z * d.z;
  const plat = Math.hypot(d.x, d.y);
  const s3: EtapeV = {
    id: "distance",
    libelle: "Distance entre les avions",
    consigne: [t("Calcule la distance entre les deux avions, en km, arrondie au mètre près (trois décimales).")],
    saisie: {
      type: "nombres",
      unites: ["km"],
      illisible: `Nombre non reconnu : écris une distance en km, par exemple 13,071 (virgule ou point).${FIN}`,
      champs: [{ label: "Distance P1P2", labelLatex: "P_1P_2 \\text{ (en km)}=", placeholder: "ex : 13,071", attendu: ARRONDI(dist, 3), tolerance: 0.0005 }],
      candidats: [
        { valeurs: [ARRONDI(plat, 3)], message: "Tu as calculé la distance « à plat » : la différence d'altitude compte aussi (trois carrés sous la racine)." },
        { valeurs: [ARRONDI(q, 3)], message: "C'est le carré de la distance : prends la racine carrée." },
      ],
    },
    aide1: { texte: [t("La distance est la norme du vecteur :")], latex: "\\|\\vec{u}\\|=\\sqrt{x^2+y^2+z^2}" },
    aide2: { texte: [l(`\\sqrt{${qp(d.x)}^{2}+${qp(d.y)}^{2}+${qp(d.z)}^{2}}`), t(" : calcule, puis arrondis au millième de kilomètre.")] },
    reponse: [l(`P_1P_2\\approx ${fr(dist, 3).replace(",", "{,}")}\\text{ km}`)],
    recap: [l(`P_1P_2\\approx ${fr(dist, 3).replace(",", "{,}")}\\text{ km}`)],
    corrige: [
      utilise(undefined, [t("Distance = norme du vecteur "), l("\\overrightarrow{P_1P_2}"), t(".")]),
      calcul(undefined, [ligne(`P_1P_2=\\sqrt{${qp(d.x)}^{2}+${qp(d.y)}^{2}+${qp(d.z)}^{2}}`), ligne(`=\\sqrt{${nbL(ARRONDI(q, 4))}}`), ligne(`\\approx ${fr(dist, 3).replace(",", "{,}")}`)]),
      resultat(undefined, [l(`P_1P_2\\approx ${fr(dist, 3).replace(",", "{,}")}\\text{ km}`), t(" (environ "), t(`${Math.round(dist * 1000).toLocaleString("fr-FR").replace(/ | /g, " ")} m`), t(").")]),
      piege(undefined, [t("La différence d'altitude compte : trois carrés sous la racine.")]),
    ],
  };
  const q1 = p.x * p.x + p.y * p.y + p.z * p.z;
  const d1 = Math.sqrt(q1);
  const plat1 = Math.hypot(p.x, p.y);
  const sTour: EtapeV = {
    id: "tour",
    libelle: "Distance à la tour",
    consigne: [t("Calcule la distance du premier avion à la tour de contrôle O, en km, arrondie au mètre près (trois décimales).")],
    saisie: {
      type: "nombres",
      unites: ["km"],
      illisible: `Nombre non reconnu : écris une distance en km, par exemple 13,071 (virgule ou point).${FIN}`,
      champs: [{ label: "Distance OP1", labelLatex: "OP_1 \\text{ (en km)}=", placeholder: "ex : 13,071", attendu: ARRONDI(d1, 3), tolerance: 0.0005 }],
      candidats: [
        { valeurs: [ARRONDI(plat1, 3)], message: "Tu as calculé la distance « au sol » : l'altitude compte aussi (trois carrés sous la racine)." },
        { valeurs: [ARRONDI(q1, 3)], message: "C'est le carré de la distance : prends la racine carrée." },
      ],
    },
    aide1: { texte: [t("La distance d'un point à l'origine est la norme de son vecteur-position :")], latex: "OP=\\sqrt{x^2+y^2+z^2}" },
    aide2: { texte: [l(`\\sqrt{${qp(p.x)}^{2}+${qp(p.y)}^{2}+${qp(p.z)}^{2}}`), t(" : calcule, puis arrondis au millième de kilomètre.")] },
    reponse: [l(`OP_1\\approx ${fr(d1, 3).replace(",", "{,}")}\\text{ km}`)],
    recap: [l(`OP_1\\approx ${fr(d1, 3).replace(",", "{,}")}\\text{ km}`)],
    corrige: [
      utilise(undefined, [t("Distance à l'origine = norme du vecteur-position (Pythagore, deux fois).")]),
      calcul(undefined, [ligne(`OP_1=\\sqrt{${qp(p.x)}^{2}+${qp(p.y)}^{2}+${qp(p.z)}^{2}}`), ligne(`=\\sqrt{${nbL(ARRONDI(q1, 4))}}`), ligne(`\\approx ${fr(d1, 3).replace(",", "{,}")}`)]),
      resultat(undefined, [l(`OP_1\\approx ${fr(d1, 3).replace(",", "{,}")}\\text{ km}`), t(" (environ "), t(`${Math.round(d1 * 1000).toLocaleString("fr-FR").replace(/ | /g, " ")} m`), t(").")]),
      piege(undefined, [t("L'altitude compte : trois carrés sous la racine, tous en kilomètres.")]),
    ],
  };
  return [s1, sTour, s2, s3];
}

export function reponseBreve(e: E): Frag[] {
  const et = etapesAV(e);
  return et.flatMap((s, i) => [...(i > 0 ? [t(" ; ")] : []), ...s.reponse]);
}
