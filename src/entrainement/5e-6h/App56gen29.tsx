// Copie 5e (6h) de `5e-4h/App5gen56.tsx` (56gen29 ← 5gen56, chantier D1 du 02/12/2026) — copiée pour que les deux années puissent diverger.
import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceArchimedePi } from "./generateurs56/archimedePi/core/archimedePi";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceArchimedePi } from "./generateurs56/archimedePi";
import type { IdVarianteArchimede } from "./generateurs56/archimedePi";
import { DEFINITION_ARCHIMEDE_PI } from "./generateurs56/archimedePi/ui/definitionArchimedePi";
import type { PhaseArchimede } from "./generateurs56/archimedePi/ui/formatArchimedePi";
import { AppMixte56 } from "./commun56/AppMixte56";
import type { PropsAncienne } from "./commun56/AppMixte56";
import { CATALOGUE_TABLEUR, DEFINITION_TABLEUR, estTableur, genererTableur } from "./generateurs56/archimedePi/tableur56";
import type { ExerciceTableur, PhaseTableur } from "./generateurs56/archimedePi/tableur56";

/**
 * `56gen29` — « Encadrer π comme Archimède » (copie enrichie de 5gen56). Variantes d'origine : cinq écrans
 * (α = 180°/n, côtés, encadrement, doublement, nombre de côtés pour un seuil). Variante ajoutée en fin de
 * catalogue : « démarche du tableur » (radians, doublements 6 → 96, encadrement d'Archimède), tirée une fois
 * sur quatre. `?code=` : mêmes fonctions que l'adaptateur papier.
 */
const CONFIG: ConfigAppEcrans<ExerciceArchimedePi, PhaseArchimede> = {
  id: "56gen29",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Fonctions trigonométriques",
  titre: "Encadrer π comme Archimède",
  definition: DEFINITION_ARCHIMEDE_PI,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceArchimedePi,
  genererVariante: (id) => construireAvecVarianteId(id as IdVarianteArchimede),
  largeurFigure: 320,
};

export function App56gen29Ancienne({ premier, controle }: PropsAncienne<ExerciceArchimedePi> = {}) {
  const config: ConfigAppEcrans<ExerciceArchimedePi, PhaseArchimede> = controle
    ? { ...CONFIG, catalogue: controle.catalogue, premierExercice: premier, auNouvelExercice: () => (controle.suivant(), true), auChoixVariante: (id) => (controle.variante(id), true) }
    : CONFIG;
  return <AppEcransTrigo config={config} />;
}

// --- 5e (6h) : variante « démarche du tableur » ajoutée en fin de catalogue (chantier D1) ---------------
const CATALOGUE_56GEN29 = [...CATALOGUE_VARIANTES, ...CATALOGUE_TABLEUR];

/** Tirage de l'appli : « démarche du tableur » une fois sur quatre, sinon le tirage d'origine (celui de
 * l'adaptateur et des `?code=` libres, inchangé). */
export function genererExercice56gen29Libre(): ExerciceArchimedePi | ExerciceTableur {
  return Math.random() < 0.25 ? genererTableur() : genererExerciceArchimedePi();
}

export function variante56gen29(id: string): ExerciceArchimedePi | ExerciceTableur {
  return id === "tableur" ? genererTableur() : construireAvecVarianteId(id as IdVarianteArchimede);
}

export function App56gen29() {
  return (
    <AppMixte56<ExerciceArchimedePi, ExerciceTableur, PhaseTableur>
      catalogue={CATALOGUE_56GEN29}
      genererLibreAdaptateur={genererExerciceArchimedePi}
      genererLibre={genererExercice56gen29Libre}
      genererVariante={variante56gen29}
      estNouvelle={estTableur}
      genererLibreNouvelle={genererTableur}
      rendreAncienne={(p) => <App56gen29Ancienne key={p.key} premier={p.premier} controle={p.controle} />}
      configNouvelle={{ id: "56gen29", titre: "Encadrer π comme Archimède", eyebrow: "5e (6h) — Entraînement", sousTitre: "Fonctions trigonométriques", definition: DEFINITION_TABLEUR }}
    />
  );
}
