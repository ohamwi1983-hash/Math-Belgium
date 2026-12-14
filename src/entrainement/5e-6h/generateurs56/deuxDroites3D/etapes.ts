import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { calcul, ligne, piege, resultat, utilise } from "../../../export/corrigeTableau";
import type { EtapeA } from "../communAnalytique/etapes";
import { EX_COMPOSANTE } from "../communAnalytique/briques";
import type { DroiteE } from "../communAnalytique";
import { affineParamL, AXES, colineaires, comps, FIN, l, nbL, paramDroiteL, pointL, qp, t, vecColL } from "../communAnalytique";
import type { ExerciceDD } from "./index";

/** Couche C de `56gen161`. */
type E = ExerciceDD;

const paramL = (dr: DroiteE, p: string) => paramDroiteL(dr, p);
/** Les trois équations « x₁(λ) = x₂(μ) ». */
const egalitesL = (d1: DroiteE, d2: DroiteE, p1 = "\\lambda", p2 = "\\mu") => AXES.map((_, i) => `${affineParamL(comps(d1.A)[i], comps(d1.u)[i], p1)}=${affineParamL(comps(d2.A)[i], comps(d2.u)[i], p2)}`);

export function donnees(e: E): Frag[] {
  if (e.famille === "drones")
    return [
      t("Deux drones volent en ligne droite à vitesse constante. Dans un repère orthonormé (unité : le mètre), leurs positions à l'instant t (en secondes) sont "),
      l(`D_1\\ :\\ ${paramL(e.d1, "t")}`),
      t(" et "),
      l(`D_2\\ :\\ ${paramL(e.d2, "t")}`),
      t("."),
    ];
  if (e.famille === "orthogonales") {
    const c = comps(e.d2.u).map((x, i) => (i === e.i ? "m" : nbL(x)));
    const lignes = AXES.map((a, i) => {
      const a0 = comps(e.d2.A)[i];
      return c[i] === "m" ? `${a}=${a0 === 0 ? "" : `${nbL(a0)}+`}m\\mu` : `${a}=${affineParamL(a0, comps(e.d2.u)[i], "\\mu")}`;
    });
    return [t("Dans un repère orthonormé de l'espace, on donne, pour un réel m, les droites "), l(`d_1\\equiv ${paramL(e.d1, "\\lambda")}`), t(" et "), l(`d_2\\equiv\\begin{cases}${lignes.join("\\\\")}\\end{cases}`), t(".")];
  }
  return [t("Dans un repère orthonormé de l'espace, on donne les droites "), l(`d_1\\equiv ${paramL(e.d1, "\\lambda")}`), t(" et "), l(`d_2\\equiv ${paramL(e.d2, "\\mu")}`), t(".")];
}

export function consignePapier(e: E): Frag[] {
  if (e.famille === "position") return [t("Les droites d₁ et d₂ sont-elles sécantes, parallèles (distinctes ou confondues) ou gauches ? Justifie.")];
  if (e.famille === "intersection") return [t("Montre que d₁ et d₂ sont sécantes et calcule les coordonnées de leur point commun I.")];
  if (e.famille === "orthogonales") return [t("Détermine m pour que les droites d₁ et d₂ soient orthogonales.")];
  return [t("Les trajectoires des deux drones sont-elles sécantes, parallèles ou gauches ? Les drones vont-ils se percuter ? Justifie.")];
}

const LIB: Record<string, string> = { secantes: "Sécantes", gauches: "Gauches", paralleles: "Parallèles distinctes", confondues: "Parallèles confondues" };

function etapeColineaires(e: E): EtapeA {
  const col = colineaires(e.d1.u, e.d2.u);
  return {
    id: "colineaires",
    libelle: "Les vecteurs directeurs",
    consigne: [t(e.famille === "drones" ? "Les vecteurs vitesse des deux drones (coefficients de t) sont-ils colinéaires ?" : "Les vecteurs directeurs des deux droites sont-ils colinéaires ?")],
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
        secantes: e.position === "gauches" ? "Les deux premières équations donnent λ et μ, mais la troisième n'est pas vérifiée : aucun point commun, et les droites ne sont pas parallèles — elles sont gauches." : "Les vecteurs directeurs sont colinéaires : les droites sont parallèles.",
        gauches: e.position === "secantes" ? "Les valeurs de λ et μ tirées de deux équations vérifient aussi la troisième : il y a un point commun." : "Les vecteurs directeurs sont colinéaires : les droites sont parallèles (gauches = ni parallèles ni sécantes).",
        paralleles: e.position === "confondues" ? "Un point de d₁ est aussi sur d₂ : les droites sont confondues." : "Les vecteurs directeurs ne sont pas colinéaires : les droites ne sont pas parallèles.",
        confondues: e.position === "paralleles" ? "Le point de d₁ (λ = 0) n'est pas sur d₂ : les droites sont parallèles distinctes." : "Les vecteurs directeurs ne sont pas colinéaires : les droites ne sont pas parallèles.",
      },
      explication: `Les droites sont ${LIB[e.position].toLowerCase()}.`,
    },
    aide1: { texte: [t("Non parallèles : cherche un point commun en égalant les coordonnées, avec deux paramètres différents (λ pour d₁, μ pour d₂). Parallèles : teste si un point de d₁ est sur d₂.")] },
    aide2: { texte: [t("Le système est "), l(`\\begin{cases}${eqs.join("\\\\")}\\end{cases}`), t(" : deux équations donnent λ et μ, la troisième sert de contrôle.")] },
    reponse: [t(`${LIB[e.position]}.`)],
    recap: [t(LIB[e.position])],
    corrige: [
      utilise(undefined, [t("Point commun : "), l(`\\begin{cases}${eqs.join("\\\\")}\\end{cases}`)]),
      ...(e.position === "secantes" ? [calcul(undefined, [ligne(`\\lambda=${nbL(e.lambda)},\\ \\mu=${nbL(e.mu)}`, "deux équations"), ligne(pointL("I", e.I), "troisième vérifiée")])] : []),
      resultat(undefined, [t(`Les droites sont ${LIB[e.position].toLowerCase()}.`)]),
      piege(undefined, [t("Dans l'espace, deux droites non parallèles peuvent ne pas se couper : elles sont gauches. Un paramètre par droite.")]),
    ],
  };
}

function etapesIntersection(e: E): EtapeA[] {
  const eqs = egalitesL(e.d1, e.d2);
  const s1: EtapeA = {
    id: "parametres",
    libelle: "λ et μ",
    consigne: [t("Égale les coordonnées des deux droites (λ pour d₁, μ pour d₂) et résous : calcule λ et μ.")],
    saisie: {
      type: "nombres",
      enLigne: true,
      champs: [
        { label: "Valeur de λ", labelLatex: "\\lambda=", placeholder: EX_COMPOSANTE, attendu: e.lambda },
        { label: "Valeur de μ", labelLatex: "\\mu=", placeholder: EX_COMPOSANTE, attendu: e.mu },
      ],
      candidats: [{ valeurs: [e.mu, e.lambda], message: "λ et μ sont échangés : λ est le paramètre de d₁, μ celui de d₂." }],
    },
    aide1: { texte: [t("Un point commun a les mêmes coordonnées sur les deux droites : écris les trois égalités, puis résous deux d'entre elles (système en λ et μ).")] },
    aide2: { texte: [l(`\\begin{cases}${eqs.join("\\\\")}\\end{cases}`)] },
    reponse: [l(`\\lambda=${nbL(e.lambda)}`), t(" et "), l(`\\mu=${nbL(e.mu)}`)],
    recap: [l(`\\lambda=${nbL(e.lambda)},\\ \\mu=${nbL(e.mu)}`)],
    corrige: [utilise(undefined, [l(`\\begin{cases}${eqs.join("\\\\")}\\end{cases}`)]), calcul(undefined, [ligne(`\\lambda=${nbL(e.lambda)},\\ \\mu=${nbL(e.mu)}`, "deux équations"), ligne(`z\\ :\\ ${nbL(e.I.z)}=${nbL(e.I.z)}`, "troisième équation vérifiée")]), resultat(undefined, [t("Les trois équations sont vérifiées : les droites sont sécantes.")])],
  };
  const s2: EtapeA = {
    id: "point",
    libelle: "Le point I",
    consigne: [t("Calcule les coordonnées du point commun I.")],
    saisie: { type: "triplet", indice: "I", nom: "I", nature: "point", attendu: e.I, candidats: [{ valeur: e.d1.A, message: "C'est le point de d₁ pour λ = 0 : remplace λ par sa valeur." }] },
    aide1: { texte: [t("Remplace λ par sa valeur dans les équations de d₁ (ou μ dans celles de d₂ : on doit trouver le même point).")] },
    aide2: { texte: [l(`d_1\\equiv ${paramL(e.d1, "\\lambda")}`), t(" avec "), l(`\\lambda=${nbL(e.lambda)}`), t(".")] },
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
  const u2L = `\\vec{u_2}\\begin{pmatrix}${c.map((x, i) => (i === e.i ? "m" : nbL(x))).join("\\\\")}\\end{pmatrix}`;
  const s1: EtapeA = {
    id: "produit",
    libelle: "La condition",
    consigne: [t("Calcule "), l("\\vec{u_1}\\bullet\\vec{u_2}"), t(" en fonction de m (réduis).")],
    saisie: { type: "affine", vars: ["m"], label: "Produit scalaire en fonction de m", labelLatex: "\\vec{u_1}\\bullet\\vec{u_2}=", placeholder: "ex : 13m − 50", attendu: { coef: { m: A }, c: S }, illisible: `Expression non reconnue : écris une expression en m, par exemple 13m − 50.${FIN}` },
    aide1: { texte: [t("Deux droites sont orthogonales quand leurs vecteurs directeurs sont orthogonaux (produit scalaire nul), qu'elles se coupent ou non.")] },
    aide2: { texte: [l(vecColL("u_1", e.d1.u)), t(" et "), l(u2L), t(" : multiplie composante par composante et additionne.")] },
    reponse: [l(`\\vec{u_1}\\bullet\\vec{u_2}=${exprL}`)],
    recap: [l(`\\vec{u_1}\\bullet\\vec{u_2}=${exprL}`)],
    corrige: [utilise(undefined, [l(vecColL("u_1", e.d1.u)), t(" et "), l(u2L), t(".")]), calcul(undefined, [ligne(`\\vec{u_1}\\bullet\\vec{u_2}=${exprL}`)]), resultat(undefined, [l(`\\vec{u_1}\\bullet\\vec{u_2}=${exprL}`)])],
  };
  const s2: EtapeA = {
    id: "m",
    libelle: "La valeur de m",
    consigne: [t("Pour quelle valeur de m les droites sont-elles orthogonales ?")],
    saisie: { type: "nombres", champs: [{ label: "Valeur de m", labelLatex: "m=", placeholder: EX_COMPOSANTE, attendu: e.m }], candidats: [{ valeurs: [-e.m], message: "Attention au signe en isolant m." }] },
    aide1: { texte: [t("Orthogonales ⟺ "), l("\\vec{u_1}\\bullet\\vec{u_2}=0"), t(".")] },
    aide2: { texte: [t("Résous "), l(`${exprL}=0`), t(".")] },
    reponse: [l(`m=${nbL(e.m)}`)],
    recap: [l(`m=${nbL(e.m)}`)],
    corrige: [calcul(undefined, [ligne(`${exprL}=0`), ligne(`m=${nbL(e.m)}`)]), resultat(undefined, [l(`m=${nbL(e.m)}`)]), piege(undefined, [t("Ce sont les vecteurs directeurs (coefficients du paramètre) qu'on multiplie, pas les points.")])],
  };
  return [s1, s2];
}

function etapesDrones(e: E): EtapeA[] {
  const nature = e.verdict === "paralleles" ? "paralleles" : e.verdict === "gauches" ? "gauches" : "secantes";
  const eqs = egalitesL(e.d1, e.d2, "t", "s");
  const LIBT: Record<string, string> = { secantes: "Sécantes", paralleles: "Parallèles", gauches: "Gauches" };
  const s1: EtapeA = {
    id: "trajectoires",
    libelle: "Les trajectoires",
    consigne: [t("Les trajectoires des deux drones sont-elles sécantes, parallèles ou gauches ?")],
    saisie: {
      type: "choix",
      options: (["secantes", "paralleles", "gauches"] as const).map((p) => ({ id: p, fragments: [t(LIBT[p])] })),
      bonne: nature,
      messages: {
        secantes: nature === "paralleles" ? "Les vecteurs vitesse sont colinéaires : les trajectoires sont parallèles." : "Le système en t et s n'a pas de solution (la troisième équation n'est pas vérifiée) : les trajectoires sont gauches.",
        paralleles: "Les vecteurs vitesse (coefficients de t) ne sont pas colinéaires : les trajectoires ne sont pas parallèles.",
        gauches: nature === "paralleles" ? "Les vecteurs vitesse sont colinéaires : les trajectoires sont parallèles." : "Les trajectoires ont un point commun : le système en t et s a une solution.",
      },
      explication: `Les trajectoires sont ${LIBT[nature].toLowerCase()}.`,
    },
    aide1: { texte: [t("Pour savoir si les trajectoires se coupent, le point commun peut être atteint à des instants différents : utilise t pour le premier drone et s pour le second.")] },
    aide2: { texte: [l(`\\begin{cases}${eqs.join("\\\\")}\\end{cases}`), t(" : résous deux équations, contrôle avec la troisième.")] },
    reponse: [t(`${LIBT[nature]}.`)],
    recap: [t(`Trajectoires ${LIBT[nature].toLowerCase()}`)],
    corrige: [utilise(undefined, [l(`\\begin{cases}${eqs.join("\\\\")}\\end{cases}`)]), ...(nature === "secantes" ? [calcul(undefined, [ligne(`t=${nbL(e.lambda)},\\ s=${nbL(e.mu)}`), ligne(pointL("K", e.I), "point commun")])] : []), resultat(undefined, [t(`Les trajectoires sont ${LIBT[nature].toLowerCase()}.`)])],
  };
  const collision = e.verdict === "collision";
  const s2: EtapeA = {
    id: "collision",
    libelle: "Collision ?",
    consigne: [t("Les deux drones vont-ils se percuter ?")],
    saisie: {
      type: "choix",
      options: [
        { id: "oui", fragments: [t("Oui, ils se percutent")] },
        { id: "non", fragments: [t("Non, ils ne se percutent pas")] },
      ],
      bonne: collision ? "oui" : "non",
      messages: {
        oui: nature === "secantes" ? "Les trajectoires se coupent, mais les drones passent au point commun à des instants différents (t ≠ s)." : "Les trajectoires n'ont aucun point commun : pas de collision possible.",
        non: "Les drones passent au point commun au même instant (t = s) : collision.",
      },
      explication: collision ? "Même point, même instant." : "Pas de point commun au même instant.",
    },
    aide1: { texte: [t("Une collision demande le même point au même instant : t et s doivent être égaux.")] },
    aide2: { texte: [t(nature === "secantes" ? "Compare les deux instants trouvés pour le point commun." : "Sans point commun des trajectoires, pas de collision.")] },
    reponse: [t(collision ? "Oui : même point au même instant." : "Non.")],
    recap: [t(collision ? "Collision" : "Pas de collision")],
    corrige: [resultat(undefined, [t(collision ? `Collision au point K, à t = ${e.lambda} s.` : nature === "secantes" ? `Pas de collision : les drones passent en K à t = ${e.lambda} s et à t = ${e.mu} s.` : "Pas de collision : les trajectoires n'ont aucun point commun.")]), piege(undefined, [t("Des trajectoires qui se coupent ne suffisent pas : il faut le même instant.")])],
  };
  return [s1, s2];
}

export function etapesDD(e: E): EtapeA[] {
  if (e.famille === "position") return [etapeColineaires(e), etapePosition(e)];
  if (e.famille === "intersection") return etapesIntersection(e);
  if (e.famille === "orthogonales") return etapesOrtho(e);
  return etapesDrones(e);
}

export function reponseBreve(e: E): Frag[] {
  if (e.famille === "position") return [t(`${LIB[e.position]}.`)];
  if (e.famille === "intersection") return [l(`\\lambda=${nbL(e.lambda)},\\ \\mu=${nbL(e.mu)}`), t(" ; "), l(pointL("I", e.I))];
  if (e.famille === "orthogonales") return [l(`m=${nbL(e.m)}`)];
  const nature = e.verdict === "paralleles" ? "parallèles" : e.verdict === "gauches" ? "gauches" : "sécantes";
  return [t(`Trajectoires ${nature} ; ${e.verdict === "collision" ? `collision à t = ${e.lambda} s.` : "pas de collision."}`)];
}
