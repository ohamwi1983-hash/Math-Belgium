// Copie 5e (6h) de `5e-4h/components/SegmentsInline.tsx` (56gen100 ← 5gen35, chantier D2 « Dérivées et applications » du 07/12/2026) — copiée pour que les deux années puissent diverger.
import { Katex } from "../../../../5e-4h/components/Katex";
import { TexteInsistance } from "../../../../components/TexteInsistance";

export type SegmentTexte = { type: "texte"; valeur: string } | { type: "katex"; valeur: string };

interface Props {
  segments: SegmentTexte[];
}

/**
 * Rendu générique d'un tableau de segments texte/KaTeX — "prose + fragments KaTeX courts", jamais
 * une phrase entière passée à KaTeX (même précaution que le reste du projet contre le débordement
 * horizontal mobile d'un bloc `\text{...}` monolithique). Réutilisé par plusieurs composants de
 * "Boîte à moustaches" (consignes/aides/révélations à notation indicielle,
 * `promptgen36modifications.md`) plutôt que dupliqué à chaque site consommateur — le nombre de
 * fragments par phrase y est trop élevé pour le patron plus léger `{avant, latex, apres}` utilisé
 * ailleurs dans le projet pour un seul fragment isolé.
 */
export function SegmentsInline({ segments }: Props) {
  return (
    <>
      {segments.map((segment, index) =>
        segment.type === "texte" ? <span key={index}><TexteInsistance texte={segment.valeur} debutDePhrase={index === 0} /></span> : <Katex key={index} expression={segment.valeur} />,
      )}
    </>
  );
}
