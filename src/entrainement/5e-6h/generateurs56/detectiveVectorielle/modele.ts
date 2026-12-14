import { ligne } from "../../../export/corrigeTableau";
import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import type { CorrectionDetective, ScenarioDetective } from "../communDetective56";
import { fragsMini } from "../communDetective56";
import type { V3 } from "../communVectorielle";
import { champsTriplet, EX_EXACT, EX_NOMBRE, estApproche, ILLISIBLE, lireNombreV, nbL, piegeTriplet, pointL, proche, qp, racineL, statutsTriplet, v3, vecColL } from "../communVectorielle";
import { FIN } from "../communDetective56/saisie";
import type { ExerciceDV, VarianteDV } from "./index";

/**
 * Modèle de `56gen180` « Détective d'erreurs : géométrie vectorielle » : pour chaque type d'erreur, l'exercice, la copie
 * de l'élève fictif (cohérente avec SON erreur), les aides, la correction et le corrigé. Une seule source pour l'écran, le
 * papier et le corrigé. Renvois au cours : chapitre « Géométrie vectorielle du plan et de l'espace », points 5 à 16.
 */

type E = ExerciceDV;
const t = tx;
const l = lx;

/* ----------------------------------------------------------------------------------------------
 * Descriptions (écran 2)
 * -------------------------------------------------------------------------------------------- */

export const LEURRES: Record<VarianteDV, string[]> = {
  ordreAB: ["abRelation", "abCote", "abSomme"],
  coteOubliee: ["coSigne", "coRacine", "coSomme"],
  colineariteDeux: ["clCalcul", "clK", "clNorme"],
  coplanariteTroisieme: ["cpSysteme", "cpToujours", "cpAlignes"],
  travailSinus: ["twUnite", "twRadians", "twSomme"],
  angleSupplementaire: ["asNorme", "asProduit", "asRadians"],
  orthoParColinearite: ["ocCalcul", "ocNul", "ocNorme"],
  alKashiSigne: ["akCote", "akRadians", "akRacine"],
};

const DESCRIPTIONS: Record<string, string> = {
  ordreAB: "Les composantes d'un vecteur sont « extrémité moins origine » : $\\overrightarrow{BC}$ se calcule avec $C-B$, et non $B-C$.",
  abRelation: "Pour un parallélogramme $ABCD$, il fallait écrire $\\overrightarrow{AB}=\\overrightarrow{CD}$.",
  abCote: "La troisième coordonnée ne compte pas pour un parallélogramme.",
  abSomme: "Les coordonnées de $D$ s'obtiennent en additionnant celles de $A$, $B$ et $C$.",
  coteOubliee: "La cote a été oubliée : dans l'espace, $|AB|^2=(x_B-x_A)^2+(y_B-y_A)^2+(z_B-z_A)^2$.",
  coSigne: "Le carré d'un nombre négatif est négatif : il fallait garder les signes.",
  coRacine: "Il ne fallait pas prendre la racine carrée à la fin.",
  coSomme: "La distance est la somme des différences de coordonnées.",
  colineariteDeux: "Deux composantes proportionnelles ne suffisent pas : il faut le même $k$ pour les trois composantes.",
  clCalcul: "Les composantes de $\\overrightarrow{AC}$ sont mal calculées.",
  clK: "Le réel $k$ doit toujours être positif.",
  clNorme: "Il fallait comparer les normes de $\\overrightarrow{AB}$ et de $\\overrightarrow{AC}$.",
  coplanariteTroisieme: "La troisième équation n'a pas été vérifiée avec les valeurs de $r$ et $s$ : elle est fausse.",
  cpSysteme: "Les deux premières équations du système sont mal résolues.",
  cpToujours: "Quatre points de l'espace sont toujours coplanaires.",
  cpAlignes: "Il fallait d'abord montrer que $A$, $B$ et $C$ sont alignés.",
  travailSinus: "Le travail utilise le cosinus de l'angle : $W=F\\cdot d\\cdot\\cos\\theta$, pas le sinus.",
  twUnite: "Le travail s'exprime en newtons, pas en joules.",
  twRadians: "L'angle devait être converti en radians avant le calcul.",
  twSomme: "Le travail est la somme de la force et du déplacement.",
  angleSupplementaire: "L'angle en $B$ est l'angle entre $\\overrightarrow{BA}$ et $\\overrightarrow{BC}$, qui partent de $B$ : avec $\\overrightarrow{AB}$, on obtient $180^\\circ-\\widehat{B}$.",
  asNorme: "Les normes des vecteurs sont mal calculées.",
  asProduit: "Le produit scalaire est mal calculé.",
  asRadians: "La calculatrice était réglée en radians.",
  orthoParColinearite: "L'élève a écrit une condition de colinéarité : deux vecteurs sont orthogonaux quand leur produit scalaire est nul.",
  ocCalcul: "Le rapport entre les composantes est mal calculé.",
  ocNul: "Deux vecteurs orthogonaux ont toujours une composante nulle.",
  ocNorme: "Deux vecteurs orthogonaux ont la même norme.",
  alKashiSigne: "Le signe devant $2bc\\cos\\widehat{A}$ est faux : $a^2=b^2+c^2-2bc\\cos\\widehat{A}$.",
  akCote: "Il fallait calculer le côté opposé à l'angle $\\widehat{B}$.",
  akRadians: "La calculatrice était réglée en radians.",
  akRacine: "Il ne fallait pas prendre la racine carrée à la fin.",
};

export const description = (id: string): Frag[] => fragsMini(DESCRIPTIONS[id] ?? id);

/* ----------------------------------------------------------------------------------------------
 * Outils
 * -------------------------------------------------------------------------------------------- */

const li = (f: Frag[], regle: string) => ({ f, regle });
const P3 = (d: Record<string, number>, p: string): V3 => v3(d[`${p}x`]!, d[`${p}y`]!, d[`${p}z`]!);
const moins = (a: V3, b: V3) => v3(a.x - b.x, a.y - b.y, a.z - b.z);
const plus = (a: V3, b: V3) => v3(a.x + b.x, a.y + b.y, a.z + b.z);
const fois = (a: V3, k: number) => v3(a.x * k, a.y * k, a.z * k);
const scal = (a: V3, b: V3) => a.x * b.x + a.y * b.y + a.z * b.z;
const n2 = (a: V3) => scal(a, a);
const st = (ok: boolean): StatutVerification => (ok ? "correct" : "not_equivalent");
const deg = (x: number) => (x * 180) / Math.PI;
const cosd = (x: number) => Math.cos((x * Math.PI) / 180);
const sind = (x: number) => Math.sin((x * Math.PI) / 180);
/** Décimal au dixième (ou à l'unité) en KaTeX, virgule. */
const decL = (x: number, dec: number) => {
  const a = Number(x.toFixed(dec));
  return `${a < 0 ? "-" : ""}${Math.abs(a).toFixed(dec).replace(".", "{,}")}`;
};
const difL = (b: number, a: number) => `${nbL(b)}-${qp(a)}`;
const comps = (u: V3) => [u.x, u.y, u.z];
/** Terme « k·lettre » d'une somme : « r », « -r », « 2s », « +3s », « -s », « +0s » écrit « +0s ». */
function termeL(k: number, lettre: string, premier: boolean): string {
  const signe = k < 0 ? "-" : premier ? "" : "+";
  const a = Math.abs(k);
  return `${signe}${a === 1 ? "" : nbL(a)}${lettre}`;
}

/** Champ d'un nombre arrondi (angle, longueur, travail) : juste à la demi-unité du dernier chiffre demandé. */
function correctionArrondie(o: { nom: string; labelLatex: string; unite?: string; consigne: Frag[]; juste: number; dec: number; copie: number; piegeCopie: Frag[]; autres?: (x: number) => Frag[] | null; message: string; unites: string[] }): CorrectionDetective {
  const tol = 0.5 * 10 ** -o.dec + 1e-9;
  const lire = (s: string) => lireNombreV((s ?? "").replace(/°/g, ""), o.unites);
  return {
    genre: "champs",
    consigne: o.consigne,
    champs: [{ label: o.nom, labelLatex: o.labelLatex, ...(o.unite ? { unite: o.unite } : {}), placeholder: "ex : 0,5" }],
    diagnostiquer: (v) => {
      const x = lire(v[0] ?? "");
      return [x === null ? "parse_error" : st(Math.abs(x - o.juste) <= tol)];
    },
    approchee: (v) => {
      const x = lire(v[0] ?? "");
      if (x === null || Math.abs(x - o.juste) <= tol) return null;
      const dec = ((v[0] ?? "").split(/[.,]/)[1] ?? "").replace(/\D/g, "").length;
      if (dec < o.dec && Math.abs(x - o.juste) <= 10 ** -dec / 2 + 1e-9) return `C'est trop arrondi : on demande la valeur ${o.dec === 1 ? "au dixième" : "à l'unité"}.${FIN}`;
      return null;
    },
    piege: (v) => {
      const x = lire(v[0] ?? "");
      if (x === null) return null;
      if (Math.abs(x - o.copie) <= tol) return o.piegeCopie;
      return o.autres ? o.autres(x) : null;
    },
    messageIllisible: o.message,
    reponse: o.unite === "°" ? [l(`${o.labelLatex.replace(/=$/, "\\approx ")}${decL(o.juste, o.dec)}^\\circ`)] : [l(`${o.labelLatex.replace(/=$/, "\\approx ")}${decL(o.juste, o.dec)}`), ...(o.unite ? [t(` ${o.unite}`)] : [])],
  };
}

/* ----------------------------------------------------------------------------------------------
 * Scénarios
 * -------------------------------------------------------------------------------------------- */

function ordreAB(e: E): ScenarioDetective {
  const A = P3(e.d, "a");
  const B = P3(e.d, "b");
  const C = P3(e.d, "c");
  const bcJuste = moins(C, B);
  const bcCopie = moins(B, C);
  const D = plus(A, bcJuste);
  const Dc = plus(A, bcCopie);
  const modeD = champsTriplet("D", "point D", "point", EX_NOMBRE);
  const champsD = modeD.type === "champs" ? modeD.champs : [];
  const regle = { texte: [t("Composantes (cours, point 5) : "), l("\\overrightarrow{AB}\\begin{pmatrix}x_B-x_A\\\\y_B-y_A\\\\z_B-z_A\\end{pmatrix}"), t(", « extrémité moins origine ». "), l("ABCD"), t(" est un parallélogramme si et seulement si "), l("\\overrightarrow{AD}=\\overrightarrow{BC}"), t(".")] };
  return {
    enonce: [t("Exercice : on donne "), l(pointL("A", A)), t(", "), l(pointL("B", B)), t(" et "), l(pointL("C", C)), t(". Calcule les coordonnées du point "), l("D"), t(" tel que "), l("ABCD"), t(" soit un parallélogramme.")],
    avant: [
      li([l("ABCD"), t(" est un parallélogramme si et seulement si "), l("\\overrightarrow{AD}=\\overrightarrow{BC}"), t(".")], "parallélogramme et vecteurs égaux"),
      li([t("On note "), l("D(x\\,;y\\,;z)"), t(" : "), l(`\\overrightarrow{AD}\\begin{pmatrix}x-${qp(A.x)}\\\\y-${qp(A.y)}\\\\z-${qp(A.z)}\\end{pmatrix}`), t(".")], "composantes de AD"),
      li([t("On calcule les composantes de "), l("\\overrightarrow{BC}"), t(".")], "méthode"),
    ],
    fausse: li([l(`\\overrightarrow{BC}\\begin{pmatrix}${difL(B.x, C.x)}\\\\${difL(B.y, C.y)}\\\\${difL(B.z, C.z)}\\end{pmatrix}=${vecColL("BC", bcCopie).replace("\\overrightarrow{BC}", "")}`)], "composantes de BC"),
    apres: [
      li([l(`x-${qp(A.x)}=${nbL(bcCopie.x)},\\ y-${qp(A.y)}=${nbL(bcCopie.y)},\\ z-${qp(A.z)}=${nbL(bcCopie.z)}`)], "égalité des composantes"),
      li([t("Donc "), l(pointL("D", Dc)), t(".")], "coordonnées de D"),
    ],
    regleCours: regle,
    aideCorrection: { texte: [t("Pour "), l("\\overrightarrow{BC}"), t(", l'origine est "), l("B"), t(" et l'extrémité "), l("C"), t(" : calcule "), l("x_C-x_B"), t(", puis de même pour "), l("y"), t(" et "), l("z"), t(".")] },
    correction: {
      genre: "champs",
      consigne: [t("calcule les coordonnées du point "), l("D"), t(".")],
      champs: champsD,
      enLigne: true,
      diagnostiquer: (v) => statutsTriplet(v, D),
      piege: (v) => piegeTriplet(v, D, [{ valeur: Dc, message: "Ce sont les coordonnées de la copie : les composantes de BC se calculent « extrémité − origine », C − B." }]),
      messageIllisible: ILLISIBLE.coordonnee,
      reponse: [l(pointL("D", D))],
    },
    corrigeA: { utilise: [t("Ligne refaite, « extrémité moins origine » :")], lignes: [ligne(`\\overrightarrow{BC}\\begin{pmatrix}${difL(C.x, B.x)}\\\\${difL(C.y, B.y)}\\\\${difL(C.z, B.z)}\\end{pmatrix}=\\begin{pmatrix}${nbL(bcJuste.x)}\\\\${nbL(bcJuste.y)}\\\\${nbL(bcJuste.z)}\\end{pmatrix}`, "et non B − C comme dans la copie")] },
    corrigeB: { utilise: regle.texte },
    corrigeC: {
      utilise: [t("On reprend :")],
      lignes: [ligne(`x=${nbL(A.x)}+${qp(bcJuste.x)}=${nbL(D.x)},\\ y=${nbL(A.y)}+${qp(bcJuste.y)}=${nbL(D.y)},\\ z=${nbL(A.z)}+${qp(bcJuste.z)}=${nbL(D.z)}`), ligne(pointL("D", D))],
    },
    verificationC: { utilise: [t("Vérification : les diagonales "), l("[AC]"), t(" et "), l("[BD]"), t(" ont le même milieu "), l(`\\left(${nbL((A.x + C.x) / 2)}\\,;${nbL((A.y + C.y) / 2)}\\,;${nbL((A.z + C.z) / 2)}\\right)`), t(".")] },
    piegeC: [t("Calculer « origine − extrémité » : on obtient le vecteur opposé, et le point "), l("D"), t(" est mal placé.")],
  };
}

function coteOubliee(e: E): ScenarioDetective {
  const A = P3(e.d, "a");
  const u = v3(e.d.dx!, e.d.dy!, e.d.dz!);
  const B = plus(A, u);
  const juste = n2(u);
  const copie = u.x * u.x + u.y * u.y;
  const regle = { texte: [t("Distance (cours, point 6) : dans un repère orthonormé de l'espace, "), l("|AB|^2=(x_B-x_A)^2+(y_B-y_A)^2+(z_B-z_A)^2"), t(" : Pythagore, deux fois, avec les trois composantes.")] };
  const nom = "|AB|";
  return {
    enonce: [t("Exercice : dans un repère orthonormé de l'espace, calcule la distance entre "), l(pointL("A", A)), t(" et "), l(pointL("B", B)), t(".")],
    avant: [
      li([l(vecColL("AB", u))], "composantes de AB"),
      li([t("La distance "), l("|AB|"), t(" est la norme de "), l("\\overrightarrow{AB}"), t(".")], "distance et norme"),
      li([t("Le repère est orthonormé : on peut utiliser Pythagore.")], "repère orthonormé"),
    ],
    fausse: li([l(`|AB|^2=${qp(u.x)}^2+${qp(u.y)}^2=${nbL(copie)}`)], "carré de la distance"),
    apres: [li([l(`|AB|=${racineL(copie)}`)], "racine carrée")],
    regleCours: regle,
    aideCorrection: { texte: [t("Ajoute le carré de la troisième composante de "), l("\\overrightarrow{AB}"), t(", puis prends la racine carrée.")] },
    correction: {
      genre: "champs",
      consigne: [t("calcule la distance "), l("|AB|"), t(" (valeur exacte).")],
      champs: [{ label: "|AB|", labelLatex: `${nom}=`, placeholder: EX_EXACT }],
      diagnostiquer: (v) => {
        const x = lireNombreV(v[0] ?? "");
        return [x === null ? "parse_error" : st(proche(x, Math.sqrt(juste)))];
      },
      approchee: (v) => (estApproche(v[0] ?? "", Math.sqrt(juste)) ? `C'est une valeur approchée : on demande la valeur exacte (par exemple 3√7 ou 3sqrt(7)).${FIN}` : null),
      piege: (v) => {
        const x = lireNombreV(v[0] ?? "");
        if (x !== null && proche(x, Math.sqrt(copie))) return [t("C'est la distance de la copie : la troisième composante (la cote) a été oubliée.")];
        if (x !== null && proche(x, juste)) return [t("C'est le carré de la distance : prends encore la racine carrée.")];
        return null;
      },
      messageIllisible: ILLISIBLE.exact,
      reponse: [l(`|AB|=${racineL(juste)}`)],
    },
    corrigeA: { utilise: [t("Ligne refaite, avec la cote :")], lignes: [ligne(`|AB|^2=${qp(u.x)}^2+${qp(u.y)}^2+${qp(u.z)}^2=${nbL(juste)}`, `et non ${copie} comme dans la copie`)] },
    corrigeB: { utilise: regle.texte },
    corrigeC: { utilise: [t("On prend la racine carrée :")], lignes: [ligne(`|AB|=\\sqrt{${nbL(juste)}}=${racineL(juste)}`)] },
    piegeC: [t("Utiliser la formule du plan dans l'espace : la cote compte aussi.")],
  };
}

function colineariteDeux(e: E): ScenarioDetective {
  const A = P3(e.d, "a");
  const u = v3(e.d.ux!, e.d.uy!, e.d.uz!);
  const k = e.d.k!;
  const w = v3(k * u.x, k * u.y, k * u.z + e.d.delta!);
  const B = plus(A, u);
  const C = plus(A, w);
  const regle = { texte: [t("Colinéarité (cours, point 7) : "), l("A"), t(", "), l("B"), t(", "), l("C"), t(" sont alignés si et seulement si "), l("\\overrightarrow{AC}=k\\cdot\\overrightarrow{AB}"), t(", avec le même "), l("k"), t(" pour les trois composantes. Dans l'espace, deux composantes ne prouvent rien.")] };
  return {
    enonce: [t("Exercice : les points "), l(pointL("A", A)), t(", "), l(pointL("B", B)), t(" et "), l(pointL("C", C)), t(" sont-ils alignés ?")],
    avant: [
      li([l(vecColL("AB", u))], "composantes de AB"),
      li([l(vecColL("AC", w))], "composantes de AC"),
      li([l("A"), t(", "), l("B"), t(", "), l("C"), t(" sont alignés si "), l("\\overrightarrow{AC}=k\\cdot\\overrightarrow{AB}"), t(".")], "critère d'alignement"),
    ],
    fausse: li([l(`\\dfrac{${nbL(w.x)}}{${nbL(u.x)}}=\\dfrac{${nbL(w.y)}}{${nbL(u.y)}}=${nbL(k)}`), t(" : donc "), l(`\\overrightarrow{AC}=${nbL(k)}\\,\\overrightarrow{AB}`), t(".")], "recherche de k"),
    apres: [li([l("A"), t(", "), l("B"), t(" et "), l("C"), t(" sont alignés.")], "conclusion")],
    regleCours: regle,
    aideCorrection: { texte: [t("Calcule aussi le rapport des troisièmes composantes : est-il égal aux deux autres ?")] },
    correction: {
      genre: "choix",
      consigne: [t("quelle conclusion faut-il écrire ?")],
      options: [
        [l("A"), t(", "), l("B"), t(" et "), l("C"), t(" ne sont pas alignés : "), l(`${nbL(k)}\\cdot ${qp(u.z)}=${nbL(k * u.z)}\\neq ${nbL(w.z)}`), t(", la troisième composante ne suit pas le même "), l("k"), t(".")],
        [l("A"), t(", "), l("B"), t(" et "), l("C"), t(" sont alignés : "), l(`\\overrightarrow{AC}=${nbL(k)}\\,\\overrightarrow{AB}`), t(".")],
        [l("A"), t(", "), l("B"), t(" et "), l("C"), t(" sont alignés : deux composantes proportionnelles suffisent.")],
        [t("On ne peut pas savoir sans dessiner les points.")],
      ],
      explication: `La troisième composante donne ${w.z} ≠ ${k * u.z} : il n'existe pas de k commun, les points ne sont pas alignés.`.replace(/-/g, "−"),
    },
    corrigeA: { utilise: [t("La ligne doit vérifier les trois composantes :")], lignes: [ligne(`${nbL(k)}\\cdot ${qp(u.z)}=${nbL(k * u.z)}\\neq ${nbL(w.z)}`, "troisième composante : pas le même rapport, contrairement à la copie")] },
    corrigeB: { utilise: regle.texte },
    corrigeC: { utilise: [t("Il n'existe aucun réel "), l("k"), t(" tel que "), l("\\overrightarrow{AC}=k\\cdot\\overrightarrow{AB}"), t(" :")], lignes: [ligne("A,\\ B,\\ C\\ \\text{ne sont pas alignés}")] },
    piegeC: [t("S'arrêter à deux composantes : dans l'espace, la troisième peut tout changer.")],
  };
}

function coplanariteTroisieme(e: E): ScenarioDetective {
  const d = e.d;
  const A = P3(d, "a");
  const u = v3(d.ux!, d.uy!, d.uz!);
  const w = v3(d.vx!, d.vy!, d.vz!);
  const r = d.r!;
  const s = d.s!;
  const ad = plus(plus(fois(u, r), fois(w, s)), v3(0, 0, d.delta!));
  const B = plus(A, u);
  const C = plus(A, w);
  const D = plus(A, ad);
  const eq = (i: number) => {
    const [cu, cw] = [comps(u)[i]!, comps(w)[i]!];
    const droite = cu === 0 && cw === 0 ? "0" : cu === 0 ? termeL(cw, "s", true) : `${termeL(cu, "r", true)}${cw === 0 ? "" : termeL(cw, "s", false)}`;
    return `${nbL(comps(ad)[i]!)}=${droite}`;
  };
  const z3 = r * u.z + s * w.z;
  const regle = { texte: [t("Coplanarité (cours, point 8) : "), l("A"), t(", "), l("B"), t(", "), l("C"), t(" (non alignés) et "), l("D"), t(" sont coplanaires si et seulement si il existe "), l("r"), t(" et "), l("s"), t(" tels que "), l("\\overrightarrow{AD}=r\\overrightarrow{AB}+s\\overrightarrow{AC}"), t(". Trois équations, deux inconnues : les valeurs trouvées doivent vérifier la troisième.")] };
  return {
    enonce: [t("Exercice : les points "), l(pointL("A", A)), t(", "), l(pointL("B", B)), t(", "), l(pointL("C", C)), t(" et "), l(pointL("D", D)), t(" sont-ils coplanaires ?")],
    avant: [
      li([l(vecColL("AB", u)), t(", "), l(vecColL("AC", w)), t(", "), l(vecColL("AD", ad))], "composantes"),
      li([t("On cherche "), l("r"), t(" et "), l("s"), t(" tels que "), l("\\overrightarrow{AD}=r\\overrightarrow{AB}+s\\overrightarrow{AC}"), t(".")], "critère de coplanarité"),
      li([l(`\\begin{cases}${eq(0)}\\\\${eq(1)}\\\\${eq(2)}\\end{cases}`)], "système"),
    ],
    fausse: li([t("Les deux premières équations donnent "), l(`r=${nbL(r)}`), t(" et "), l(`s=${nbL(s)}`), t(" : donc "), l(`\\overrightarrow{AD}=${termeL(r, "\\overrightarrow{AB}", true)}${termeL(s, "\\overrightarrow{AC}", false)}`), t(".")], "résolution du système"),
    apres: [li([t("Les points "), l("A"), t(", "), l("B"), t(", "), l("C"), t(" et "), l("D"), t(" sont coplanaires.")], "conclusion")],
    regleCours: regle,
    aideCorrection: { texte: [t("Remplace "), l("r"), t(" et "), l("s"), t(" dans la troisième équation : est-elle vraie ?")] },
    correction: {
      genre: "choix",
      consigne: [t("quelle conclusion faut-il écrire ?")],
      options: [
        [t("Les points ne sont pas coplanaires : avec "), l(`r=${nbL(r)}`), t(" et "), l(`s=${nbL(s)}`), t(", la troisième équation donne "), l(`${nbL(z3)}\\neq ${nbL(ad.z)}`), t(".")],
        [t("Les points sont coplanaires : "), l("r"), t(" et "), l("s"), t(" existent.")],
        [t("Les points sont coplanaires : quatre points de l'espace le sont toujours.")],
        [t("Les points sont alignés.")],
      ],
      explication: `Avec r = ${r} et s = ${s}, la troisième équation donne ${z3} au lieu de ${ad.z} : le système n'a pas de solution, les points ne sont pas coplanaires.`.replace(/-/g, "−"),
    },
    corrigeA: { utilise: [t("La ligne doit vérifier la troisième équation :")], lignes: [ligne(`${nbL(u.z)}\\cdot ${qp(r)}+${qp(w.z)}\\cdot ${qp(s)}=${nbL(z3)}\\neq ${nbL(ad.z)}`, "troisième équation fausse, contrairement à la copie")] },
    corrigeB: { utilise: regle.texte },
    corrigeC: { utilise: [t("Le système n'a pas de solution :")], lignes: [ligne("A,\\ B,\\ C,\\ D\\ \\text{ne sont pas coplanaires}")] },
    piegeC: [t("Oublier la troisième équation : deux équations ont presque toujours une solution, c'est la troisième qui décide.")],
  };
}

function travailSinus(e: E): ScenarioDetective {
  const { F, dist, theta } = e.d as { F: number; dist: number; theta: number };
  const W = F * dist * cosd(theta);
  const Wc = F * dist * sind(theta);
  const regle = { texte: [t("Travail d'une force (cours, point 9) : "), l("W=F\\cdot d\\cdot\\cos\\theta"), t(", en joules ; seule la composante "), l("F\\cos\\theta"), t(" le long du déplacement travaille. "), l("W<0"), t(" (travail résistant) si "), l("\\theta>90^\\circ"), t(".")] };
  return {
    enonce: [t("Exercice : une force constante "), l("\\vec{F}"), t(" de "), l(`${F}`), t(" N fait un angle de "), l(`${theta}^\\circ`), t(" avec un déplacement rectiligne de "), l(`${dist}`), t(" m. Calcule le travail de "), l("\\vec{F}"), t(" (arrondi au joule).")],
    avant: [
      li([l(`F=${F}`), t(" N, "), l(`d=${dist}`), t(" m et "), l(`\\theta=${theta}^\\circ`), t(" (angle entre "), l("\\vec{F}"), t(" et le déplacement).")], "lecture des données"),
      li([t("La force est constante et le déplacement rectiligne.")], "conditions"),
      li([t("On calcule le travail de "), l("\\vec{F}"), t(" pendant ce déplacement.")], "méthode"),
    ],
    fausse: li([l(`W=F\\cdot d\\cdot\\sin\\theta=${F}\\cdot ${dist}\\cdot\\sin ${theta}^\\circ\\approx ${decL(Wc, 0)}`), t(" J.")], "formule du travail"),
    apres: [li([t("Le travail est positif : il est moteur.")], "nature du travail")],
    regleCours: regle,
    aideCorrection: { texte: [t("Projette la force sur la direction du déplacement : la composante efficace vaut "), l("F\\cos\\theta"), t(".")] },
    correction: correctionArrondie({
      nom: "W",
      labelLatex: "W=",
      unite: "J",
      consigne: [t("calcule le travail "), l("W"), t(" de la force, arrondi au joule.")],
      juste: W,
      dec: 0,
      copie: Wc,
      piegeCopie: [t("C'est le travail de la copie : il utilise le sinus de l'angle au lieu du cosinus.")],
      autres: (x) => (Math.abs(x + W) <= 0.5 && Math.abs(W) > 1 ? [t("Vérifie le signe : avec un angle de "), l(`${theta}^\\circ`), t(", le cosinus est "), t(theta > 90 ? "négatif." : "positif.")] : null),
      message: `Nombre non reconnu : écris un nombre de joules, par exemple 315 ou −1250.${FIN}`,
      unites: ["J", "joules?"],
    }),
    corrigeA: { utilise: [t("Ligne refaite :")], lignes: [ligne(`W=F\\cdot d\\cdot\\cos\\theta=${F}\\cdot ${dist}\\cdot\\cos ${theta}^\\circ\\approx ${decL(W, 0)}`, "et non sin θ comme dans la copie")] },
    corrigeB: { utilise: regle.texte },
    corrigeC: { utilise: [t("Conclusion :")], lignes: [ligne(`W\\approx ${decL(W, 0)}\\ \\text{J}`, W < 0 ? "travail résistant (θ > 90°)" : "travail moteur (θ < 90°)")] },
    piegeC: [t("Confondre sinus et cosinus : la composante qui travaille est celle qui est le long du déplacement.")],
  };
}

function angleSupplementaire(e: E): ScenarioDetective {
  const A = P3(e.d, "a");
  const B = P3(e.d, "b");
  const C = P3(e.d, "c");
  const ab = moins(B, A);
  const ba = moins(A, B);
  const bc = moins(C, B);
  const juste = deg(Math.acos(scal(ba, bc) / Math.sqrt(n2(ba) * n2(bc))));
  const copie = 180 - juste;
  const ps = scal(ab, bc);
  const regle = { texte: [t("Angle entre deux vecteurs (cours, point 14) : "), l("\\cos\\theta=\\dfrac{\\vec{u}\\cdot\\vec{v}}{\\|\\vec{u}\\|\\cdot\\|\\vec{v}\\|}"), t(". L'angle en "), l("B"), t(" du triangle est celui de "), l("\\overrightarrow{BA}"), t(" et "), l("\\overrightarrow{BC}"), t(", deux vecteurs qui partent de "), l("B"), t(".")] };
  return {
    enonce: [t("Exercice : on donne "), l(pointL("A", A)), t(", "), l(pointL("B", B)), t(" et "), l(pointL("C", C)), t(". Calcule l'angle "), l("\\widehat{B}"), t(" du triangle "), l("ABC"), t(", au dixième de degré.")],
    avant: [
      li([l("\\cos\\theta=\\dfrac{\\vec{u}\\cdot\\vec{v}}{\\|\\vec{u}\\|\\cdot\\|\\vec{v}\\|}"), t(" pour deux vecteurs non nuls.")], "formule de l'angle"),
      li([l(vecColL("AB", ab))], "composantes de AB"),
      li([l(vecColL("BC", bc))], "composantes de BC"),
    ],
    fausse: li([l("\\widehat{B}"), t(" est l'angle entre "), l("\\overrightarrow{AB}"), t(" et "), l("\\overrightarrow{BC}"), t(".")], "choix des vecteurs"),
    apres: [
      li([l(`\\overrightarrow{AB}\\cdot\\overrightarrow{BC}=${nbL(ps)}`), t(", "), l(`\\|\\overrightarrow{AB}\\|=${racineL(n2(ab))}`), t(", "), l(`\\|\\overrightarrow{BC}\\|=${racineL(n2(bc))}`), t(".")], "produit scalaire et normes"),
      li([l(`\\cos\\widehat{B}=\\dfrac{${nbL(ps)}}{${racineL(n2(ab))}\\cdot ${racineL(n2(bc))}}`), t(", donc "), l(`\\widehat{B}\\approx ${decL(copie, 1)}^\\circ`), t(".")], "angle à la calculatrice"),
    ],
    regleCours: regle,
    aideCorrection: { texte: [t("Utilise "), l("\\overrightarrow{BA}"), t(" (et non "), l("\\overrightarrow{AB}"), t(") : ses composantes sont les opposées de celles de "), l("\\overrightarrow{AB}"), t(".")] },
    correction: correctionArrondie({
      nom: "angle B",
      labelLatex: "\\widehat{B}=",
      unite: "°",
      consigne: [t("calcule l'angle "), l("\\widehat{B}"), t(" en degrés, au dixième.")],
      juste,
      dec: 1,
      copie,
      piegeCopie: [t("C'est l'angle de la copie : avec "), l("\\overrightarrow{AB}"), t(", on obtient "), l("180^\\circ-\\widehat{B}"), t(".")],
      message: `Nombre non reconnu : écris un angle en degrés, par exemple 135 ou 47,5 (le symbole ° est facultatif).${FIN}`,
      unites: ["degrés?"],
    }),
    corrigeA: { utilise: [t("Ligne refaite : "), l("\\widehat{B}"), t(" est l'angle entre "), l(vecColL("BA", ba)), t(" et "), l("\\overrightarrow{BC}"), t(", et non "), l("\\overrightarrow{AB}"), t(" comme dans la copie.")] },
    corrigeB: { utilise: regle.texte },
    corrigeC: {
      utilise: [t("On reprend :")],
      lignes: [ligne(`\\overrightarrow{BA}\\cdot\\overrightarrow{BC}=${nbL(scal(ba, bc))}`), ligne(`\\cos\\widehat{B}=\\dfrac{${nbL(scal(ba, bc))}}{${racineL(n2(ba))}\\cdot ${racineL(n2(bc))}}`), ligne(`\\widehat{B}\\approx ${decL(juste, 1)}^\\circ`)],
    },
    verificationC: { utilise: [l(`${decL(juste, 1)}^\\circ+${decL(copie, 1)}^\\circ=180^\\circ`), t(" : la copie avait trouvé le supplémentaire.")] },
    piegeC: [t("Prendre un vecteur qui arrive en "), l("B"), t(" au lieu d'un vecteur qui en part : l'angle obtenu est le supplémentaire.")],
  };
}

function orthoParColinearite(e: E): ScenarioDetective {
  const { b1, b2, b3, t: k } = e.d as Record<string, number>;
  const a1 = k! * b1!;
  const a3 = k! * b3!;
  const mCopie = k! * b2!;
  const num = -(a1 * b1! + a3 * b3!);
  const mJuste = num / b2!;
  const fracL = (n: number, d: number) => {
    const g = Math.abs(gcd(n, d));
    let [p, q] = [n / g, d / g];
    if (q < 0) [p, q] = [-p, -q];
    return q === 1 ? `${p}` : `${p < 0 ? "-" : ""}\\dfrac{${Math.abs(p)}}{${q}}`;
  };
  const uL = `\\vec{u}\\begin{pmatrix}${nbL(a1)}\\\\m\\\\${nbL(a3)}\\end{pmatrix}`;
  const vL = `\\vec{v}\\begin{pmatrix}${nbL(b1!)}\\\\${nbL(b2!)}\\\\${nbL(b3!)}\\end{pmatrix}`;
  const regle = { texte: [t("Vecteurs orthogonaux (cours, point 15) : "), l("\\vec{u}\\perp\\vec{v}\\iff x_ux_v+y_uy_v+z_uz_v=0"), t(". La colinéarité (un même "), l("k"), t(" pour les trois composantes) est un tout autre test.")] };
  return {
    enonce: [t("Exercice : dans un repère orthonormé, pour quelle valeur de "), l("m"), t(" les vecteurs "), l(uL), t(" et "), l(vL), t(" sont-ils orthogonaux ?")],
    avant: [
      li([t("On cherche "), l("m"), t(" tel que "), l("\\vec{u}\\perp\\vec{v}"), t(".")], "but"),
      li([l(`${nbL(a1)}=${nbL(k!)}\\cdot ${qp(b1!)}`), t(" et "), l(`${nbL(a3)}=${nbL(k!)}\\cdot ${qp(b3!)}`), t(".")], "lecture des composantes"),
      li([t("Il reste à trouver "), l("m"), t(".")], "inconnue"),
    ],
    fausse: li([l(`\\vec{u}\\perp\\vec{v}\\iff\\vec{u}=${nbL(k!)}\\,\\vec{v}`), t(", donc "), l(`m=${nbL(k!)}\\cdot ${qp(b2!)}=${nbL(mCopie)}`), t(".")], "condition sur m"),
    apres: [li([t("Pour "), l(`m=${nbL(mCopie)}`), t(", les vecteurs "), l("\\vec{u}"), t(" et "), l("\\vec{v}"), t(" sont orthogonaux.")], "conclusion")],
    regleCours: regle,
    aideCorrection: { texte: [t("Écris le produit scalaire "), l("\\vec{u}\\cdot\\vec{v}"), t(" en fonction de "), l("m"), t(", puis résous "), l("\\vec{u}\\cdot\\vec{v}=0"), t(".")] },
    correction: {
      genre: "champs",
      consigne: [t("donne la valeur de "), l("m"), t(" (valeur exacte).")],
      champs: [{ label: "m", labelLatex: "m=", placeholder: EX_NOMBRE }],
      diagnostiquer: (v) => {
        const x = lireNombreV(v[0] ?? "");
        return [x === null ? "parse_error" : st(proche(x, mJuste))];
      },
      approchee: (v) => (estApproche(v[0] ?? "", mJuste) ? `C'est une valeur approchée : on demande la valeur exacte (une fraction comme 7/3 si besoin).${FIN}` : null),
      piege: (v) => {
        const x = lireNombreV(v[0] ?? "");
        if (x !== null && proche(x, mCopie)) return [t("C'est la valeur de la copie : pour elle, "), l("\\vec{u}"), t(" et "), l("\\vec{v}"), t(" sont colinéaires, pas orthogonaux.")];
        if (x !== null && proche(x, -mJuste)) return [t("Vérifie le signe en isolant "), l("m"), t(".")];
        return null;
      },
      messageIllisible: ILLISIBLE.nombre,
      reponse: [l(`m=${fracL(num, b2!)}`)],
    },
    corrigeA: { utilise: [t("Ligne refaite, avec le produit scalaire :")], lignes: [ligne(`\\vec{u}\\cdot\\vec{v}=${nbL(a1)}\\cdot ${qp(b1!)}+m\\cdot ${qp(b2!)}+${qp(a3)}\\cdot ${qp(b3!)}=0`, "et non u = k·v comme dans la copie")] },
    corrigeB: { utilise: regle.texte },
    corrigeC: { utilise: [t("On résout :")], lignes: [ligne(`${nbL(-num)}${b2 === 1 ? "+" : b2 === -1 ? "-" : b2! < 0 ? nbL(b2!) : "+" + nbL(b2!)}m=0`), ligne(`m=${fracL(num, b2!)}`)] },
    verificationC: { utilise: [t("Pour "), l(`m=${nbL(mCopie)}`), t(", "), l(`\\vec{u}\\cdot\\vec{v}=${nbL(a1 * b1! + mCopie * b2! + a3 * b3!)}\\neq 0`), t(" : les vecteurs de la copie ne sont pas orthogonaux.")] },
    piegeC: [t("Confondre « colinéaires » et « orthogonaux » : pour l'orthogonalité, on calcule un produit scalaire nul.")],
  };
}
const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) || 1 : gcd(b, a % b));

function alKashiSigne(e: E): ScenarioDetective {
  const { b, c, A } = e.d as Record<string, number>;
  const a2 = b! * b! + c! * c! - 2 * b! * c! * cosd(A!);
  const a2c = b! * b! + c! * c! + 2 * b! * c! * cosd(A!);
  const a = Math.sqrt(a2);
  const ac = Math.sqrt(a2c);
  const regle = { texte: [t("Théorème d'Al Kashi (cours, point 16) : "), l("a^2=b^2+c^2-2bc\\cos\\widehat{A}"), t(", obtenu en élevant au carré scalaire "), l("\\overrightarrow{BC}=\\overrightarrow{AC}-\\overrightarrow{AB}"), t(". Si "), l("\\widehat{A}=90^\\circ"), t(", on retrouve Pythagore.")] };
  return {
    enonce: [t("Exercice : dans le triangle "), l("ABC"), t(", "), l(`b=|AC|=${b}`), t(" cm, "), l(`c=|AB|=${c}`), t(" cm et "), l(`\\widehat{A}=${A}^\\circ`), t(". Calcule "), l("a=|BC|"), t(", au dixième.")],
    avant: [
      li([l("a=|BC|"), t(" est le côté opposé à l'angle "), l("\\widehat{A}"), t(".")], "lecture de la figure"),
      li([l(`b=${b}`), t(", "), l(`c=${c}`), t(" et "), l(`\\widehat{A}=${A}^\\circ`), t(".")], "données"),
      li([t("On connaît deux côtés et l'angle qu'ils forment : on utilise Al Kashi.")], "choix du théorème"),
    ],
    fausse: li([l(`a^2=b^2+c^2+2bc\\cos\\widehat{A}=${b}^2+${c}^2+2\\cdot ${b}\\cdot ${c}\\cdot\\cos ${A}^\\circ\\approx ${decL(a2c, 2)}`)], "théorème d'Al Kashi"),
    apres: [li([l(`a\\approx\\sqrt{${decL(a2c, 2)}}\\approx ${decL(ac, 1)}`), t(" cm.")], "racine carrée")],
    regleCours: regle,
    aideCorrection: { texte: [t("Vérifie la formule avec "), l("\\widehat{A}=90^\\circ"), t(" : tu dois retrouver Pythagore. Avec un angle "), t(A! < 90 ? "aigu" : "obtus"), t(", "), l("a"), t(" est "), t(A! < 90 ? "plus petit" : "plus grand"), t(" que pour un angle droit.")] },
    correction: correctionArrondie({
      nom: "a",
      labelLatex: "a=",
      unite: "cm",
      consigne: [t("calcule "), l("a=|BC|"), t(", en cm, au dixième.")],
      juste: a,
      dec: 1,
      copie: ac,
      piegeCopie: [t("C'est la longueur de la copie : le signe devant "), l("2bc\\cos\\widehat{A}"), t(" est « − ».")],
      message: `Nombre non reconnu : écris une longueur, par exemple 7,4 ou 12 (virgule ou point).${FIN}`,
      unites: ["cm"],
    }),
    corrigeA: { utilise: [t("Ligne refaite, avec le bon signe :")], lignes: [ligne(`a^2=${b}^2+${c}^2-2\\cdot ${b}\\cdot ${c}\\cdot\\cos ${A}^\\circ\\approx ${decL(a2, 2)}`, "et non « + » comme dans la copie")] },
    corrigeB: { utilise: regle.texte },
    corrigeC: { utilise: [t("On prend la racine carrée :")], lignes: [ligne(`a\\approx\\sqrt{${decL(a2, 2)}}\\approx ${decL(a, 1)}\\ \\text{cm}`)] },
    piegeC: [t("Changer le signe de la formule : avec "), l("\\widehat{A}<90^\\circ"), t(", "), l("a^2"), t(" doit être plus petit que "), l("b^2+c^2"), t(".")],
  };
}

export function scenario(e: E): ScenarioDetective {
  switch (e.variante) {
    case "ordreAB":
      return ordreAB(e);
    case "coteOubliee":
      return coteOubliee(e);
    case "colineariteDeux":
      return colineariteDeux(e);
    case "coplanariteTroisieme":
      return coplanariteTroisieme(e);
    case "travailSinus":
      return travailSinus(e);
    case "angleSupplementaire":
      return angleSupplementaire(e);
    case "orthoParColinearite":
      return orthoParColinearite(e);
    case "alKashiSigne":
      return alKashiSigne(e);
  }
}

