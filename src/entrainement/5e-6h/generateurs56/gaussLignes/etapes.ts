import type { Frag, OptionEcran } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { calcul, ligne, piege, resultat, utilise } from "../../../export/corrigeTableau";
import type { EtapeGaussRef, EtapeS, Mat } from "../communSystemes";
import { ensembleL, exempleOperation, gaussReference, l, ligneMatL, matriceL, opt, operationL, remonter, resoudre, saisieChoix, saisieEnsemble, saisieGauss, signe, systemeL, t, VARS2, VARS3 } from "../communSystemes";
import type { ExerciceGL } from "./index";

type E = ExerciceGL;
const LT = (k: number) => `L${"₁₂₃"[k]}`;
const nomVar = ["x", "y", "z"];
const vars = (e: E) => (e.M[0].length === 4 ? VARS3 : VARS2);
const systeme = (e: E) => systemeL(e.M.map((r) => r.slice(0, -1)), e.M.map((r) => r[r.length - 1]), vars(e));
export const echelonnee = (e: E): Mat => {
  const g = gaussReference(e.M);
  return g.length ? g[g.length - 1].apres : e.M;
};
const n = (e: E) => e.M[0].length - 1;

/** Nature de l'ensemble des solutions (recalculée par échelonnement exact). */
export function natureGL(e: E): "unique" | "vide" | "droite" | "plan" {
  const r = resoudre(
    e.M.map((x) => x.slice(0, -1)),
    e.M.map((x) => x[x.length - 1]),
  );
  return r.nature === "espace" ? "plan" : r.nature;
}

export function donnees(e: E): Frag[] {
  return [t("On donne le système "), l(systeme(e)), t(" et sa matrice "), l(matriceL(e.M, n(e))), t(".")];
}
export function consignePapier(_e: E): Frag[] {
  return [t("Résous ce système par la méthode de Gauss (écris chaque opération sur les lignes), puis interprète géométriquement la solution.")];
}

/** « 3\cdot(2, -5, -3 | 4) - 2\cdot(3, 2, 3 | -5) » */
const calculLigneL = (s: EtapeGaussRef) => {
  const o = s.op;
  const lg = (k: number) => `(${s.avant[k].slice(0, -1).join(",\\,")}\\;|\\;${s.avant[k][s.avant[k].length - 1]})`;
  const coef = (c: number, premier: boolean) => (c === 1 ? (premier ? "" : "+") : c === -1 ? "-" : premier ? `${c}\\cdot ` : `${c < 0 ? "-" : "+"}${Math.abs(c)}\\cdot `);
  return `${coef(o.alpha, true)}${lg(o.cible)}${o.beta === 0 ? "" : `${coef(o.beta, false)}${lg(o.partenaire)}`}`;
};

function etapeOperation(e: E, s: EtapeGaussRef, k: number, total: number): EtapeS {
  const o = s.op;
  const nn = n(e);
  const nouvelle = s.apres[o.cible];
  const spec = { M: s.avant, cible: o.cible, partenaire: o.partenaire, colonne: o.colonne };
  const a = s.avant[o.cible][o.colonne];
  const b = s.avant[o.partenaire][o.colonne];
  const intro: Frag[] = k === 0 ? [t("Matrice du système : ")] : [t("Matrice obtenue (lignes de référence) : ")];
  return {
    id: `op${k + 1}`,
    libelle: `Opération ${k + 1} sur ${total}`,
    consigne: [
      ...intro,
      l(matriceL(s.avant, nn)),
      t(`. Fais disparaître le terme en ${nomVar[o.colonne]} de ${LT(o.cible)} en le combinant avec ${LT(o.partenaire)} : écris l'opération, puis la nouvelle ligne ${LT(o.cible)}.`),
    ],
    ...saisieGauss({ ...spec, exempleOp: exempleOperation(spec) }),
    aide1: { texte: [t(`On remplace ${LT(o.cible)} par α·${LT(o.cible)} + β·${LT(o.partenaire)}, avec α ≠ 0, en choisissant α et β pour que le terme en ${nomVar[o.colonne]} devienne 0. Le terme indépendant (après la barre) subit la même opération.`)] },
    aide2: { texte: [t(`Coefficients de ${nomVar[o.colonne]} : `), l(`${a}`), t(` dans ${LT(o.cible)} et `), l(`${b}`), t(` dans ${LT(o.partenaire)}. Cherche α et β tels que `), l(`\\alpha\\cdot ${signe(a)}+\\beta\\cdot ${signe(b)}=0`), t(" (pense aux produits en croix).")] },
    reponse: [l(operationL(o)), t(" : nouvelle ligne "), l(ligneMatL(nouvelle, nn))],
    recap: [l(operationL(o)), t(" : "), l(ligneMatL(nouvelle, nn))],
    corrige: [
      utilise(undefined, [t(`Pour annuler le terme en ${nomVar[o.colonne]} : `), l(operationL(o)), t(", car "), l(`${o.alpha}\\cdot ${signe(a)}${o.beta < 0 ? "-" : "+"}${Math.abs(o.beta)}\\cdot ${signe(b)}=0`), t(".")]),
      // Deux lignes : la combinaison (pleine largeur), puis « = » la nouvelle ligne — sur une seule, elle sortait de la page.
      calcul(undefined, [ligne(calculLigneL(s)), ligne(`=${ligneMatL(nouvelle, nn)}`, "même opération sur le terme indépendant")]),
      resultat(undefined, [l(matriceL(s.apres, nn))]),
      ...(k === 0 ? [piege(undefined, [t("Appliquer l'opération à toute la ligne, terme indépendant compris.")])] : []),
    ],
  };
}

export function etapesGL(e: E): EtapeS[] {
  const g = gaussReference(e.M);
  const E_ = echelonnee(e);
  const nn = n(e);
  const nat = natureGL(e);
  const ops = g.map((s, k) => etapeOperation(e, s, k, g.length));
  const rem = remonter(E_, vars(e));
  const S: EtapeS = {
    id: "solution",
    libelle: "Ensemble des solutions",
    consigne: [t("Matrice échelonnée : "), l(matriceL(E_, nn)), t(". Donne l'ensemble S des solutions du système.")],
    ...saisieEnsemble({ A: e.M.map((x) => x.slice(0, -1)), b: e.M.map((x) => x[x.length - 1]), vars: vars(e), nature: nat }),
    aide1: { texte: [t("Lis les lignes de la matrice échelonnée de bas en haut. « 0 = k » avec k ≠ 0 : aucune solution. « 0 = 0 » : l'équation disparaît, une inconnue devient libre (λ). Sinon, chaque ligne donne une inconnue.")] },
    aide2: {
      texte:
        nat === "vide"
          ? [t("Écris l'équation de la dernière ligne non nulle de la matrice échelonnée : est-elle possible ?")]
          : nat === "unique"
            ? [t(`La dernière ligne donne ${nomVar[nn - 1]} ; remplace-la dans la ligne au-dessus, puis remonte.`)]
            : [t(`Pose ${nat === "plan" ? `${nomVar[nn - 2]} = λ et ${nomVar[nn - 1]} = μ` : `${nomVar[nn - 1]} = λ`}, puis exprime les autres inconnues en remontant les lignes.`)],
    },
    reponse: [l(reponseS(e))],
    recap: [l(reponseS(e))],
    corrige: [
      utilise(undefined, [t("Système associé à la matrice échelonnée, résolu de bas en haut.")]),
      ...(rem ? [calcul(undefined, rem.lignes.map((x) => ligne(x)))] : [calcul(undefined, [ligne(`${E_.filter((r) => r.slice(0, nn).every((x) => x === 0) && r[nn] !== 0).map((r) => `${vars(e).map((v) => `0${v}`).join("+")}=${r[nn]}`)[0]}`, "équation impossible")])]),
      resultat(undefined, [l(reponseS(e)), t(nat === "unique" ? " : solution unique." : nat === "vide" ? " : système impossible." : nat === "droite" ? " : simplement indéterminé." : " : doublement indéterminé.")]),
      piege(undefined, [t(nat === "vide" ? "« 0 = k » avec k ≠ 0 est impossible ; « 0 = 0 » serait toujours vrai." : "Une ligne « 0 = 0 » ne rend pas le système impossible.")]),
    ],
  };
  const geo = etapeInterpretation(e, nat);
  return [...ops, S, geo];
}

export function reponseS(e: E): string {
  const nat = natureGL(e);
  if (nat === "vide") return "S=\\varnothing";
  const rem = remonter(echelonnee(e), vars(e));
  return ensembleL(nat === "unique" ? "unique" : nat === "droite" ? "lambda" : "lambdaMu", rem!.valeurs);
}

type IdGeo = "point" | "droite" | "plan" | "vide";
function etapeInterpretation(e: E, nat: "unique" | "vide" | "droite" | "plan"): EtapeS {
  const nn = n(e);
  const p = e.M.length;
  const juste: IdGeo = nat === "unique" ? "point" : nat;
  let options: OptionEcran[];
  let quoi: string;
  if (nn === 3 && p === 3) {
    quoi = "Chaque équation est celle d'un plan. Que représente l'ensemble des solutions ?";
    options = [opt("point", t("Les trois plans ont un seul point commun.")), opt("droite", t("Les trois plans ont une droite commune.")), opt("plan", t("Les trois plans sont confondus.")), opt("vide", t("Les trois plans n'ont aucun point commun."))];
  } else if (nn === 3) {
    quoi = "Chaque équation est celle d'un plan. Que représente l'ensemble des solutions ?";
    options = [opt("droite", t("Les deux plans sont sécants : une droite commune.")), opt("plan", t("Les deux plans sont confondus.")), opt("vide", t("Les deux plans sont parallèles et distincts : aucun point commun."))];
  } else {
    quoi = "Dans un repère du plan, chaque équation est celle d'une droite. Que représente l'ensemble des solutions ?";
    options = [opt("point", t("Les trois droites passent par un même point.")), opt("vide", t("Les trois droites n'ont aucun point commun à toutes les trois."))];
  }
  const libelle = options.find((o) => o.id === juste)!.fragments;
  return {
    id: "interpretation",
    libelle: "Interprétation géométrique",
    consigne: [t(quoi)],
    ...saisieChoix(options, juste, "L'ensemble des solutions donne les points communs.", {
      vide: nn === 3 && p === 3 ? "Le système a des solutions : les plans ont au moins un point commun." : "Le système a une solution : elle donne un point commun.",
      plan: "Les équations ne sont pas toutes proportionnelles : les plans ne sont pas confondus.",
      droite: "Une seule inconnue libre donnerait une droite : regarde le nombre d'inconnues libres.",
      point: "Un seul point correspondrait à une solution unique.",
    }),
    aide1: { texte: [t("Une solution = un point commun. Solution unique : un point ; une inconnue libre (λ) : une droite ; deux (λ, μ) : un plan ; aucune solution : aucun point commun.")] },
    aide2: { texte: [t("Regarde ta réponse de l'écran précédent : combien de paramètres ?")] },
    reponse: libelle,
    recap: libelle,
    corrige: [resultat(undefined, libelle), ...(juste === "vide" && nn === 3 && p === 3 ? [piege(undefined, [t("Aucun point commun ne veut pas dire « trois plans parallèles » : ici, ils se coupent deux à deux suivant des droites parallèles.")])] : [])],
  };
}

export function reponseBreve(e: E): Frag[] {
  const et = etapesGL(e);
  return [l(reponseS(e)), t(" — "), ...et[et.length - 1].reponse];
}
