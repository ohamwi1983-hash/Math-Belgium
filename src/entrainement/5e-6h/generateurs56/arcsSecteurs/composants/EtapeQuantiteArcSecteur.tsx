// Copie 5e (6h) de `5e-4h/components5e/EtapeQuantiteArcSecteur.tsx` (56gen30 ← 5gen6, chantier D1 du 02/12/2026) — copiée pour que les deux années puissent diverger.
import { useState } from "react";
import type { ExerciceModeDeuxVersTrois, QuantiteArcSecteur } from "../../../../5e-4h/core5e/arcsSecteurs.types";
import { consigneQuantite, formulesDisponibles, latexAideNiveau2ArcSecteur, quantitesConnuesJusqua, texteAideNiveau1ArcSecteur } from "../ui/formatArcsSecteurs";
import { aidesQuantiteArcSecteur, messageCibleArcSecteur } from "../../../../5e-4h/ui5e/aidesTrigonometrie";
import { AidesTrig, RetourSaisieTrig, estLisible, useTentativeLisible } from "../../../../5e-4h/components5e/RetourSaisieTrig";
import { ApercuExpressionLatex } from "../../../../5e-4h/components/ApercuExpressionLatex";
import { ValidationEcran } from "../../../../components/ValidationEcran";
import type { ValidationEtapeProps } from "../../../../components/ValidationEcran";
import { BoutonAide } from "../../../../5e-4h/components5e/BoutonAide";
import type { StatutVerification } from "../../../../5e-4h/moteur/statutVerification";

/** Exemples HORS de la plage des réponses possibles (même avec la tolérance) : θ_rad ≥ 10° ≈ 0,17,
 * s et A ≥ 0,35, r ≥ 2 entier, θ° multiple de 5 — virgule décimale (audit 5e ch. 2, point 2 :
 * « ex : 5*pi/6 ou 2.62 » était parfois la réponse attendue). */
const PLACEHOLDERS: Record<QuantiteArcSecteur, string> = {
  thetaDeg: "ex : 37,5",
  thetaRad: "ex : π/50 ou pi/50",
  r: "ex : 1,5",
  l: "ex : π/50 ou pi/50",
  A: "ex : π/50 ou pi/50",
};

interface Props {
  exercice: ExerciceModeDeuxVersTrois;
  phase: QuantiteArcSecteur;
  tentativesUtilisees: number;
  tentativesMax: number;
  niveauAide: number;
  niveauAideMax: number;
  onActiverAide: () => void;
  onValider: (texte: string) => void;
  /** Statut à 3 valeurs calculé côté présentation (promptcorrectionsregroupees.md, A.1), jamais
   * consommé par le score — optionnel, comportement générique inchangé sans lui. */
  diagnostiquer?: (texte: string) => StatutVerification;
  /** Présent une fois l'écran terminé (bonne réponse, ou tentatives épuisées) — gèle le
   * champ, remplace "Valider" par le bloc `ValidationEcran` (convention CLAUDE.md,
   * "validation/invalidation avant de passer à l'écran suivant"). */
  validation?: ValidationEtapeProps | null;
}

/**
 * Écran UNIQUE, paramétré par la quantité manquante courante — les 3 écrans du mode "deuxVersTrois"
 * (jamais plus de 3 pour un même exercice) réutilisent tous ce composant, seul `phase` change.
 * Bloc de données FIXE (les 2 données de départ, `exercice.connues`) affiché une seule fois dans
 * l'en-tête de l'exercice (`App5gen6.tsx`, `EnTeteExercice`, blocDonnees) — jamais répété ici. Les
 * quantités déjà résolues aux écrans précédents sont présentées par `RecapitulatifPanel`
 * (`App5gen6.tsx`, `ui5e/recapitulatifArcSecteur.ts`), plus l'ancien bloc "état actuel" local
 * (`segmentsEtatActuelArcSecteur`, retiré ici — doublon visuel). `connues`
 * (`quantitesConnuesJusqua`, données + déjà résolues) reste utilisée telle quelle pour les aides,
 * qui doivent connaître tout ce qui est déjà disponible côté élève, pas seulement les données de
 * départ.
 */
export function EtapeQuantiteArcSecteur({ exercice, phase, tentativesUtilisees, tentativesMax, niveauAide, niveauAideMax, onActiverAide, onValider, diagnostiquer, validation}: Props) {
  const [texte, setTexte] = useState("");
  const saisie = useTentativeLisible<string>();
  const montrerErreurs = tentativesUtilisees > 0;
  const texteErronee = saisie.illisible || (montrerErreurs && !!diagnostiquer && diagnostiquer(texte) !== "correct");
  const connues = quantitesConnuesJusqua(exercice, phase);
  const substituee = formulesDisponibles(phase, connues)[0].requiert.every((q) => connues.includes(q));

  /** Saisie illisible : rien n'est transmis au moteur (aucune tentative consommée). */
  function valider() {
    if (texte.trim() === "") return;
    saisie.tenter(texte, estLisible(diagnostiquer?.(texte)), onValider);
  }

  return (
    <div>
      <p className="prompt-text">{consigneQuantite(phase)}</p>
      <ApercuExpressionLatex texte={texte} />
      <input type="text" className={`text-input${texteErronee ? " is-erronee" : ""}`} value={texte} onChange={(e) => setTexte(e.target.value)} placeholder={PLACEHOLDERS[phase]} />
      <AidesTrig niveauAide={niveauAide} aides={aidesQuantiteArcSecteur(texteAideNiveau1ArcSecteur(phase, connues), latexAideNiveau2ArcSecteur(exercice, phase, connues), substituee)} />
      {!validation && (
        <>
        <BoutonAide niveauAide={niveauAide} niveauAideMax={niveauAideMax} onActiverAide={onActiverAide} />
        <button type="button" className="btn btn-primary" disabled={texte.trim() === ""} onClick={valider}>
          Valider
        </button>
        <RetourSaisieTrig
          illisible={saisie.illisible}
          champ={phase === "thetaRad" ? "angleRad" : phase === "thetaDeg" ? "angleDeg" : phase === "A" ? "aire" : "longueur"}
          tentativesUtilisees={tentativesUtilisees}
          tentativesMax={tentativesMax}
          cible={montrerErreurs && saisie.soumise ? messageCibleArcSecteur(saisie.soumise, exercice, phase) : null}
        />
        </>
      )}
      {validation && <ValidationEcran {...validation} />}
    </div>
  );
}
