import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { calcul, ligne, piege, resultat, utilise } from "../../../export/corrigeTableau";
import type { EtapeV } from "../communVectorielle/etapes";
import { AXES, colL, comps, FIN, l, nbL, qp, sub, t, v3 } from "../communVectorielle";
import type { ExerciceAV } from "./index";
import { vecteurDeplacement } from "./index";

/** Couche C de `56gen142`. */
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

const DIR: Record<string, string> = { est: "vers l'est", ouest: "vers l'ouest", nord: "vers le nord", sud: "vers le sud", monte: "vers le haut (il monte)", descend: "vers le bas (il descend)" };

export function donnees(e: E): Frag[] {
  if (e.famille === "avions")
    return [
      t("Depuis la tour de contrôle O, on repère deux avions dans un repère orthonormé : x vers l'est, y vers le nord, z vers le haut (l'altitude), unité : le kilomètre. Le premier avion est "),
      t(descriptionAvion(e.P1)),
      t(". Le second est "),
      t(descriptionAvion(e.P2)),
      t("."),
    ];
  const liste = e.deplacements.map((d) => `${mT(d.longueur)} ${DIR[d.dir]}`).join(", puis ");
  return [t("Un drone décolle de sa base O. Il se déplace en ligne droite, successivement : "), t(liste), t(". On utilise un repère orthonormé d'origine O : x vers l'est, y vers le nord, z vers le haut, unité : le mètre.")];
}

export function consignePapier(e: E): Frag[] {
  if (e.famille === "avions") return [t("Donne le vecteur-position du premier avion, le vecteur qui va du premier avion au second, puis la distance entre les deux avions (en km, au mètre près).")];
  return [t("Donne les composantes du vecteur-position final du drone, puis sa distance à la base (au mètre près).")];
}

export function etapesAV(e: E): EtapeV[] {
  if (e.famille === "avions") {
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
    return [s1, s2, s3];
  }
  const f = e.fin;
  const deps = e.deplacements.map(vecteurDeplacement);
  const lignes = AXES.map((ax, i) => `${ax}=${deps.map((u) => comps(u)[i]).filter((c) => c !== 0).map((c, k) => (k === 0 ? `${c}` : c < 0 ? `${c}` : `+${c}`)).join("") || "0"}=${comps(f)[i]}`);
  const sansDescente = e.deplacements.filter((d) => d.dir !== "descend").reduce((s, d) => ({ x: s.x + vecteurDeplacement(d).x, y: s.y + vecteurDeplacement(d).y, z: s.z + vecteurDeplacement(d).z }), v3(0, 0, 0));
  const s1: EtapeV = {
    id: "position",
    libelle: "Position finale",
    consigne: [t("Donne les composantes du vecteur-position final "), l("\\overrightarrow{OD}"), t(" du drone (en m).")],
    saisie: {
      type: "triplet",
      indice: "\\overrightarrow{OD}",
      nom: "vecteur OD",
      nature: "vecteur",
      attendu: f,
      unites: ["m"],
      candidats: [
        { valeur: sansDescente, message: "La descente compte aussi : elle diminue l'altitude." },
        { valeur: v3(Math.abs(f.x), Math.abs(f.y), f.z), message: "Vers l'ouest ou vers le sud, la composante est négative." },
      ],
    },
    aide1: { texte: [t("Le déplacement total est la somme des déplacements : on additionne, axe par axe, ce qui va vers l'est (−, vers l'ouest), vers le nord (−, vers le sud) et vers le haut (−, vers le bas).")] },
    aide2: { texte: [t("Axe des x : "), l(lignes[0]), t(".")] },
    reponse: [l(`\\overrightarrow{OD}${colL(f)}`)],
    recap: [l(`\\overrightarrow{OD}${colL(f)}`)],
    corrige: [
      utilise(undefined, [t("Déplacements successifs : leur somme (relation de Chasles), composante par composante.")]),
      calcul(undefined, lignes.map((x) => ligne(x))),
      resultat(undefined, [l(`\\overrightarrow{OD}${colL(f)}`)]),
      piege(undefined, [t("Ouest, sud et descente donnent des composantes négatives.")]),
    ],
  };
  const dist = Math.hypot(f.x, f.y, f.z);
  const q = f.x * f.x + f.y * f.y + f.z * f.z;
  const s2: EtapeV = {
    id: "distance",
    libelle: "Distance à la base",
    consigne: [t("Calcule la distance du drone à sa base, arrondie au mètre près.")],
    saisie: {
      type: "nombres",
      unites: ["m"],
      illisible: `Nombre non reconnu : écris une distance en mètres, par exemple 1071 (sans espace).${FIN}`,
      champs: [{ label: "Distance OD", labelLatex: "OD \\text{ (en m)}=", placeholder: "ex : 1071", attendu: Math.round(dist), tolerance: 0.5 }],
      candidats: [
        { valeurs: [Math.round(Math.hypot(f.x, f.y))], message: "C'est la distance « au sol » : l'altitude compte aussi (trois carrés sous la racine)." },
        { valeurs: [Math.abs(f.x) + Math.abs(f.y) + Math.abs(f.z)], message: "C'est la longueur du chemin (sans les allers-retours) : la distance est la norme du vecteur-position." },
      ],
    },
    aide1: { texte: [t("La distance à la base est la norme du vecteur-position :")], latex: "OD=\\sqrt{x^2+y^2+z^2}" },
    aide2: { texte: [l(`\\sqrt{${qp(f.x)}^{2}+${qp(f.y)}^{2}+${qp(f.z)}^{2}}`), t(" : calcule, puis arrondis au mètre.")] },
    reponse: [l(`OD\\approx ${Math.round(dist)}\\text{ m}`)],
    recap: [l(`OD\\approx ${Math.round(dist)}\\text{ m}`)],
    corrige: [
      calcul(undefined, [ligne(`OD=\\sqrt{${qp(f.x)}^{2}+${qp(f.y)}^{2}+${qp(f.z)}^{2}}`), ligne(`=\\sqrt{${q}}`), ligne(`${Number.isInteger(dist) ? "=" : "\\approx"} ${Number.isInteger(dist) ? dist : fr(dist, 2).replace(",", "{,}")}`)]),
      resultat(undefined, [l(`OD\\approx ${Math.round(dist)}\\text{ m}`)]),
      piege(undefined, [t("La distance n'est pas la longueur du chemin parcouru.")]),
    ],
  };
  return [s1, s2];
}

export function reponseBreve(e: E): Frag[] {
  const et = etapesAV(e);
  return et.flatMap((s, i) => [...(i > 0 ? [t(" ; ")] : []), ...s.reponse]);
}
