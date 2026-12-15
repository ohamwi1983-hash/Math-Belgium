// Copie 6e (4h) de `6e-6h/App6gen49.tsx` (64gen83 ← 6gen49, « Variables aléatoires et lois de probabilités », chantier GÉNÉRATEURS A du chapitre 7, 15/12/2026) — socle copié `commun64/AppCombinatoire64` (en-tête « 6e (4h) — Entraînement », sous-titre du chapitre, exemples « ex : … ») ; composants d'affichage IMPORTÉS de 6e-6h.
import type { ExerciceVariablesDiscretesEsperance } from "./generateurs64/variablesDiscretes64/core/variablesDiscretesEsperance.types";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceVariablesDiscretesEsperance } from "./generateurs64/variablesDiscretes64";
import type { PhaseVariablesDiscretesEsperance } from "./generateurs64/variablesDiscretes64/moteur/typesVariablesDiscretesEsperance";
import { DEFINITION_6GEN49, attentesVariablesDiscretesEsperance } from "./generateurs64/variablesDiscretes64/moteur/verificationVariablesDiscretesEsperance";
import { FORMAT_6GEN49 } from "./generateurs64/variablesDiscretes64/ui/formatVariablesDiscretesEsperance";
import { decimalLatex } from "../6e-6h/ui6e/fragmentsCombinatoire";
import { AppCombinatoire64 } from "./commun64/AppCombinatoire64";
import { phasesPourExercice } from "./generateurs64/variablesDiscretes64/moteur/typesVariablesDiscretesEsperance";
import { correctionDetailleeVariablesDiscretes } from "./generateurs64/variablesDiscretes64/corrigeDetaille";
import { corrigeDeLEcran } from "../6e-6h/ui6e/corrigeCombinatoire";
import { CorrigeDetailleEcran } from "../components/CorrigeDetailleEcran";
import type { ConfigAppCombinatoire } from "./commun64/AppCombinatoire64";
import { TableauLoi } from "../6e-6h/components6e/TableauLoi";

/**
 * `6gen49` — Variables aléatoires discrètes et espérance (6e ch. 8, § 1, processus 2 APPLIQUER).
 * Socle commun du ch. 7 (`AppCombinatoire`, audit du ch. 8, lot B) : `?code=`, illisible gratuit,
 * choix fermés seuls sur leur écran à une tentative, aides à deux niveaux, explication après échec,
 * corrigé consultable après chaque réponse. Famille A : la loi est un vrai tableau, visible à chaque
 * écran (audit, G20 : le tableau KaTeX centré était rogné).
 */
const CONFIG: ConfigAppCombinatoire<ExerciceVariablesDiscretesEsperance, PhaseVariablesDiscretesEsperance> = {
  id: "64gen83",
  titre: "Variables aléatoires discrètes et espérance",
  sousTitre: "Variables aléatoires et lois de probabilités",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceVariablesDiscretesEsperance,
  genererVariante: construireAvecVarianteId,
  definition: DEFINITION_6GEN49,
  attentes: attentesVariablesDiscretesEsperance,
  format: FORMAT_6GEN49,
  complement: (e) =>
    e.famille === "A" ? <TableauLoi valeurs={e.xs.map(String)} probabilites={e.poids.map((p) => decimalLatex(p / 20))} description={`Loi de X : ${e.xs.length} valeurs`} /> : null,
  // Corrigé « comme au tableau » de l'écran (lot E) : même source que le papier, une lettre par écran.
  corrigeDetaille: (e, p) => <CorrigeDetailleEcran etapes={corrigeDeLEcran(correctionDetailleeVariablesDiscretes(e), phasesPourExercice(e), p)} />,
};

export function App64gen83() {
  return <AppCombinatoire64 config={CONFIG} />;
}
