// Copie 5e (6h) de `5e-4h/ui5e/recapitulatifComposerFonctions.ts` (56gen54 ← 5gen3, chantier D1 « Limites et asymptotes » du 04/12/2026) — copiée pour que les deux années puissent diverger.
import type { CompositionDirigee } from "../../../../5e-4h/core5e/composerFonctions.types";
import type { EtatSessionComposerFonctions, PhaseComposerFonctions } from "../moteur/typesComposerFonctions";
import type { EntreeRecapitulatif } from "../../../../5e-4h/ui5e/recapitulatif";
import { estPhaseFRondG, formatTermesConditionsLatex, libellePhaseComposerFonctions } from "./formatComposerFonctions";
import { formatTermesEnsembleReelLatex } from "../../../../5e-4h/ui5e/formatDomaineDefinition";

/** Même préfixage "<libellé> = <premier terme>" que l'ancien bloc "état actuel" maison
 * (`formatTermesDomaineAvecPrefixe`, privée dans `ui5e/formatComposerFonctions.ts`) — dupliqué ici
 * car ce fichier n'est pas une des cibles autorisées à exporter de nouvelles fonctions. */
function termesAvecPrefixe(prefixe: string, termes: string[]): string[] {
  return termes.map((t, i) => (i === 0 ? `${prefixe} ${t}` : t));
}

/** Même notation que `nomComposition` (privée, `ui5e/formatComposerFonctions.ts`) — réutilisée telle
 * quelle y compris à l'intérieur d'expressions KaTeX (déjà le cas en production, voir
 * `formatTermesEtatActuelComposerFonctions`). */
function nomComposition(estFRondG: boolean): string {
  return estFRondG ? "f∘g" : "g∘f";
}

/**
 * Construit le récapitulatif des phases déjà closes de l'exercice en cours. Reprend EXACTEMENT les
 * valeurs déjà affichées par l'ancien bloc "état actuel" maison (`EtatActuelComposerFonctions`,
 * dupliqué dans les 3 `Etape*ComposerFonctions.tsx`, alimenté par
 * `formatTermesEtatActuelComposerFonctions`) — y compris son filtrage "mêmeDirection" (bug 2,
 * `promptcorrections5gen3bugs.md`) : une fois une direction ENTIÈREMENT close (progression vers
 * l'autre direction, `sens === "lesDeux"`), seuls ses 2 jalons (formule, domaine) restent dans le
 * récapitulatif — jamais un historique qui grossirait indéfiniment. Seule différence : une entrée
 * par phase (libellé + icône ✓/✗ via `revelesPartiels`, toujours explicitement renseigné pour une
 * phase close — voir `apresPhase`, `moteur5e/sessionComposerFonctions.ts`) plutôt qu'un flux unique
 * de fragments KaTeX sans label.
 */
export function calculerRecapitulatifComposerFonctions(etat: EtatSessionComposerFonctions): EntreeRecapitulatif[] {
  const { exerciceCourant: exercice, ordre, indexPhase, revelesPartiels } = etat;
  const phaseCourante = ordre[indexPhase] as PhaseComposerFonctions | undefined;
  const directionCourante = phaseCourante ? estPhaseFRondG(phaseCourante) : null;
  const entrees: EntreeRecapitulatif[] = [];

  for (let i = 0; i < indexPhase; i++) {
    const phase = ordre[i];
    const estFRondG = estPhaseFRondG(phase);
    const dir: CompositionDirigee | null = estFRondG ? exercice.fRondG : exercice.gRondF;
    if (dir === null) continue;
    const memeDirection = directionCourante !== null && estFRondG === directionCourante;
    const revele = revelesPartiels[phase] ?? false;
    const libelle = libellePhaseComposerFonctions(phase);

    if (phase.startsWith("formule")) {
      entrees.push({ libelle, estLatex: true, valeur: `(${nomComposition(estFRondG)})(x) = ${dir.latex}`, revele });
    } else if (phase.startsWith("conditions") && memeDirection) {
      const valeurs = formatTermesConditionsLatex(dir);
      entrees.push({ libelle, estLatex: true, valeur: valeurs.join(",\\quad "), valeurs, revele });
    } else if (phase.startsWith("c1") && memeDirection) {
      // Pas de prose en mode math (audit 5e ch. 1, point 27) : le libellé de l'entrée dit déjà ce que c'est.
      const valeurs = termesAvecPrefixe(`\\operatorname{dom}(${dir.nomInterieure}) =`, formatTermesEnsembleReelLatex(dir.interieure.domaine));
      entrees.push({ libelle, estLatex: true, valeur: valeurs.join(" "), valeurs, revele });
    } else if (phase.startsWith("c2") && memeDirection && dir.domaineApresCarre !== null) {
      const valeurs = termesAvecPrefixe("x \\in", formatTermesEnsembleReelLatex(dir.domaineApresCarre));
      entrees.push({ libelle, estLatex: true, valeur: valeurs.join(" "), valeurs, revele });
    } else if (phase.startsWith("domaine")) {
      const valeurs = termesAvecPrefixe(`\\operatorname{dom}(${nomComposition(estFRondG)}) =`, formatTermesEnsembleReelLatex(dir.domaine));
      entrees.push({ libelle, estLatex: true, valeur: valeurs.join(" "), valeurs, revele });
    }
  }
  return entrees;
}
