import type { EtapeCorrection } from "../../../export/genererFeuilleExercices";
import { calcul, lettreEtape, piege, resultat, texte, utilise } from "../../../export/corrigeTableau";
import { justificationNonOrtho, justificationOrtho, justificationPosition } from "../communOrthogonalite/justifications";
import type { ExercicePD } from "./index";
import type { PhasePD } from "./format";
import { phasesPD, reponse } from "./format";

/** Corrigé « comme au tableau » de `56gen126` : une lettre par écran (position, puis orthogonalité et vocabulaire). */

const t = texte;
type E = ExercicePD;

function etape(e: E, p: PhasePD, l: string): EtapeCorrection[] {
  const s = e.scene;
  if (p === "position")
    return [
      utilise(l, [t("Deux droites de l'espace sont sécantes (un point commun), parallèles (même direction) ou gauches (ni sécantes ni parallèles : aucun plan ne les contient).")]),
      calcul(l, justificationPosition(s, e.d1, e.d2)),
      resultat(l, reponse(e, p)),
      piege(l, [t("Sur un dessin en perspective, deux droites gauches peuvent sembler se croiser : il faut raisonner dans l'espace, pas sur le dessin.")]),
    ];
  return [
    utilise(l, [t("Deux droites sont orthogonales si la parallèle à l'une, menée par un point de l'autre, lui est perpendiculaire. Orthogonales et sécantes : perpendiculaires.")]),
    calcul(l, e.ortho ? justificationOrtho(s, e.d1, e.d2) : justificationNonOrtho(s, e.d1, e.d2)),
    resultat(l, reponse(e, p)),
    piege(l, [t(e.pos === "gauches" ? "Des droites gauches ne sont jamais perpendiculaires, mais elles peuvent être orthogonales." : "« Perpendiculaires » demande deux droites orthogonales ET sécantes.")]),
  ];
}

export function correctionDetailleePD(e: E): EtapeCorrection[] {
  return phasesPD(e).flatMap((p, i) => etape(e, p, lettreEtape(i)));
}
