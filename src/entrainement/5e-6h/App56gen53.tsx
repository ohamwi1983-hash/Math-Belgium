// Copie 5e (6h) de `5e-4h/App5gen60.tsx` (56gen53 ← 5gen60, chantier D1 « Limites et asymptotes » du 04/12/2026) — copiée pour que les deux années puissent diverger.
import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceComposeePoint } from "./generateurs56/composeePoint/core/composeePoint";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceComposeePoint } from "./generateurs56/composeePoint";
import { DEFINITION_COMPOSEE_POINT } from "./generateurs56/composeePoint/ui/definitionComposeePoint";
import type { PhaseComposeePoint } from "./generateurs56/composeePoint/ui/formatComposeePoint";
import { AppMixte56 } from "./commun56/AppMixte56";
import type { PropsAncienne } from "./commun56/AppMixte56";
import { CATALOGUE_CONTEXTE, construireContexte, DEFINITION_CONTEXTE, estContexte, genererContexte } from "./generateurs56/composeePoint/contexte56";
import type { ExerciceContexte, PhaseContexte, VarianteContexte } from "./generateurs56/composeePoint/contexte56";
import { casParticulierFacultatif } from "../export/casParticulierFacultatif";
import { profilComposeePoint } from "./generateurs56/composeePoint/exportEvaluation";

/** Tirages NEUFS sans cas particulier (« cas particulier facultatif partout », 10/12/2026) ; un `?code=` rejoue sa graine telle quelle. */
const CAS = casParticulierFacultatif("56gen53", profilComposeePoint);

/**
 * `5gen60` — « Composée en un point » (5e ch. 1, § 2, processus 2 APPLIQUER). Trois écrans : la
 * fonction appliquée d'abord et la valeur intermédiaire ; l'existence (choix fermé, une tentative,
 * verdict « n'existe pas » ≈ 40 %) ; la valeur exacte (si la composée existe — trois puces dans les
 * deux cas). `?code=` : mêmes fonctions que `generateurs5e/composeePoint/exportEvaluation.ts`.
 * 5e (6h) : variantes ajoutées EN FIN de catalogue (céramiste, gaz comprimé, h = √(ax + b)), tirées une fois sur
 * trois par l'appli.
 */
const CONFIG: ConfigAppEcrans<ExerciceComposeePoint, PhaseComposeePoint> = {
  id: "56gen53",
  titre: "Composée en un point",
  definition: DEFINITION_COMPOSEE_POINT,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceComposeePoint,
  casParticulier: CAS,
  genererVariante: construireAvecVarianteId,
  nombrePuces: 3,
  sousTitre: "Limites et asymptotes",
  eyebrow: "5e (6h) — Entraînement",
};

export function App56gen53Ancienne({ premier, controle }: PropsAncienne<ExerciceComposeePoint> = {}) {
  const config: ConfigAppEcrans<ExerciceComposeePoint, PhaseComposeePoint> = controle
    ? { ...CONFIG, catalogue: controle.catalogue, premierExercice: premier, auNouvelExercice: () => (controle.suivant(), true), auChoixVariante: (id) => (controle.variante(id), true) }
    : CONFIG;
  return <AppEcransTrigo config={config} />;
}

// --- 5e (6h) : variantes « en contexte » ajoutées en fin de catalogue (chantier D1, 04/12/2026) -----------------
const CATALOGUE_56GEN53 = [...CATALOGUE_VARIANTES, ...CATALOGUE_CONTEXTE];

/** Tirage de l'appli : une variante en contexte une fois sur trois, sinon le tirage d'origine (celui de
 * l'adaptateur et des `?code=` libres, inchangé). */
export function genererExercice56gen53Libre(): ExerciceComposeePoint | ExerciceContexte {
  return Math.random() < 1 / 3 ? genererContexte() : genererExerciceComposeePoint();
}

export function variante56gen53(id: string): ExerciceComposeePoint | ExerciceContexte {
  return id.startsWith("ctx-") ? construireContexte(id.replace("ctx-", "") as VarianteContexte) : construireAvecVarianteId(id);
}

/** Profil de l'adaptateur mixte (variantes en contexte : aucun cas particulier). */
const CAS_MIXTE = casParticulierFacultatif<ExerciceComposeePoint | ExerciceContexte>("56gen53", (x) => (estContexte(x) ? { casParticulier: null } : profilComposeePoint(x)));

export function App56gen53() {
  return (
    <AppMixte56<ExerciceComposeePoint, ExerciceContexte, PhaseContexte>
      catalogue={CATALOGUE_56GEN53}
      genererLibreAdaptateur={genererExerciceComposeePoint}
      genererLibre={genererExercice56gen53Libre}
      genererVariante={variante56gen53}
      estNouvelle={estContexte}
      casParticulier={CAS_MIXTE}
      genererLibreNouvelle={genererContexte}
      rendreAncienne={(p) => <App56gen53Ancienne key={p.key} premier={p.premier} controle={p.controle} />}
      configNouvelle={{ id: "56gen53", titre: "Composée en un point", eyebrow: "5e (6h) — Entraînement", sousTitre: "Limites et asymptotes", definition: DEFINITION_CONTEXTE }}
    />
  );
}
