// Copie 6e (4h) de `5e-6h/generateurs56/sommeSolide/etapes.ts` (64gen29 ← 56gen134, chantier GÉNÉRATEURS A du chapitre 3 « Calcul vectoriel dans l'espace », 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { calcul, ligne, piege, resultat, utilise } from "../../../export/corrigeTableau";
import type { LigneCalcul } from "../../../export/genererFeuilleExercices";
import { P, sub } from "../../../5e-6h/generateurs56/communOrthogonalite";
import type { EtapeV } from "../../../5e-6h/generateurs56/communVectorielle/etapes";
import { egauxV, l, mul, t, vecL } from "../../../5e-6h/generateurs56/communVectorielle";
import type { ExerciceSS } from "./index";
import { partielleSS, resultatSS } from "./index";

/** Couche C de `64gen29` (copie de 56gen134 : écran « comparer » retiré, terme soustrait ajouté). */
type E = ExerciceSS;

const solide = (e: E) => (e.scene.cube ? "le cube ABCDEFGH" : "le parallélépipède rectangle ABCDEFGH");
const terme = (tm: [string, string]) => vecL(`${tm[0]}${tm[1]}`);
/** Expression des n premiers termes, « + » ou « − » selon leur signe. */
const sommeL = (e: E, n: number) => e.termes.slice(0, n).map((tm, i) => `${i === 0 ? "" : e.signes[i] < 0 ? "-" : "+"}${terme(tm)}`).join("");
/** Le terme i tel qu'il est écrit, signe compris (« -\overrightarrow{BF} »). */
const termeSigneL = (e: E, i: number) => `${e.signes[i] < 0 ? "-" : ""}${terme(e.termes[i])}`;
const vecteurDe = (e: E, noms: string[]) => sub(P(e.scene, noms[1]), P(e.scene, noms[0]));

export function donnees(e: E): Frag[] {
  return [t(`On considère ${solide(e)} (base ABCD ; E, F, G, H au-dessus de A, B, C, D) et le vecteur `), l(`\\vec{s}=${sommeL(e, 3)}`), t(".")];
}

export function consignePapier(_e: E): Frag[] {
  return [t("Écris "), l("\\vec{s}"), t(" comme un seul vecteur dont l'origine et l'extrémité sont des sommets du solide. Justifie chaque étape.")];
}

/** Lignes « on remplace » : chaque terme par le vecteur égal qui part de l'extrémité du précédent ; un terme soustrait
 * d'abord par son opposé (−XY = YX). */
function remplacements(e: E, n: number): LigneCalcul[] {
  const L: LigneCalcul[] = [];
  for (let i = 1; i < n; i++) {
    const [x, y] = e.termes[i];
    const a = e.chemin[i];
    const b = e.chemin[i + 1];
    if (e.signes[i] < 0) {
      // −XY = YX, puis YX = ab (si ce n'est pas déjà lui).
      if (y === a && x === b) L.push(ligne(`-${vecL(x + y)}=${vecL(a + b)}`, "le vecteur opposé : on échange l'origine et l'extrémité"));
      else L.push(ligne(`-${vecL(x + y)}=${vecL(y + x)}=${vecL(a + b)}`, `opposé : on échange l'origine et l'extrémité ; ${y}${x}${b}${a} est un parallélogramme (une face ou un plan diagonal du solide)`));
      continue;
    }
    if (x === a && y === b) continue;
    L.push(ligne(`${vecL(x + y)}=${vecL(a + b)}`, `${x}${y}${b}${a} est un parallélogramme (une face ou un plan diagonal du solide)`));
  }
  return L;
}

function etapeSomme(e: E, n: number, id: string): EtapeV {
  const debut = e.chemin[0];
  const fin = e.chemin[n];
  const cible = n === 3 ? resultatSS(e) : partielleSS(e);
  const expr = sommeL(e, n);
  const chaine = e.chemin.slice(0, n + 1);
  const chaineL = chaine.slice(0, -1).map((c, i) => vecL(c + chaine[i + 1])).join("+");
  const premierEcrit = e.termes[0][0];
  const dernierEcrit = e.termes[n - 1][1];
  const partielle = partielleSS(e);
  const premierRemplace = e.termes.slice(1, n).findIndex((tm, i) => e.signes[i + 1] < 0 || tm[0] !== e.chemin[i + 1]) + 1;
  const soustrait = e.signes.slice(0, n).some((x) => x < 0);
  const aide2: Frag[] =
    premierRemplace > 0
      ? e.signes[premierRemplace] < 0
        ? e.termes[premierRemplace][1] === e.chemin[premierRemplace]
          ? [t("Remplace "), l(termeSigneL(e, premierRemplace)), t(" par le vecteur opposé "), l(vecL(e.termes[premierRemplace][1] + e.termes[premierRemplace][0])), t(" : il part déjà de "), l(e.chemin[premierRemplace]), t(", l'extrémité du vecteur qui le précède.")]
          : [t("Remplace "), l(termeSigneL(e, premierRemplace)), t(" par le vecteur opposé "), l(vecL(e.termes[premierRemplace][1] + e.termes[premierRemplace][0])), t(", puis par le vecteur égal qui part de "), l(e.chemin[premierRemplace]), t(" (l'extrémité du vecteur qui le précède).")]
        : [t("Remplace "), l(terme(e.termes[premierRemplace])), t(" par le vecteur égal qui part de "), l(e.chemin[premierRemplace]), t(" (l'extrémité du vecteur qui le précède).")]
      : [t("Chaque vecteur part déjà de l'extrémité du précédent : applique la relation de Chasles.")];
  return {
    id,
    libelle: n === 3 ? (soustrait ? "Les trois termes" : "La somme des trois vecteurs") : soustrait ? "Les deux premiers termes" : "La somme des deux premiers",
    consigne: [t("Écris "), l(expr), t(" comme un seul vecteur : désigne son origine, puis son extrémité, parmi les sommets du solide.")],
    saisie: {
      type: "designation",
      nature: "vecteur",
      label: n === 3 ? "Vecteur s" : soustrait ? "Résultat des deux premiers termes" : "Somme des deux premiers vecteurs",
      labelLatex: n === 3 ? "\\vec{s}=" : `${expr}=`,
      figure: e.touchable,
      exemple: e.exemple,
      juste: (noms) => egauxV(vecteurDe(e, noms), cible),
      cible: (noms) => {
        const d = vecteurDe(e, noms);
        if (egauxV(d, mul(cible, -1))) return "C'est le vecteur opposé : touche d'abord l'origine, puis l'extrémité.";
        if (n === 3 && egauxV(d, partielle)) return soustrait ? "C'est le résultat des deux premiers termes : tiens compte encore du troisième." : "C'est la somme des deux premiers vecteurs : ajoute encore le troisième.";
        // Terme soustrait traité comme un terme ajouté.
        const sansSigne = e.termes.slice(0, n).reduce((acc, tm) => ({ x: acc.x + vecteurDe(e, tm).x, y: acc.y + vecteurDe(e, tm).y, z: acc.z + vecteurDe(e, tm).z }), { x: 0, y: 0, z: 0 });
        if (soustrait && egauxV(d, sansSigne)) return "Tu as ajouté le vecteur qui est soustrait : soustraire un vecteur, c'est ajouter son opposé (−XY = YX).";
        if (noms[0] === premierEcrit && noms[1] === dernierEcrit) return "On ne relie la première et la dernière lettre que si chaque vecteur part de l'extrémité du précédent : remplace d'abord les vecteurs par des vecteurs égaux.";
        return null;
      },
    },
    aide1: soustrait
      ? { texte: [t("Soustraire un vecteur, c'est ajouter son opposé ("), l("-\\overrightarrow{XY}=\\overrightarrow{YX}"), t("). Remplace ensuite chaque vecteur par un vecteur égal (même direction, même sens, même longueur) qui part de l'extrémité du vecteur précédent, puis applique la relation de Chasles :")], latex: "\\overrightarrow{AB}+\\overrightarrow{BC}=\\overrightarrow{AC}" }
      : { texte: [t("Remplace chaque vecteur par un vecteur égal (même direction, même sens, même longueur) qui part de l'extrémité du vecteur précédent, puis applique la relation de Chasles :")], latex: "\\overrightarrow{AB}+\\overrightarrow{BC}=\\overrightarrow{AC}" },
    aide2: { texte: aide2 },
    reponse: [l(`${expr}=${vecL(debut + fin)}`)],
    recap: [l(`${expr}=${vecL(debut + fin)}`)],
    corrige: [
      utilise(undefined, [t(soustrait ? "Soustraire un vecteur, c'est ajouter son opposé : −XY = YX. Deux vecteurs sont égaux quand ils forment, avec leurs extrémités, un parallélogramme. Relation de Chasles." : "Deux vecteurs sont égaux quand ils forment, avec leurs extrémités, un parallélogramme. Relation de Chasles.")]),
      calcul(undefined, [...remplacements(e, n), ligne(`${expr}=${chaineL}`, "on enchaîne les vecteurs"), ligne(`=${vecL(debut + fin)}`, "relation de Chasles")]),
      resultat(undefined, [l(`${expr}=${vecL(debut + fin)}`), t(" (ou tout vecteur égal).")]),
      piege(undefined, [t(soustrait ? "Un vecteur soustrait se retourne d'abord (−XY = YX) ; on ne relie les lettres qu'une fois les vecteurs enchaînés." : "On ne relie les lettres qu'une fois les vecteurs enchaînés (chaque vecteur part de l'extrémité du précédent).")]),
    ],
  };
}

export function etapesSS(e: E): EtapeV[] {
  return [etapeSomme(e, 2, "partielle"), etapeSomme(e, 3, "somme")];
}

export function reponseBreve(e: E): Frag[] {
  const s = vecL(e.chemin[0] + e.chemin[3]);
  return [l(`\\vec{s}=${s}`)];
}
