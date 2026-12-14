// Copie 6e (4h) de `5e-6h/generateurs56/sommeSolide/exportEvaluation.ts` (64gen29 ← 56gen134, chantier GÉNÉRATEURS A du chapitre 3 « Calcul vectoriel dans l'espace », 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import { tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../../5e-6h/commun56/adaptateurEcrans56";
import type { ExerciceSS } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceSS } from "./index";
import { DEFINITION_SS } from "./definition";
import { consignePapier, donnees, reponseBreve } from "./etapes";

/** Adaptateur papier de `64gen29` « Somme de vecteurs dans un parallélépipède » (copie de celui de 56gen134) : figure du solide. */
export const profilSommeSolide64 = (e: ExerciceSS): ProfilInstance => ({ casParticulier: null, forme: e.famille });

export const adaptateurEvaluationSommeSolide64 = adaptateurEcrans56<ExerciceSS, string>({
  def: DEFINITION_SS,
  titreDocument: "Somme de vecteurs dans un parallélépipède — Évaluation",
  nomFichierBase: "somme-vecteurs-solide",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceSS,
  genererVariante: construireAvecVarianteId,
  donneesPapier: donnees,
  consignePapier,
  figurePapier: (e) => e.svg,
  reponseBreve,
  critere: (e, p) => ({ points: p === "somme" ? 2.5 : 1.5, critere: DEFINITION_SS.reponseAttendue(e, p) }),
  erreursFrequentes: (e) => [
    { description: [tx("Lettres reliées sans avoir enchaîné les vecteurs")], cout: "−2" },
    { description: [tx("Vecteur égal mal choisi (sens contraire)")], cout: "−1" },
    ...(e.famille === "difference" ? [{ description: [tx("Vecteur soustrait ajouté sans être retourné (−XY = YX)")], cout: "−1" }] : []),
  ],
  reponsesAcceptees: () => [[tx("Tout vecteur égal au résultat, désigné par deux sommets du solide.")]],
  criteres: (e) => ({ methode: 1, piege: e.famille === "difference" ? 1 : 0, nombres: 0 }),
  profil: profilSommeSolide64,
});
