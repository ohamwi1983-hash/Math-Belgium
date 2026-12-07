import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExercicePoints } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExercicePoints } from "./index";
import type { PhasePoints } from "./format";
import { reponse } from "./format";
import { DEFINITION_POINTS } from "./definition";

/**
 * Adaptateur papier de `56gen105` « Points critiques ». Énoncé papier = la fonction et son domaine + UNE consigne (le
 * nombre et la nature des points ne sont jamais annoncés) ; regroupable.
 */

type E = ExercicePoints;

const donneesPapier = (e: E): Frag[] => [tx("On considère la fonction "), lx(`f(x)=${e.fL}`), tx(", de domaine "), lx(e.domL), tx(".")];
const consignePapier = (e: E): Frag[] =>
  e.variante === "concavite"
    ? [tx("Calcule "), lx("f''(x)"), tx(" et détermine les points d'inflexion de "), lx("f"), tx(", s'il y en a. Justifie.")]
    : [tx("Détermine les points critiques de "), lx("f"), tx(" et la nature de chacun : extremum, inflexion à tangente horizontale ou point non dérivable. Justifie.")];
const reponseBreve = (e: E): Frag[] => (e.variante === "concavite" ? reponse(e, "inflexions") : reponse(e, "nature"));

const POIDS: Record<PhasePoints, number> = { deriveeF: 1, critiques: 1.5, nature: 1.5, deriveeSeconde: 1, inflexions: 2 };

export const adaptateurEvaluationPoints = adaptateurEcrans56<E, PhasePoints>({
  def: DEFINITION_POINTS,
  titreDocument: "Points critiques — Évaluation",
  nomFichierBase: "points-critiques",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExercicePoints,
  genererVariante: construireAvecVarianteId,
  donneesPapier,
  consignePapier,
  reponseBreve,
  critere: (e, p) => ({ points: POIDS[p], critere: reponse(e, p) }),
  erreursFrequentes: (e) =>
    e.variante === "concavite"
      ? [{ description: [lx("f''(a)=0"), tx(" pris pour un point d'inflexion sans changement de signe")], cout: "−1" }]
      : [
          { description: [lx("f'(a)=0"), tx(" pris pour un extremum sans changement de signe")], cout: "−1" },
          { description: [tx("Réel où "), lx("f'"), tx(" n'existe pas oublié, ou réel hors du domaine gardé")], cout: "−1" },
        ],
  reponsesAcceptees: () => [[tx("Valeurs exactes ; toute écriture équivalente de "), lx("f'(x)"), tx(" et "), lx("f''(x)")]],
  // Méthode : choisir le critère (signe de f′ ⁄ de f″, forme du graphique). Piège 1 dans TOUTES les variantes (f′ ou f″ nulle
  // sans changement de signe, réel hors du domaine, point non dérivable) : sinon le niveau imprimé trahirait le verdict.
  criteres: () => ({ methode: 1, piege: 1, nombres: 0 }),
  profil: (e) => ({ casParticulier: null, forme: `${e.variante}|${e.gabarit}` }),
});
