import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { calcul, ligne, piege, resultat, utilise } from "../../../export/corrigeTableau";
import type { EtapeV } from "./etapes";
import type { Candidat, V3 } from "./index";
import { add, AXES, colL, comps, EX_EXACT, l, mul, nbL, norme2, pointL, qp, racineL, sub, t, v3, vecColL, vecL } from "./index";

/**
 * Étapes qui reviennent dans plusieurs générateurs 56gen131–142 : composantes d'un vecteur défini par deux points,
 * multiple d'un vecteur, point d'arrivée d'un vecteur, norme exacte. Mêmes textes partout (écran, papier, corrigé).
 */

/** Composantes de AB = B − A. */
export function etapeComposantes(id: string, nomA: string, a: V3, nomB: string, b: V3, o: { libelle?: string; consigne?: Frag[]; nomVecteur?: string } = {}): EtapeV {
  const u = sub(b, a);
  const nom = `${nomA}${nomB}`;
  const ind = vecL(nom);
  const nomV = o.nomVecteur;
  const etiquette = nomV ? `${vecL(nomV)}=${vecL(nom)}` : vecL(nom);
  const lignes = AXES.map((ax, i) => `${ax}_{${ind}}=${nbL(comps(b)[i])}-${qp(comps(a)[i])}=${nbL(comps(u)[i])}`);
  const candidats: Candidat[] = [
    { valeur: sub(a, b), message: "Tu as calculé « origine − extrémité » : les composantes de AB se calculent « extrémité − origine », B − A (sinon on obtient le vecteur opposé)." },
    { valeur: add(a, b), message: "Les composantes d'un vecteur sont des différences de coordonnées (extrémité − origine), pas des sommes." },
  ];
  return {
    id,
    libelle: o.libelle ?? `Composantes de ${nomV ? nomV : nom}`,
    consigne: o.consigne ?? [t("Calcule les composantes du vecteur "), l(etiquette), t(".")],
    saisie: { type: "triplet", indice: nomV ? vecL(nomV) : ind, nom: `vecteur ${nomV ?? nom}`, nature: "vecteur", attendu: u, candidats },
    aide1: { texte: [t("Les composantes d'un vecteur sont « extrémité moins origine », pour chacune des trois coordonnées :")], latex: "\\overrightarrow{AB}\\begin{pmatrix}x_B-x_A\\\\y_B-y_A\\\\z_B-z_A\\end{pmatrix}" },
    aide2: { texte: [t("Ici, l'origine est "), l(pointL(nomA, a)), t(" et l'extrémité "), l(pointL(nomB, b)), t(". Première composante : "), l(lignes[0]), t(". Fais de même pour y et z.")] },
    reponse: [l(vecColL(nomV ?? nom, u))],
    recap: [l(vecColL(nomV ?? nom, u))],
    corrige: [
      utilise(undefined, [l(pointL(nomA, a)), t(" et "), l(pointL(nomB, b)), t(". Composantes : extrémité moins origine.")]),
      calcul(undefined, lignes.map((x) => ligne(x))),
      resultat(undefined, [l(vecColL(nomV ?? nom, u))]),
      piege(undefined, [t("Toujours « extrémité − origine » (B − A), et les trois composantes, la cote comprise.")]),
    ],
  };
}

/** Composantes de k·u (u connu, nommé `nomU`). */
export function etapeMultiple(id: string, k: number, nomU: string, u: V3, o: { libelle?: string } = {}): EtapeV {
  const r = mul(u, k);
  const kL = nbL(k);
  const nomR = `${kL}${vecL(nomU)}`;
  const lignes = AXES.map((ax, i) => `${ax}=${kL}\\cdot ${qp(comps(u)[i])}=${nbL(comps(r)[i])}`);
  return {
    id,
    libelle: o.libelle ?? "Multiple du vecteur",
    consigne: [t("Calcule les composantes du vecteur "), l(nomR), t(".")],
    saisie: {
      type: "triplet",
      indice: nomR,
      nom: `vecteur ${nbL(k)} fois ${nomU}`,
      nature: "vecteur",
      attendu: r,
      candidats: [
        { valeur: u, message: "Il faut encore multiplier chaque composante par le coefficient." },
        { valeur: mul(u, -k), message: "Attention au signe du coefficient : multiplie chaque composante par ce nombre, signe compris." },
        { valeur: v3(u.x * k, u.y * k, u.z), message: "La troisième composante (z) doit aussi être multipliée." },
      ],
    },
    aide1: { texte: [t("Multiplier un vecteur par un réel k, c'est multiplier chacune de ses trois composantes par k :")], latex: "k\\cdot\\vec{u}\\begin{pmatrix}k\\,x_u\\\\k\\,y_u\\\\k\\,z_u\\end{pmatrix}" },
    aide2: { texte: [t("Ici, "), l(vecColL(nomU, u)), t(" et k = "), l(kL), t(". Première composante : "), l(lignes[0]), t(".")] },
    reponse: [l(`${nomR}${colL(r)}`)],
    recap: [l(`${nomR}${colL(r)}`)],
    corrige: [
      utilise(undefined, [t("Chaque composante est multipliée par "), l(kL), t(".")]),
      calcul(undefined, lignes.map((x) => ligne(x))),
      resultat(undefined, [l(`${nomR}${colL(r)}`)]),
    ],
  };
}

/** Point M tel que XM = w (X connu) : M = X + w. */
export function etapeArrivee(id: string, nomX: string, x: V3, nomM: string, w: V3, ecritureW: string, o: { candidats?: Candidat[]; libelle?: string; consigne?: Frag[] } = {}): EtapeV {
  const m = add(x, w);
  const lignes = AXES.map((ax, i) => `${ax}_{${nomM}}=${nbL(comps(x)[i])}+${qp(comps(w)[i])}=${nbL(comps(m)[i])}`);
  return {
    id,
    libelle: o.libelle ?? `Coordonnées de ${nomM}`,
    consigne: o.consigne ?? [t("Calcule les coordonnées du point "), l(nomM), t(".")],
    saisie: {
      type: "triplet",
      indice: nomM,
      nom: nomM,
      nature: "point",
      attendu: m,
      candidats: [{ valeur: sub(x, w), message: `Tu as retiré les composantes : les coordonnées de ${nomM} sont celles de ${nomX} plus les composantes du vecteur.` }, ...(o.candidats ?? [])],
    },
    aide1: { texte: [t("Si "), l(`${vecL(nomX + nomM)}=${ecritureW}`), t(", alors les coordonnées de "), l(nomM), t(" sont celles de "), l(nomX), t(" augmentées des composantes de ce vecteur :")], latex: `x_{${nomM}}=x_{${nomX}}+x_{\\vec{w}},\\quad y_{${nomM}}=y_{${nomX}}+y_{\\vec{w}},\\quad z_{${nomM}}=z_{${nomX}}+z_{\\vec{w}}` },
    aide2: { texte: [t("Ici, "), l(pointL(nomX, x)), t(" et "), l(`${ecritureW}${colL(w)}`), t(". Abscisse : "), l(lignes[0]), t(".")] },
    reponse: [l(pointL(nomM, m))],
    recap: [l(pointL(nomM, m))],
    corrige: [
      utilise(undefined, [l(`${vecL(nomX + nomM)}=${ecritureW}`), t(" : les coordonnées de "), l(nomM), t(" sont celles de "), l(nomX), t(" plus les composantes du vecteur "), l(`${colL(w)}`), t(".")]),
      calcul(undefined, lignes.map((y) => ligne(y))),
      resultat(undefined, [l(pointL(nomM, m))]),
    ],
  };
}

/** Norme exacte ‖u‖ = √(x² + y² + z²). */
export function etapeNorme(id: string, etiquette: string, u: V3, o: { libelle?: string; consigne?: Frag[] } = {}): EtapeV {
  const q = norme2(u);
  const somme = `${qp(u.x)}^{2}+${qp(u.y)}^{2}+${qp(u.z)}^{2}`;
  const r = racineL(q);
  return {
    id,
    libelle: o.libelle ?? "Norme",
    consigne: o.consigne ?? [t("Calcule "), l(etiquette), t(" (valeur exacte).")],
    saisie: {
      type: "exact",
      label: "Norme",
      labelLatex: `${etiquette}=`,
      placeholder: EX_EXACT,
      attendu: Math.sqrt(q),
      leurres: [
        [Math.abs(u.x) + Math.abs(u.y) + Math.abs(u.z), "La norme n'est pas la somme des composantes : c'est la racine de la somme de leurs carrés."],
        [Math.sqrt(u.x * u.x + u.y * u.y), "Dans l'espace, il y a trois carrés sous la racine : la troisième composante compte aussi."],
      ],
    },
    aide1: { texte: [t("Dans un repère orthonormé de l'espace :")], latex: "\\|\\vec{u}\\|=\\sqrt{x_u^2+y_u^2+z_u^2}" },
    aide2: { texte: [t("Ici, la somme des carrés des composantes est "), l(somme), t(". Calcule-la, puis prends la racine.")] },
    reponse: [l(`${etiquette}=${r}`)],
    recap: [l(`${etiquette}=${r}`)],
    corrige: [
      utilise(undefined, [t("Norme dans un repère orthonormé : racine de la somme des carrés des trois composantes.")]),
      calcul(undefined, [ligne(`${etiquette}=\\sqrt{${somme}}`), ligne(`=\\sqrt{${nbL(q)}}`), ...(r !== `\\sqrt{${nbL(q)}}` ? [ligne(`=${r}`)] : [])]),
      resultat(undefined, [l(`${etiquette}=${r}`)]),
      piege(undefined, [t("Une composante négative donne un carré positif ; on garde la valeur exacte.")]),
    ],
  };
}
