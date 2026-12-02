import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import { tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExerciceCT, IdVarianteCT } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceCT } from "./index";
import { DEFINITION_CT } from "./ui/definition";
import type { PhaseCT } from "./ui/format";
import { phases, reponse, reponseBreve } from "./ui/format";

/**
 * Adaptateur papier de `56gen46`. Énoncé papier = « On considère la fonction f(x) = … (x en radians). » +
 * UNE consigne qui énumère les caractéristiques demandées (« Donne sa période, son amplitude et son
 * ensemble image. ») ; chaque caractéristique devient une étape du corrigé. Regroupable
 * (`REGROUPEMENTS["56gen46"]`, une consigne par liste de caractéristiques).
 */

type E = ExerciceCT;
type P = PhaseCT;

const NOMS: Record<P, string> = { domaine: "son domaine", periode: "sa période", image: "son ensemble image", racines: "ses racines", amplitude: "son amplitude", asymptotes: "ses asymptotes verticales" };

/** « Donne sa période, son amplitude et son ensemble image. » (ordre des écrans). */
export function consignePapierCT(e: E): Frag[] {
  const noms = phases(e).map((p) => NOMS[p]);
  const liste = noms.length === 1 ? noms[0] : `${noms.slice(0, -1).join(", ")} et ${noms[noms.length - 1]}`;
  return [tx(`Donne ${liste}.`)];
}

function critere(e: E, p: P): { points: number; critere: Frag[] } {
  const n = phases(e).length;
  const parts = n === 3 ? { periode: 1.5, amplitude: 1, image: 1.5 } : null;
  const points = parts ? (parts[p as keyof typeof parts] ?? 1) : n === 6 ? (p === "amplitude" || p === "asymptotes" ? 0.6 : 0.7) : n === 5 ? 0.8 : 1;
  return { points, critere: [tx(`${NOMS[p][0].toUpperCase()}${NOMS[p].slice(1)} : `), ...reponse(e, p)] };
}

/** Aucun `calcul` (la calculatrice ne donne pas ces caractéristiques) ; `forme` = variante (+ la
 * fonction de référence, + « racines » quand une sinusoïde sans décalage les demande). */
export function profilCT(e: E): ProfilInstance {
  if (e.variante === "reference") return { casParticulier: null, forme: `reference|${e.fn === "tan" ? "tan" : "sincos"}` };
  if (e.variante === "sinusoide") return { casParticulier: null, forme: `sinusoide|${e.b === 0 ? "racines" : "decale"}` };
  return { casParticulier: null, forme: "tangente" };
}

export const adaptateurEvaluationCT = adaptateurEcrans56<E, P>({
  def: DEFINITION_CT,
  titreDocument: "Caractéristiques de sin, cos et tan — Évaluation",
  nomFichierBase: "caracteristiques-sin-cos-tan",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceCT,
  genererVariante: (id) => construireAvecVarianteId(id as IdVarianteCT),
  consignePapier: consignePapierCT,
  reponseBreve,
  critere,
  erreursFrequentes: (e) =>
    e.variante === "reference"
      ? [
          { description: [tx("Période π pour sin ou cos, 2π pour tan")], cout: "0 pt sur la ligne" },
          { description: [tx("Domaine et ensemble image confondus")], cout: "0 pt sur les deux lignes" },
        ]
      : [
          { description: [tx("Période multipliée par ω au lieu d'être divisée")], cout: "0 pt sur la période" },
          { description: [tx(e.variante === "tangente" ? "Amplitude donnée à tan" : "Amplitude négative (signe de A gardé) ou décalage b oublié dans l'ensemble image")], cout: "−0,5" },
        ],
  reponsesAcceptees: () => [[tx("Toute écriture équivalente (« k ∈ ℤ » sous-entendu, racines ou valeurs exclues décrites par une famille équivalente)")]],
  // Connaître : chaque écran est une caractéristique du cours (méthode 0, aucun piège dans les données,
  // aucun nombre approché). Fonctions de référence : caractéristiques à restituer, lues comme des
  // lectures (1 min chacune, sinon 12 à 14 min pour un tableau du cours) ; ailleurs, l'amplitude |A| se
  // lit sur l'expression.
  criteres: (e) => ({ methode: 0, piege: 0, nombres: 0, lectures: e.variante === "reference" ? phases(e) : ["amplitude"], sansCharge: true }),
  profil: profilCT,
});
