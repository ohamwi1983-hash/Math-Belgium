import { ligne } from "../../../export/corrigeTableau";
import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import type { ScenarioDetective } from "../../../5e-6h/generateurs56/communDetective56";
import { fragsMini } from "../../../5e-6h/generateurs56/communDetective56";
import type { V3 } from "../../../5e-6h/generateurs56/communVectorielle";
import { champsTriplet, EX_EXACT, EX_NOMBRE, estApproche, ILLISIBLE, lireNombreV, nbL, piegeTriplet, pointL, proche, qp, racineL, statutsTriplet, v3, vecColL } from "../../../5e-6h/generateurs56/communVectorielle";
import { FIN } from "../../../5e-6h/generateurs56/communDetective56/saisie";
import type { ExerciceDV, VarianteDV } from "./index";
import { COURS_COLINEAIRES_64, COURS_COMPOSANTES_64, COURS_COPLANAIRES_64, COURS_DISTANCE_NORME_64, COURS_ORTHOGONAUX_64 } from "../../commun64/coursPointsVecteurs64";

/**
 * Modèle de `64gen41` « Détective d'erreurs : calcul vectoriel dans l'espace » (copie de celui de `56gen180`, cinq types
 * d'erreur sur huit) : pour chaque type d'erreur, l'exercice, la copie de l'élève fictif (cohérente avec SON erreur), les
 * aides, la correction et le corrigé. Une seule source pour l'écran, le papier et le corrigé. Renvois au cours par NOTION
 * (`commun64/coursPointsVecteurs64.ts`) ; jamais « produit scalaire » (le manuel 4h écrit x_u x_v + y_u y_v + z_u z_v).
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
  orthoParColinearite: ["ocCalcul", "ocNul", "ocNorme"],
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
  orthoParColinearite: "L'élève a écrit une condition de colinéarité : deux vecteurs sont orthogonaux quand $x_ux_v+y_uy_v+z_uz_v=0$.",
  ocCalcul: "Le rapport entre les composantes est mal calculé.",
  ocNul: "Deux vecteurs orthogonaux ont toujours une composante nulle.",
  ocNorme: "Deux vecteurs orthogonaux ont la même norme.",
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
const difL = (b: number, a: number) => `${nbL(b)}-${qp(a)}`;
const comps = (u: V3) => [u.x, u.y, u.z];
/** Terme « k·lettre » d'une somme : « r », « -r », « 2s », « +3s », « -s », « +0s » écrit « +0s ». */
function termeL(k: number, lettre: string, premier: boolean): string {
  const signe = k < 0 ? "-" : premier ? "" : "+";
  const a = Math.abs(k);
  return `${signe}${a === 1 ? "" : nbL(a)}${lettre}`;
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
  const regle = { texte: [t(`Composantes ${COURS_COMPOSANTES_64} : `), l("\\overrightarrow{AB}\\begin{pmatrix}x_B-x_A\\\\y_B-y_A\\\\z_B-z_A\\end{pmatrix}"), t(", « extrémité moins origine ». "), l("ABCD"), t(" est un parallélogramme si et seulement si "), l("\\overrightarrow{AD}=\\overrightarrow{BC}"), t(".")] };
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
  const regle = { texte: [t(`Distance ${COURS_DISTANCE_NORME_64} : dans un repère orthonormé de l'espace, `), l("|AB|^2=(x_B-x_A)^2+(y_B-y_A)^2+(z_B-z_A)^2"), t(" : Pythagore, deux fois, avec les trois composantes.")] };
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
  const regle = { texte: [t(`Colinéarité ${COURS_COLINEAIRES_64} : `), l("A"), t(", "), l("B"), t(", "), l("C"), t(" sont alignés si et seulement si "), l("\\overrightarrow{AC}=k\\cdot\\overrightarrow{AB}"), t(", avec le même "), l("k"), t(" pour les trois composantes. Dans l'espace, deux composantes ne prouvent rien.")] };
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
  const regle = { texte: [t(`Coplanarité ${COURS_COPLANAIRES_64} : `), l("A"), t(", "), l("B"), t(", "), l("C"), t(" (non alignés) et "), l("D"), t(" sont coplanaires si et seulement si il existe "), l("r"), t(" et "), l("s"), t(" tels que "), l("\\overrightarrow{AD}=r\\overrightarrow{AB}+s\\overrightarrow{AC}"), t(". Trois équations, deux inconnues : les valeurs trouvées doivent vérifier la troisième.")] };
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
  const regle = { texte: [t(`Vecteurs orthogonaux ${COURS_ORTHOGONAUX_64} : `), l("\\vec{u}\\perp\\vec{v}\\iff x_ux_v+y_uy_v+z_uz_v=0"), t(". La colinéarité (un même "), l("k"), t(" pour les trois composantes) est un tout autre test.")] };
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
    aideCorrection: { texte: [t("Écris "), l("x_ux_v+y_uy_v+z_uz_v"), t(" en fonction de "), l("m"), t(", puis résous l'équation "), l("x_ux_v+y_uy_v+z_uz_v=0"), t(".")] },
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
    corrigeA: { utilise: [t("Ligne refaite, avec le critère d'orthogonalité :")], lignes: [ligne(`x_ux_v+y_uy_v+z_uz_v=${nbL(a1)}\\cdot ${qp(b1!)}+m\\cdot ${qp(b2!)}+${qp(a3)}\\cdot ${qp(b3!)}=0`, "et non u = k·v comme dans la copie")] },
    corrigeB: { utilise: regle.texte },
    corrigeC: { utilise: [t("On résout :")], lignes: [ligne(`${nbL(-num)}${b2 === 1 ? "+" : b2 === -1 ? "-" : b2! < 0 ? nbL(b2!) : "+" + nbL(b2!)}m=0`), ligne(`m=${fracL(num, b2!)}`)] },
    verificationC: { utilise: [t("Pour "), l(`m=${nbL(mCopie)}`), t(", "), l(`x_ux_v+y_uy_v+z_uz_v=${nbL(a1 * b1! + mCopie * b2! + a3 * b3!)}\\neq 0`), t(" : les vecteurs de la copie ne sont pas orthogonaux.")] },
    piegeC: [t("Confondre « colinéaires » et « orthogonaux » : pour l'orthogonalité, la somme des produits des composantes doit être nulle.")],
  };
}
const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) || 1 : gcd(b, a % b));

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
    case "orthoParColinearite":
      return orthoParColinearite(e);
  }
}

