import type { AdaptateurFeuilleExercices, EnoncePapier, FragmentConsigne, ProfilInstance } from "../../../export/genererFeuilleExercices";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExerciceAA, IdVarianteAA } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceAA } from "./index";
import { DEFINITION_AA } from "./ui/definition";
import type { PhaseAA } from "./ui/format";
import { appelValeurL, argL, consigneGenerale, egaliteL, figureCercle, reponse, reponseBreve } from "./ui/format";

/**
 * Adaptateur papier de `56gen45` (socle `adaptateurEcrans56`). Valeur exacte : « On considère le nombre
 * sin(5π/6). » + « Détermine sa valeur exacte à l'aide d'un angle associé. » ; simplifier : « On considère
 * l'expression E = …, où a est un réel. » + « Simplifie E… ». Vrai ou faux (trois égalités) et cercle
 * (trois points, figure) : trois VRAIES questions a), b), c), une par écran.
 */

type E = ExerciceAA;
type P = PhaseAA;
const fr = (f: Frag[]): FragmentConsigne[] => f as FragmentConsigne[];

function donneesPapier(e: E): Frag[] {
  if (e.variante === "valeurExacte") return [tx("On considère le nombre "), lx(appelValeurL(e)), tx(".")];
  return consigneGenerale(e);
}

function consignePapier(e: E): Frag[] {
  switch (e.variante) {
    case "valeurExacte":
      return [tx("Détermine sa valeur exacte à l'aide d'un angle associé.")];
    case "simplifier":
      return [tx("Simplifie "), lx("E"), tx(" pour l'écrire avec "), lx("\\sin a"), tx(" et "), lx("\\cos a"), tx(" seulement.")];
    case "vraiFaux":
      return [tx("Justifie chaque réponse.")];
    case "cercle":
      return [tx("Nomme le point image de chaque angle.")];
  }
}

function critere(e: E, p: P): { points: number; critere: Frag[] } {
  switch (e.variante) {
    case "vraiFaux":
      return { points: p === "vf3" ? 1.4 : 1.3, critere: [tx("Verdict justifié par une symétrie : "), ...reponse(e, p)] };
    case "cercle":
      return { points: p === "c3" ? 1.4 : 1.3, critere: [tx("Point justifié par une symétrie : "), ...reponse(e, p)] };
    case "valeurExacte":
      return p === "reference" ? { points: 1, critere: [tx("Angle associé reconnu : "), ...reponse(e, p)] } : p === "signe" ? { points: 1, critere: [tx("Signe : "), ...reponse(e, p)] } : { points: 2, critere: [tx("Valeur exacte : "), ...reponse(e, p)] };
    case "simplifier":
      return p === "resultat" ? { points: 2, critere: [tx("Expression regroupée : "), ...reponse(e, p)] } : { points: 1, critere: [tx("Terme simplifié : "), ...reponse(e, p)] };
  }
}

function erreursFrequentes(e: E): { description: Frag[]; cout: string }[] {
  switch (e.variante) {
    case "vraiFaux":
    case "cercle":
      return [
        { description: [tx("Symétries par rapport aux deux axes confondues")], cout: "0 pt sur la ligne" },
        { description: [tx("Verdict sans justification")], cout: "−0,5 par ligne" },
      ];
    case "valeurExacte":
      return [
        { description: [tx("Signe oublié")], cout: "−1" },
        { description: [tx("Valeur de l'autre fonction (sinus et cosinus échangés)")], cout: "−1,5" },
        { description: [tx("Valeur approchée au lieu de la valeur exacte")], cout: "−1" },
      ];
    case "simplifier":
      return [
        { description: [tx("Sinus et cosinus échangés avec −a, π − a ou π + a, ou gardés avec π/2 ± a")], cout: "−1 par terme" },
        { description: [tx("Signe devant le second terme mal distribué")], cout: "−1" },
      ];
  }
}

/** `forme` = variante (structure reproduite) ; jamais un verdict. `exacte` pour la valeur exacte (la
 * Casio Graph Math+ en mode Math affiche sin(5π/6) = 1/2) ; ailleurs rien (démarche évaluée). */
export function profilAA(e: E): ProfilInstance {
  return { casParticulier: null, forme: e.variante, ...(e.variante === "valeurExacte" ? { calcul: "exacte" as const } : {}) };
}

const base = adaptateurEcrans56<E, P>({
  def: DEFINITION_AA,
  titreDocument: "Angles associés — Évaluation",
  nomFichierBase: "angles-associes",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceAA,
  genererVariante: (id) => construireAvecVarianteId(id as IdVarianteAA),
  consignePapier,
  donneesPapier,
  figurePapier: (e) => (e.variante === "cercle" ? figureCercle(e) : null),
  reponseBreve,
  critere,
  erreursFrequentes,
  reponsesAcceptees: (e) =>
    e.variante === "simplifier"
      ? [[tx("Toute écriture équivalente (termes dans un autre ordre, « 0 » si tout s'annule)")]]
      : e.variante === "valeurExacte"
        ? [[tx("Toute écriture exacte équivalente (√3/3 ou 1/√3)")]]
        : [[tx("Justification par la symétrie du cercle ou par un contre-exemple numérique (faux)")]],
  // Vrai ou faux et simplifier : propriétés à appliquer (méthode 0) ; valeur exacte : choisir l'angle
  // associé (méthode 1) et piège du signe, constant (le signe tiré n'est jamais dans les critères),
  // écran « signe » de lecture ; cercle : trois lectures sur la figure.
  criteres: (e) =>
    e.variante === "valeurExacte"
      ? { methode: 1, piege: 1, nombres: 0, lectures: ["signe"], sansCharge: true }
      : e.variante === "cercle"
        ? { methode: 0, piege: 0, nombres: 0, lectures: ["c1", "c2", "c3"], sansCharge: true }
        : { methode: 0, piege: 0, nombres: 0, sansCharge: true },
  profil: profilAA,
});

/** Vrai ou faux et cercle : trois vraies questions (une par écran). */
function enoncePapier(e: E): EnoncePapier {
  if (e.variante === "vraiFaux") {
    return {
      section: {
        enteteFragments: fr([tx("Vrai ou faux ? Justifie chaque réponse à l'aide du cercle trigonométrique ("), lx("a"), tx(" est un réel quelconque).")]),
        questions: e.items.map((it) => ({ consigne: fr([lx(egaliteL(it))]) })),
      },
      etapesParQuestion: [["a"], ["b"], ["c"]],
      reponseBreve: fr(reponseBreve(e)),
    };
  }
  if (e.variante === "cercle") {
    return {
      section: {
        enteteFragments: fr(consigneGenerale(e)),
        enteteHtml: figureCercle(e),
        questions: e.cibles.map((as) => ({ consigne: fr([tx("Quel point est l'image de "), lx(argL(as)), tx(" ? Justifie.")]) })),
      },
      etapesParQuestion: [["a"], ["b"], ["c"]],
      reponseBreve: fr(reponseBreve(e)),
    };
  }
  return base.enoncePapier!(e);
}

export const adaptateurEvaluationAA: AdaptateurFeuilleExercices<E> = { ...base, enoncePapier };
