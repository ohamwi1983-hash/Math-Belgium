import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExerciceDiscussion } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceDiscussion } from "./index";
import type { PhaseDiscussion } from "./format";
import { fL, pointL, r0L, reponse } from "./format";
import { DEFINITION_DISCUSSION } from "./definition";
import { latexF } from "../communLimitesCalcul/outils";

/**
 * Adaptateur papier de `56gen72` « Discuter une limite selon un paramètre r ». Énoncé papier = la limite + UNE
 * consigne (« Discute cette limite selon la valeur de r. ») ; les écrans vont au corrigé. Regroupable : la limite est
 * la ligne.
 */

type E = ExerciceDiscussion;

const donneesPapier = (e: E): Frag[] => [tx("Soit "), lx("r"), tx(" un nombre réel. On considère la limite "), lx(`\\lim\\limits_{x\\to ${pointL(e)}}${fL(e)}`), tx(".")];
const consignePapier = (): Frag[] => [tx("Discute cette limite selon la valeur de "), lx("r"), tx(".")];

function reponseBreve(e: E): Frag[] {
  if (e.variante === "rationnelle")
    return [
      tx("Pour "),
      lx(`r=${r0L(e)}`),
      tx(" : "),
      lx(latexF(e.limCritique)),
      tx(" ; pour "),
      lx(`r>${r0L(e)}`),
      tx(" : "),
      lx(`${e.plusGrand[0].l}`),
      tx(" à gauche, "),
      lx(`${e.plusGrand[1].l}`),
      tx(" à droite ; pour "),
      lx(`r<${r0L(e)}`),
      tx(" : "),
      lx(`${e.plusPetit[0].l}`),
      tx(" à gauche, "),
      lx(`${e.plusPetit[1].l}`),
      tx(" à droite."),
    ];
  return [...reponse(e, "casFI"), tx(" ; "), ...reponse(e, "autres")];
}

const POIDS: Record<PhaseDiscussion, number> = { critique: 1, casCritique: 1, plusGrand: 1, plusPetit: 1, formeFI: 1, casFI: 1.5, autres: 1.5 };

export const adaptateurEvaluationDiscussion = adaptateurEcrans56<E, PhaseDiscussion>({
  def: DEFINITION_DISCUSSION,
  titreDocument: "Discuter une limite selon un paramètre — Évaluation",
  nomFichierBase: "discussion-parametre",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceDiscussion,
  genererVariante: construireAvecVarianteId,
  consignePapier,
  donneesPapier,
  reponseBreve,
  critere: (e, p) => ({ points: POIDS[p], critere: reponse(e, p) }),
  erreursFrequentes: (e) =>
    e.variante === "rationnelle"
      ? [
          { description: [tx("Cas critique oublié (forme 0 ⁄ 0 non traitée à part)")], cout: "0 pt sur l'étape 2" },
          { description: [tx("Signe du numérateur pris constant, sans tenir compte de r")], cout: "−1" },
          { description: [tx("Même limite à gauche et à droite")], cout: "−0,5" },
        ]
      : [
          { description: [lx("\\sqrt{r^{2}}=r"), tx(" écrit pour tout r")], cout: "−1" },
          { description: [tx("Cas r = 0 oublié")], cout: "−0,5" },
        ],
  reponsesAcceptees: () => [[tx("Toute écriture équivalente de la limite en fonction de r")]],
  criteres: () => ({ methode: 1, piege: 1, nombres: 0 }),
  profil: (e) => ({ casParticulier: null, forme: e.variante }),
});
