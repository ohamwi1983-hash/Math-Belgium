// Copie 5e (6h) de `5e-4h/components5e/CourbeGraph.tsx` (56gen55 ← 5gen4, chantier D1 « Limites et asymptotes » du 04/12/2026) — copiée pour que les deux années puissent diverger.
import type { CourbeGraphique, PointGraphique } from "../../../../5e-4h/core5e/composeeGraphique.types";
import type { CouleursGrapheComposee } from "../ui/composeeGraphiqueGraph";
import { svgGrapheComposee } from "../ui/composeeGraphiqueGraph";

interface Props {
  courbe: CourbeGraphique;
  couleurs: CouleursGrapheComposee;
  nom: string;
  /** Point à révéler (aide niveau 2) — nœud RÉEL de `courbe`, avec 2 pointillés vers les axes.
   * `null`/absent tant que l'aide n'a pas atteint ce palier. */
  pointRevele?: PointGraphique | null;
}

/**
 * Une seule courbe de 5gen4 (ligne brisée à nœuds de grille entiers) sur le cadre FIXE [−8 ; 8]² —
 * rendu SVG statique produit par `svgGrapheComposee` (le même que pour le papier), sans zoom ni
 * déplacement : la lecture EXACTE d'une valeur passe par le quadrillage à 1 unité, qui ne doit
 * jamais changer d'échelle (audit du chapitre 1 de 5e, décision G). Composant propre à 5gen4 (aucun
 * autre générateur ne l'utilise).
 */
export function CourbeGraph({ courbe, couleurs, nom, pointRevele }: Props) {
  return (
    <div className="courbe-graph-conteneur">
      <p className="courbe-graph-label">{nom}</p>
      <div className="courbe-graph-svg" dangerouslySetInnerHTML={{ __html: svgGrapheComposee(courbe, { couleurs, pointRevele, titre: `Graphe de ${nom}` }) }} />
    </div>
  );
}
