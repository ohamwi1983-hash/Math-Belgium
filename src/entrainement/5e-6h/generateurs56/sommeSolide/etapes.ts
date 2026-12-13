import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { calcul, ligne, piege, resultat, utilise } from "../../../export/corrigeTableau";
import type { LigneCalcul } from "../../../export/genererFeuilleExercices";
import { P, sub } from "../communOrthogonalite";
import type { EtapeV } from "../communVectorielle/etapes";
import { egauxV, l, mul, t, vecL } from "../communVectorielle";
import type { ExerciceSS } from "./index";
import { partielleSS, resultatSS } from "./index";

/** Couche C de `56gen134`. */
type E = ExerciceSS;

const solide = (e: E) => (e.scene.cube ? "le cube ABCDEFGH" : "le parallélépipède rectangle ABCDEFGH");
const terme = (tm: [string, string]) => vecL(`${tm[0]}${tm[1]}`);
const sommeL = (e: E, n: number) => e.termes.slice(0, n).map(terme).join("+");
const vecteurDe = (e: E, noms: string[]) => sub(P(e.scene, noms[1]), P(e.scene, noms[0]));

export function donnees(e: E): Frag[] {
  const base = [t(`On considère ${solide(e)} (base ABCD ; E, F, G, H au-dessus de A, B, C, D) et le vecteur `), l(`\\vec{s}=${sommeL(e, 3)}`), t(".")];
  if (e.famille === "comparer" && e.compare) return [...base, t(" On compare "), l("\\vec{s}"), t(" au vecteur "), l(terme(e.compare)), t(".")];
  return base;
}

export function consignePapier(e: E): Frag[] {
  if (e.famille === "comparer") return [t("Écris "), l("\\vec{s}"), t(" comme un seul vecteur dont l'origine et l'extrémité sont des sommets du solide, puis dis si "), l("\\vec{s}"), t(" et "), l(terme(e.compare!)), t(" sont égaux, opposés, ou ni l'un ni l'autre. Justifie.")];
  return [t("Écris "), l("\\vec{s}"), t(" comme un seul vecteur dont l'origine et l'extrémité sont des sommets du solide. Justifie chaque étape.")];
}

/** Lignes « on remplace » : chaque terme par le vecteur égal qui part de l'extrémité du précédent. */
function remplacements(e: E, n: number): LigneCalcul[] {
  const L: LigneCalcul[] = [];
  for (let i = 1; i < n; i++) {
    const [x, y] = e.termes[i];
    const a = e.chemin[i];
    const b = e.chemin[i + 1];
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
  const premierRemplace = e.termes.slice(1, n).findIndex((tm, i) => tm[0] !== e.chemin[i + 1]) + 1;
  const aide2: Frag[] =
    premierRemplace > 0
      ? [t("Remplace "), l(terme(e.termes[premierRemplace])), t(" par le vecteur égal qui part de "), l(e.chemin[premierRemplace]), t(" (l'extrémité du vecteur qui le précède).")]
      : [t("Chaque vecteur part déjà de l'extrémité du précédent : applique la relation de Chasles.")];
  return {
    id,
    libelle: n === 3 ? "La somme des trois vecteurs" : "La somme des deux premiers",
    consigne: [t("Écris "), l(expr), t(" comme un seul vecteur : désigne son origine, puis son extrémité, parmi les sommets du solide.")],
    saisie: {
      type: "designation",
      nature: "vecteur",
      label: n === 3 ? "Vecteur s" : "Somme des deux premiers vecteurs",
      labelLatex: n === 3 ? "\\vec{s}=" : `${expr}=`,
      figure: e.touchable,
      exemple: e.exemple,
      juste: (noms) => egauxV(vecteurDe(e, noms), cible),
      cible: (noms) => {
        const d = vecteurDe(e, noms);
        if (egauxV(d, mul(cible, -1))) return "C'est le vecteur opposé : touche d'abord l'origine, puis l'extrémité.";
        if (n === 3 && egauxV(d, partielle)) return "C'est la somme des deux premiers vecteurs : ajoute encore le troisième.";
        if (noms[0] === premierEcrit && noms[1] === dernierEcrit) return "On ne relie la première et la dernière lettre que si chaque vecteur part de l'extrémité du précédent : remplace d'abord les vecteurs par des vecteurs égaux.";
        return null;
      },
    },
    aide1: { texte: [t("Remplace chaque vecteur par un vecteur égal (même direction, même sens, même longueur) qui part de l'extrémité du vecteur précédent, puis applique la relation de Chasles :")], latex: "\\overrightarrow{AB}+\\overrightarrow{BC}=\\overrightarrow{AC}" },
    aide2: { texte: aide2 },
    reponse: [l(`${expr}=${vecL(debut + fin)}`)],
    recap: [l(`${expr}=${vecL(debut + fin)}`)],
    corrige: [
      utilise(undefined, [t("Deux vecteurs sont égaux quand ils forment, avec leurs extrémités, un parallélogramme. Relation de Chasles.")]),
      calcul(undefined, [...remplacements(e, n), ligne(`${expr}=${chaineL}`, "on enchaîne les vecteurs"), ligne(`=${vecL(debut + fin)}`, "relation de Chasles")]),
      resultat(undefined, [l(`${expr}=${vecL(debut + fin)}`), t(" (ou tout vecteur égal).")]),
      piege(undefined, [t("On ne relie les lettres qu'une fois les vecteurs enchaînés (chaque vecteur part de l'extrémité du précédent).")]),
    ],
  };
}

const LIBELLES: Record<string, string> = { egaux: "égaux", opposes: "opposés", aucun: "ni égaux ni opposés" };

function etapeComparer(e: E): EtapeV {
  const R = resultatSS(e);
  const [x, y] = e.compare!;
  const w = sub(P(e.scene, y), P(e.scene, x));
  const s = vecL(e.chemin[0] + e.chemin[3]);
  const v = e.verdict!;
  const justif =
    v === "egaux"
      ? [ligne(`${vecL(x + y)}=${s}`, `${x}${y}${e.chemin[3]}${e.chemin[0]} est un parallélogramme : même direction, même sens, même longueur`)]
      : v === "opposes"
        ? [ligne(`${vecL(x + y)}=${vecL(e.chemin[3] + e.chemin[0])}=-${s}`, "même direction et même longueur, sens contraire")]
        : [ligne(`(${x}${y})\\nparallel(${e.chemin[0]}${e.chemin[3]})`, "les droites ne sont pas parallèles : les vecteurs n'ont pas la même direction")];
  void w;
  void R;
  return {
    id: "comparer",
    libelle: "Comparer",
    consigne: [t("Compare "), l("\\vec{s}"), t(" et "), l(terme(e.compare!)), t(".")],
    saisie: {
      type: "choix",
      options: [
        { id: "egaux", fragments: [t("Ils sont égaux.")] },
        { id: "opposes", fragments: [t("Ils sont opposés.")] },
        { id: "aucun", fragments: [t("Ni égaux, ni opposés.")] },
      ],
      bonne: v,
      messages: {
        egaux: v === "opposes" ? "Ils ont la même direction et la même longueur, mais regarde le sens." : "Deux vecteurs égaux ont la même direction : ce n'est pas le cas ici.",
        opposes: v === "egaux" ? "Regarde le sens : ils vont dans le même sens." : "Deux vecteurs opposés ont la même direction : ce n'est pas le cas ici.",
        aucun: "Ils ont la même direction (droites parallèles) : regarde le sens.",
      },
      explication: `Les vecteurs sont ${LIBELLES[v]}.`,
    },
    aide1: { texte: [t("Égaux : même direction, même sens, même longueur. Opposés : même direction, même longueur, sens contraire.")] },
    aide2: { texte: [t("Écris "), l("\\vec{s}"), t(" comme un seul vecteur (écran précédent), puis regarde si "), l(terme(e.compare!)), t(" est parallèle à ce vecteur, et dans quel sens il va.")] },
    reponse: [t(`Ils sont ${LIBELLES[v]}.`)],
    recap: [t(LIBELLES[v])],
    corrige: [
      utilise(undefined, [l(`\\vec{s}=${s}`), t(" (étape précédente).")]),
      calcul(undefined, justif),
      resultat(undefined, [t(`Les vecteurs sont ${LIBELLES[v]}.`)]),
      piege(undefined, [t("Deux vecteurs parallèles ne sont pas forcément égaux : il faut aussi le même sens et la même longueur.")]),
    ],
  };
}

export function etapesSS(e: E): EtapeV[] {
  if (e.famille === "comparer") return [etapeSomme(e, 3, "somme"), etapeComparer(e)];
  return [etapeSomme(e, 2, "partielle"), etapeSomme(e, 3, "somme")];
}

export function reponseBreve(e: E): Frag[] {
  const s = vecL(e.chemin[0] + e.chemin[3]);
  if (e.famille === "comparer") return [l(`\\vec{s}=${s}`), t(` ; les vecteurs sont ${LIBELLES[e.verdict!]}.`)];
  return [l(`\\vec{s}=${s}`)];
}
