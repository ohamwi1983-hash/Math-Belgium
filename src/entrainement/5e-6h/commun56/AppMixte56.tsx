import { useState } from "react";
import type { ReactNode } from "react";
import { AppEcransTrigo } from "../../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../../5e-4h/components5e/AppEcransTrigo";
import { genererAvecCode, lireCodeDepuisUrl } from "../../export/codeExercice";
import { tirerSansCasParticulier, type CasParticulierFacultatif } from "../../export/casParticulierFacultatif";
import type { DefinitionEcrans } from "../../5e-4h/ui5e/ecransTrigo.types";
import { AppVoie156 } from "./AppVoie156";
import type { ContexteVoie1 } from "./AppVoie156";

/**
 * Appli « mixte » des copies enrichies 5e (6h) (chantier D) : les variantes d'origine gardent l'appli
 * copiée de la 5e (4h) ; les variantes AJOUTÉES EN FIN de catalogue (insérer des termes, données
 * arrondies, quatre termes, fractales, point fixe instable…) passent par le socle d'écrans partagé
 * (`AppEcransTrigo`). Cette appli tient l'exercice courant :
 * - premier exercice : `?code=` (QR code des feuilles) rejoué avec les MÊMES fonctions que l'adaptateur
 *   papier (`genererAvecCode(code, catalogue, genererLibreAdaptateur, genererVariante)`), sinon tirage
 *   `…Libre` (nouvelle variante une fois sur n) ;
 * - « Nouvel exercice » : nouveau tirage `…Libre` ; `SelecteurVarianteDev` : variante choisie (catalogue
 *   COMPLET, nouvelles variantes en fin de liste, des deux côtés).
 * Chaque exercice remonte l'appli concernée (`key`) : aucun état ne passe d'un exercice à l'autre.
 */

export interface ControleMixte {
  /** Catalogue complet (anciennes variantes puis nouvelles), pour `SelecteurVarianteDev`. */
  catalogue: { id: string; label: string }[];
  /** « Nouvel exercice » : la parente tire l'exercice suivant. */
  suivant: () => void;
  /** Variante forcée par le sélecteur. */
  variante: (id: string) => void;
}

export interface PropsAncienne<A> {
  /** Exercice imposé par la parente (absent : comportement d'origine de l'appli copiée). */
  premier?: A;
  controle?: ControleMixte;
}

interface Props<A, N, P extends string, Q extends string = P> {
  catalogue: { id: string; label: string }[];
  /** Tirage libre de l'ADAPTATEUR (anciennes variantes seulement) : sert à rejouer un `?code=` libre. */
  genererLibreAdaptateur: () => A;
  /** Tirage libre de l'appli (`…Libre`) : nouvelle variante une fois sur n. */
  genererLibre: () => A | N;
  genererVariante: (id: string) => A | N;
  /** « Cas particulier facultatif partout » (10/12/2026) : profil de l'adaptateur — les tirages NEUFS (premier
   * exercice sans `?code=`, « Nouvel exercice », variante choisie) ne sortent pas de cas particulier ; un
   * `?code=` rejoue sa graine telle quelle. Absent : tirages d'avant. */
  casParticulier?: CasParticulierFacultatif<A | N>;
  estNouvelle: (x: A | N) => x is N;
  rendreAncienne: (props: PropsAncienne<A> & { key: number }) => ReactNode;
  /** Config du socle d'écrans pour les nouvelles variantes (sans `premierExercice` ni crochets). */
  configNouvelle: Omit<ConfigAppEcrans<N, P>, "premierExercice" | "auNouvelExercice" | "auChoixVariante" | "catalogue" | "genererLibre" | "genererVariante">;
  genererLibreNouvelle: () => N;
  /** Facultatif : tirage libre de l'appli décomposé, la VARIANTE tirée d'abord (hors graine) — un id du catalogue, ou `null`
   * pour le tirage libre de l'adaptateur (`genererLibreAdaptateur`). Même loi que `genererLibre`, mais l'exercice est noté
   * avec sa variante : « Énoncé complet » le rejoue à l'identique (demande du professeur du 18/12/2026). Absent :
   * `genererLibre`, comme avant. */
  varianteLibre?: () => string | null;
  /** « Voie 1 » (`.claude/rules/saisie-reponses.md`) : la nouvelle variante passe par LES ÉCRANS D'ORIGINE de la
   * copie (`AppVoie156`) au lieu du socle d'écrans. `definitionEcran` : définition propre à l'écran (consignes
   * d'écran, phases scindées…) ; absente : `configNouvelle.definition`. Le papier lit toujours la définition
   * d'origine. Absent : socle d'écrans, comme avant. */
  voie1?: {
    rendreEcran: (ctx: ContexteVoie1<N, Q>) => ReactNode;
    definitionEcran?: DefinitionEcrans<N, Q>;
    texteSaisie?: (e: N, phase: Q, valeurs: string[]) => ReactNode;
  };
}

export function AppMixte56<A, N, P extends string, Q extends string = P>(props: Props<A, N, P, Q>) {
  const tirerLibre = (): A | N => {
    if (!props.varianteLibre) return tirerSansCasParticulier(props.casParticulier, props.genererLibre);
    const v = props.varianteLibre();
    return v !== null ? tirerSansCasParticulier(props.casParticulier, () => props.genererVariante(v), v) : tirerSansCasParticulier<A | N>(props.casParticulier, props.genererLibreAdaptateur);
  };
  const [courant, setCourant] = useState<{ x: A | N; cle: number }>(() => {
    const code = lireCodeDepuisUrl();
    const x = code ? genererAvecCode<A | N>(code, props.catalogue, props.genererLibreAdaptateur, props.genererVariante) : tirerLibre();
    return { x, cle: 0 };
  });
  const controle: ControleMixte = {
    catalogue: props.catalogue,
    suivant: () => setCourant((c) => ({ x: tirerLibre(), cle: c.cle + 1 })),
    variante: (id) => setCourant((c) => ({ x: tirerSansCasParticulier(props.casParticulier, () => props.genererVariante(id), id), cle: c.cle + 1 })),
  };
  if (props.estNouvelle(courant.x) && props.voie1) {
    const c = props.configNouvelle;
    return (
      <AppVoie156<N, Q>
        key={courant.cle}
        config={{
          id: c.id,
          titre: c.titre,
          eyebrow: c.eyebrow ?? "5e (6h) — Entraînement",
          sousTitre: c.sousTitre ?? "",
          definition: props.voie1.definitionEcran ?? (c.definition as unknown as DefinitionEcrans<N, Q>),
          catalogue: props.catalogue,
          premierExercice: courant.x,
          largeurFigure: c.largeurFigure,
          auNouvelExercice: controle.suivant,
          auChoixVariante: controle.variante,
          rendreEcran: props.voie1.rendreEcran,
          texteSaisie: props.voie1.texteSaisie,
        }}
      />
    );
  }
  if (props.estNouvelle(courant.x)) {
    const x = courant.x;
    const config: ConfigAppEcrans<N, P> = {
      ...props.configNouvelle,
      catalogue: props.catalogue,
      genererLibre: props.genererLibreNouvelle,
      genererVariante: (id) => {
        const y = props.genererVariante(id);
        return props.estNouvelle(y) ? y : props.genererLibreNouvelle();
      },
      premierExercice: x,
      auNouvelExercice: () => {
        controle.suivant();
        return true;
      },
      auChoixVariante: (id) => {
        controle.variante(id);
        return true;
      },
    };
    return <AppEcransTrigo key={courant.cle} config={config} />;
  }
  return <>{props.rendreAncienne({ key: courant.cle, premier: courant.x as A, controle })}</>;
}
