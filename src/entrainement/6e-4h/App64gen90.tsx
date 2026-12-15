// Copie 6e (4h) de `src/entrainement/6e-6h/App6gen51.tsx` (64gen90, « Variables aléatoires et lois de probabilités », chantier GÉNÉRATEURS B du 15/12/2026).
import type { ReactNode } from "react";
import type { ExerciceLoiNormale } from "./generateurs64/loiNormale64/core6e/loiNormale.types";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceLoiNormale } from "./generateurs64/loiNormale64/generateurs6e/loiNormale";
import { arrondir, bornesZ } from "./generateurs64/loiNormale64/generateurs6e/loiNormale/calculs";
import type { PhaseLoiNormale } from "./generateurs64/loiNormale64/moteur6e/typesLoiNormale";
import { DEFINITION_6GEN51, attentesLoiNormale } from "./generateurs64/loiNormale64/moteur6e/verificationLoiNormale";
import { FORMAT_6GEN51, xTexte, zTexte } from "./generateurs64/loiNormale64/ui6e/formatLoiNormale";
import { AppCombinatoire64 } from "./commun64/AppCombinatoire64";
import { phasesPourExercice } from "./generateurs64/loiNormale64/moteur6e/typesLoiNormale";
import { correctionDetailleeLoiNormale } from "./generateurs64/loiNormale64/generateurs6e/loiNormale/corrigeDetaille";
import { corrigeDeLEcran } from "../6e-6h/ui6e/corrigeCombinatoire";
import { CorrigeDetailleEcran } from "../components/CorrigeDetailleEcran";
import type { ConfigAppCombinatoire } from "./commun64/AppCombinatoire64";
import { CourbeGauss } from "./generateurs64/loiNormale64/components6e/CourbeGauss";
import type { EtiquetteGauss } from "./generateurs64/loiNormale64/components6e/CourbeGauss";
import { TablePhi } from "../components/TablePhi";
import { casParticulierFacultatif } from "../export/casParticulierFacultatif";
import { profilLoiNormale } from "./generateurs64/loiNormale64/generateurs6e/loiNormale/exportEvaluation";

/**
 * `64gen90` — Loi normale (6e (4h), « Variables aléatoires et lois de probabilités »), copie allégée de `6gen51` : familles B
 * (sens direct en contexte) et D (sens inverse en contexte) ; table de Φ CONSULTABLE sous la consigne, courbe de Gauss avec
 * l'aire cherchée hachurée. Appli : `commun64/AppCombinatoire64` (copie 4h de `AppCombinatoire`, en-tête « 6e (4h) »).
 */
function figure(e: ExerciceLoiNormale): ReactNode {
  const avecZero = (l: EtiquetteGauss[], texte = "0") => (l.every((x) => Math.abs(x.z) > 0.45) ? [...l, { z: 0, texte }] : l);
  switch (e.famille) {
    case "A":
    case "B": {
      const { z1, z2 } = bornesZ(e);
      const aire = e.sousType === "inferieur" ? { de: null, a: z1 } : e.sousType === "superieur" ? { de: z1, a: null } : { de: z1, a: z2 };
      const txt = (z: number, x: number) => (e.famille === "A" ? zTexte(z) : xTexte(x));
      const lab: EtiquetteGauss[] = [{ z: z1, texte: txt(z1, e.famille === "B" ? e.x1 : 0) }];
      if (z2 !== null) lab.push({ z: z2, texte: txt(z2, e.famille === "B" ? (e.x2 as number) : 0) });
      return <CourbeGauss aires={[aire]} etiquettes={avecZero(lab, e.famille === "A" ? "0" : xTexte(e.mu))} axe={e.famille === "A" ? "z" : e.contexte.unite} description="Courbe de Gauss : l'aire hachurée est la probabilité cherchée." />;
    }
    case "C":
    case "D": {
      const l = e.famille === "C" ? "t" : "a";
      const z = e.famille === "C" ? e.t : e.z;
      const centre = e.famille === "C" ? "0" : xTexte(e.mu);
      const aires = e.sousType === "inferieur" ? [{ de: null, a: z }] : e.sousType === "superieur" ? [{ de: z, a: null }] : e.sousType === "centre" ? [{ de: -z, a: z }] : [{ de: 0, a: z }];
      const lab: EtiquetteGauss[] = [{ z, texte: l }];
      if (e.sousType === "centre") lab.push({ z: -z, texte: e.famille === "C" ? "−t" : "" });
      return <CourbeGauss aires={aires} etiquettes={avecZero(lab, centre)} axe={e.famille === "C" ? "z" : e.contexte.unite} description="Courbe de Gauss : l'aire hachurée correspond à la probabilité donnée ; la borne cherchée est nommée." />;
    }
    case "E": {
      const k = e.k;
      const aires = !e.unCote ? [{ de: null, a: -k }, { de: k, a: null }] : e.coteDemande === "superieur" ? [{ de: k, a: null }] : [{ de: null, a: -k }];
      const lab: EtiquetteGauss[] = [
        { z: -k, texte: xTexte(arrondir(e.mu - k * e.sigma, 2)) },
        { z: 0, texte: xTexte(e.mu) },
        { z: k, texte: xTexte(arrondir(e.mu + k * e.sigma, 2)) },
      ];
      return <CourbeGauss aires={aires} etiquettes={lab} axe={e.contexte.unite} description="Courbe de Gauss : l'aire hachurée est la proportion cherchée." />;
    }
  }
}

const CONFIG: ConfigAppCombinatoire<ExerciceLoiNormale, PhaseLoiNormale> = {
  id: "64gen90",
  titre: "Loi normale",
  sousTitre: "Variables aléatoires et lois de probabilités",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceLoiNormale,
  genererVariante: construireAvecVarianteId,
  // Tirages neufs sans cas particulier (« cas particulier facultatif partout », 10/12/2026).
  casParticulier: casParticulierFacultatif("64gen90", profilLoiNormale),
  definition: DEFINITION_6GEN51,
  attentes: attentesLoiNormale,
  format: FORMAT_6GEN51,
  complement: (e) => (
    <>
      {figure(e)}
      {e.famille !== "E" && <TablePhi />}
    </>
  ),
  // Corrigé « comme au tableau » de l'écran (lot E) : même source que le papier, une lettre par écran.
  corrigeDetaille: (e, p) => <CorrigeDetailleEcran etapes={corrigeDeLEcran(correctionDetailleeLoiNormale(e), phasesPourExercice(e), p)} />,
};

export function App64gen90() {
  return <AppCombinatoire64 config={CONFIG} />;
}
