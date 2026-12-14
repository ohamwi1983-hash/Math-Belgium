import { AppMixte56 } from "../5e-6h/commun56/AppMixte56";
import { App64gen14Log } from "./generateurs64/detectiveExpLog/App6gen88";
import { adaptateur64gen14, estExp64gen14 } from "./generateurs64/detectiveExpLog/exportEvaluation64";
import type { ExerciceDetectiveLogarithmes } from "./generateurs64/detectiveExpLog/core6e/detectiveLogarithmes.types";
import type { ExerciceDetectiveExp } from "./generateurs64/detectiveExpLog/core6e/detectiveExponentielles.types";
import { genererExerciceDetectiveExp } from "./generateurs64/detectiveExpLog/generateurs6e/detectiveExponentielles";
import { DEFINITION_DETECTIVE_EXP } from "./generateurs64/detectiveExpLog/ui6e/definitionDetectiveExponentielles";
import type { PhaseDetectiveExp } from "./generateurs64/detectiveExpLog/ui6e/formatDetectiveExponentielles";

/**
 * `64gen14` — « Le détective d'erreurs : exponentielles et logarithmes » (6e (4h), processus 3 TRANSFÉRER). Copie
 * séparée qui RÉUNIT deux générateurs 6e (6h) : 6gen88 (logarithmes, appli faite sur mesure, copiée) et 6gen144
 * (exponentielles, socle d'écrans `AppEcransTrigo`, définition copiée). Même mécanique des deux côtés : la copie d'un
 * élève fictif contient UNE ligne fausse — la ligne (choix), l'erreur (quatre descriptions), la correction (champs).
 * L'appli mixte de la 5e (6h) (`AppMixte56`, importée) tient l'exercice courant ; `?code=` : mêmes fonctions que
 * l'adaptateur papier `adaptateur64gen14`.
 */
export function App64gen14() {
  return (
    <AppMixte56<ExerciceDetectiveLogarithmes, ExerciceDetectiveExp, PhaseDetectiveExp>
      catalogue={adaptateur64gen14.catalogueVariantes ?? []}
      genererLibreAdaptateur={adaptateur64gen14.genererInstance as () => ExerciceDetectiveLogarithmes}
      genererLibre={adaptateur64gen14.genererInstance}
      genererVariante={(id) => adaptateur64gen14.genererInstanceAvecVariante!(id)}
      estNouvelle={(x): x is ExerciceDetectiveExp => estExp64gen14(x)}
      rendreAncienne={(p) => <App64gen14Log key={p.key} premier={p.premier} controle={p.controle} />}
      configNouvelle={{
        id: "64gen14",
        titre: "Le détective d'erreurs : exponentielles et logarithmes",
        definition: DEFINITION_DETECTIVE_EXP,
        eyebrow: "6e (4h) — Entraînement",
        sousTitre: "Fonctions exponentielles et logarithmes",
      }}
      genererLibreNouvelle={genererExerciceDetectiveExp}
    />
  );
}
