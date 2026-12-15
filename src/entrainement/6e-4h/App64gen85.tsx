// Copie 6e (4h) de `6e-6h/App6gen50.tsx` (64gen85 ← 6gen50, « Variables aléatoires et lois de probabilités », chantier GÉNÉRATEURS A du chapitre 7, 15/12/2026) — socle copié `commun64/AppCombinatoire64` (en-tête « 6e (4h) — Entraînement », sous-titre du chapitre, exemples « ex : … ») ; composants d'affichage IMPORTÉS de 6e-6h.
import type { ExerciceLoiBinomiale } from "./generateurs64/loiBinomiale64/core/loiBinomiale.types";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceLoiBinomiale } from "./generateurs64/loiBinomiale64";
import { loiBinomialeExacte, pDiagramme } from "./generateurs64/loiBinomiale64/familleB";
import type { PhaseLoiBinomiale } from "./generateurs64/loiBinomiale64/moteur/typesLoiBinomiale";
import { DEFINITION_6GEN50, attentesLoiBinomiale } from "./generateurs64/loiBinomiale64/moteur/verificationLoiBinomiale";
import { versNombre } from "../6e-6h/moteur6e/saisieCombinatoire";
import { FORMAT_6GEN50 } from "./generateurs64/loiBinomiale64/ui/formatLoiBinomiale";
import { AppCombinatoire64 } from "./commun64/AppCombinatoire64";
import type { ConfigAppCombinatoire } from "./commun64/AppCombinatoire64";
import { DiagrammeBarres } from "../6e-6h/components6e/DiagrammeBarres";
import { phasesPourExercice } from "./generateurs64/loiBinomiale64/moteur/typesLoiBinomiale";
import { correctionEcranLoiBinomiale } from "./generateurs64/loiBinomiale64/corrigeDetaille";
import { corrigeDeLEcran } from "../6e-6h/ui6e/corrigeCombinatoire";
import { CorrigeDetailleEcran } from "../components/CorrigeDetailleEcran";

/**
 * `6gen50` — Loi binomiale (6e ch. 8, § 2, processus 2 APPLIQUER). Socle commun du ch. 7
 * (`AppCombinatoire`, audit du ch. 8, lot B). Écran « diagramme » : trois diagrammes en barres côte à
 * côte (le juste, son miroir, 𝓑(n ; 0,5)), dans un ordre tiré au hasard.
 */
function Diagrammes({ e }: { e: ExerciceLoiBinomiale & { famille: "B" } }) {
  const lois = e.ordreDiagrammes.map((quoi) => loiBinomialeExacte(e.n, pDiagramme(e, quoi)).map(versNombre));
  const maximum = Math.max(...lois.flat());
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(96px, 1fr))", gap: 8, margin: "8px 0" }}>
      {lois.map((loi, i) => (
        <DiagrammeBarres key={i} titre={`Diagramme ${i + 1}`} probabilites={loi} maximum={maximum} />
      ))}
    </div>
  );
}

const CONFIG: ConfigAppCombinatoire<ExerciceLoiBinomiale, PhaseLoiBinomiale> = {
  id: "64gen85",
  titre: "Loi binomiale",
  sousTitre: "Variables aléatoires et lois de probabilités",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceLoiBinomiale,
  genererVariante: construireAvecVarianteId,
  definition: DEFINITION_6GEN50,
  attentes: attentesLoiBinomiale,
  format: FORMAT_6GEN50,
  complement: (e, p) => (e.famille === "B" && p === "bDiagramme" ? <Diagrammes e={e} /> : null),
  // Corrigé « comme au tableau » de l'écran (lot E) : même source que le papier, une lettre par écran.
  corrigeDetaille: (e, p) => <CorrigeDetailleEcran etapes={corrigeDeLEcran(correctionEcranLoiBinomiale(e), phasesPourExercice(e), p)} />,
};

export function App64gen85() {
  return <AppCombinatoire64 config={CONFIG} />;
}
