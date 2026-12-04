import type { AideEcran, DefinitionEcrans, Frag, ModeEcran } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import type { EtapeCorrection } from "../../../export/genererFeuilleExercices";
import { calcul, ligne, piege, resultat, utilise } from "../../../export/corrigeTableau";
import type { SpecGraphe } from "../../../5e-4h/ui5e/figureLimitesLotG";
import { grilleGraphesSvg } from "../../../5e-4h/ui5e/figureLimitesLotG";
import { lireValeur } from "../../../5e-4h/moteur5e/lectureValeurTrigo";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import { choisir, melanger, nExistePas56, statutValeur56 } from "../outilsLimites56";

/**
 * 56gen55, variante AJOUTÉE EN FIN de catalogue « Racine et inverse » (chantier D1 « Limites et asymptotes »,
 * 04/12/2026 ; manuel 5e (6h), exercice 16, fig. 67–68) : f est une fonction « racine » f(x) = p + √(x − h)
 * (domaine [h ; +∞[), g une fonction « inverse » g(x) = w + k ⁄ (x − v) définie seulement pour x > v (une
 * branche, comme la fig. 68). Quatre compositions lues sur les deux graphiques, dont f(g(v)) (g n'est pas
 * définie en v : « n'existe pas », le piège du manuel) et une autre qui sort d'un domaine (ou existe). Toutes
 * les valeurs à lire tombent sur le quadrillage (entiers ou demis).
 */

export type PhaseRacineInverse = "q0" | "q1" | "q2" | "q3";
type Genre = "gf" | "fg";

export interface QuestionCompo {
  genre: Genre;
  x: number;
  /** Valeur intermédiaire (null : la première fonction n'est pas définie en x). */
  y: number | null;
  /** Résultat (null : n'existe pas). */
  z: number | null;
}

export interface ExerciceRacineInverse {
  famille56: "racineInverse";
  /** f(x) = p + √(x − h) ; g(x) = w + k ⁄ (x − v), x > v. */
  p: number;
  h: number;
  k: number;
  v: number;
  w: number;
  questions: QuestionCompo[];
}

export const CATALOGUE_RACINE_INVERSE = [{ id: "racineInverse", label: "Racine et inverse (exercice 16 du manuel) : quatre compositions" }];

export function estRacineInverse(x: unknown): x is ExerciceRacineInverse {
  return !!x && (x as ExerciceRacineInverse).famille56 === "racineInverse";
}

const XMIN = -3;
const XMAX = 10;
const YMIN = -3;
const YMAX = 6;

const fV = (e: ExerciceRacineInverse, x: number): number | null => (x < e.h ? null : e.p + Math.sqrt(x - e.h));
const gV = (e: ExerciceRacineInverse, x: number): number | null => (x <= e.v ? null : e.w + e.k / (x - e.v));
/** Valeur lisible sur le quadrillage (multiple de 1 ⁄ 2) et dans la fenêtre. */
const lisible = (y: number | null) => y !== null && Math.abs(y * 2 - Math.round(y * 2)) < 1e-9 && y >= YMIN && y <= YMAX;

function question(e: ExerciceRacineInverse, genre: Genre, x: number): QuestionCompo {
  const y = genre === "gf" ? fV(e, x) : gV(e, x);
  const z = y === null ? null : genre === "gf" ? gV(e, y) : fV(e, y);
  return { genre, x, y, z };
}

export function genererRacineInverse(): ExerciceRacineInverse {
  for (;;) {
    const base = { famille56: "racineInverse" as const, p: choisir([0, 1, 2]), h: choisir([-2, -1, 0]), k: choisir([2, 4]), v: choisir([0, 1]), w: choisir([-1, 0]), questions: [] as QuestionCompo[] };
    const xs: number[] = [];
    for (let x = XMIN; x <= XMAX; x++) xs.push(x);
    const toutes = xs.flatMap((x) => [question(base, "gf", x), question(base, "fg", x)]);
    const ok = (q: QuestionCompo) => (q.y === null || lisible(q.y)) && (q.z === null || lisible(q.z));
    const gfOui = toutes.filter((q) => q.genre === "gf" && q.z !== null && ok(q));
    const fgOui = toutes.filter((q) => q.genre === "fg" && q.z !== null && ok(q));
    const fgV = question(base, "fg", base.v);
    const nonLibres = toutes.filter((q) => q.z === null && ok(q) && !(q.genre === "fg" && q.x === base.v) && (q.genre === "gf" ? q.x >= XMIN : true));
    if (gfOui.length < 2 || fgOui.length < 1 || nonLibres.length < 1) continue;
    const q1 = choisir(gfOui);
    const q2 = choisir(fgOui);
    const autres = Math.random() < 0.5 ? nonLibres : gfOui.filter((q) => q.x !== q1.x);
    const q4 = choisir(autres.length ? autres : nonLibres);
    return { ...base, questions: melanger([q1, q2, fgV, q4]) };
  }
}

// ============================================================================
// Écritures et figure.
// ============================================================================

const t = tx;
const l = lx;
const nb = (v: number) => (Number.isInteger(v) ? `${v}` : `${v < 0 ? "-" : ""}\\dfrac{${Math.abs(v * 2)}}{2}`);
const appel = (q: QuestionCompo) => (q.genre === "gf" ? `g\\big(f(${q.x})\\big)` : `f\\big(g(${q.x})\\big)`);
const interieure = (q: QuestionCompo) => (q.genre === "gf" ? "f" : "g");
const exterieure = (q: QuestionCompo) => (q.genre === "gf" ? "g" : "f");
const PHASES: PhaseRacineInverse[] = ["q0", "q1", "q2", "q3"];
const indice = (p: PhaseRacineInverse) => PHASES.indexOf(p);

function specs(e: ExerciceRacineInverse, carreau: number, police: number): SpecGraphe[] {
  const fen = { xmin: XMIN, xmax: XMAX, ymin: YMIN, ymax: YMAX, carreau, police };
  return [
    { ...fen, branches: [{ f: (x) => e.p + Math.sqrt(Math.max(0, x - e.h)), de: e.h, a: Infinity }], points: [{ x: e.h, y: e.p }], lettre: "f" },
    { ...fen, branches: [{ f: (x) => e.w + e.k / (x - e.v), de: e.v, a: Infinity }], av: [e.v], lettre: "g" },
  ];
}
export const figureRacineInverse = (e: ExerciceRacineInverse, carreau = 15, police = 9): string => grilleGraphesSvg(specs(e, carreau, police), 2, 10);

function consigneGenerale(_e: ExerciceRacineInverse): Frag[] {
  return [t("Voici les graphiques complets de deux fonctions f et g. Le point plein appartient au graphe de f ; le graphe de g n'existe qu'à droite de sa droite verticale.")];
}

function consigne(e: ExerciceRacineInverse, p: PhaseRacineInverse): Frag[] {
  const q = e.questions[indice(p)]!;
  return [t("Calcule "), l(appel(q)), t(" à l'aide des graphiques, ou écris « n'existe pas ».")];
}

function mode(e: ExerciceRacineInverse, p: PhaseRacineInverse): ModeEcran {
  const q = e.questions[indice(p)]!;
  return { type: "champs", champs: [{ label: "Valeur", labelLatex: `${appel(q)}=`, placeholder: "ex. : 3 ou n'existe pas", raccourcis: [{ libelle: "n'existe pas", texte: "n'existe pas" }] }] };
}

function diagnostiquer(e: ExerciceRacineInverse, p: PhaseRacineInverse, v: string[]): StatutVerification[] {
  return [statutValeur56(v[0] ?? "", e.questions[indice(p)]!.z)];
}

function piegeRI(e: ExerciceRacineInverse, p: PhaseRacineInverse, v: string[]): Frag[] | null {
  const q = e.questions[indice(p)]!;
  const saisie = v[0] ?? "";
  if (nExistePas56(saisie)) {
    if (q.z !== null) return [t("Le nombre existe : lis d'abord "), l(`${interieure(q)}(${q.x})`), t(", puis l'image de ce nombre par "), l(exterieure(q)), t(".")];
    return null;
  }
  const x = lireValeur(saisie);
  if (x === null) return null;
  if (q.z === null) {
    if (q.y === null) return [l(`${interieure(q)}(${q.x})`), t(" n'existe pas : "), l(`${q.x}`), t(" n'est pas dans le domaine de "), l(interieure(q)), t(".")];
    return [l(`${interieure(q)}(${q.x})=${nb(q.y)}`), t(", mais "), l(exterieure(q)), t(" n'est pas définie en "), l(nb(q.y)), t(".")];
  }
  if (q.y !== null && Math.abs(x - q.y) < 1e-9) return [t("C'est la valeur intermédiaire "), l(`${interieure(q)}(${q.x})`), t(" : applique ensuite "), l(exterieure(q)), t(".")];
  const inverse = question(e, q.genre === "gf" ? "fg" : "gf", q.x).z;
  if (inverse !== null && Math.abs(x - inverse) < 1e-9) return [t("Tu as composé dans l'autre ordre : dans "), l(appel(q)), t(", on applique d'abord "), l(interieure(q)), t(".")];
  return null;
}

function reponseAttendue(e: ExerciceRacineInverse, p: PhaseRacineInverse): Frag[] {
  const q = e.questions[indice(p)]!;
  return q.z === null ? [l(appel(q)), t(" n'existe pas")] : [l(`${appel(q)}=${nb(q.z)}`)];
}

function aide1(e: ExerciceRacineInverse, p: PhaseRacineInverse): AideEcran {
  const q = e.questions[indice(p)]!;
  return { texte: [t("On lit de droite à gauche : d'abord "), l(`${interieure(q)}(${q.x})`), t(" sur le graphique de "), l(interieure(q)), t(", puis l'image de ce nombre par "), l(exterieure(q)), t(" (cours, point 2).")] };
}

function aide2(e: ExerciceRacineInverse, p: PhaseRacineInverse): AideEcran | null {
  const q = e.questions[indice(p)]!;
  if (q.y === null) return { texte: [t("Cherche le point d'abscisse "), l(`${q.x}`), t(" sur le graphique de "), l(interieure(q)), t(" : existe-t-il ?")] };
  return { texte: [l(`${interieure(q)}(${q.x})=${nb(q.y)}`), t(". Cherche maintenant le point d'abscisse "), l(nb(q.y)), t(" sur le graphique de "), l(exterieure(q)), t(".")] };
}

function correction(e: ExerciceRacineInverse): EtapeCorrection[] {
  const out: EtapeCorrection[] = [];
  e.questions.forEach((q, i) => {
    const lt = String.fromCharCode(97 + i);
    if (i === 0) out.push(utilise(lt, [t("Dans "), l("g\\big(f(x)\\big)"), t(", on lit d'abord f(x), puis l'image de ce nombre par g. Si un des deux nombres n'existe pas, la composée n'existe pas (cours, point 2).")]));
    const lignes = [];
    if (q.y === null) lignes.push(ligne(`${interieure(q)}(${q.x})\\ \\text{n'existe pas}`, `${q.x} est hors du domaine de ${interieure(q)}`));
    else {
      lignes.push(ligne(`${interieure(q)}(${q.x})=${nb(q.y)}`, `lu sur le graphique de ${interieure(q)}`));
      lignes.push(q.z === null ? ligne(`${exterieure(q)}(${nb(q.y)})\\ \\text{n'existe pas}`, `${exterieure(q)} n'est pas définie en ce nombre`) : ligne(`${appel(q)}=${exterieure(q)}(${nb(q.y)})=${nb(q.z)}`, `lu sur le graphique de ${exterieure(q)}`));
    }
    out.push(calcul(lt, lignes));
    out.push(resultat(lt, reponseAttendue(e, PHASES[i]!)));
    if (q.genre === "fg" && q.x === e.v) out.push(piege(lt, [t("Lire une valeur de g en "), l(`${e.v}`), t(" : g n'y est pas définie (sa courbe longe la droite verticale sans la toucher).")]));
  });
  return out;
}

export const DEFINITION_RACINE_INVERSE: DefinitionEcrans<ExerciceRacineInverse, PhaseRacineInverse> = {
  phases: () => PHASES,
  estChoix: () => false,
  mode,
  libelle: (e, p) => `Calcul de ${e.questions[indice(p)]!.genre === "gf" ? "g(f(…))" : "f(g(…))"}`,
  consigneGenerale,
  figure: (e) => figureRacineInverse(e, 15, 9),
  consigne,
  aide1,
  aide2,
  diagnostiquer,
  piege: piegeRI,
  messageIllisible: () => "Écris un nombre (3, −1/2) ou « n'existe pas ». Cette saisie ne compte pas comme une tentative.",
  reponseAttendue,
  recap: reponseAttendue,
  correction,
};

export const adaptateurRacineInverse = adaptateurEcrans56<ExerciceRacineInverse, PhaseRacineInverse>({
  def: DEFINITION_RACINE_INVERSE,
  titreDocument: "Composée de fonctions — lecture graphique — Évaluation",
  nomFichierBase: "composee-graphique-racine-inverse",
  catalogue: CATALOGUE_RACINE_INVERSE,
  genererLibre: genererRacineInverse,
  genererVariante: () => genererRacineInverse(),
  figurePapier: (e) => figureRacineInverse(e, 13, 9),
  consignePapier: (e) => [t("À l'aide des graphiques, calcule "), ...e.questions.flatMap((q, i) => [...(i > 0 ? [t(i === 3 ? " et " : ", ")] : []), l(appel(q))]), t(". Si un nombre n'existe pas, justifie-le.")],
  reponseBreve: (e) => PHASES.flatMap((p, i) => [...(i > 0 ? [t(" ; ")] : []), ...reponseAttendue(e, p)]),
  critere: (e, p) => ({ points: 1, critere: [t("Lecture dans le bon ordre : "), ...reponseAttendue(e, p)] }),
  erreursFrequentes: () => [
    { description: [t("Composition faite dans l'autre ordre (f puis g au lieu de g puis f)")], cout: "0 pt sur la question" },
    { description: [t("Valeur lue pour g en un nombre où g n'est pas définie")], cout: "0 pt sur la question" },
  ],
  criteres: () => ({ methode: 0, piege: 1, nombres: 0, lectures: PHASES }),
  profil: () => ({ casParticulier: null, forme: "racineInverse" }),
});
