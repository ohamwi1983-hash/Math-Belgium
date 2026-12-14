import { AppDeuxCopies64 } from "./commun64/AppDeuxCopies64";
import { App64gen6Expo } from "./App64gen6Expo";
import { App64gen6Log } from "./App64gen6Log";
import type { ExerciceInequationExponentielle } from "../6e-6h/core6e/inequationsExponentielles.types";
import type { ExerciceInequationLogarithmique } from "../6e-6h/core6e/inequationsLogarithmiques.types";
import { CATALOGUE_INEQUATIONS_64, construireInequation64, estInequationLog, genererInequation64, profilInequation64 } from "./generateurs64/inequations";
import { casParticulierFacultatif } from "../export/casParticulierFacultatif";

/**
 * `64gen6` — « Résoudre une inéquation exponentielle ou logarithmique » (6e (4h), « Fonctions exponentielles et
 * logarithmes », ex. 49 et 50 du manuel 4h, « Pour aller plus loin ») : UN générateur, deux copies séparées des
 * générateurs de la 6e (6h) — `App64gen6Expo` (copie de 6gen10) et `App64gen6Log` (copie de 6gen15) —, chacune avec
 * ses écrans d'origine, réduites aux familles du manuel 4h. Tirage et `?code=` : `generateurs64/inequations`.
 */
const CAS = casParticulierFacultatif("64gen6", profilInequation64);

export function App64gen6() {
  return (
    <AppDeuxCopies64<ExerciceInequationExponentielle, ExerciceInequationLogarithmique>
      catalogue={CATALOGUE_INEQUATIONS_64}
      genererLibre={genererInequation64}
      genererVariante={construireInequation64}
      casParticulier={CAS}
      estB={estInequationLog}
      rendreA={(p) => <App64gen6Expo key={p.key} premier={p.premier} controle={p.controle} />}
      rendreB={(p) => <App64gen6Log key={p.key} premier={p.premier} controle={p.controle} />}
    />
  );
}
