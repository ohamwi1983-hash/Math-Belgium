import { ligne } from "../../../export/corrigeTableau";
import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import type { CorrectionDetective, ScenarioDetective } from "../communDetective56";
import { fragsMini } from "../communDetective56";
import type { Fr56 } from "../communEquationsTrigo";
import { addF, divF, fr56, negF, piL, subF, valF } from "../communEquationsTrigo";
import type { Serie } from "../communEquationsTrigo/series";
import { champSeries, MESSAGE_SERIE, seriesApprochees, serieL, statutSeries, TOL_EXACTE, lireSeries, memesReunionsTol } from "../communEquationsTrigo/series";
import { lireNombre56 } from "../../commun56/lecture56";
import { FIN } from "../communDetective56/saisie";
import type { ExerciceDT, VarianteDT } from "./index";

/**
 * Modèle de `56gen178` « Détective d'erreurs : équations trigonométriques » : pour chaque type d'erreur, l'exercice, la
 * copie de l'élève fictif (cohérente avec SON erreur), les aides, la correction et le corrigé. Une seule source pour
 * l'écran, le papier et le corrigé. Renvois au cours : chapitre « Équations et inéquations trigonométriques », points 2 à 8.
 * Angles en unités de π (fractions exactes `Fr56`).
 */

type E = ExerciceDT;
const t = tx;
const l = lx;
const PI = Math.PI;

/* ----------------------------------------------------------------------------------------------
 * Valeurs remarquables
 * -------------------------------------------------------------------------------------------- */

interface ValeurR {
  v: number;
  l: string;
  /** Deux fois la valeur (membre de « 2 sin x = … »). */
  deux: string;
  /** arcsin (ou arctan) en unités de π. */
  s: Fr56;
}

export const VALEURS_REMARQUABLES: ValeurR[] = [
  { v: 0.5, l: "\\dfrac{1}{2}", deux: "1", s: fr56(1, 6) },
  { v: -0.5, l: "-\\dfrac{1}{2}", deux: "-1", s: fr56(-1, 6) },
  { v: Math.SQRT2 / 2, l: "\\dfrac{\\sqrt{2}}{2}", deux: "\\sqrt{2}", s: fr56(1, 4) },
  { v: -Math.SQRT2 / 2, l: "-\\dfrac{\\sqrt{2}}{2}", deux: "-\\sqrt{2}", s: fr56(-1, 4) },
  { v: Math.sqrt(3) / 2, l: "\\dfrac{\\sqrt{3}}{2}", deux: "\\sqrt{3}", s: fr56(1, 3) },
  { v: -Math.sqrt(3) / 2, l: "-\\dfrac{\\sqrt{3}}{2}", deux: "-\\sqrt{3}", s: fr56(-1, 3) },
];
export const TANGENTES_REMARQUABLES: ValeurR[] = [
  { v: Math.sqrt(3) / 3, l: "\\dfrac{\\sqrt{3}}{3}", deux: "", s: fr56(1, 6) },
  { v: -Math.sqrt(3) / 3, l: "-\\dfrac{\\sqrt{3}}{3}", deux: "", s: fr56(-1, 6) },
  { v: 1, l: "1", deux: "", s: fr56(1, 4) },
  { v: -1, l: "-1", deux: "", s: fr56(-1, 4) },
  { v: Math.sqrt(3), l: "\\sqrt{3}", deux: "", s: fr56(1, 3) },
  { v: -Math.sqrt(3), l: "-\\sqrt{3}", deux: "", s: fr56(-1, 3) },
];

/* ----------------------------------------------------------------------------------------------
 * Descriptions (écran 2) : la variante et trois leurres FAUX dans chaque instance.
 * -------------------------------------------------------------------------------------------- */

export const LEURRES: Record<VarianteDT, string[]> = {
  secondeFamille: ["sfPeriode", "sfUne", "sfAucune"],
  periodeNonDivisee: ["pnFamille", "pnDiviser", "pnAucune"],
  tangentePeriode: ["tpFamille", "tpSigne", "tpExistence"],
  tanMoins: ["tmPeriode", "tmDeux", "tmRejet"],
  divisionCos: ["dcDuplication", "dcFamille", "dcPeriode"],
  duplicationFausse: ["dfRejet", "dfDelta", "dfFamille"],
  inequationArc: ["iaBornes", "iaPeriode", "iaCrochets"],
  extremumNegatif: ["enPeriode", "enB", "enUn"],
};

const DESCRIPTIONS: Record<string, string> = {
  secondeFamille: "La seconde famille est celle de l'autre fonction : pour le sinus, c'est $\\pi-\\alpha+2k\\pi$ ; pour le cosinus, $-\\alpha+2k\\pi$.",
  sfPeriode: "La période est fausse : il fallait $k\\pi$ au lieu de $2k\\pi$.",
  sfUne: "Il n'y a qu'une seule famille de solutions : la seconde est en trop.",
  sfAucune: "L'équation n'a aucune solution, car le nombre de droite n'est pas entre $-1$ et $1$.",
  periodeNonDivisee: "Le terme $2k\\pi$ n'a pas été divisé par le coefficient de $x$ : il faut diviser tout le membre de droite.",
  pnFamille: "La seconde famille de solutions en $u$ est fausse.",
  pnDiviser: "Il ne fallait pas diviser : les solutions en $u$ sont déjà celles en $x$.",
  pnAucune: "L'équation n'a aucune solution, car l'argument dépasse $2\\pi$.",
  tangentePeriode: "La période de la tangente est $\\pi$ : il fallait $u=\\alpha+k\\pi$, et non $u=\\alpha+2k\\pi$.",
  tpFamille: "Il manque la seconde famille $u=\\pi-\\alpha+2k\\pi$.",
  tpSigne: "En revenant à $x$, il fallait ajouter le déphasage au lieu de le soustraire.",
  tpExistence: "La valeur $\\alpha$ doit être rejetée : la tangente n'y existe pas.",
  tanMoins: "Le signe « $-$ » a été oublié : $-\\tan B=\\tan(-B)$, donc $A=-B+k\\pi$.",
  tmPeriode: "Pour une tangente, il fallait $2k\\pi$ au lieu de $k\\pi$.",
  tmDeux: "Il manque une seconde famille $A=\\pi-B+k\\pi$.",
  tmRejet: "Toutes les valeurs trouvées doivent être rejetées : une tangente n'y existe pas.",
  divisionCos: "En divisant par $\\cos x$, l'élève a perdu les solutions de $\\cos x=0$ : il fallait mettre $\\cos x$ en évidence.",
  dcDuplication: "La formule de duplication est fausse : $\\sin 2x=2\\sin x$.",
  dcFamille: "Pour le sinus, la seconde famille est $-\\alpha+2k\\pi$.",
  dcPeriode: "Il fallait diviser $2k\\pi$ par $2$, à cause du $2x$.",
  duplicationFausse: "La formule de duplication est fausse : $\\cos 2x=1-2\\sin^2 x=2\\cos^2 x-1$.",
  dfRejet: "Une racine $t$ devait être rejetée, car elle sort de $[-1\\,;1]$.",
  dfDelta: "Le discriminant de l'équation en $t$ est mal calculé.",
  dfFamille: "Pour $\\sin x=t$, la seconde famille est $-\\alpha+2k\\pi$.",
  inequationArc: "L'arc lu sur le cercle est le mauvais : c'est celui où l'inégalité est fausse.",
  iaBornes: "Les deux bornes de l'arc sont mal calculées.",
  iaPeriode: "Il fallait ajouter $k\\pi$ au lieu de $2k\\pi$ aux bornes.",
  iaCrochets: "Les crochets sont dans le mauvais sens.",
  extremumNegatif: "Comme $A<0$, $f$ est maximale quand le sinus vaut $-1$, pas $1$ : les rôles s'inversent.",
  enPeriode: "La période est fausse : il fallait diviser $2k\\pi$ par $2$ une seconde fois.",
  enB: "Le maximum d'une sinusoïde vaut toujours $|A|$, sans ajouter $b$.",
  enUn: "Une sinusoïde n'a qu'un seul maximum.",
};

export const description = (id: string): Frag[] => fragsMini(DESCRIPTIONS[id] ?? id);

/* ----------------------------------------------------------------------------------------------
 * Séries
 * -------------------------------------------------------------------------------------------- */

/** Série q·π + k·per·π (q, per en unités de π). */
interface S {
  q: Fr56;
  per: Fr56;
}
const S2 = (q: Fr56, per: Fr56 = fr56(2)): S => ({ q, per });
const serieTex = (s: S) => serieL(piL(s.q), piL(s.per));
const serieNum = (s: S): Serie => ({ c: valF(s.q) * PI, p: Math.abs(valF(s.per)) * PI });
const famillesL = (v: string, ss: S[]) => ss.map((s) => `${v}=${serieTex(s)}`).join("\\quad\\text{ou}\\quad ");
const ensembleL = (ss: S[]) => `S=\\left\\{${ss.map(serieTex).join("\\,;")}\\mid k\\in\\mathbb{Z}\\right\\}`;
const reponseSeries = (ss: S[]): Frag[] => [l(famillesL("x", ss)), t(", "), l("k\\in\\mathbb{Z}")];
const UN = fr56(1);
const plusKPi = (q: Fr56) => (q.n === 0 ? "k\\pi" : `${piL(q)}+k\\pi`);
const DEMI = fr56(1, 2);

/** Correction « séries de solutions dans ℝ » (comme 5gen10). */
function correctionSeries(attendues: S[], copie: S[], piegeCopie: Frag[], consigne: Frag[]): CorrectionDetective {
  const att = attendues.map(serieNum);
  const cop = copie.map(serieNum);
  return {
    genre: "champs",
    consigne,
    champs: [champSeries()],
    diagnostiquer: (v) => [statutSeries(v[0] ?? "", att, TOL_EXACTE)],
    approchee: (v) => (seriesApprochees(v[0] ?? "", att) ? `C'est une valeur approchée : on demande les valeurs exactes (par exemple π/6 ou pi/6).${FIN}` : null),
    piege: (v) => {
      const lu = lireSeries(v[0] ?? "");
      if (lu === null || lu === "nonSerie") return null;
      if (memesReunionsTol(lu, cop, TOL_EXACTE)) return piegeCopie;
      return null;
    },
    messageIllisible: MESSAGE_SERIE,
    reponse: reponseSeries(attendues),
  };
}
const consigneSeries: Frag[] = [t("donne toutes les séries de solutions dans "), l("\\mathbb{R}"), t(" (valeurs exactes).")];

const li = (f: Frag[], regle: string) => ({ f, regle });
const trigL = (fn: number) => (fn === 0 ? "\\sin" : "\\cos");
const trigT = (fn: number) => (fn === 0 ? "sinus" : "cosinus");
/** Argument « nx + φ » (φ en unités de π). */
function argL(n: number, phi: Fr56): string {
  const nx = n === 1 ? "x" : `${n}x`;
  if (phi.n === 0) return nx;
  const p = piL(phi);
  return p.startsWith("-") ? `${nx}${p}` : `${nx}+${p}`;
}

const regleSin = [t("Équation élémentaire (cours, point 4) : "), l("\\sin x=\\sin\\alpha\\iff x=\\alpha+2k\\pi"), t(" ou "), l("x=\\pi-\\alpha+2k\\pi"), t(" (deux points de même ordonnée, symétriques par rapport à l'axe vertical).")];
const regleCos = [t("Équation élémentaire (cours, point 4) : "), l("\\cos x=\\cos\\alpha\\iff x=\\alpha+2k\\pi"), t(" ou "), l("x=-\\alpha+2k\\pi"), t(" (deux points de même abscisse, symétriques par rapport à l'axe horizontal).")];

/* ----------------------------------------------------------------------------------------------
 * Scénarios
 * -------------------------------------------------------------------------------------------- */

/** Familles justes de fn(x) = valeur : sin → α, π − α ; cos → β, −β (β = π/2 − α). */
function famillesJustes(fn: number, s: Fr56, per: Fr56 = fr56(2)): S[] {
  if (fn === 0) return [S2(s, per), S2(subF(UN, s), per)];
  const b = subF(DEMI, s);
  return [S2(b, per), S2(negF(b), per)];
}
/** Familles de la copie : la seconde famille de l'AUTRE fonction. */
function famillesEchangees(fn: number, s: Fr56, per: Fr56 = fr56(2)): S[] {
  if (fn === 0) return [S2(s, per), S2(negF(s), per)];
  const b = subF(DEMI, s);
  return [S2(b, per), S2(subF(UN, b), per)];
}
const angle = (fn: number, s: Fr56) => (fn === 0 ? s : subF(DEMI, s));

function secondeFamille(e: E): ScenarioDetective {
  const { fn, c } = e.d;
  const V = VALEURS_REMARQUABLES[c]!;
  const a = angle(fn, V.s);
  const juste = famillesJustes(fn, V.s);
  const copie = famillesEchangees(fn, V.s);
  const T = trigL(fn);
  const B = V.deux.startsWith("-") ? `+${V.deux.slice(1)}` : `-${V.deux}`;
  const regle = { texte: fn === 0 ? regleSin : regleCos };
  return {
    enonce: [t("Exercice : résous "), l(`2${T} x${B}=0`), t(" dans "), l("\\mathbb{R}"), t(".")],
    avant: [li([l(`2${T} x=${V.deux}`)], "isoler le " + trigT(fn)), li([l(`${T} x=${V.l}`)], "diviser par 2"), li([l(`${T} x=${T}\\left(${piL(a)}\\right)`)], "valeur remarquable")],
    fausse: li([l(famillesL("x", copie))], "familles de solutions"),
    apres: [li([l(ensembleL(copie))], "ensemble des solutions")],
    regleCours: regle,
    aideCorrection: { texte: [t(`Place sur le cercle le point image de `), l(piL(a)), t(fn === 0 ? ", puis le point de même ordonnée (symétrique par rapport à l'axe vertical)." : ", puis le point de même abscisse (symétrique par rapport à l'axe horizontal).")] },
    correction: correctionSeries(juste, copie, [t("Ce sont les familles de la copie : la seconde famille est celle de l'autre fonction trigonométrique.")], consigneSeries),
    corrigeA: { utilise: [t("Ligne refaite :")], lignes: [ligne(famillesL("x", juste), `et non x = ${fn === 0 ? "−α" : "π − α"} + 2kπ comme dans la copie`)] },
    corrigeB: { utilise: regle.texte },
    corrigeC: { utilise: [t("Ensemble des solutions :")], lignes: [ligne(ensembleL(juste))] },
    verificationC: { utilise: [t("Vérification : "), l(`${T}\\left(${piL(juste[1]!.q)}\\right)=${V.l}`), t(".")] },
    piegeC: [t("Confondre les deux symétries : le sinus garde l'ordonnée (axe vertical), le cosinus garde l'abscisse (axe horizontal).")],
  };
}

function periodeNonDivisee(e: E): ScenarioDetective {
  const { fn, c, n } = e.d;
  const V = VALEURS_REMARQUABLES[c]!;
  const a = angle(fn, V.s);
  const T = trigL(fn);
  const nq = fr56(n);
  const enU = famillesJustes(fn, V.s);
  const juste = enU.map((s) => S2(divF(s.q, nq), divF(fr56(2), nq)));
  const copie = enU.map((s) => S2(divF(s.q, nq), fr56(2)));
  const regle = { texte: [t("Équation trig(ax + b) = c (cours, point 4) : on pose "), l("u=ax+b"), t(", on résout en "), l("u"), t(", puis on divise tout par "), l("a"), t(", le terme "), l("2k\\pi"), t(" compris.")] };
  return {
    enonce: [t("Exercice : résous "), l(`${T}(${n}x)=${V.l}`), t(" dans "), l("\\mathbb{R}"), t(".")],
    avant: [
      li([t("On pose "), l(`u=${n}x`), t(" : "), l(`${T} u=${V.l}=${T}\\left(${piL(a)}\\right)`), t(".")], "changement de variable"),
      li([l(famillesL("u", enU))], "familles de solutions en u"),
      li([t("On revient à "), l("x"), t(" en divisant par "), l(String(n)), t(".")], "retour à x"),
    ],
    fausse: li([l(famillesL("x", copie))], "division par " + n),
    apres: [li([l(ensembleL(copie))], "ensemble des solutions")],
    regleCours: regle,
    aideCorrection: { texte: [t("Divise chaque terme de "), l(`${n}x=\\dots+2k\\pi`), t(" par "), l(String(n)), t(".")] },
    correction: correctionSeries(juste, copie, [t("C'est la réponse de la copie : le terme "), l("2k\\pi"), t(" doit aussi être divisé par "), l(String(n)), t(".")], consigneSeries),
    corrigeA: { utilise: [t("Ligne refaite :")], lignes: [ligne(famillesL("x", juste), `et non + 2kπ comme dans la copie`)] },
    corrigeB: { utilise: regle.texte },
    corrigeC: { utilise: [t(`Période des solutions : 2π divisé par ${n}.`)], lignes: [ligne(ensembleL(juste))] },
    piegeC: [t("Diviser seulement la constante : on obtient alors la mauvaise période ("), l("2\\pi"), t(" au lieu de "), l(piL(divF(fr56(2), nq))), t(").")],
  };
}

function tangentePeriode(e: E): ScenarioDetective {
  const { t: it, pn, pd } = e.d;
  const V = TANGENTES_REMARQUABLES[it]!;
  const phi = fr56(pn, pd);
  const x0 = subF(V.s, phi);
  const juste = [S2(x0, UN)];
  const copie = [S2(x0, fr56(2))];
  const regle = { texte: [t("Tangente (cours, point 4) : "), l("\\tan u=\\tan\\alpha\\iff u=\\alpha+k\\pi"), t(" : une seule famille, de période "), l("\\pi"), t(" (deux points opposés du cercle).")] };
  return {
    enonce: [t("Exercice : résous "), l(`\\tan\\left(${argL(1, phi)}\\right)=${V.l}`), t(" dans "), l("\\mathbb{R}"), t(".")],
    avant: [
      li([t("On pose "), l(`u=${argL(1, phi)}`), t(" : "), l(`\\tan u=${V.l}`), t(".")], "changement de variable"),
      li([l(`\\tan u=\\tan\\left(${piL(V.s)}\\right)`)], "valeur remarquable"),
      li([t("Une tangente donne une seule famille de solutions.")], "nombre de familles"),
    ],
    fausse: li([l(`u=${serieL(piL(V.s), "2\\pi")}`)], "famille de solutions en u"),
    apres: [li([l(`x=${serieTex(copie[0]!)}`)], "retour à x"), li([l(ensembleL(copie))], "ensemble des solutions")],
    regleCours: regle,
    aideCorrection: { texte: [t("Sur le cercle, les points de "), l(piL(V.s)), t(" et de "), l(piL(addF(V.s, UN))), t(" ont la même tangente : de combien sont-ils écartés ?")] },
    correction: correctionSeries(juste, copie, [t("C'est la réponse de la copie : elle oublie la moitié des solutions, la tangente a pour période "), l("\\pi"), t(".")], consigneSeries),
    corrigeA: { utilise: [t("Ligne refaite :")], lignes: [ligne(`u=${serieL(piL(V.s), "\\pi")}`, "et non + 2kπ comme dans la copie")] },
    corrigeB: { utilise: regle.texte },
    corrigeC: { utilise: [t("On revient à "), l("x"), t(" :")], lignes: [ligne(`x=${serieTex(juste[0]!)}`), ligne(ensembleL(juste))] },
    piegeC: [t("Copier la période du sinus et du cosinus : pour la tangente, c'est "), l("k\\pi"), t(".")],
  };
}

function tanMoins(e: E): ScenarioDetective {
  const { p, q, un, ud, wn, wd } = e.d;
  const u = fr56(un, ud);
  const w = fr56(wn, wd);
  const A = `\\tan\\left(${argL(p, u)}\\right)`;
  const Bt = `\\tan\\left(${argL(q, w)}\\right)`;
  const sp = fr56(p + q);
  const dm = fr56(p - q);
  const juste = [S2(divF(negF(addF(u, w)), sp), divF(UN, sp))];
  const copie = [S2(divF(subF(w, u), dm), divF(UN, dm))];
  const coef = (k: number) => (k === 1 ? "" : String(k));
  const regle = { texte: [t("Égalité de deux tangentes (cours, point 4) : on écrit "), l("-\\tan B=\\tan(-B)"), t(" (la tangente est impaire), puis "), l("\\tan A=\\tan B'\\iff A=B'+k\\pi"), t(". On vérifie ensuite que chaque tangente existe.")] };
  return {
    enonce: [t("Exercice : résous "), l(`${A}=-${Bt}`), t(" dans "), l("\\mathbb{R}"), t(".")],
    avant: [
      li([t("Pour chaque solution, on vérifiera que les deux tangentes existent.")], "existence des tangentes"),
      li([l("\\tan A=\\tan B\\iff A=B+k\\pi"), t(" : une seule famille.")], "égalité de deux tangentes"),
      li([t("Le membre de droite est l'opposé d'une tangente.")], "lecture de l'équation"),
    ],
    fausse: li([l(`${argL(p, u)}=${argL(q, w)}+k\\pi`)], "égalité des arguments"),
    apres: [
      li([l(`${coef(p - q)}x=${plusKPi(subF(w, u))}`)], "isoler x"),
      li([l(`x=${serieTex(copie[0]!)}`), t(" : les tangentes existent pour ces valeurs.")], "diviser par " + (p - q)),
      li([l(ensembleL(copie))], "ensemble des solutions"),
    ],
    regleCours: regle,
    aideCorrection: { texte: [t("Écris d'abord "), l(`-${Bt}=\\tan\\left(-(${argL(q, w)})\\right)`), t(", puis égale les arguments.")] },
    correction: correctionSeries(juste, copie, [t("C'est la réponse de la copie : le signe « "), l("-"), t(" » devant la tangente a été oublié.")], consigneSeries),
    corrigeA: { utilise: [t("Ligne refaite :")], lignes: [ligne(`${argL(p, u)}=-\\left(${argL(q, w)}\\right)+k\\pi`, "et non + (…) comme dans la copie")] },
    corrigeB: { utilise: regle.texte },
    corrigeC: {
      utilise: [t("On isole "), l("x"), t(" :")],
      lignes: [ligne(`${coef(p + q)}x=${plusKPi(negF(addF(u, w)))}`), ligne(`x=${serieTex(juste[0]!)}`, "les deux tangentes existent pour ces valeurs"), ligne(ensembleL(juste))],
    },
    piegeC: [t("Recopier le signe « − » à l'extérieur : "), l("\\tan A=-\\tan B"), t(" ne donne pas "), l("A=B+k\\pi"), t(".")],
  };
}

function divisionCos(e: E): ScenarioDetective {
  const V = VALEURS_REMARQUABLES[e.d.c]!;
  const sinF = famillesJustes(0, V.s);
  const juste = [S2(DEMI, UN), ...sinF];
  const copie = sinF;
  const regle = { texte: [t("Produit nul (cours, point 5) : on ne divise jamais par un facteur qui peut être nul. On le met en évidence : "), l("A\\cdot B=0\\iff A=0"), t(" ou "), l("B=0"), t(".")] };
  return {
    enonce: [t("Exercice : résous "), l(`\\sin 2x=${V.deux}\\cos x`), t(" dans "), l("\\mathbb{R}"), t(".")],
    avant: [
      li([l("\\sin 2x=2\\sin x\\cos x"), t(" (formule de duplication).")], "formule de duplication"),
      li([t("L'équation devient "), l(`2\\sin x\\cos x=${V.deux}\\cos x`), t(".")], "substitution"),
      li([t("Les deux membres contiennent le facteur "), l("\\cos x"), t(".")], "facteur commun"),
    ],
    fausse: li([t("On divise par "), l("\\cos x"), t(" : "), l(`2\\sin x=${V.deux}`), t(", donc "), l(`\\sin x=${V.l}`), t(".")], "division par cos x"),
    apres: [li([l(famillesL("x", copie))], "familles de solutions"), li([l(ensembleL(copie))], "ensemble des solutions")],
    regleCours: regle,
    aideCorrection: { texte: [t("Ramène tout dans un membre et mets "), l("\\cos x"), t(" en évidence : deux équations élémentaires.")] },
    correction: correctionSeries(juste, copie, [t("C'est la réponse de la copie : il manque les solutions de "), l("\\cos x=0"), t(".")], consigneSeries),
    corrigeA: { utilise: [t("Ligne refaite :")], lignes: [ligne(`\\cos x\\left(2\\sin x${V.deux.startsWith("-") ? "+" + V.deux.slice(1) : "-" + V.deux}\\right)=0`, "et non « on divise par cos x » comme dans la copie")] },
    corrigeB: { utilise: regle.texte },
    corrigeC: {
      utilise: [t("Un produit est nul si l'un de ses facteurs est nul :")],
      lignes: [ligne(`\\cos x=0\\iff x=${serieL(piL(DEMI), "\\pi")}`), ligne(`\\sin x=${V.l}\\iff ${famillesL("x", sinF)}`), ligne(ensembleL(juste))],
    },
    piegeC: [t("Diviser par "), l("\\cos x"), t(" sans vérifier qu'il n'est pas nul : les solutions de "), l("\\cos x=0"), t(" disparaissent.")],
  };
}

/** Racines de 2t² − σt − 1 = 0 : (σ + 3)/4 et (σ − 3)/4. */
const racines = (sigma: number): Fr56[] => [fr56(sigma + 3, 4), fr56(sigma - 3, 4)];
const trinomeT = (sigma: number) => `2t^2${sigma > 0 ? "-" : "+"}t-1=0`;
const valeurT = (r: Fr56) => (r.d === 1 ? String(r.n) : `${r.n < 0 ? "-" : ""}\\dfrac{${Math.abs(r.n)}}{${r.d}}`);

/** Familles de fn(x) = r, r ∈ {±1, ±1/2} (unités de π). */
function famillesRacine(fn: number, r: Fr56): S[] {
  const v = valF(r);
  if (fn === 0) {
    if (v === 1) return [S2(DEMI)];
    if (v === -1) return [S2(fr56(-1, 2))];
    const s = fr56(v > 0 ? 1 : -1, 6);
    return [S2(s), S2(subF(UN, s))];
  }
  if (v === 1) return [S2(fr56(0))];
  if (v === -1) return [S2(UN)];
  const b = fr56(v > 0 ? 1 : 2, 3);
  return [S2(b), S2(negF(b))];
}

function duplicationFausse(e: E): ScenarioDetective {
  const { fn, s } = e.d;
  const T = trigL(fn);
  const sigJuste = fn === 0 ? s : -s;
  const sigCopie = -sigJuste;
  const rj = racines(sigJuste);
  const rc = racines(sigCopie);
  const juste = rj.flatMap((r) => famillesRacine(fn, r));
  const copie = rc.flatMap((r) => famillesRacine(fn, r));
  const signe = s > 0 ? "+" : "-";
  const formuleJuste = fn === 0 ? "\\cos 2x=1-2\\sin^2x" : "\\cos 2x=2\\cos^2x-1";
  const formuleCopie = fn === 0 ? "\\cos 2x=2\\sin^2x-1" : "\\cos 2x=1-2\\cos^2x";
  const eqCopie = fn === 0 ? `2t^2-1${signe}t=0` : `1-2t^2${signe}t=0`;
  const eqJuste = fn === 0 ? `1-2t^2${signe}t=0` : `2t^2-1${signe}t=0`;
  const regle = { texte: [t("Formules de duplication (cours, point 2) : "), l("\\cos 2x=\\cos^2x-\\sin^2x=1-2\\sin^2x=2\\cos^2x-1"), t(". Second degré (cours, point 5) : on pose "), l(`t=${T} x`), t(", on résout, on rejette toute racine hors de "), l("[-1\\,;1]"), t(".")] };
  const lignesRacines = (rs: Fr56[]) => rs.map((r) => li([l(`${T} x=${valeurT(r)}`), t(" : "), l(famillesL("x", famillesRacine(fn, r)))], "équation élémentaire"));
  return {
    enonce: [t("Exercice : résous "), l(`\\cos 2x${signe}${T} x=0`), t(" dans "), l("\\mathbb{R}"), t(".")],
    avant: [
      li([t("On écrit tout avec "), l(`${T} x`), t(" grâce à une formule de duplication.")], "choix de la formule"),
      li([t("On pose "), l(`t=${T} x`), t(", avec "), l("-1\\leq t\\leq 1"), t(".")], "changement de variable"),
      li([t("On obtiendra une équation du second degré en "), l("t"), t(".")], "méthode"),
    ],
    fausse: li([l(formuleCopie), t(", donc "), l(eqCopie), t(".")], "formule de duplication"),
    apres: [
      li([l(`${trinomeT(sigCopie)}\\iff t=${valeurT(rc[0]!)}\\ \\text{ou}\\ t=${valeurT(rc[1]!)}`)], "équation du second degré"),
      ...lignesRacines(rc),
      li([l(ensembleL(copie))], "ensemble des solutions"),
    ],
    regleCours: regle,
    aideCorrection: { texte: [t("Pour exprimer "), l("\\cos 2x"), t(" avec "), l(`${T} x`), t(" seulement, pars de "), l("\\cos 2x=\\cos^2x-\\sin^2x"), t(" et de "), l("\\sin^2x+\\cos^2x=1"), t(".")] },
    correction: correctionSeries(juste, copie, [t("C'est la réponse de la copie : vérifie la formule de duplication avec "), l("x=0"), t(".")], consigneSeries),
    corrigeA: { utilise: [t("Ligne refaite :")], lignes: [ligne(`${formuleJuste},\\ \\text{donc}\\ ${eqJuste}`, "et non la formule de la copie")] },
    corrigeB: { utilise: regle.texte, lignes: [ligne(`x=0 : \\cos 0=1\\ \\text{et}\\ ${fn === 0 ? "2\\sin^2 0-1=-1" : "1-2\\cos^2 0=-1"}`, "la formule de la copie est fausse")] },
    corrigeC: {
      utilise: [t("On reprend la résolution :")],
      lignes: [ligne(`${trinomeT(sigJuste)}\\iff t=${valeurT(rj[0]!)}\\ \\text{ou}\\ t=${valeurT(rj[1]!)}`, "deux racines dans [−1 ; 1]"), ...rj.map((r) => ligne(`${T} x=${valeurT(r)}\\iff ${famillesL("x", famillesRacine(fn, r))}`)), ligne(ensembleL(juste))],
    },
    piegeC: [t("Mélanger les formules de "), l("\\cos 2x"), t(" : vérifie-les toujours avec une valeur simple, comme "), l("x=0"), t(".")],
  };
}

function inequationArc(e: E): ScenarioDetective {
  const { fn, c, sens, strict } = e.d;
  const V = VALEURS_REMARQUABLES[c]!;
  const T = trigL(fn);
  const signe = sens === 0 ? (strict ? ">" : "\\geq") : strict ? "<" : "\\leq";
  const ouvre = strict ? "\\left]" : "\\left[";
  const ferme = strict ? "\\right[" : "\\right]";
  let juste: [Fr56, Fr56];
  let copie: [Fr56, Fr56];
  let points: [Fr56, Fr56];
  if (fn === 0) {
    const a = V.s;
    points = [a, subF(UN, a)];
    const haut: [Fr56, Fr56] = [a, subF(UN, a)];
    const bas: [Fr56, Fr56] = [subF(UN, a), addF(fr56(2), a)];
    [juste, copie] = sens === 0 ? [haut, bas] : [bas, haut];
  } else {
    const b = subF(DEMI, V.s);
    points = [b, negF(b)];
    const droite: [Fr56, Fr56] = [negF(b), b];
    const gauche: [Fr56, Fr56] = [b, subF(fr56(2), b)];
    [juste, copie] = sens === 0 ? [droite, gauche] : [gauche, droite];
  }
  const arcL = (x: [Fr56, Fr56]) => `${ouvre}${piL(x[0])}+2k\\pi\\,;${piL(x[1])}+2k\\pi${ferme}`;
  const lieu = fn === 0 ? (sens === 0 ? "au-dessus de" : "au-dessous de") : sens === 0 ? "à droite de" : "à gauche de";
  const droiteF: Frag[] = fn === 0 ? [t("horizontale d'ordonnée "), l(V.l)] : [t("verticale d'abscisse "), l(V.l)];
  const regle = { texte: [t("Inéquation (cours, point 7) : on place sur le cercle les deux points où "), l(`${T} x=${V.l}`), t(", on repère l'arc où l'inégalité est vraie (au-dessus ou au-dessous de la droite pour le sinus, à droite ou à gauche pour le cosinus), puis on écrit ses bornes dans le sens positif, la seconde plus grande que la première.")] };
  const j0 = valF(juste[0]) * PI;
  const j1 = valF(juste[1]) * PI;
  const c0 = valF(copie[0]) * PI;
  const c1 = valF(copie[1]) * PI;
  const mod = (x: number) => ((x % (2 * PI)) + 2 * PI) % (2 * PI);
  const congru = (x: number, y: number) => {
    const d = mod(x - y);
    return d < 1e-6 || 2 * PI - d < 1e-6;
  };
  const st = (ok: boolean): StatutVerification => (ok ? "correct" : "not_equivalent");
  const lire = (s: string) => lireNombre56((s ?? "").replace(/π/g, "pi"));
  const decimale = (s: string) => /\d[.,]\d/.test(s ?? "") && !/pi|π/i.test(s ?? "");
  return {
    enonce: [t("Exercice : résous "), l(`${T} x${signe}${V.l}`), t(" dans "), l("\\mathbb{R}"), t(".")],
    avant: [
      li([t("Sur un tour, "), l(`${T} x=${V.l}`), t(" pour "), l(`x=${piL(points[0])}`), t(" et "), l(`x=${piL(points[1])}`), t(".")], "points du cercle"),
      li([t("On cherche les points du cercle "), t(lieu), t(" la droite "), ...droiteF, t(".")], "lecture de l'inégalité"),
      li([t("On décrit l'arc dans le sens positif.")], "sens de parcours"),
    ],
    fausse: li([t("Ce sont les points de l'arc qui va de "), l(piL(copie[0])), t(" à "), l(piL(copie[1])), t(".")], "lecture de l'arc"),
    apres: [li([l(`S=\\bigcup_{k\\in\\mathbb{Z}}${arcL(copie)}`)], "ensemble des solutions")],
    regleCours: regle,
    aideCorrection: { texte: [t("Dessine le cercle et la droite "), ...droiteF, t(". Prends un angle simple de l'arc proposé (par exemple son milieu) et teste l'inégalité.")] },
    correction: {
      genre: "champs",
      consigne: [t("donne les bornes "), l("x_1<x_2"), t(" de l'arc des solutions, en valeurs exactes : "), l(`S=\\bigcup_{k\\in\\mathbb{Z}}${ouvre}x_1+2k\\pi\\,;x_2+2k\\pi${ferme}`), t(".")],
      champs: [
        { label: "x₁", labelLatex: "x_1=", placeholder: "ex : 3π/7 ou 3pi/7" },
        { label: "x₂", labelLatex: "x_2=", placeholder: "ex : 11π/7 ou 11pi/7" },
      ],
      enLigne: true,
      diagnostiquer: (v) => {
        const x1 = lire(v[0] ?? "");
        const x2 = lire(v[1] ?? "");
        const s1: StatutVerification = x1 === null ? "parse_error" : st(congru(x1, j0));
        let s2: StatutVerification = x2 === null ? "parse_error" : st(congru(x2, j1));
        if (s2 === "correct" && x1 !== null && !(x2! > x1 && x2! - x1 < 2 * PI)) s2 = "not_equivalent";
        return [s1, s2];
      },
      approchee: (v) => {
        const x1 = lire(v[0] ?? "");
        const x2 = lire(v[1] ?? "");
        const proche = (x: number | null, y: number) => x !== null && !congru(x, y) && (mod(x - y) < 0.02 || 2 * PI - mod(x - y) < 0.02);
        if ((decimale(v[0] ?? "") && proche(x1, j0)) || (decimale(v[1] ?? "") && proche(x2, j1))) return `C'est une valeur approchée : on demande les valeurs exactes (par exemple 5π/6 ou 5pi/6).${FIN}`;
        return null;
      },
      piege: (v) => {
        const x1 = lire(v[0] ?? "");
        const x2 = lire(v[1] ?? "");
        if (x1 !== null && x2 !== null && congru(x1, c0) && congru(x2, c1)) return [t("C'est l'arc de la copie : teste un angle de cet arc, l'inégalité y est fausse.")];
        if (x1 !== null && x2 !== null && congru(x1, j0) && congru(x2, j1) && x2 <= x1) return [t("La seconde borne doit être plus grande que la première : ajoute "), l("2\\pi"), t(" si besoin.")];
        if (x1 !== null && x2 !== null && congru(x1, j1) && congru(x2, j0)) return [t("Les bornes sont inversées : parcours l'arc dans le sens positif.")];
        return null;
      },
      messageIllisible: `Nombre non reconnu : écris un angle exact en radians, par exemple 5π/6 ou 5pi/6.${FIN}`,
      reponse: [l(`S=\\bigcup_{k\\in\\mathbb{Z}}${arcL(juste)}`)],
    },
    corrigeA: { utilise: [t("Les points cherchés sont "), t(lieu), t(" la droite "), ...droiteF, t(" : c'est l'arc qui va de "), l(piL(juste[0])), t(" à "), l(piL(juste[1])), t(", et non celui de la copie.")] },
    corrigeB: { utilise: regle.texte },
    corrigeC: { utilise: [t("Ensemble des solutions :")], lignes: [ligne(`S=\\bigcup_{k\\in\\mathbb{Z}}${arcL(juste)}`)] },
    verificationC: { utilise: [t("Test avec le milieu de l'arc, "), l(`x=${piL(divF(addF(juste[0], juste[1]), fr56(2)))}`), t(" : "), l(`${T}\\left(${piL(divF(addF(juste[0], juste[1]), fr56(2)))}\\right)=${fn === 0 ? (sens === 0 ? "1" : "-1") : sens === 0 ? "1" : "-1"}`), t(", l'inégalité est vraie.")] },
    piegeC: [t("Lire l'arc complémentaire : teste toujours un angle de l'arc trouvé.")],
  };
}

function extremumNegatif(e: E): ScenarioDetective {
  const { A, n, pn, pd, b } = e.d;
  const phi = fr56(pn, pd);
  const nq = fr56(n);
  const arg = argL(n, phi);
  const fL = `f(x)=${A}\\sin\\left(${arg}\\right)${b > 0 ? "+" : "-"}${Math.abs(b)}`;
  const juste = [S2(divF(subF(fr56(-1, 2), phi), nq), divF(fr56(2), nq))];
  const copie = [S2(divF(subF(DEMI, phi), nq), divF(fr56(2), nq))];
  const regle = { texte: [t("Extremums d'une sinusoïde (cours, point 8) : si "), l("A<0"), t(", les rôles s'inversent. "), l("A\\sin(\\dots)"), t(" est le plus grand quand le sinus vaut "), l("-1"), t(" ; le maximum de "), l("f"), t(" vaut alors "), l("|A|+b"), t(".")] };
  return {
    enonce: [t("Exercice : soit "), l(fL), t(". Détermine les abscisses des maximums de "), l("f"), t(" et la valeur de son maximum.")],
    avant: [
      li([t("Pour tout "), l("x"), t(", "), l(`-1\\leq\\sin\\left(${arg}\\right)\\leq 1`), t(".")], "bornes du sinus"),
      li([t("Ici, le coefficient du sinus est "), l(`A=${A}`), t(".")], "lecture de A"),
      li([t("On cherche les "), l("x"), t(" pour lesquels "), l("f(x)"), t(" est le plus grand.")], "méthode"),
    ],
    fausse: li([l("f(x)"), t(" est maximale quand "), l(`\\sin\\left(${arg}\\right)=1`), t(".")], "condition de maximum"),
    apres: [
      li([l(`${arg}=\\dfrac{\\pi}{2}+2k\\pi`)], "équation élémentaire"),
      li([l(`x=${serieTex(copie[0]!)}`)], "isoler x"),
      li([t("Maximum : "), l(`${A}\\cdot 1${b > 0 ? "+" : "-"}${Math.abs(b)}=${A + b}`), t(".")], "valeur du maximum"),
    ],
    regleCours: regle,
    aideCorrection: { texte: [t("Avec "), l(`A=${A}`), t(", le produit "), l(`${A}\\sin\\left(${arg}\\right)`), t(" est le plus grand quand le sinus est le plus petit.")] },
    correction: correctionSeries(juste, copie, [t("Ce sont les abscisses de la copie : comme "), l("A<0"), t(", ce sont celles des minimums.")], [t("donne les abscisses des maximums de "), l("f"), t(" (valeurs exactes).")]),
    corrigeA: { utilise: [t("Ligne refaite : comme "), l(`A=${A}<0`), t(", "), l("f(x)"), t(" est maximale quand "), l(`\\sin\\left(${arg}\\right)=-1`), t(", et non 1 comme dans la copie.")] },
    corrigeB: { utilise: regle.texte },
    corrigeC: {
      utilise: [t("On reprend :")],
      lignes: [ligne(`${arg}=-\\dfrac{\\pi}{2}+2k\\pi`), ligne(`x=${serieTex(juste[0]!)}`), ligne(`f_{\\max}=${A}\\cdot(-1)${b > 0 ? "+" : "-"}${Math.abs(b)}=${-A + b}`)],
    },
    piegeC: [t("Oublier le signe de "), l("A"), t(" : avec "), l("A<0"), t(", le sinus égal à 1 donne le minimum.")],
  };
}

export function scenario(e: E): ScenarioDetective {
  switch (e.variante) {
    case "secondeFamille":
      return secondeFamille(e);
    case "periodeNonDivisee":
      return periodeNonDivisee(e);
    case "tangentePeriode":
      return tangentePeriode(e);
    case "tanMoins":
      return tanMoins(e);
    case "divisionCos":
      return divisionCos(e);
    case "duplicationFausse":
      return duplicationFausse(e);
    case "inequationArc":
      return inequationArc(e);
    case "extremumNegatif":
      return extremumNegatif(e);
  }
}

