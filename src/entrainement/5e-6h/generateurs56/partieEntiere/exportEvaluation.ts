import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExercicePartieEntiere } from "./index";
import { aL, CATALOGUE_VARIANTES, construireAvecVarianteId, genererExercicePartieEntiere } from "./index";
import type { PhasePartieEntiere } from "./format";
import { equationL, nomF, reponse } from "./format";
import { DEFINITION_PARTIE_ENTIERE } from "./definition";

/**
 * Adaptateur papier de `56gen77` « La partie entière ». Énoncé papier = la définition de E (et de D) + UNE consigne qui
 * nomme les trois nombres, l'équation et le réel a (données propres à l'instance : pas de regroupement).
 */

type E = ExercicePartieEntiere;

const consignePapier = (e: E): Frag[] => [
  tx("Calcule "),
  lx(`E(${e.images[0].l})`),
  tx(", "),
  lx(`E(${e.images[1].l})`),
  tx(" et "),
  lx(`E(${e.images[2].l})`),
  tx(". Résous l'équation "),
  lx(equationL(e)),
  tx(". La fonction "),
  lx(nomF(e)),
  tx(" est-elle continue en "),
  lx(aL(e)),
  tx(" ? Justifie."),
];

const reponseBreve = (e: E): Frag[] => [...reponse(e, "images"), tx(" ; "), ...reponse(e, "equation"), tx(" ; "), ...reponse(e, "conclusion")];

const POIDS: Record<PhasePartieEntiere, number> = { images: 1, equation: 1, limites: 1, conclusion: 1 };

export const adaptateurEvaluationPartieEntiere = adaptateurEcrans56<E, PhasePartieEntiere>({
  def: DEFINITION_PARTIE_ENTIERE,
  titreDocument: "La partie entière — Évaluation",
  nomFichierBase: "partie-entiere",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExercicePartieEntiere,
  genererVariante: construireAvecVarianteId,
  consignePapier,
  reponseBreve,
  critere: (e, p) => ({ points: POIDS[p], critere: reponse(e, p) }),
  erreursFrequentes: (e) => [
    { description: [tx("Partie entière d'un négatif lue avant la virgule")], cout: "−0,5" },
    { description: [tx("Crochet fermé en "), lx(`${e.k + 1}`), tx(" (ou sens des inégalités non changé)")], cout: "−0,5" },
    { description: [tx("Limite à gauche confondue avec l'image en un entier")], cout: "−1" },
  ],
  reponsesAcceptees: () => [[tx("Ensemble écrit en intervalle ou par un encadrement de x")]],
  // Méthode imposée (définition), piège dans les données : le nombre négatif.
  criteres: () => ({ methode: 0, piege: 1, nombres: 0, lectures: ["images"] }),
  profil: (e) => ({ casParticulier: null, forme: e.variante }),
});
