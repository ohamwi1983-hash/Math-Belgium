import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { calcul, ligne, piege, resultat, utilise } from "../../../export/corrigeTableau";
import type { EtapeS } from "../communSystemes";
import { det, detL, l, opt, saisieChoix, systemeL, t, VARS3 } from "../communSystemes";
import type { Aff, CasEnsemble, CasSysteme, ExerciceSU } from "./index";
import { estPossible, estUnique } from "./index";

type E = ExerciceSU;

function affL(x: Aff): string {
  let s = "";
  for (const [c, v] of [
    [x.a, "\\lambda"],
    [x.b, "\\mu"],
    [x.c, ""],
  ] as [number, string][]) {
    if (c === 0) continue;
    const coef = Math.abs(c) === 1 && v ? "" : `${Math.abs(c)}`;
    s += `${c < 0 ? "-" : s === "" ? "" : "+"}${coef}${v}`;
  }
  return s === "" ? "0" : s;
}
const tripletL = (m: Aff[]) => `\\left(${m.map(affL).join("\\,;\\,")}\\right)`;
const param = (m: Aff[]) => (m.some((x) => x.b !== 0) ? 2 : m.some((x) => x.a !== 0) ? 1 : 0);
export function ensembleSU(e: E): string {
  if (e.cas === "vide") return "\\varnothing";
  if (e.cas === "espace") return "\\mathbb{R}^{3}";
  if (e.cas === "nombres") return `\\left\\{${e.nombres.join("\\,;\\,")}\\right\\}`;
  const points = e.morceaux.filter((m) => param(m) === 0);
  const autres = e.morceaux.filter((m) => param(m) > 0);
  const parts = autres.map((m, k) => {
    const nom = param(m) === 2 ? "\\lambda,\\mu\\in\\mathbb{R}" : k === 1 ? "\\mu\\in\\mathbb{R}" : "\\lambda\\in\\mathbb{R}";
    const mm = k === 1 && param(m) === 1 ? m.map((x) => ({ c: x.c, a: 0, b: x.a })) : m;
    return `\\left\\{${tripletL(mm)}\\;\\middle|\\;${nom}\\right\\}`;
  });
  if (points.length) parts.push(`\\left\\{${points.map(tripletL).join("\\,;\\,")}\\right\\}`);
  return parts.join("\\cup ");
}

/** Même ensemble, écrit SANS \\left…\\right (accolades, parenthèses et « | » ordinaires) : KaTeX peut alors couper la ligne
 * après un « + », un « ∈ » ou un « ∪ » — un plan réuni à un point débordait d'une colonne de la feuille en deux colonnes. */
export const ensembleSecable = (e: E) =>
  ensembleSU(e).replace(/\\;\\middle\|\\;/g, "\\mid ").replace(/\\left\\\{|\\right\\\}/g, (m) => (m.includes("left") ? "\\{" : "\\}")).replace(/\\left\(/g, "(").replace(/\\right\)/g, ")");

const RAISONS: Record<CasSysteme, string> = {
  memeGauche: "Deux équations ont le même membre de gauche, mais des seconds membres différents.",
  deuxEquations: "Il y a moins d'équations que d'inconnues.",
  multiple: "Une équation est un multiple d'une autre.",
  zero: "Une équation est 0x + 0y + 0z = 0.",
  detNonNul: "Le déterminant |A| des coefficients n'est pas nul.",
  detNul: "Le déterminant |A| des coefficients est nul.",
};
const NATURES: Record<"point" | "vide" | "droite" | "plan" | "espace", string> = {
  point: "Un seul point (une solution unique).",
  vide: "Aucun point (système impossible).",
  droite: "Une droite (simplement indéterminé).",
  plan: "Un plan (doublement indéterminé).",
  espace: "Tout l'espace (chaque équation est 0 = 0).",
};
const IMPOSSIBLES: Partial<Record<CasEnsemble, string>> = {
  deuxPoints: "S'il contient deux solutions distinctes, il contient toute la droite qui les joint.",
  nombres: "Ses éléments sont des nombres, pas des triplets (x ; y ; z).",
  deuxDroites: "C'est la réunion de deux droites distinctes : ce n'est ni une droite, ni un plan.",
  droitePointHors: "Une droite et un point hors de cette droite : il devrait contenir aussi les droites qui les joignent.",
  planPointHors: "Un plan et un point hors de ce plan : il devrait contenir tout l'espace.",
};
const natureEnsemble = (c: CasEnsemble): keyof typeof NATURES => (c === "planPoint" ? "plan" : (c as keyof typeof NATURES));

export function donnees(e: E): Frag[] {
  if (e.famille === "systeme") return [t("On donne le système "), l(systemeL(e.A, e.b, VARS3)), t(".")];
  return [t("On donne l'ensemble "), l(ensembleSecable(e)), t(".")];
}
export function consignePapier(e: E): Frag[] {
  if (e.famille === "systeme") return [t("Ce système a-t-il une solution unique ? Réponds avec un minimum de calculs et justifie.")];
  return [t("Cet ensemble peut-il être l'ensemble des solutions d'un système d'équations linéaires à trois inconnues ? Justifie.")];
}

export function etapesSU(e: E): EtapeS[] {
  if (e.famille === "systeme") {
    const cas = e.cas as CasSysteme;
    const unique = estUnique(e);
    const v1: EtapeS = {
      id: "verdict",
      libelle: "Solution unique ?",
      consigne: [t("Ce système a-t-il une solution unique ? Réponds avec un minimum de calculs.")],
      ...saisieChoix([opt("oui", t("Oui, une seule solution.")), opt("non", t("Non, pas de solution unique."))], unique ? "oui" : "non", unique ? "|A| ≠ 0 : système de Cramer." : "Le système n'a pas de solution unique.", {
        oui: "Regarde mieux les équations : l'une d'elles ne donne aucune information nouvelle, ou elles se contredisent, ou |A| = 0.",
        non: "Aucune équation n'est inutile ni contradictoire : calcule |A|.",
      }),
      aide1: { texte: [t("Avant de calculer, compare les équations : même membre de gauche ? une équation multiple d'une autre ? une équation 0 = 0 ? moins d'équations que d'inconnues ? Sinon, calcule |A| : solution unique ⇔ |A| ≠ 0.")] },
      aide2: { texte: [t(e.A.length === 2 ? "Compte les équations et les inconnues." : "Compare les membres de gauche deux à deux ; s'il n'y a rien de visible, calcule |A|.")] },
      reponse: [t(unique ? "Oui, une seule solution." : "Non, pas de solution unique.")],
      recap: [t(unique ? "Solution unique" : "Pas de solution unique")],
      corrige: [resultat(undefined, [t(unique ? "Oui, une seule solution." : "Non, pas de solution unique.")])],
    };
    const d = e.A.length === 3 ? det(e.A) : null;
    const v2: EtapeS = {
      id: "raison",
      libelle: "Justification",
      consigne: [t("Quelle est la justification la plus rapide ?")],
      ...saisieChoix(
        (Object.keys(RAISONS) as CasSysteme[]).map((k) => opt(k, t(RAISONS[k]))),
        cas,
        RAISONS[cas],
        { detNonNul: "Le calcul montre que |A| = 0.", detNul: d !== null && d !== 0 ? "Calcule |A| : il n'est pas nul." : "Il y a plus rapide : regarde les équations." },
      ),
      aide1: { texte: [t("La justification la plus rapide se lit dans les équations quand c'est possible ; le calcul de |A| vient en dernier.")] },
      aide2: { texte: d !== null && (cas === "detNonNul" || cas === "detNul") ? [l(`|A|=${detL(e.A)}`), t(" ; calcule-le.")] : [t("Une des équations se lit sans calcul.")] },
      reponse: [t(RAISONS[cas])],
      recap: [t(RAISONS[cas])],
      corrige: [
        utilise(undefined, [t("Solution unique ⇔ système de Cramer (|A| ≠ 0) ; une équation inutile ou contradictoire se voit sans calcul.")]),
        ...(d !== null && (cas === "detNonNul" || cas === "detNul") ? [calcul(undefined, [ligne(`|A|=${detL(e.A)}=${d}`)])] : []),
        resultat(undefined, [t(RAISONS[cas]), t(cas === "memeGauche" ? " Le système est impossible." : cas === "detNonNul" ? " Solution unique." : " Pas de solution unique.")]),
        piege(undefined, [t(cas === "detNul" ? "|A| = 0 ne veut pas dire « aucune solution » : le système peut être indéterminé." : "Trois équations et trois inconnues ne suffisent pas : il faut |A| ≠ 0.")]),
      ],
    };
    return [v1, v2];
  }
  const cas = e.cas as CasEnsemble;
  const possible = estPossible(e);
  const v1: EtapeS = {
    id: "verdict",
    libelle: "Possible ?",
    consigne: [t("Cet ensemble peut-il être l'ensemble des solutions d'un système d'équations linéaires à trois inconnues ?")],
    ...saisieChoix([opt("oui", t("Oui, c'est possible.")), opt("non", t("Non, c'est impossible."))], possible ? "oui" : "non", possible ? "C'est un ensemble de solutions possible." : "Ce ne peut pas être un ensemble de solutions.", {
      oui: "Un ensemble de solutions est ∅, un point, une droite, un plan ou tout l'espace.",
      non: cas === "planPoint" ? "Vérifie si le point isolé appartient déjà au plan." : "Cet ensemble est bien ∅, un point, une droite, un plan ou tout l'espace.",
    }),
    aide1: { texte: [t("Dans l'espace, l'ensemble des solutions d'un système linéaire est ∅, un point, une droite, un plan ou ℝ³. S'il contient deux points, il contient toute la droite qui les joint.")] },
    aide2: { texte: [t(cas === "planPoint" || cas === "planPointHors" || cas === "droitePointHors" ? "Le point isolé appartient-il déjà au reste de l'ensemble ? Cherche des valeurs de λ (et μ) qui le donnent." : "Combien de points contient cet ensemble ? De quel type est-il ?")] },
    reponse: [t(possible ? "Oui, c'est possible." : "Non, c'est impossible.")],
    recap: [t(possible ? "Possible" : "Impossible")],
    corrige: [resultat(undefined, [t(possible ? "Oui, c'est possible." : "Non, c'est impossible.")])],
  };
  let v2: EtapeS;
  if (possible) {
    const nat = natureEnsemble(cas);
    v2 = {
      id: "raison",
      libelle: "Nature",
      consigne: [t("Que représente cet ensemble dans l'espace ?")],
      ...saisieChoix(
        (Object.keys(NATURES) as (keyof typeof NATURES)[]).map((k) => opt(k, t(NATURES[k]))),
        nat,
        NATURES[nat],
        cas === "planPoint" ? { point: "Le point isolé appartient au plan : il n'ajoute rien." } : {},
      ),
      aide1: { texte: [t("Un paramètre (λ) : une droite ; deux (λ, μ) : un plan ; aucun : des points isolés.")] },
      aide2: { texte: [t(cas === "planPoint" ? "Le point isolé : cherche λ et μ qui le donnent dans le plan." : "Compte les paramètres.")] },
      reponse: [t(NATURES[nat])],
      recap: [t(NATURES[nat])],
      corrige: [utilise(undefined, [t("Ensemble des solutions : ∅, un point, une droite, un plan ou ℝ³.")]), resultat(undefined, [t(NATURES[nat])]), ...(cas === "planPoint" ? [piege(undefined, [t("Le point isolé vérifie la paramétrisation du plan : l'ensemble est le plan lui-même.")])] : [])],
    };
  } else {
    const ids = Object.keys(IMPOSSIBLES) as CasEnsemble[];
    v2 = {
      id: "raison",
      libelle: "Pourquoi ?",
      consigne: [t("Pourquoi n'est-ce pas possible ?")],
      ...saisieChoix(
        ids.map((k) => opt(k, t(IMPOSSIBLES[k]!))),
        cas,
        IMPOSSIBLES[cas]!,
      ),
      aide1: { texte: [t("S'il contient deux solutions P et Q, tout point P + t(Q − P) est encore solution : l'ensemble contient la droite PQ.")] },
      aide2: { texte: [t("Regarde la nature des morceaux de l'ensemble.")] },
      reponse: [t(IMPOSSIBLES[cas]!)],
      recap: [t(IMPOSSIBLES[cas]!)],
      corrige: [utilise(undefined, [t("Ensemble des solutions : ∅, un point, une droite, un plan ou ℝ³ ; avec deux solutions, toute la droite qui les joint.")]), resultat(undefined, [t(IMPOSSIBLES[cas]!)])],
    };
  }
  return [v1, v2];
}

export function reponseBreve(e: E): Frag[] {
  const et = etapesSU(e);
  return [...et[0].reponse, t(" "), ...et[1].reponse];
}
