// Copie 5e (6h) de `5e-4h/components5e/LectureGraphiqueDeriveesGraph.tsx` (56gen90 ← 5gen30, chantier D1 « Dérivées et applications » du 07/12/2026) — copiée pour que les deux années puissent diverger.
import { Line, Mafs, Plot, Point, Polygon } from "mafs";
import "mafs/core.css";
import type { ExerciceLectureGraphiqueDerivees } from "../../../../5e-4h/core5e/lectureGraphiqueDerivees.types";
import { EPAISSEUR_TRAIT_ACCENTUE, EPAISSEUR_TRAIT_DISCRETE, RATIO_GRAPHE, ZOOM_MAX, ZOOM_MIN } from "../../../../5e-4h/ui/mafsTransformation";
import { calculerViewBoxLectureGraphiqueDerivees, calculerZoneSurlignage, construireMarqueursPointIsole, construireSegmentsDerivees } from "../ui/lectureGraphiqueDeriveesCourbe";
import type { ZoneSurlignage } from "../ui/lectureGraphiqueDeriveesCourbe";
import { FenetreVisibleXY5e, GrilleAdaptative5e } from "../../../../5e-4h/components5e/mafsGraphPartage5e";
import { useLargeurConteneur } from "../../../../5e-4h/components/useLargeurConteneur";
import "../../../../5e-4h/components5e/lectureGraphiqueLimites.css";

interface Props {
  exercice: ExerciceLectureGraphiqueDerivees;
  /** Aide VISUELLE — surligne une bande autour d'un point déjà connu. */
  surlignage?: ZoneSurlignage | null;
}

const COULEUR_COURBE = "#d6336c";
const COULEUR_SURLIGNAGE = "#37b24d";
const LARGEUR_PAR_DEFAUT = 480;
const LARGEUR_MIN = 280;
const LARGEUR_MAX = 560;

/**
 * Graphe Mafs pour 5gen30. Fenêtre x FIXE ([−8 ; 8]) et repère NON isotrope
 * (`preserveAspectRatio={false}`) : sans cela, Mafs élargissait la fenêtre x jusqu'à ±25 sur grand
 * écran (audit 5e ch. 5). Aucun marqueur d'extremum ni de point d'inflexion : l'élève les lit sur la
 * forme de la courbe. Le doigt fait défiler la page verticalement (règle CSS de 5gen22 réutilisée).
 */
export function LectureGraphiqueDeriveesGraph({ exercice, surlignage }: Props) {
  const [wrapperRef, largeurMesuree] = useLargeurConteneur<HTMLDivElement>();
  const largeur = Math.min(LARGEUR_MAX, Math.max(LARGEUR_MIN, largeurMesuree || LARGEUR_PAR_DEFAUT));
  const hauteur = largeur / RATIO_GRAPHE;

  const viewBox = calculerViewBoxLectureGraphiqueDerivees(exercice);
  const marqueurs = construireMarqueursPointIsole(exercice);
  const zoneBande = surlignage ? calculerZoneSurlignage(exercice, surlignage) : null;
  const { infini } = exercice.asymptotique;
  // Nombres de la grille : ils évitent la courbe et les asymptotes (fenêtre élargie pour le pan / zoom).
  const largeurX = viewBox.x[1] - viewBox.x[0];
  const hauteurY = viewBox.y[1] - viewBox.y[0];
  const courbesEvitees = [
    ...construireSegmentsDerivees(exercice, viewBox.x[0] - 3 * largeurX, viewBox.x[1] + 3 * largeurX, [viewBox.y[0] - 3 * hauteurY, viewBox.y[1] + 3 * hauteurY]).map((s) => ({ evaluer: s.evaluer, domaine: s.domaine })),
    ...(infini.type === "horizontale" ? [{ evaluer: () => infini.limitePlusInfini }, { evaluer: () => infini.limiteMoinsInfini }] : []),
    ...(infini.type === "oblique" ? [{ evaluer: (x: number) => infini.pente * x + infini.ordonnee }] : []),
  ];

  return (
    <div className="mafs-graph graphe-lecture-limites" ref={wrapperRef} data-testid="mafs-graph-lecture-graphique-derivees">
      <Mafs width={largeur} height={hauteur} viewBox={{ x: viewBox.x, y: viewBox.y, padding: 0 }} preserveAspectRatio={false} pan={true} zoom={{ min: ZOOM_MIN, max: ZOOM_MAX }}>
        <GrilleAdaptative5e largeur={largeur} hauteur={hauteur} courbes={courbesEvitees} verticales={exercice.asymptotique.vas.map((va) => va.position)} />

        {zoneBande && (
          <Polygon
            points={[
              [zoneBande[0], viewBox.y[0]],
              [zoneBande[1], viewBox.y[0]],
              [zoneBande[1], viewBox.y[1]],
              [zoneBande[0], viewBox.y[1]],
            ]}
            color={COULEUR_SURLIGNAGE}
            fillOpacity={0.18}
            strokeOpacity={0}
          />
        )}

        <FenetreVisibleXY5e largeur={largeur} hauteur={hauteur}>
          {(visible, visibleY) =>
            construireSegmentsDerivees(exercice, visible[0], visible[1], visibleY).map((segment, index) => (
              <Plot.OfX key={index} y={segment.evaluer} domain={segment.domaine} color={COULEUR_COURBE} weight={EPAISSEUR_TRAIT_ACCENTUE} />
            ))
          }
        </FenetreVisibleXY5e>

        {exercice.asymptotique.vas.map((va, index) => (
          <Line.PointAngle key={`va-${index}`} point={[va.position, 0]} angle={Math.PI / 2} color={COULEUR_COURBE} style="dashed" weight={EPAISSEUR_TRAIT_DISCRETE} opacity={0.5} />
        ))}

        {infini.type === "horizontale" && <Line.PointAngle point={[0, infini.limitePlusInfini]} angle={0} color={COULEUR_COURBE} style="dashed" weight={EPAISSEUR_TRAIT_DISCRETE} opacity={0.5} />}
        {infini.type === "horizontale" && infini.limiteMoinsInfini !== infini.limitePlusInfini && (
          <Line.PointAngle point={[0, infini.limiteMoinsInfini]} angle={0} color={COULEUR_COURBE} style="dashed" weight={EPAISSEUR_TRAIT_DISCRETE} opacity={0.5} />
        )}
        {infini.type === "oblique" && <Line.PointSlope point={[0, infini.ordonnee]} slope={infini.pente} color={COULEUR_COURBE} style="dashed" weight={EPAISSEUR_TRAIT_DISCRETE} opacity={0.5} />}

        {marqueurs.map((m, index) => (
          <Point key={index} x={m.x} y={m.y} color={COULEUR_COURBE} />
        ))}
      </Mafs>
    </div>
  );
}
