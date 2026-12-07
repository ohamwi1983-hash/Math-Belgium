// Copie 5e (6h) de `5e-4h/components5e/EtapeComparaisonExtremaBornes.tsx` (56gen88 ← 5gen34, chantier D1 « Dérivées et applications » du 07/12/2026) — copiée pour que les deux années puissent diverger.
import { useEffect, useState } from "react";
import type { ExerciceExtremaBornes } from "../../../../5e-4h/core5e/extremaBornes.types";
import type { ReponseComparaisonBorne } from "../moteur/verificationExtremaBornes";
import { candidatsComparaisonBorne, indexMaxAbsoluBorne, indexMinAbsoluBorne } from "../moteur/verificationExtremaBornes";
import { consigneEcranExtremaBornes, formatCandidatLatex, texteAideNiveau1ExtremaBornes, texteAideNiveau2ExtremaBornes } from "../ui/formatExtremaBornes";
import { Katex } from "../../../../5e-4h/components/Katex";
import { ValidationEcran } from "../../../../components/ValidationEcran";
import type { ValidationEtapeProps } from "../../../../components/ValidationEcran";
import { BoutonAide } from "../../../../5e-4h/components5e/BoutonAide";
import { formatMessageErreur } from "../../../../5e-4h/ui/messageErreur";
import { TexteRiche5e } from "../../../../5e-4h/components5e/TexteRiche5e";
import { AideExtremaBornesBloc } from "./AideExtremaBornesBloc";
import { classeOptionChoixFerme } from "../../../../4e/ui/choixFige";

interface Props {
  exercice: ExerciceExtremaBornes;
  tentativesUtilisees: number;
  tentativesMax: number;
  niveauAide: number;
  niveauAideMax: number;
  onActiverAide: () => void;
  onValider: (reponse: ReponseComparaisonBorne) => void;
  /** Présent une fois l'écran terminé (bonne réponse, ou tentatives épuisées) — gèle le
   * champ, remplace "Valider" par le bloc `ValidationEcran` (convention CLAUDE.md,
   * "validation/invalidation avant de passer à l'écran suivant"). */
  validation?: ValidationEtapeProps | null;
}

/** Écran "comparaison" — LE piège central du générateur : une VRAIE identification parmi TOUTES
 * les valeurs candidates (extrema locaux + les 2 bornes), jamais une confirmation binaire.
 * Interaction : 2 groupes de boutons `.btn.toggle-active` (convention transversale, jamais
 * `.btn-primary` réservé à "Valider") — un groupe "maximum absolu", un groupe "minimum absolu" —
 * chaque bouton porte à la fois la VALEUR et le `t` correspondant (`f(t)=valeur`), donc le choix
 * capture les 2 informations demandées ("quelle valeur ET à quel t") en un seul clic. `useEffect`
 * de resynchronisation si le nombre de candidats change (même patron défensif que
 * `EtapeChampsNumeriquesExtremaBornes.tsx`, bien qu'aucun scénario normal ne le déclenche ici —
 * l'état sélectionné n'est pas un tableau indexé par position). */
export function EtapeComparaisonExtremaBornes({ exercice, tentativesUtilisees, tentativesMax, niveauAide, niveauAideMax, onActiverAide, onValider, validation}: Props) {
  const candidats = candidatsComparaisonBorne(exercice);
  const [indexMax, setIndexMax] = useState<number | null>(null);
  const [indexMin, setIndexMin] = useState<number | null>(null);
  useEffect(() => {
    setIndexMax(null);
    setIndexMin(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [candidats.length]);
  const montrerErreurs = tentativesUtilisees > 0;
  const complet = indexMax !== null && indexMin !== null;

  function classeBouton(groupe: "max" | "min", i: number): string {
    // Écran clos (choix fermé : une seule tentative) : choix JUGÉ — ✗ rouge sur le choix faux, ✓ vert
    // sur la bonne option (`4e/ui/choixFige.ts`).
    if (validation) return classeOptionChoixFerme<number | null>(i, { selection: groupe === "max" ? indexMax : indexMin, choisie: groupe === "max" ? indexMax : indexMin, bonne: groupe === "max" ? indexMaxAbsoluBorne(exercice) : indexMinAbsoluBorne(exercice) });
    const selectionne = groupe === "max" ? indexMax === i : indexMin === i;
    if (!selectionne) return "btn";
    const cibleReelle = groupe === "max" ? indexMaxAbsoluBorne(exercice) : indexMinAbsoluBorne(exercice);
    const erronee = montrerErreurs && i !== cibleReelle;
    return erronee ? "btn toggle-active is-erronee" : "btn toggle-active";
  }

  function valider() {
    if (indexMax === null || indexMin === null) return;
    onValider({ indexMax, indexMin });
  }

  return (
    <div>
      <p className="prompt-text">
        <TexteRiche5e texte={consigneEcranExtremaBornes("comparaison", exercice)} />
      </p>

      <p className="prompt-text prompt-text--question-multiple">
        <TexteRiche5e texte={`Maximum absolu de $f$ sur $[0\\,;\\,${exercice.T}]$ :`} />
      </p>
      <div className="options-grid">
        {candidats.map((c, i) => (
          <button type="button" key={`max-${i}`} className={classeBouton("max", i)} disabled={!!validation} onClick={() => setIndexMax(i)}>
            <Katex expression={formatCandidatLatex(c)} />
          </button>
        ))}
      </div>

      <p className="prompt-text prompt-text--question-multiple">
        <TexteRiche5e texte={`Minimum absolu de $f$ sur $[0\\,;\\,${exercice.T}]$ :`} />
      </p>
      <div className="options-grid">
        {candidats.map((c, i) => (
          <button type="button" key={`min-${i}`} className={classeBouton("min", i)} disabled={!!validation} onClick={() => setIndexMin(i)}>
            <Katex expression={formatCandidatLatex(c)} />
          </button>
        ))}
      </div>

      <AideExtremaBornesBloc niveauAide={niveauAide} niveau1={texteAideNiveau1ExtremaBornes("comparaison", exercice)} niveau2={texteAideNiveau2ExtremaBornes("comparaison", exercice)} />
      {!validation && (
        <>
        <BoutonAide niveauAide={niveauAide} niveauAideMax={niveauAideMax} onActiverAide={onActiverAide} />
        <button type="button" className="btn btn-primary" disabled={!complet} onClick={valider}>
          Valider
        </button>
        {montrerErreurs && (
          <p className="alert-error" role="alert">
            {formatMessageErreur(tentativesUtilisees, tentativesMax)}
          </p>
        )}
        </>
      )}
      {validation && <ValidationEcran {...validation} />}
    </div>
  );
}
