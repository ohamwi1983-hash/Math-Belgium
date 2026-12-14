import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { calcul, ligne, piege, resultat, utilise } from "../../../export/corrigeTableau";
import type { EtapeA, Eq } from "./etapes";
import { ILLISIBLE_A } from "./etapes";
import type { DroiteE, PlanE, V3 } from "./index";
import { add, affineParamL, AXES, cartDroiteL, colL, comps, deuxPlansDeDroite, dot, ecartL, eqPlanL, EX_EXACT, l, mul, nbL, paramDroiteL, pointL, qp, racineL, sub, t, v3, vecColL } from "./index";

/**
 * Étapes qui reviennent dans plusieurs générateurs 56gen153–164 : équations paramétriques et cartésiennes d'une droite,
 * équation cartésienne d'un plan, vecteur directeur ⁄ normal. Mêmes textes partout (écran, papier, corrigé).
 */

/** Exemples des champs, HORS des tirages (coefficients ≤ 9 en valeur absolue, jamais 13 ni 50). */
export const EX_PLAN = "ex : 13x − 2y + 7z = 50";
export const EX_DROITE: [string, string] = ["ex : (x − 13)/2 = (y + 7)/5", "ex : 11x + 13z = 200"];
export const EX_PARAM: [string, string, string] = ["ex : 7 − 13λ", "ex : −5 + 13λ", "ex : 13λ"];
export const EX_PARAM_PLAN: [string, string, string] = ["ex : 7 + 13λ − 2μ", "ex : −5 + 13μ", "ex : 13λ + μ"];
export const EX_COMPOSANTE = "ex : 13/7";
export const eq = (p: PlanE): Eq => ({ coef: comps(p.n), d: p.d });

/** Exemples des trois champs « x = », « y = », « z = » choisis POUR L'INSTANCE : un exemple tapé dans son champ (les
 * deux autres justes) ne doit jamais donner une réponse juste — avec un vecteur directeur parallèle à un axe, toute
 * expression en λ convient dans ce champ, et l'exemple suivant de la liste (un nombre seul) est pris. */
const CANDIDATS_PARAM: [string, number, number][] = [
  ["7 − 13λ", 7, -13],
  ["−5 + 13λ", -5, 13],
  ["13λ", 0, 13],
  ["13", 13, 0],
  ["−11", -11, 0],
];
/** Noms grecs écrits en texte : le point final ne part pas seul à la ligne après une formule KaTeX. */
const NOMS_TEXTE: Record<string, string> = { "\\pi": "π", "\\alpha": "α", "\\beta": "β", "\\gamma": "γ" };

export function exemplesParam(dr: DroiteE): [string, string, string] {
  const A = comps(dr.A);
  const u = comps(dr.u);
  const valide = (i: number, c: number, b: number) => {
    const P = [...A];
    P[i] = c;
    const w = [...u];
    w[i] = b;
    const W = v3(w[0], w[1], w[2]);
    const D = v3(P[0] - A[0], P[1] - A[1], P[2] - A[2]);
    const col = (a: V3, q: V3) => Math.abs(a.y * q.z - a.z * q.y) + Math.abs(a.z * q.x - a.x * q.z) + Math.abs(a.x * q.y - a.y * q.x) < 1e-9;
    return (W.x !== 0 || W.y !== 0 || W.z !== 0) && col(W, dr.u) && col(D, dr.u);
  };
  return [0, 1, 2].map((i) => {
    const ordre = [...CANDIDATS_PARAM.slice(i), ...CANDIDATS_PARAM.slice(0, i)];
    return `ex : ${(ordre.find(([, c, b]) => !valide(i, c, b)) ?? CANDIDATS_PARAM[3])[0]}`;
  }) as [string, string, string];
}

/** Équations paramétriques de la droite (A, u). */
export function etapeParamDroite(id: string, nom: string, dr: DroiteE, o: { consigne?: Frag[]; libelle?: string; nomPoint?: string; nomVecteur?: string } = {}): EtapeA {
  const nA = o.nomPoint ?? "A";
  const nu = o.nomVecteur ?? "u";
  return {
    id,
    libelle: o.libelle ?? "Équations paramétriques",
    consigne: o.consigne ?? [t(`Écris un système d'équations paramétriques de la droite ${nom} (paramètre λ).`)],
    saisie: { type: "parametriques", A: dr.A, u: dr.u, placeholders: exemplesParam(dr) },
    aide1: { texte: [t("Un point P(x ; y ; z) est sur la droite quand "), l(`\\overrightarrow{${nA}P}=\\lambda\\,\\vec{${nu}}`), t(" : composante par composante, chaque coordonnée vaut « coordonnée du point + λ × composante du vecteur ».")], latex: "\\begin{cases}x=x_A+\\lambda\\,x_u\\\\y=y_A+\\lambda\\,y_u\\\\z=z_A+\\lambda\\,z_u\\end{cases}" },
    aide2: { texte: [t("Ici, le point est "), l(pointL(nA, dr.A)), t(" et le vecteur directeur "), l(vecColL(nu, dr.u)), t(" : les nombres seuls viennent du point, les coefficients de λ viennent du vecteur.")] },
    reponse: [l(`${nom}\\equiv ${paramDroiteL(dr)}`)],
    recap: [l(`${nom}\\equiv ${paramDroiteL(dr)}`)],
    corrige: [
      utilise(undefined, [l(`P\\in ${nom}\\iff\\overrightarrow{${nA}P}=\\lambda\\,\\vec{${nu}}`), t(", composante par composante.")]),
      calcul(undefined, AXES.map((a, i) => ligne(`${a}-${qp(comps(dr.A)[i])}=\\lambda\\cdot ${qp(comps(dr.u)[i])}\\ \\Rightarrow\\ ${a}=${affineParamL(comps(dr.A)[i], comps(dr.u)[i])}`))),
      resultat(undefined, [l(`${nom}\\equiv ${paramDroiteL(dr)}`), t(" (tout autre point de la droite et tout multiple non nul du vecteur conviennent aussi).")]),
      piege(undefined, [t("Les nombres seuls sont les coordonnées du point ; les coefficients de λ, les composantes du vecteur directeur.")]),
    ],
  };
}

/** Équations cartésiennes de la droite (A, u) : deux équations (synth. 3). */
export function etapeCartDroite(id: string, nom: string, dr: DroiteE, o: { libelle?: string } = {}): EtapeA {
  const [p1, p2] = deuxPlansDeDroite(dr);
  const u = comps(dr.u);
  const nuls = [0, 1, 2].filter((i) => u[i] === 0);
  const forme = nuls.length === 0 ? "les trois rapports sont égaux" : nuls.length === 1 ? "une coordonnée est fixe, les deux autres rapports sont égaux" : "deux coordonnées sont fixes";
  return {
    id,
    libelle: o.libelle ?? "Équations cartésiennes",
    consigne: [t(`Écris des équations cartésiennes de la droite ${nom} : deux équations, une par case.`)],
    saisie: { type: "droiteCart", A: dr.A, u: dr.u, placeholders: EX_DROITE },
    aide1: {
      texte: [t("On élimine λ : dans chaque équation paramétrique, λ = (coordonnée − coordonnée du point) ÷ composante. Quand une composante du vecteur directeur est nulle, la coordonnée correspondante est fixe (on ne divise jamais par 0).")],
      latex: "\\dfrac{x-x_A}{x_u}=\\dfrac{y-y_A}{y_u}=\\dfrac{z-z_A}{z_u}",
    },
    aide2: { texte: [t("Pars des équations paramétriques "), l(`${nom}\\equiv ${paramDroiteL(dr)}`), t(` et isole λ quand c'est possible. Ici, ${forme}.`)] },
    reponse: [l(`${nom}\\equiv ${cartDroiteL(dr)}`)],
    recap: [l(`${nom}\\equiv ${cartDroiteL(dr)}`)],
    corrige: [
      utilise(undefined, [t("On élimine λ entre les équations paramétriques"), t(nuls.length ? " ; une composante nulle du vecteur directeur donne une coordonnée fixe." : ".")]),
      calcul(undefined, [ligne(`${nom}\\equiv ${cartDroiteL(dr)}`), ligne(`\\text{ou encore }{\\begin{cases}${eqPlanL(p1)}\\\\${eqPlanL(p2)}\\end{cases}}`)]),
      resultat(undefined, [l(`${nom}\\equiv ${cartDroiteL(dr)}`)]),
      piege(undefined, [t("Une droite de l'espace a deux équations cartésiennes (une seule équation en x, y, z décrit un plan) ; jamais de division par une composante nulle.")]),
    ],
  };
}

/** Équation cartésienne d'un plan, jugée à un facteur près. `nom` : « π » (LaTeX). */
export function etapeEquationPlan(
  id: string,
  nom: string,
  plan: PlanE,
  o: { consigne?: Frag[]; libelle?: string; aide1: Frag[]; aide1Latex?: string; aide2: Frag[]; calculs: string[]; utilise: Frag[]; leurres?: [PlanE, string][]; piege?: Frag[] },
): EtapeA {
  return {
    id,
    libelle: o.libelle ?? "Équation cartésienne",
    consigne: o.consigne ?? (NOMS_TEXTE[nom] ? [t(`Écris une équation cartésienne du plan ${NOMS_TEXTE[nom]}.`)] : [t("Écris une équation cartésienne du plan "), l(nom), t(".")]),
    saisie: { type: "equation", vars: ["x", "y", "z"], label: `Équation du plan ${nom}`, labelLatex: `${nom}\\equiv`, placeholder: EX_PLAN, attendu: eq(plan), leurres: (o.leurres ?? []).map(([p, m]) => [eq(p), m]), illisible: ILLISIBLE_A.plan("13x − 2y + 7z = 50") },
    aide1: { texte: o.aide1, ...(o.aide1Latex ? { latex: o.aide1Latex } : {}) },
    aide2: { texte: o.aide2 },
    reponse: [l(`${nom}\\equiv ${eqPlanL(plan)}`)],
    recap: [l(`${nom}\\equiv ${eqPlanL(plan)}`)],
    corrige: [
      utilise(undefined, o.utilise),
      calcul(undefined, o.calculs.map((c) => ligne(c))),
      resultat(undefined, [l(`${nom}\\equiv ${eqPlanL(plan)}`), t(" (toute équation proportionnelle convient).")]),
      ...(o.piege ? [piege(undefined, o.piege)] : []),
    ],
  };
}

/** Lignes du corrigé « point et vecteur normal » : a(x − x_A) + b(y − y_A) + c(z − z_A) = 0. */
export function lignesPointNormal(A: V3, n: V3): string[] {
  const termes = AXES.map((a, i) => ({ c: comps(n)[i], e: ecartL(a, comps(A)[i]) })).filter((x) => x.c !== 0);
  const dev = termes.map((x, i) => `${x.c < 0 ? "-" : i === 0 ? "" : "+"}${Math.abs(x.c) === 1 ? "" : nbL(Math.abs(x.c))}${x.e === "x" || x.e === "y" || x.e === "z" ? x.e : `\\left(${x.e}\\right)`}`).join("");
  return [`${dev}=0`, eqPlanL({ n, d: dot(n, A) })];
}

/** Vecteur directeur ou normal : tout multiple non nul est juste. */
export function etapeDirection(id: string, o: { indice: string; nom: string; nature: "directeur" | "normal"; attendu: V3; consigne: Frag[]; libelle: string; aide1: Frag[]; aide1Latex?: string; aide2: Frag[]; utilise: Frag[]; calculs: string[]; leurres?: [V3, string][]; nomVecteur?: string }): EtapeA {
  const nv = o.nomVecteur ?? (o.nature === "normal" ? "n" : "u");
  return {
    id,
    libelle: o.libelle,
    consigne: o.consigne,
    saisie: { type: "direction", indice: o.indice, nom: o.nom, attendu: o.attendu, nature: o.nature, placeholder: EX_COMPOSANTE, leurres: o.leurres },
    aide1: { texte: o.aide1, ...(o.aide1Latex ? { latex: o.aide1Latex } : {}) },
    aide2: { texte: o.aide2 },
    reponse: [l(vecColL(nv, o.attendu)), t(" (ou tout multiple non nul)")],
    recap: [l(vecColL(nv, o.attendu))],
    corrige: [utilise(undefined, o.utilise), ...(o.calculs.length ? [calcul(undefined, o.calculs.map((c) => ligne(c)))] : []), resultat(undefined, [l(vecColL(nv, o.attendu)), t(" (tout multiple non nul convient).")])],
  };
}

/** Substitution d'un point P dans une équation de plan : « 2·3 − 3·(−1) + 1 = 10 ». */
export function substitutionL(plan: PlanE, P: V3): string {
  const termes = AXES.map((_, i) => ({ c: comps(plan.n)[i], v: comps(P)[i] })).filter((x) => x.c !== 0);
  const s = termes.map((x, i) => `${x.c < 0 ? "-" : i === 0 ? "" : "+"}${Math.abs(x.c) === 1 ? "" : `${nbL(Math.abs(x.c))}\\cdot `}${qp(x.v)}`).join("");
  return `${s}=${nbL(dot(plan.n, P))}`;
}
export { colL, mul, v3 };

/** Milieu I de [WX] (coordonnées exactes, demi-entières possibles). */
export function etapeMilieu(W: V3, X: V3, nomW = "W", nomX = "X", nomI = "I"): EtapeA {
  const I = mul(add(W, X), 0.5);
  const lignes = AXES.map((a, i) => `${a}_{${nomI}}=\\dfrac{${nbL(comps(W)[i])}+${qp(comps(X)[i])}}{2}=${nbL(comps(I)[i])}`);
  return {
    id: "milieu",
    libelle: `Le milieu ${nomI}`,
    consigne: [t(`Calcule les coordonnées du milieu ${nomI} de [${nomW}${nomX}].`)],
    saisie: {
      type: "triplet",
      indice: nomI,
      nom: nomI,
      nature: "point",
      attendu: I,
      candidats: [{ valeur: mul(sub(X, W), 0.5), message: "Le milieu se calcule avec la somme des coordonnées divisée par 2, pas leur différence." }, { valeur: add(W, X), message: "Il faut encore diviser chaque somme par 2." }],
    },
    aide1: { texte: [t("Chaque coordonnée du milieu est la moyenne des coordonnées des deux extrémités :")], latex: "x_I=\\dfrac{x_W+x_X}{2},\\ y_I=\\dfrac{y_W+y_X}{2},\\ z_I=\\dfrac{z_W+z_X}{2}" },
    aide2: { texte: [t("Ici, "), l(pointL(nomW, W)), t(" et "), l(pointL(nomX, X)), t(" : additionne les coordonnées deux à deux, puis divise par 2.")] },
    reponse: [l(pointL(nomI, I))],
    recap: [l(pointL(nomI, I))],
    corrige: [utilise(undefined, [t("Coordonnées du milieu : moyennes des coordonnées des extrémités.")]), calcul(undefined, lignes.map((x) => ligne(x))), resultat(undefined, [l(pointL(nomI, I))])],
  };
}

/** « Le point D appartient-il au plan π ? » (choix, une tentative). */
export function etapeAppartientPlan(plan: PlanE, D: V3, dans: boolean, nomD = "D", nomPlan = "π"): EtapeA {
  const val = dot(plan.n, D);
  return {
    id: "appartient",
    libelle: `Le point ${nomD}`,
    consigne: [t(`Le point ${nomD} appartient-il au plan ${nomPlan} ?`)],
    saisie: {
      type: "choix",
      options: [
        { id: "oui", fragments: [t(`Oui, ${nomD} appartient à ${nomPlan}`)] },
        { id: "non", fragments: [t(`Non, ${nomD} n'appartient pas à ${nomPlan}`)] },
      ],
      bonne: dans ? "oui" : "non",
      messages: { oui: `Remplace x, y et z par les coordonnées de ${nomD} dans l'équation : les deux membres ne sont pas égaux.`, non: `Les coordonnées de ${nomD} vérifient l'équation : ${nomD} est dans ${nomPlan}.` },
      explication: dans ? `Les coordonnées de ${nomD} vérifient l'équation de ${nomPlan}.` : `Les coordonnées de ${nomD} ne vérifient pas l'équation de ${nomPlan}.`,
    },
    aide1: { texte: [t("Un point appartient à un plan quand ses coordonnées vérifient une équation cartésienne du plan.")] },
    aide2: { texte: [t("Remplace x, y et z par les coordonnées de "), l(pointL(nomD, D)), t(" dans l'équation trouvée et compare au second membre.")] },
    reponse: [t(dans ? `Oui : ${nomD} appartient à ${nomPlan}.` : `Non : ${nomD} n'appartient pas à ${nomPlan}.`)],
    recap: [t(dans ? `${nomD} ∈ ${nomPlan}` : `${nomD} ∉ ${nomPlan}`)],
    corrige: [
      calcul(undefined, [ligne(`${substitutionL(plan, D)}${val === plan.d ? "" : `\\neq ${nbL(plan.d)}`}`)]),
      resultat(undefined, [t(dans ? `Les coordonnées de ${nomD} vérifient l'équation : ${nomD} ∈ ${nomPlan}.` : `Les coordonnées de ${nomD} ne vérifient pas l'équation : ${nomD} ∉ ${nomPlan}.`)]),
    ],
  };
}

/** Distance exacte (valeur exacte, √ ⁄ sqrt ; décimal proche refusé sans tentative). `lignes` : le calcul du corrigé. */
export function etapeDistanceExacte(id: string, o: { etiquette: string; libelle: string; consigne: Frag[]; dist2: number; aide1: Frag[]; aide1Latex?: string; aide2: Frag[]; lignes: string[]; utilise: Frag[]; leurres?: [number, string][]; piege?: Frag[] }): EtapeA {
  const d = Math.sqrt(o.dist2);
  const val = racineL(o.dist2);
  return {
    id,
    libelle: o.libelle,
    consigne: o.consigne,
    consigneEcran: [...o.consigne, t(" Donne la valeur exacte.")],
    saisie: { type: "exact", label: o.libelle, labelLatex: `${o.etiquette}=`, placeholder: EX_EXACT, attendu: d, leurres: o.leurres },
    aide1: { texte: o.aide1, ...(o.aide1Latex ? { latex: o.aide1Latex } : {}) },
    aide2: { texte: o.aide2 },
    reponse: [l(`${o.etiquette}=${val}`)],
    recap: [l(`${o.etiquette}=${val}`)],
    corrige: [utilise(undefined, o.utilise), calcul(undefined, o.lignes.map((x) => ligne(x))), resultat(undefined, [l(`${o.etiquette}=${val}`)]), ...(o.piege ? [piege(undefined, o.piege)] : [])],
  };
}
