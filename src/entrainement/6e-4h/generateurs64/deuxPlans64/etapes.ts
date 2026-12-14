import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { calcul, ligne, piege, resultat, utilise } from "../../../export/corrigeTableau";
import type { EtapeA } from "../../../5e-6h/generateurs56/communAnalytique/etapes";
import { EX_COMPOSANTE } from "../../../5e-6h/generateurs56/communAnalytique/briques";
import { FIN, AXES, comps, dot, eqPlanL, l, nbL, qp, t, vecColL } from "../../../5e-6h/generateurs56/communAnalytique";
import type { ExerciceDPl } from "./index";
import { COURS_PARALLELISME_ORTHOGONALITE_64 } from "../../commun64/coursPointsAnalytique64";

/** Somme des produits des coefficients, notée comme le manuel 4h (a, b, c pour π₁ ; a′, b′, c′ pour π₂). */
const SOMME_L = "aa'+bb'+cc'";
const SOMME_T = "aa′ + bb′ + cc′";

/** Couche C de `64gen49` (copie de `56gen159`, textes sans produit scalaire : aa′ + bb′ + cc′ comme le manuel 4h). */
type E = ExerciceDPl;

/** Coefficient symbolique : nombre, ou « k·m » (« m », « -m », « 2m »). */
type Coef = number | { km: number };
const coefSymL = (c: { km: number }) => (c.km === 1 ? "m" : c.km === -1 ? "-m" : `${nbL(c.km)}m`);
/** « 2x + my − z = 3 » avec des coefficients symboliques. */
function equationSymL(coefs: Coef[], d: number): string {
  let s = "";
  coefs.forEach((c, i) => {
    if (typeof c === "number") {
      if (c === 0) return;
      const a = Math.abs(c);
      s += `${c < 0 ? "-" : s === "" ? "" : "+"}${a === 1 ? "" : nbL(a)}${AXES[i]}`;
    } else {
      const ecrit = coefSymL(c);
      s += `${ecrit.startsWith("-") ? "" : s === "" ? "" : "+"}${ecrit}${AXES[i]}`;
    }
  });
  return `${s}=${nbL(d)}`;
}
const colSymL = (coefs: Coef[]) => `\\begin{pmatrix}${coefs.map((c) => (typeof c === "number" ? nbL(c) : coefSymL(c))).join("\\\\")}\\end{pmatrix}`;

export function coefsPlans(e: E): [Coef[], Coef[]] {
  const c1: Coef[] = comps(e.p1.n);
  const c2: Coef[] = comps(e.p2.n);
  if (e.famille === "parametrePerp") {
    c1[e.i] = { km: 1 };
    c2[e.j] = { km: e.km };
  } else if (e.famille === "parametrePara") c1[e.i] = { km: 1 };
  return [c1, c2];
}

export function donnees(e: E): Frag[] {
  const [c1, c2] = coefsPlans(e);
  const debut = e.famille === "position" ? t("Dans un repère orthonormé de l'espace, on donne les plans ") : t("Dans un repère orthonormé de l'espace, on donne, pour un réel m, les plans ");
  return [debut, l(`\\pi_1\\equiv ${e.famille === "position" ? eqPlanL(e.p1) : equationSymL(c1, e.p1.d)}`), t(" et "), l(`\\pi_2\\equiv ${e.famille === "position" ? eqPlanL(e.p2) : equationSymL(c2, e.p2.d)}`), t(".")];
}

export function consignePapier(e: E): Frag[] {
  if (e.famille === "position") return [t("Les plans π₁ et π₂ sont-ils parallèles (distincts ou confondus) ou sécants ? Sont-ils perpendiculaires ? Justifie.")];
  if (e.famille === "parametrePerp") return [t("Détermine m pour que les plans π₁ et π₂ soient perpendiculaires.")];
  return [t("Détermine la ou les valeurs de m (s'il y en a) pour lesquelles les plans π₁ et π₂ sont parallèles.")];
}

const LIB_POS: Record<string, string> = { paralleles: "Parallèles distincts", confondus: "Parallèles confondus", secants: "Sécants" };

function etapePosition(e: E): EtapeA {
  const n1 = e.p1.n;
  const n2 = e.p2.n;
  const i0 = comps(n1).findIndex((c) => c !== 0);
  const k = e.position === "secants" ? null : comps(n2)[i0] / comps(n1)[i0];
  return {
    id: "position",
    libelle: "La position",
    consigne: [t("Les plans π₁ et π₂ sont-ils parallèles distincts, confondus ou sécants ?")],
    saisie: {
      type: "choix",
      options: (["paralleles", "confondus", "secants"] as const).map((p) => ({ id: p, fragments: [t(LIB_POS[p])] })),
      bonne: e.position,
      messages: {
        paralleles: e.position === "confondus" ? "Les seconds membres sont dans le même rapport que les coefficients : les équations sont proportionnelles, les plans sont confondus." : "Les vecteurs normaux ne sont pas colinéaires : les plans se coupent.",
        confondus: e.position === "paralleles" ? "Les coefficients sont proportionnels, mais pas les seconds membres : les plans sont parallèles et distincts." : "Les vecteurs normaux ne sont pas colinéaires : les plans se coupent.",
        secants: "Les vecteurs normaux sont colinéaires (même rapport pour les trois coefficients) : les plans sont parallèles.",
      },
      explication: `Les plans sont ${LIB_POS[e.position].toLowerCase()}.`,
    },
    aide1: { texte: [t("Compare les vecteurs normaux : colinéaires → plans parallèles (confondus si les équations entières sont proportionnelles) ; non colinéaires → sécants.")] },
    aide2: { texte: [t("Ici, "), l(vecColL("n_1", n1)), t(" et "), l(vecColL("n_2", n2)), t(" : calcule les trois rapports des coefficients, puis celui des seconds membres.")] },
    reponse: [t(`${LIB_POS[e.position]}.`)],
    recap: [t(LIB_POS[e.position])],
    corrige: [
      utilise(undefined, [t(`π₁ ∥ π₂ ⟺ leurs vecteurs normaux sont colinéaires ${COURS_PARALLELISME_ORTHOGONALITE_64}.`)]),
      calcul(undefined, [ligne(`${vecColL("n_1", n1)},\\ ${vecColL("n_2", n2)}`), ...(k !== null ? [ligne(`${vecColL("n_2", n2)}=${nbL(k)}\\cdot${vecColL("n_1", n1)}`), ligne(`${nbL(k)}\\cdot ${qp(e.p1.d)}=${nbL(k * e.p1.d)}${k * e.p1.d === e.p2.d ? "" : `\\neq ${nbL(e.p2.d)}`}`, "seconds membres")] : [ligne(`\\dfrac{${nbL(n2.x)}}{${nbL(n1.x)}},\\ \\dfrac{${nbL(n2.y)}}{${nbL(n1.y)}},\\ \\dfrac{${nbL(n2.z)}}{${nbL(n1.z)}}\\ \\text{ne sont pas tous égaux}`)])]),
      resultat(undefined, [t(`Les plans sont ${LIB_POS[e.position].toLowerCase()}.`)]),
      piege(undefined, [t("Le parallélisme se lit sur les coefficients de x, y et z ; les seconds membres ne servent qu'à distinguer parallèles distincts et confondus.")]),
    ],
  };
}

function etapePerp(e: E): EtapeA {
  const n1 = e.p1.n;
  const n2 = e.p2.n;
  const ps = dot(n1, n2);
  return {
    id: "perp",
    libelle: "Perpendiculaires ?",
    consigne: [t("Les plans π₁ et π₂ sont-ils perpendiculaires ?")],
    saisie: {
      type: "choix",
      options: [
        { id: "oui", fragments: [t("Oui, perpendiculaires")] },
        { id: "non", fragments: [t("Non, pas perpendiculaires")] },
      ],
      bonne: e.perpendiculaires ? "oui" : "non",
      messages: { oui: `${SOMME_T} n'est pas nul : les vecteurs normaux ne sont pas orthogonaux, les plans ne sont pas perpendiculaires.`, non: `${SOMME_T} = 0 : les vecteurs normaux sont orthogonaux, les plans sont perpendiculaires.` },
      explication: e.perpendiculaires ? `${SOMME_T} = 0 : les vecteurs normaux sont orthogonaux.` : `${SOMME_T} n'est pas nul.`,
    },
    aide1: { texte: [t("Dans un repère orthonormé, deux plans sont perpendiculaires quand leurs vecteurs normaux sont orthogonaux : "), l(`${SOMME_L}=0`), t(", avec (a ; b ; c) les coefficients de π₁ et (a′ ; b′ ; c′) ceux de π₂.")] },
    aide2: { texte: [t("Calcule "), l(SOMME_L), t(" avec "), l(vecColL("n_1", n1)), t(" et "), l(vecColL("n_2", n2)), t(".")] },
    reponse: [t(e.perpendiculaires ? "Oui." : "Non.")],
    recap: [t(e.perpendiculaires ? "π₁ ⊥ π₂" : "π₁ non ⊥ π₂")],
    corrige: [
      calcul(undefined, [ligne(`${SOMME_L}=${nbL(n1.x)}\\cdot ${qp(n2.x)}+${qp(n1.y)}\\cdot ${qp(n2.y)}+${qp(n1.z)}\\cdot ${qp(n2.z)}=${nbL(ps)}`)]),
      resultat(undefined, [t(ps === 0 ? `${SOMME_T} = 0 : π₁ ⊥ π₂.` : `${SOMME_T} n'est pas nul : les plans ne sont pas perpendiculaires.`)]),
    ],
  };
}

function etapesPerpParam(e: E): EtapeA[] {
  const [c1, c2] = coefsPlans(e);
  const l3 = 3 - e.i - e.j;
  const n1 = comps(e.p1.n);
  const n2 = comps(e.p2.n);
  const A = n2[e.i] + n1[e.j] * e.km;
  const B = n1[l3] * n2[l3];
  const terme = (a: Coef, b: Coef) => `${typeof a === "number" ? qp(a) : coefSymL(a)}\\cdot ${typeof b === "number" ? qp(b) : `\\left(${coefSymL(b)}\\right)`}`;
  const devL = [0, 1, 2].map((x) => terme(c1[x], c2[x])).join("+");
  const exprL = `${A === 1 ? "" : A === -1 ? "-" : nbL(A)}m${B === 0 ? "" : B > 0 ? `+${nbL(B)}` : `-${nbL(-B)}`}`;
  const m = e.m!;
  const s1: EtapeA = {
    id: "produit",
    libelle: "La condition",
    consigne: [t("Calcule "), l(SOMME_L), t(" (la somme des produits des coefficients de x, de y et de z des deux plans), en fonction de m ; réduis.")],
    saisie: {
      type: "affine",
      vars: ["m"],
      label: `${SOMME_T} en fonction de m`,
      labelLatex: `${SOMME_L}=`,
      placeholder: "ex : 13m − 50",
      attendu: { coef: { m: A }, c: B },
      illisible: `Expression non reconnue : écris une expression en m, par exemple 13m − 50.${FIN}`,
      leurres: [[{ coef: { m: A }, c: B + e.p1.d * e.p2.d }, "Les seconds membres n'entrent pas dans le calcul : seulement les coefficients de x, y et z."]],
    },
    aide1: { texte: [t("Les vecteurs normaux sont formés des coefficients de x, y et z (m compris). Ils sont orthogonaux quand "), l(`${SOMME_L}=0`), t(".")] },
    aide2: { texte: [l(`\\vec{n_1}${colSymL(c1)}`), t(" et "), l(`\\vec{n_2}${colSymL(c2)}`), t(" : multiplie composante par composante et additionne.")] },
    reponse: [l(`${SOMME_L}=${exprL}`)],
    recap: [l(`${SOMME_L}=${exprL}`)],
    corrige: [utilise(undefined, [l(`\\vec{n_1}${colSymL(c1)}`), t(" et "), l(`\\vec{n_2}${colSymL(c2)}`), t(".")]), calcul(undefined, [ligne(`${SOMME_L}=${devL}`), ligne(`${SOMME_L}=${exprL}`)]), resultat(undefined, [l(`${SOMME_L}=${exprL}`)])],
  };
  const s2: EtapeA = {
    id: "m",
    libelle: "La valeur de m",
    consigne: [t("Pour quelle valeur de m les plans sont-ils perpendiculaires ?")],
    saisie: { type: "nombres", champs: [{ label: "Valeur de m", labelLatex: "m=", placeholder: EX_COMPOSANTE, attendu: m }], candidats: [{ valeurs: [-m], message: "Attention au signe en isolant m." }] },
    aide1: { texte: [t("Les plans sont perpendiculaires quand leurs vecteurs normaux sont orthogonaux : "), l(`${SOMME_L}=0`), t(".")] },
    aide2: { texte: [t("Résous "), l(`${exprL}=0`), t(".")] },
    reponse: [l(`m=${nbL(m)}`)],
    recap: [l(`m=${nbL(m)}`)],
    corrige: [calcul(undefined, [ligne(`${exprL}=0`), ligne(`m=${nbL(m)}`)]), resultat(undefined, [l(`m=${nbL(m)}`)]), piege(undefined, [t("La condition porte sur les vecteurs normaux, pas sur les seconds membres.")])],
  };
  return [s1, s2];
}

function etapesParaParam(e: E): EtapeA[] {
  const [c1] = coefsPlans(e);
  const n1 = comps(e.p1.n);
  const n2 = comps(e.p2.n);
  const jk = e.jk;
  const l3 = 3 - e.i - jk;
  const k = e.k;
  const s1: EtapeA = {
    id: "k",
    libelle: "Le rapport k",
    consigne: [t(`Si les plans sont parallèles, il existe un réel k tel que `), l("\\vec{n_1}=k\\,\\vec{n_2}"), t(`. Calcule k à l'aide des coefficients de ${AXES[jk]}.`)],
    saisie: { type: "nombres", champs: [{ label: "Rapport k", labelLatex: "k=", placeholder: EX_COMPOSANTE, attendu: k }], candidats: [{ valeurs: [1 / k], message: "Le rapport est pris à l'envers : k = coefficient de π₁ ÷ coefficient de π₂." }] },
    aide1: { texte: [t("Deux plans sont parallèles quand leurs vecteurs normaux sont colinéaires : "), l("\\vec{n_1}=k\\,\\vec{n_2}"), t(", le même k pour les trois coefficients.")] },
    aide2: { texte: [t(`Coefficients de ${AXES[jk]} : `), l(`${nbL(n1[jk])}=k\\cdot ${qp(n2[jk])}`), t(".")] },
    reponse: [l(`k=${nbL(k)}`)],
    recap: [l(`k=${nbL(k)}`)],
    corrige: [utilise(undefined, [l(`\\vec{n_1}${colSymL(c1)}=k\\,${vecColL("n_2", e.p2.n)}`)]), calcul(undefined, [ligne(`${nbL(n1[jk])}=k\\cdot ${qp(n2[jk])}\\ \\Rightarrow\\ k=${nbL(k)}`, `coefficients de ${AXES[jk]}`)]), resultat(undefined, [l(`k=${nbL(k)}`)])],
  };
  const ok = e.m !== null;
  const s2: EtapeA = {
    id: "m",
    libelle: "Les valeurs de m",
    consigne: [t("Pour quelle(s) valeur(s) de m les plans sont-ils parallèles ?")],
    saisie: {
      type: "liste",
      label: "Valeur de m",
      lettre: "m",
      placeholder: EX_COMPOSANTE,
      attendu: ok ? [e.m!] : [],
      leurres: ok ? [] : [[[k * n2[e.i]], `Avec cette valeur, les coefficients de ${AXES[e.i]} conviennent, mais vérifie ceux de ${AXES[l3]} : le rapport n'est pas le même.`]],
    },
    aide1: { texte: [t("Le même rapport k doit convenir aux trois coefficients : celui qui contient m donne m, l'autre sert de contrôle.")] },
    aide2: { texte: [t(`Coefficients de ${AXES[e.i]} : `), l(`m=${nbL(k)}\\cdot ${qp(n2[e.i])}`), t(` ; contrôle avec ceux de ${AXES[l3]} : `), l(`${nbL(n1[l3])}\\overset{?}{=}${nbL(k)}\\cdot ${qp(n2[l3])}`), t(".")] },
    reponse: ok ? [l(`m=${nbL(e.m!)}`)] : [t("Aucune valeur de m : les coefficients de "), t(AXES[l3]), t(" ne sont pas dans le rapport k.")],
    recap: ok ? [l(`m=${nbL(e.m!)}`)] : [t("aucune valeur de m")],
    corrige: [
      calcul(undefined, [ligne(`m=${nbL(k)}\\cdot ${qp(n2[e.i])}=${nbL(k * n2[e.i])}`, `coefficients de ${AXES[e.i]}`), ligne(`${nbL(k)}\\cdot ${qp(n2[l3])}=${nbL(k * n2[l3])}${k * n2[l3] === n1[l3] ? "" : `\\neq ${nbL(n1[l3])}`}`, `coefficients de ${AXES[l3]}`)]),
      resultat(undefined, ok ? [l(`m=${nbL(e.m!)}`), t(" : les plans sont alors parallèles (distincts : les seconds membres ne sont pas dans le rapport k).")] : [t("Aucune valeur de m ne rend les plans parallèles.")]),
      piege(undefined, [t("Trois coefficients, un seul rapport : ne conclus pas sans vérifier le troisième.")]),
    ],
  };
  return [s1, s2];
}

export function etapesDPl(e: E): EtapeA[] {
  if (e.famille === "position") return [etapePosition(e), etapePerp(e)];
  if (e.famille === "parametrePerp") return etapesPerpParam(e);
  return etapesParaParam(e);
}

export function reponseBreve(e: E): Frag[] {
  if (e.famille === "position") return [t(`${LIB_POS[e.position]} ; ${e.perpendiculaires ? "perpendiculaires" : "pas perpendiculaires"}.`)];
  if (e.famille === "parametrePerp") return [l(`m=${nbL(e.m!)}`)];
  return e.m === null ? [t("Aucune valeur de m.")] : [l(`m=${nbL(e.m)}`)];
}
