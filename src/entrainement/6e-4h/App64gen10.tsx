import { AppMixte64 } from "./commun64/AppMixte64";
import { App64gen10Exp } from "./generateurs64/graphiqueDerivee/App6gen8";
import { App64gen10Log } from "./generateurs64/graphiqueDerivee/App6gen20";
import { adaptateur64gen10, estLog64gen10 } from "./generateurs64/graphiqueDerivee/exportEvaluation64";
import type { Exercice64gen10 } from "./generateurs64/graphiqueDerivee/exportEvaluation64";
import type { ExerciceGraphiqueDeriveeExponentielle } from "../6e-6h/core6e/graphiquesDeriveeExponentielles.types";
import type { ExerciceGraphiqueDeriveeLogarithme } from "./generateurs64/graphiqueDerivee/core6e/graphiqueDeriveeLogarithme.types";

/**
 * `64gen10` — « Graphique de la fonction dérivée » (6e (4h), « Fonctions exponentielles et logarithmes », ex. 28 du
 * manuel). Copie séparée qui RÉUNIT deux générateurs 6e (6h) faits sur mesure, chacun avec ses écrans d'origine :
 * 6gen8 (exponentielles : a·x·eˣ, (e^{kx} + e^{−kx})/2) et 6gen20 (logarithmes : k·log_a(x)/x, k·x·ln x). L'appli
 * mixte tient l'exercice courant (`?code=` : mêmes fonctions que l'adaptateur papier `adaptateur64gen10`).
 */
export function App64gen10() {
  return (
    <AppMixte64<ExerciceGraphiqueDeriveeExponentielle, ExerciceGraphiqueDeriveeLogarithme>
      catalogue={adaptateur64gen10.catalogueVariantes ?? []}
      genererLibre={adaptateur64gen10.genererInstance}
      genererVariante={(id) => adaptateur64gen10.genererInstanceAvecVariante!(id)}
      estB={(x: Exercice64gen10): x is ExerciceGraphiqueDeriveeLogarithme => estLog64gen10(x)}
      rendreA={(p) => <App64gen10Exp key={p.key} premier={p.premier} controle={p.controle} />}
      rendreB={(p) => <App64gen10Log key={p.key} premier={p.premier} controle={p.controle} />}
    />
  );
}
