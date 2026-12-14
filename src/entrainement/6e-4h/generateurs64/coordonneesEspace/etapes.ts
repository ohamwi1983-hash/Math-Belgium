// Copie 6e (4h) de `5e-6h/generateurs56/coordonneesEspace/etapes.ts` (64gen28 ← 56gen131, chantier GÉNÉRATEURS A du chapitre 3 « Calcul vectoriel dans l'espace », 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { calcul, ligne, piege, resultat, utilise } from "../../../export/corrigeTableau";
import type { EtapeV } from "../../../5e-6h/generateurs56/communVectorielle/etapes";
import { AXES, comps, EX_EXACT, l, nbL, pointL, qp, racineL, sub, t, v3 } from "../../../5e-6h/generateurs56/communVectorielle";
import type { ExerciceCE } from "./index";
import { carreDistance, milieuSegment, N, P, vecteurDistance } from "./index";

/** Couche C de `64gen28` : énoncé, trois étapes (sommet, milieu, distance) et leur corrigé. */

type E = ExerciceCE;

export function donnees(e: E): Frag[] {
  const [a, b, c] = e.pave.dims;
  if (e.famille === "origine")
    return [
      t("Dans un repère orthonormé de l'espace d'origine O, le parallélépipède rectangle OABCDEFG a ses arêtes [OA], [OC] et [OD] sur les axes Ox, Oy et Oz, avec "),
      l(`|OA|=${a}`),
      t(", "),
      l(`|OC|=${b}`),
      t(" et "),
      l(`|OD|=${c}`),
      t(" (figure)."),
    ];
  const d = e.donne!;
  return [
    t("Dans un repère orthonormé de l'espace, le parallélépipède rectangle ABCDEFGH (base ABCD, E au-dessus de A) a ses arêtes [DA], [DC] et [DH] parallèles aux axes Ox, Oy et Oz et de même sens qu'eux, avec "),
    l(`|DA|=${a}`),
    t(", "),
    l(`|DC|=${b}`),
    t(" et "),
    l(`|DH|=${c}`),
    t(". Le sommet "),
    l(pointL(N(e, d), P(e, d))),
    t(" est connu (figure)."),
  ];
}

const nomSeg = (e: E) => `${N(e, e.segment[0])}${N(e, e.segment[1])}`;
const nomDist = (e: E) => `${N(e, e.distance[0])}${N(e, e.distance[1])}`;

export function consignePapier(e: E): Frag[] {
  return [
    t("Donne les coordonnées du sommet "),
    l(N(e, e.cible)),
    t(" et du milieu M du segment "),
    l(`[${nomSeg(e)}]`),
    t(", puis calcule la distance "),
    l(`|${nomDist(e)}|`),
    t(" (valeur exacte)."),
  ];
}

function etapeSommet(e: E): EtapeV {
  const nom = N(e, e.cible);
  const p = P(e, e.cible);
  const [a, b, c] = e.pave.dims;
  const cible = e.cible;
  const candidats = [
    { valeur: v3(p.y, p.x, p.z), message: "Tu as échangé x et y : l'axe Ox vient vers toi sur le dessin, l'axe Oy va vers la droite." },
    { valeur: v3(p.x, p.y, 0), message: "La cote z n'est pas nulle : ce sommet n'est pas dans le plan xOy." },
  ];
  let lignes: string[];
  let aide2: Frag[];
  if (e.famille === "origine") {
    candidats.push({ valeur: v3(a, b, c), message: "Ce sont les trois longueurs du solide : lis seulement celles qui mènent de O à ce sommet, les autres coordonnées valent 0." });
    lignes = [`x_{${nom}}=${cible[0] === "1" ? `|OA|=${a}` : "0"}`, `y_{${nom}}=${cible[1] === "1" ? `|OC|=${b}` : "0"}`, `z_{${nom}}=${cible[2] === "1" ? `|OD|=${c}` : "0"}`];
    aide2 = [t("Pour aller de O à "), l(nom), t(", suis les arêtes parallèles aux axes. Ici, "), l(`x_{${nom}}=${nbL(p.x)}`), t(". Fais de même pour y et z.")];
  } else {
    const d = e.donne!;
    const q = P(e, d);
    const delta = sub(p, q);
    candidats.push({ valeur: v3(Math.abs(delta.x), Math.abs(delta.y), Math.abs(delta.z)), message: `Tu as donné les écarts entre les deux sommets : il faut les ajouter (ou les retirer) aux coordonnées de ${N(e, d)}.` });
    candidats.push({ valeur: sub(q, delta), message: "Regarde le sens des axes : en allant vers ce sommet, une coordonnée augmente si on avance dans le sens de l'axe." });
    lignes = AXES.map((ax, i) => {
      const dd = comps(delta)[i];
      return `${ax}_{${nom}}=${ax}_{${N(e, d)}}${dd === 0 ? "" : dd > 0 ? `+${dd}` : `-${-dd}`}=${nbL(comps(p)[i])}`;
    });
    aide2 = [t("Pars du sommet connu "), l(N(e, d)), t(" et suis les arêtes jusqu'à "), l(nom), t(" : sur une arête parallèle à Ox, seule l'abscisse change. Ici, "), l(lignes[0]), t(".")];
  }
  return {
    id: "sommet",
    libelle: `Coordonnées de ${nom}`,
    consigne: [t("Donne les coordonnées du sommet "), l(nom), t(".")],
    saisie: { type: "triplet", indice: nom, nom, nature: "point", attendu: p, candidats },
    aide1: { texte: [t("Les arêtes du solide sont parallèles aux axes : le long d'une arête parallèle à Ox, seule l'abscisse change ; parallèle à Oy, seule l'ordonnée ; parallèle à Oz, seule la cote.")] },
    aide2: { texte: aide2 },
    reponse: [l(pointL(nom, p))],
    recap: [l(pointL(nom, p))],
    corrige: [
      utilise(undefined, [t(e.famille === "origine" ? "Un sommet a pour coordonnées les longueurs des arêtes qui mènent de O à lui, parallèlement aux axes (0 pour un axe qu'on ne suit pas)." : "Le long d'une arête parallèle à un axe, seule la coordonnée de cet axe change, de la longueur de l'arête.")]),
      calcul(undefined, lignes.map((x) => ligne(x))),
      resultat(undefined, [l(pointL(nom, p))]),
      piege(undefined, [t("L'axe Ox vient vers nous sur le dessin : ne pas échanger x et y, et ne pas oublier la cote z.")]),
    ],
  };
}

function etapeMilieu(e: E): EtapeV {
  const [ka, kb] = e.segment;
  const a = P(e, ka);
  const b = P(e, kb);
  const na = N(e, ka);
  const nb = N(e, kb);
  const m = milieuSegment(e);
  const lignes = AXES.map((ax, i) => `${ax}_M=\\dfrac{${nbL(comps(a)[i])}+${qp(comps(b)[i])}}{2}=${nbL(comps(m)[i])}`);
  return {
    id: "milieu",
    libelle: "Milieu M",
    consigne: [t("Calcule les coordonnées du milieu M du segment "), l(`[${na}${nb}]`), t(".")],
    saisie: {
      type: "triplet",
      indice: "M",
      nom: "M",
      nature: "point",
      attendu: m,
      candidats: [
        { valeur: v3((b.x - a.x) / 2, (b.y - a.y) / 2, (b.z - a.z) / 2), message: "Pour le milieu, on additionne les coordonnées des extrémités, puis on divise par 2." },
        { valeur: v3(a.x + b.x, a.y + b.y, a.z + b.z), message: "Tu as additionné les coordonnées : il reste à diviser par 2." },
      ],
    },
    aide1: { texte: [t("Le milieu de [AB] a pour coordonnées les moyennes des coordonnées des extrémités :")], latex: "\\left(\\dfrac{x_A+x_B}{2}\\,;\\dfrac{y_A+y_B}{2}\\,;\\dfrac{z_A+z_B}{2}\\right)" },
    aide2: { texte: [t("Lis d'abord les coordonnées de "), l(na), t(" et de "), l(nb), t(" sur la figure. Ici, "), l(lignes[0]), t(".")] },
    reponse: [l(pointL("M", m))],
    recap: [l(pointL("M", m))],
    corrige: [
      utilise(undefined, [l(pointL(na, a)), t(" et "), l(pointL(nb, b)), t(". Les coordonnées du milieu sont les moyennes de celles des extrémités.")]),
      calcul(undefined, lignes.map((x) => ligne(x))),
      resultat(undefined, [l(pointL("M", m))]),
      piege(undefined, [t("On additionne les coordonnées (pas de différence), puis on divise par 2, aussi pour la cote.")]),
    ],
  };
}

function etapeDistance(e: E): EtapeV {
  const [ka, kb] = e.distance;
  const na = N(e, ka);
  const nb = N(e, kb);
  const a = P(e, ka);
  const b = P(e, kb);
  const u = vecteurDistance(e);
  const q = carreDistance(e);
  const d = Math.sqrt(q);
  const L = `|${na}${nb}|`;
  const leurres: [number, string][] = [
    [Math.abs(u.x) + Math.abs(u.y) + Math.abs(u.z), "Tu as additionné les écarts : la distance se calcule avec la racine de la somme des carrés des écarts."],
    [Math.sqrt(u.x * u.x + u.y * u.y), "Tu as oublié l'écart des cotes : dans l'espace, la distance a trois termes sous la racine."],
  ];
  const sommeCarres = `${qp(u.x)}^{2}+${qp(u.y)}^{2}+${qp(u.z)}^{2}`;
  return {
    id: "distance",
    libelle: `Distance ${na}${nb}`,
    consigne: [t("Calcule la distance "), l(L), t(" (valeur exacte).")],
    saisie: { type: "exact", label: `Distance ${na}${nb}`, labelLatex: `${L}=`, placeholder: EX_EXACT, attendu: d, leurres },
    aide1: { texte: [t("Dans un repère orthonormé de l'espace :")], latex: "|AB|=\\sqrt{(x_B-x_A)^2+(y_B-y_A)^2+(z_B-z_A)^2}" },
    aide2: { texte: [t("Les écarts sont "), l(`${nbL(u.x)}`), t(", "), l(`${nbL(u.y)}`), t(" et "), l(`${nbL(u.z)}`), t(" : élève-les au carré et additionne-les avant de prendre la racine.")] },
    reponse: [l(`${L}=${racineL(q)}`)],
    recap: [l(`${L}=${racineL(q)}`)],
    corrige: [
      utilise(undefined, [l(pointL(na, a)), t(" et "), l(pointL(nb, b)), t(". Distance de deux points dans un repère orthonormé de l'espace.")]),
      calcul(undefined, [ligne(`${L}=\\sqrt{${sommeCarres}}`), ligne(`=\\sqrt{${q}}`), ...(racineL(q) !== `\\sqrt{${q}}` ? [ligne(`=${racineL(q)}`)] : [])]),
      resultat(undefined, [l(`${L}=${racineL(q)}`)]),
      piege(undefined, [t("Trois carrés sous la racine dans l'espace (la cote compte aussi), et on garde la valeur exacte.")]),
    ],
  };
}

export const etapesCE = (e: E): EtapeV[] => [etapeSommet(e), etapeMilieu(e), etapeDistance(e)];

export function reponseBreve(e: E): Frag[] {
  const m = milieuSegment(e);
  return [l(pointL(N(e, e.cible), P(e, e.cible))), t(" ; "), l(pointL("M", m)), t(" ; "), l(`|${nomDist(e)}|=${racineL(carreDistance(e))}`)];
}
