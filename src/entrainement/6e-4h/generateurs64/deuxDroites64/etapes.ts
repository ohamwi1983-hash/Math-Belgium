import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { calcul, ligne, piege, resultat, utilise } from "../../../export/corrigeTableau";
import type { EtapeA } from "../../../5e-6h/generateurs56/communAnalytique/etapes";
import { EX_COMPOSANTE } from "../../../5e-6h/generateurs56/communAnalytique/briques";
import type { DroiteE } from "../../../5e-6h/generateurs56/communAnalytique";
import { affineParamL, AXES, colineaires, comps, FIN, l, nbL, paramDroiteL, pointL, qp, t, vecColL } from "../../../5e-6h/generateurs56/communAnalytique";
import type { ExerciceDD } from "./index";
import { COURS_DROITES_ORTHOGONALES_64 } from "../../commun64/coursPointsAnalytique64";

/** Relation entre les composantes des vecteurs directeurs u⃗₁ et u⃗₂ (le manuel 4h ne dit jamais « produit scalaire »). */
const SOMME_L = "x_{u_1}x_{u_2}+y_{u_1}y_{u_2}+z_{u_1}z_{u_2}";

/** Couche C de `64gen51` (copie de `56gen161` : famille `drones` retirée ; paramètres r et s comme le manuel 4h ; textes sans
 * produit scalaire). */
type E = ExerciceDD;

const paramL = (dr: DroiteE, p: string) => paramDroiteL(dr, p);
/** Les trois équations « x₁(r) = x₂(s) ». */
const egalitesL = (d1: DroiteE, d2: DroiteE, p1 = "r", p2 = "s") => AXES.map((_, i) => `${affineParamL(comps(d1.A)[i], comps(d1.u)[i], p1)}=${affineParamL(comps(d2.A)[i], comps(d2.u)[i], p2)}`);

export function donnees(e: E): Frag[] {
  if (e.famille === "orthogonales") {
    const c = comps(e.d2.u).map((x, i) => (i === e.i ? "m" : nbL(x)));
    const lignes = AXES.map((a, i) => {
      const a0 = comps(e.d2.A)[i];
      return c[i] === "m" ? `${a}=${a0 === 0 ? "" : `${nbL(a0)}+`}ms` : `${a}=${affineParamL(a0, comps(e.d2.u)[i], "s")}`;
    });
    return [t("Dans un repère orthonormé de l'espace, on donne, pour un réel m, les droites "), l(`d_1\\equiv ${paramL(e.d1, "r")}`), t(" et "), l(`d_2\\equiv\\begin{cases}${lignes.join("\\\\")}\\end{cases}`), t(".")];
  }
  return [t("Dans un repère orthonormé de l'espace, on donne les droites "), l(`d_1\\equiv ${paramL(e.d1, "r")}`), t(" et "), l(`d_2\\equiv ${paramL(e.d2, "s")}`), t(".")];
}

export function consignePapier(e: E): Frag[] {
  if (e.famille === "position") return [t("Les droites d₁ et d₂ sont-elles sécantes, parallèles (distinctes ou confondues) ou gauches ? Justifie.")];
  if (e.famille === "intersection") return [t("Montre que d₁ et d₂ sont sécantes et calcule les coordonnées de leur point commun I.")];
  return [t("Détermine m pour que les droites d₁ et d₂ soient orthogonales.")];
}

const LIB: Record<string, string> = { secantes: "Sécantes", gauches: "Gauches", paralleles: "Parallèles distinctes", confondues: "Parallèles confondues" };

function etapeColineaires(e: E): EtapeA {
  const col = colineaires(e.d1.u, e.d2.u);
  return {
    id: "colineaires",
    libelle: "Les vecteurs directeurs",
    consigne: [t("Les vecteurs directeurs des deux droites sont-ils colinéaires ?")],
    saisie: {
      type: "choix",
      options: [
        { id: "oui", fragments: [t("Oui, colinéaires")] },
        { id: "non", fragments: [t("Non, pas colinéaires")] },
      ],
      bonne: col ? "oui" : "non",
      messages: { oui: "Les rapports des trois composantes ne sont pas égaux : les vecteurs ne sont pas colinéaires.", non: "Les trois composantes sont dans le même rapport : les vecteurs sont colinéaires." },
      explication: col ? "Les composantes sont proportionnelles." : "Les composantes ne sont pas proportionnelles.",
    },
    aide1: { texte: [t("Les coefficients du paramètre forment un vecteur directeur. Deux vecteurs sont colinéaires quand le même rapport k convient aux trois composantes.")] },
    aide2: { texte: [l(vecColL("u_1", e.d1.u)), t(" et "), l(vecColL("u_2", e.d2.u)), t(" : compare les trois rapports.")] },
    reponse: [t(col ? "Oui, colinéaires." : "Non, pas colinéaires.")],
    recap: [t(col ? "u₁ et u₂ colinéaires" : "u₁ et u₂ non colinéaires")],
    corrige: [calcul(undefined, [ligne(`${vecColL("u_1", e.d1.u)},\\ ${vecColL("u_2", e.d2.u)}`)]), resultat(undefined, [t(col ? "Les composantes sont proportionnelles : les droites sont parallèles." : "Les composantes ne sont pas proportionnelles : les droites ne sont pas parallèles.")])],
  };
}

function etapePosition(e: E): EtapeA {
  const eqs = egalitesL(e.d1, e.d2);
  return {
    id: "position",
    libelle: "La position",
    consigne: [t("Quelle est la position relative des droites d₁ et d₂ ?")],
    saisie: {
      type: "choix",
      options: (["secantes", "gauches", "paralleles", "confondues"] as const).map((p) => ({ id: p, fragments: [t(LIB[p])] })),
      bonne: e.position,
      messages: {
        secantes: e.position === "gauches" ? "Les deux premières équations donnent r et s, mais la troisième n'est pas vérifiée : aucun point commun, et les droites ne sont pas parallèles — elles sont gauches." : "Les vecteurs directeurs sont colinéaires : les droites sont parallèles.",
        gauches: e.position === "secantes" ? "Les valeurs de r et s tirées de deux équations vérifient aussi la troisième : il y a un point commun." : "Les vecteurs directeurs sont colinéaires : les droites sont parallèles (gauches = ni parallèles ni sécantes).",
        paralleles: e.position === "confondues" ? "Un point de d₁ est aussi sur d₂ : les droites sont confondues." : "Les vecteurs directeurs ne sont pas colinéaires : les droites ne sont pas parallèles.",
        confondues: e.position === "paralleles" ? "Le point de d₁ (r = 0) n'est pas sur d₂ : les droites sont parallèles distinctes." : "Les vecteurs directeurs ne sont pas colinéaires : les droites ne sont pas parallèles.",
      },
      explication: `Les droites sont ${LIB[e.position].toLowerCase()}.`,
    },
    aide1: { texte: [t("Non parallèles : cherche un point commun en égalant les coordonnées, avec deux paramètres différents (r pour d₁, s pour d₂). Parallèles : teste si un point de d₁ est sur d₂.")] },
    aide2: { texte: [t("Le système est "), l(`\\begin{cases}${eqs.join("\\\\")}\\end{cases}`), t(" : deux équations donnent r et s, la troisième sert de contrôle.")] },
    reponse: [t(`${LIB[e.position]}.`)],
    recap: [t(LIB[e.position])],
    corrige: [
      utilise(undefined, [t("Point commun : "), l(`\\begin{cases}${eqs.join("\\\\")}\\end{cases}`)]),
      ...(e.position === "secantes" ? [calcul(undefined, [ligne(`r=${nbL(e.lambda)},\\ s=${nbL(e.mu)}`, "deux équations"), ligne(pointL("I", e.I), "troisième vérifiée")])] : []),
      resultat(undefined, [t(`Les droites sont ${LIB[e.position].toLowerCase()}.`)]),
      piege(undefined, [t("Dans l'espace, deux droites non parallèles peuvent ne pas se couper : elles sont gauches. Un paramètre par droite.")]),
    ],
  };
}

function etapesIntersection(e: E): EtapeA[] {
  const eqs = egalitesL(e.d1, e.d2);
  const s1: EtapeA = {
    id: "parametres",
    libelle: "r et s",
    consigne: [t("Égale les coordonnées des deux droites (r pour d₁, s pour d₂) et résous : calcule r et s.")],
    saisie: {
      type: "nombres",
      enLigne: true,
      champs: [
        { label: "Valeur de r", labelLatex: "r=", placeholder: EX_COMPOSANTE, attendu: e.lambda },
        { label: "Valeur de s", labelLatex: "s=", placeholder: EX_COMPOSANTE, attendu: e.mu },
      ],
      candidats: [{ valeurs: [e.mu, e.lambda], message: "r et s sont échangés : r est le paramètre de d₁, s celui de d₂." }],
    },
    aide1: { texte: [t("Un point commun a les mêmes coordonnées sur les deux droites : écris les trois égalités, puis résous deux d'entre elles (système en r et s).")] },
    aide2: { texte: [l(`\\begin{cases}${eqs.join("\\\\")}\\end{cases}`)] },
    reponse: [l(`r=${nbL(e.lambda)}`), t(" et "), l(`s=${nbL(e.mu)}`)],
    recap: [l(`r=${nbL(e.lambda)},\\ s=${nbL(e.mu)}`)],
    corrige: [utilise(undefined, [l(`\\begin{cases}${eqs.join("\\\\")}\\end{cases}`)]), calcul(undefined, [ligne(`r=${nbL(e.lambda)},\\ s=${nbL(e.mu)}`, "deux équations"), ligne(`z\\ :\\ ${nbL(e.I.z)}=${nbL(e.I.z)}`, "troisième équation vérifiée")]), resultat(undefined, [t("Les trois équations sont vérifiées : les droites sont sécantes.")])],
  };
  const s2: EtapeA = {
    id: "point",
    libelle: "Le point I",
    consigne: [t("Calcule les coordonnées du point commun I.")],
    saisie: { type: "triplet", indice: "I", nom: "I", nature: "point", attendu: e.I, candidats: [{ valeur: e.d1.A, message: "C'est le point de d₁ pour r = 0 : remplace r par sa valeur." }] },
    aide1: { texte: [t("Remplace r par sa valeur dans les équations de d₁ (ou s dans celles de d₂ : on doit trouver le même point).")] },
    aide2: { texte: [l(`d_1\\equiv ${paramL(e.d1, "r")}`), t(" avec "), l(`r=${nbL(e.lambda)}`), t(".")] },
    reponse: [l(pointL("I", e.I))],
    recap: [l(pointL("I", e.I))],
    corrige: [calcul(undefined, AXES.map((a, i) => ligne(`${a}_I=${nbL(comps(e.d1.A)[i])}+${qp(e.lambda)}\\cdot ${qp(comps(e.d1.u)[i])}=${nbL(comps(e.I)[i])}`))), resultat(undefined, [l(pointL("I", e.I))])],
  };
  return [s1, s2];
}

function etapesOrtho(e: E): EtapeA[] {
  const u1 = comps(e.d1.u);
  const c = comps(e.d2.u);
  const S = c.reduce((s, x, j) => (j === e.i ? s : s + x * u1[j]), 0);
  const A = u1[e.i];
  const exprL = `${A === 1 ? "" : A === -1 ? "-" : nbL(A)}m${S === 0 ? "" : S > 0 ? `+${nbL(S)}` : `-${nbL(-S)}`}`;
  const devL = [0, 1, 2].map((x) => `${qp(u1[x])}\\cdot ${x === e.i ? "m" : qp(c[x] as number)}`).join("+");
  const u2L = `\\vec{u_2}\\begin{pmatrix}${c.map((x, i) => (i === e.i ? "m" : nbL(x))).join("\\\\")}\\end{pmatrix}`;
  const s1: EtapeA = {
    id: "produit",
    libelle: "La condition",
    consigne: [t("Calcule "), l(SOMME_L), t(" (la somme des produits des composantes des vecteurs directeurs), en fonction de m ; réduis.")],
    saisie: { type: "affine", vars: ["m"], label: "Somme des produits des composantes en fonction de m", labelLatex: `${SOMME_L}=`, placeholder: "ex : 13m − 50", attendu: { coef: { m: A }, c: S }, illisible: `Expression non reconnue : écris une expression en m, par exemple 13m − 50.${FIN}` },
    aide1: { texte: [t("Deux droites sont orthogonales quand leurs vecteurs directeurs sont orthogonaux, qu'elles se coupent ou non : "), l(`${SOMME_L}=0`), t(".")] },
    aide2: { texte: [l(vecColL("u_1", e.d1.u)), t(" et "), l(u2L), t(" : multiplie composante par composante et additionne.")] },
    reponse: [l(`${SOMME_L}=${exprL}`)],
    recap: [l(`${SOMME_L}=${exprL}`)],
    corrige: [utilise(undefined, [l(vecColL("u_1", e.d1.u)), t(" et "), l(u2L), t(".")]), calcul(undefined, [ligne(`${SOMME_L}=${devL}`), ligne(`${SOMME_L}=${exprL}`)]), resultat(undefined, [l(`${SOMME_L}=${exprL}`)])],
  };
  const s2: EtapeA = {
    id: "m",
    libelle: "La valeur de m",
    consigne: [t("Pour quelle valeur de m les droites sont-elles orthogonales ?")],
    saisie: { type: "nombres", champs: [{ label: "Valeur de m", labelLatex: "m=", placeholder: EX_COMPOSANTE, attendu: e.m }], candidats: [{ valeurs: [-e.m], message: "Attention au signe en isolant m." }] },
    aide1: { texte: [t(`Orthogonales ${COURS_DROITES_ORTHOGONALES_64} ⟺ `), l(`${SOMME_L}=0`), t(".")] },
    aide2: { texte: [t("Résous "), l(`${exprL}=0`), t(".")] },
    reponse: [l(`m=${nbL(e.m)}`)],
    recap: [l(`m=${nbL(e.m)}`)],
    corrige: [calcul(undefined, [ligne(`${exprL}=0`), ligne(`m=${nbL(e.m)}`)]), resultat(undefined, [l(`m=${nbL(e.m)}`)]), piege(undefined, [t("Ce sont les vecteurs directeurs (coefficients du paramètre) qu'on multiplie, pas les points.")])],
  };
  return [s1, s2];
}

export function etapesDD(e: E): EtapeA[] {
  if (e.famille === "position") return [etapeColineaires(e), etapePosition(e)];
  if (e.famille === "intersection") return etapesIntersection(e);
  return etapesOrtho(e);
}

export function reponseBreve(e: E): Frag[] {
  if (e.famille === "position") return [t(`${LIB[e.position]}.`)];
  if (e.famille === "intersection") return [l(`r=${nbL(e.lambda)},\\ s=${nbL(e.mu)}`), t(" ; "), l(pointL("I", e.I))];
  return [l(`m=${nbL(e.m)}`)];
}
