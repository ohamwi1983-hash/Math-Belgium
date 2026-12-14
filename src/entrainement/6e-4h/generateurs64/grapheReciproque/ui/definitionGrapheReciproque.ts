// Copie 6e (4h) de `6e-6h/ui6e/definitionGrapheReciproque.ts` (64gen1 ← 6gen154, chantier GÉNÉRATEURS A du 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { ExerciceGrapheReciproque } from "../core/grapheReciproque.types";
import type { DefinitionEcrans } from "../../../../6e-6h/ui6e/ecransExp.types";
import { lx as l, tx as t } from "../../../../6e-6h/ui6e/ecransExp.types";
import { decoderPhaseScindee, scinderDefinition } from "../../../../5e-6h/commun56/scissionEcrans56";
import type { PhaseGrapheReciproque } from "./formatGrapheReciproque";
import { aide1, aide2, champs, consigne, consigneGenerale, explicationChoix, libelle, messageIllisible, optionsGraphe, PHASES_GRAPHE, recap, reponse } from "./formatGrapheReciproque";
import { figureCandidats, figurePrincipale } from "./figureGrapheReciproque";
import { diagnostiquer, piege } from "../moteur/verificationGrapheReciproque";
import { correctionDetailleeGrapheReciproque } from "../corrigeDetaille";

/** `6gen154` : point A′ (deux champs), domaine et image (deux champs), graphe (choix fermé), pentes (deux champs). */
const DEFINITION_ORIGINE: DefinitionEcrans<ExerciceGrapheReciproque, PhaseGrapheReciproque> = {
  phases: () => PHASES_GRAPHE,
  estChoix: (_e, p) => p === "graphe",
  mode: (e, p) => (p === "graphe" ? { type: "choix", options: optionsGraphe() } : { type: "champs", champs: champs(e, p) }),
  libelle,
  consigneGenerale,
  figure: (e, p) => (p === "graphe" ? figureCandidats(e) : figurePrincipale(e, { tangente: p === "pente" })),
  consigne,
  aide1,
  aide2,
  diagnostiquer,
  piege,
  messageIllisible,
  reponseAttendue: reponse,
  recap,
  explicationChoix: (e) => explicationChoix(e),
  correction: correctionDetailleeGrapheReciproque,
  // Socle 5e (lot 3 de la saisie) : comportement de l'ancienne copie 6e gardé (deux niveaux d'aide sur un choix fermé,
  // message ciblé affiché avec la réponse révélée d'un choix faux).
  aidesChoixDeuxNiveaux: true,
  piegeChoixRevele: true,
};

const SCINDEE = scinderDefinition<ExerciceGrapheReciproque, PhaseGrapheReciproque>(
  DEFINITION_ORIGINE,
  (e, p, i) => (p === "ensembles" ? ["Domaine de f⁻¹", "Image de f⁻¹"][i] : libelle(e, p)),
  { consigne: (_e, p, i) => (p === "ensembles" ? [[t("Construis le domaine de "), l("f^{-1}"), t(".")], [t("Construis l'image de "), l("f^{-1}"), t(".")]][i] : null) },
  ["ensembles"],
);

/**
 * Définition d'ÉCRAN de `6gen154` (lot 3 de la saisie) : le domaine puis l'image de f⁻¹ sont CONSTRUITS, chacun sur son
 * écran, avec le constructeur du professeur (`EnsembleReelGuideBuilder` en mode exact) ; le texte construit (« ]0 ; 7] »)
 * est celui que lisait la vérification. Le papier ne lit pas la définition.
 */
export const DEFINITION_GRAPHE_RECIPROQUE: DefinitionEcrans<ExerciceGrapheReciproque, string> = {
  ...SCINDEE,
  mode: (e, q) => {
    const { phase, champ } = decoderPhaseScindee(q);
    if (phase === "ensembles" && champ !== null) return { type: "ensemble", prefixApercu: champ === 0 ? "\\mathrm{dom}\\,f^{-1}=" : "\\mathrm{im}\\,f^{-1}=", exact: true };
    return SCINDEE.mode(e, q);
  },
};
