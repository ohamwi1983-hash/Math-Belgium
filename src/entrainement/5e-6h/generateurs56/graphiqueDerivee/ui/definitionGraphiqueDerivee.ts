// Copie 5e (6h) de `5e-4h/ui5e/definitionGraphiqueDerivee.ts` (56gen91 ← 5gen74, chantier D1 « Dérivées et applications » du 07/12/2026) — copiée pour que les deux années puissent diverger.
import type { ExerciceGraphiqueDerivee } from "../core/graphiqueDerivee";
import type { ChampEcran, DefinitionEcrans, Frag, SaisieChamp } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import { decoderPhaseScindee, scinderDefinition } from "../../../commun56/scissionEcrans56";
import type { PhaseGraphiqueDerivee } from "./formatGraphiqueDerivee";
import { aide1, aide2, champs, consigne, consigneGenerale, figureEnonce, libelle, messageIllisible, PHASES, recap, reponse } from "./formatGraphiqueDerivee";
import { aReprendre, diagnostiquer, piege } from "../moteur/verificationGraphiqueDerivee";
import { correctionDetailleeGraphiqueDerivee } from "../corrigeDetaille";

/** `5gen74` : signe de f′ (deux ensembles), extremums de f (deux listes), concavité (deux
 * ensembles), points d'inflexion (liste) — quatre écrans à champs, trois tentatives chacun. */
export const DEFINITION_GRAPHIQUE_DERIVEE: DefinitionEcrans<ExerciceGraphiqueDerivee, PhaseGraphiqueDerivee> = {
  phases: () => PHASES,
  estChoix: () => false,
  mode: (e, p) => ({ type: "champs", champs: champs(e, p) }),
  libelle,
  consigneGenerale,
  figure: (e) => figureEnonce(e),
  consigne,
  aide1,
  aide2,
  diagnostiquer,
  aReprendre,
  piege,
  messageIllisible,
  reponseAttendue: reponse,
  recap,
  correction: correctionDetailleeGraphiqueDerivee,
};

const LIBELLES_SCINDES: Partial<Record<PhaseGraphiqueDerivee, string[]>> = { signe: ["f′(x) > 0", "f′(x) < 0"], concavite: ["f convexe", "f concave"] };
const CONSIGNES_SCINDEES: Partial<Record<PhaseGraphiqueDerivee, Frag[][]>> = {
  signe: [
    [tx("Sur quel ensemble a-t-on "), lx("f'(x)>0"), tx(" ? Construis-le.")],
    [tx("Sur quel ensemble a-t-on "), lx("f'(x)<0"), tx(" ? Construis-le.")],
  ],
  concavite: [[tx("Sur quel ensemble f est-elle convexe ? Construis-le.")], [tx("Sur quel ensemble f est-elle concave ? Construis-le.")]],
};
const PREFIXES: Partial<Record<PhaseGraphiqueDerivee, string[]>> = { signe: ["f'(x)>0\\text{ sur }", "f'(x)<0\\text{ sur }"], concavite: ["f\\text{ convexe sur }", "f\\text{ concave sur }"] };

/** Extremums et points d'inflexion : « Aucun … / Au moins un … », puis un champ par abscisse (comme `EtapeZeros`). */
function listeAbscisses(aucun: string, auMoinsUn: string): SaisieChamp {
  return { type: "liste", ajouter: "+ Ajouter une abscisse", aucune: { libelle: aucun, auMoinsUne: auMoinsUn, valeur: "aucun" } };
}

const SCINDEE = scinderDefinition<ExerciceGraphiqueDerivee, PhaseGraphiqueDerivee>(DEFINITION_GRAPHIQUE_DERIVEE, (e, p, i) => LIBELLES_SCINDES[p]?.[i] ?? libelle(e, p), { consigne: (_e, p, i) => CONSIGNES_SCINDEES[p]?.[i] ?? null }, ["signe", "concavite"]);

/**
 * Définition d'ÉCRAN de `5gen74` (lot 3 de la saisie, façon du professeur) : chaque ensemble (signe de f′, concavité) est
 * CONSTRUIT sur son écran avec `EnsembleReelGuideBuilder` (« ℝ (tout) », « ℝ (sauf) », « Intervalle(s) », « ∅ (vide) »),
 * transmis comme le texte lu par `lireEnsemble` ; extremums et points d'inflexion : « Aucun … / Au moins un … » puis un
 * champ par abscisse (plus de mot « aucun » à taper ni de liste « ; »). Le papier et les `?code=` gardent
 * `DEFINITION_GRAPHIQUE_DERIVEE`.
 */
export const DEFINITION_GRAPHIQUE_DERIVEE_ECRAN: DefinitionEcrans<ExerciceGraphiqueDerivee, string> = {
  ...SCINDEE,
  mode: (e, q) => {
    const { phase, champ } = decoderPhaseScindee(q) as { phase: PhaseGraphiqueDerivee; champ: number | null };
    if (champ !== null) return { type: "ensemble", prefixApercu: PREFIXES[phase]![champ], avecVide: true };
    const m = SCINDEE.mode(e, q);
    if (m.type !== "champs") return m;
    if (phase === "extremums")
      return {
        type: "champs",
        champs: [
          { ...m.champs[0], placeholder: "ex : −17/3", saisie: listeAbscisses("Aucun maximum local", "Au moins un maximum local") } as ChampEcran,
          { ...m.champs[1], placeholder: "ex : 17/3", saisie: listeAbscisses("Aucun minimum local", "Au moins un minimum local") } as ChampEcran,
        ],
      };
    if (phase === "inflexion") return { type: "champs", champs: [{ ...m.champs[0], placeholder: "ex : −17/3", saisie: listeAbscisses("Aucun point d'inflexion", "Au moins un point d'inflexion") }] };
    return m;
  },
  consigneEcran: (e, q) => {
    const { phase, champ } = decoderPhaseScindee(q) as { phase: PhaseGraphiqueDerivee; champ: number | null };
    if (champ !== null) return CONSIGNES_SCINDEES[phase]![champ];
    if (phase === "extremums") return [tx("Déduis-en les extremums locaux de f : en quelles abscisses f a-t-elle un maximum local, un minimum local ?")];
    return consigne(e, phase);
  },
};
