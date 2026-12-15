// Copie 6e (4h) de `src/entrainement/6e-6h/App6gen46.tsx` (64gen76, « Analyse combinatoire », chantier GÉNÉRATEURS B du 14/12/2026).
import type { ExerciceDenombrementCombinatoirePur } from "./generateurs64/problemesDenombrement64/core6e/denombrementCombinatoirePur.types";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceDenombrementCombinatoirePur } from "./generateurs64/problemesDenombrement64/generateurs6e/denombrementCombinatoirePur";
import type { IdVarianteDenombrementCombinatoirePur } from "./generateurs64/problemesDenombrement64/generateurs6e/denombrementCombinatoirePur";
import type { PhaseDenombrementCombinatoirePur } from "./generateurs64/problemesDenombrement64/moteur6e/typesDenombrementCombinatoirePur";
import { phasesPourExercice } from "./generateurs64/problemesDenombrement64/moteur6e/typesDenombrementCombinatoirePur";
import { correctionDetailleeDenombrementCombinatoirePur } from "./generateurs64/problemesDenombrement64/generateurs6e/denombrementCombinatoirePur/corrigeDetaille";
import { corrigeDeLEcran } from "../6e-6h/ui6e/corrigeCombinatoire";
import { CorrigeDetailleEcran } from "../components/CorrigeDetailleEcran";
import { DEFINITION_6GEN46, attentesDenombrementCombinatoirePur } from "./generateurs64/problemesDenombrement64/moteur6e/verificationDenombrementCombinatoirePur";
import { FORMAT_6GEN46 } from "./generateurs64/problemesDenombrement64/ui6e/formatDenombrementCombinatoirePur";
import { AppCombinatoire64 } from "./commun64/AppCombinatoireB64";
import type { ConfigAppCombinatoire64 } from "./commun64/AppCombinatoireB64";

/**
 * `64gen76` — Problèmes de dénombrement (6e (4h), « Analyse combinatoire », processus 3 TRANSFÉRER), copie de `6gen46`
 * réduite aux familles du manuel 4h : A poker (ex. 18, jeu de 32 cartes), C réglages indépendants Bₙᵖ = nᵖ (ex. 7 a, 11 a,
 * 14 a, 20 a), D trois dés (ex. 27, prince de Toscane). B (groupes sans nom) retirée. Appli : copie 4h de
 * `AppCombinatoire` (en-tête 6e (4h)). Sans cas particulier (celui de 6gen46 était propre à B).
 * Socle commun du chapitre (`AppCombinatoire`) : `?code=`, illisible gratuit, choix fermés seuls sur
 * leur écran à une tentative, aides à deux niveaux, explication après échec.
 */
const CONFIG: ConfigAppCombinatoire64<ExerciceDenombrementCombinatoirePur, PhaseDenombrementCombinatoirePur> = {
  id: "64gen76",
  titre: "Problèmes de dénombrement",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceDenombrementCombinatoirePur,
  genererVariante: (id) => construireAvecVarianteId(id as IdVarianteDenombrementCombinatoirePur),
  definition: DEFINITION_6GEN46,
  attentes: attentesDenombrementCombinatoirePur,
  format: FORMAT_6GEN46,
  corrigeDetaille: (e, p) => <CorrigeDetailleEcran etapes={corrigeDeLEcran(correctionDetailleeDenombrementCombinatoirePur(e), phasesPourExercice(e), p)} />,
};

export function App64gen76() {
  return <AppCombinatoire64 config={CONFIG} />;
}
