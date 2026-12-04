// Copie 5e (6h) de `5e-4h/components5e/EtapeChampsLimitesContexte.tsx` (56gen63 ← 5gen23, chantier D2 « Limites et asymptotes » du 04/12/2026) — copiée pour que les deux années puissent diverger.
import { useState } from "react";
import type { ExerciceLimitesContexte } from "../../../../5e-4h/core5e/limitesContexte.types";
import type { PhaseLimitesContexte } from "../moteur/typesLimitesContexte";
import { consignePhaseRiche } from "../ui/formatLimitesContexte";
import { Katex } from "../../../../5e-4h/components/Katex";
import { TexteRiche5e } from "../../../../5e-4h/components5e/TexteRiche5e";
import type { ValidationEtapeProps } from "../../../../components/ValidationEcran";
import { CalculatriceScientifique } from "../../../../5e-4h/components5e/CalculatriceScientifique";
import { PiedEcranFonctions } from "../../../../5e-4h/components5e/PiedEcranFonctions";
import { aidesContexteLimites, cibleContexteLimites, saisieContexteRefusee, texteIllisibleContexte } from "../ui/retoursLimitesContexte";
import { normaliserSigneMoins } from "../../../../../lib/normaliserSaisie";
import type { StatutVerification } from "../../../../5e-4h/moteur/statutVerification";

interface Props {
  exercice: ExerciceLimitesContexte;
  phase: PhaseLimitesContexte;
  /** Labels en LaTeX (chacun déjà terminé par "="), rendus via `Katex` — jamais du texte brut. */
  labels: string[];
  placeholders: string[];
  /** Un champ attend-il seulement une valeur numérique courte (jamais une expression algébrique) ?
   * `true` par défaut pour chaque champ (immense majorité des cas de ce générateur — un seuil, un
   * nombre de mois, un coefficient...) — passer explicitement `false` pour les rares champs
   * attendant une expression complète (ex. "C(t)=", "y="), qui gardent la largeur historique. */
  champsEtroits?: boolean[];
  tentativesUtilisees: number;
  tentativesMax: number;
  niveauAide: number;
  niveauAideMax: number;
  onActiverAide: () => void;
  onValider: (valeurs: string[]) => void;
  diagnostiquer?: (valeurs: string[]) => StatutVerification[];
  /** Présent une fois l'écran terminé (bonne réponse, ou tentatives épuisées) — gèle le
   * champ, remplace "Valider" par le bloc `ValidationEcran` (convention CLAUDE.md,
   * "validation/invalidation avant de passer à l'écran suivant"). */
  validation?: ValidationEtapeProps | null;
}

/** Écran à N champs texte libres FIXES (1 ou 2 selon l'appelant), réutilisé par 8 des 11 phases de
 * 5gen23 — seuls "interpreter"/"vaSens" (QCM) et "evaluerSeuil" (valeur + comparaison pairée) ont
 * besoin d'un composant dédié. Calculatrice TOUJOURS présente (contextes réalistes, arithmétique non
 * triviale, demandé explicitement pour ce générateur). */
export function EtapeChampsLimitesContexte({
  exercice,
  phase,
  labels,
  placeholders,
  champsEtroits,
  tentativesUtilisees,
  tentativesMax,
  niveauAide,
  niveauAideMax,
  onActiverAide,
  onValider,
  diagnostiquer,
  validation,
}: Props) {
  const [valeurs, setValeurs] = useState<string[]>(() => Array(labels.length).fill(""));
  const [illisible, setIllisible] = useState(false);
  const [soumises, setSoumises] = useState<string[] | null>(null);
  const complet = valeurs.every((v) => v.trim() !== "");
  const apresEchec = tentativesUtilisees > 0;
  const statuts = apresEchec && diagnostiquer && complet ? diagnostiquer(valeurs) : null;

  function modifier(i: number, valeur: string) {
    setValeurs((arr) => arr.map((v, j) => (j === i ? normaliserSigneMoins(valeur) : v)));
    setIllisible(false);
  }
  function valider() {
    if (!complet) return;
    // Règle commune (lots B–D) : illisible ou approchée → message, aucune tentative (le moteur la
    // refuse aussi).
    if (saisieContexteRefusee(exercice, phase, valeurs)) {
      setIllisible(true);
      return;
    }
    setIllisible(false);
    setSoumises(valeurs);
    onValider(valeurs);
  }

  return (
    <div>
      <p className="prompt-text">
        <TexteRiche5e texte={consignePhaseRiche(exercice, phase)} />
      </p>
      {labels.map((label, i) => (
        <div key={i} className={`field champ-reponse-latex${champsEtroits?.[i] ?? true ? " champ-reponse-latex-etroit" : ""}`}>
          <span className="field-label-latex">
            <Katex expression={label} block={label.includes("\\lim_{")} />
          </span>
          <input
            type="text"
            className={`text-input${statuts && statuts[i] !== "correct" ? " is-erronee" : ""}`}
            value={valeurs[i]}
            onChange={(e) => modifier(i, e.target.value)}
            placeholder={placeholders[i]}
          />
        </div>
      ))}
      <CalculatriceScientifique />
      <PiedEcranFonctions
        aides={aidesContexteLimites(exercice, phase)}
        niveauAide={niveauAide}
        niveauAideMax={niveauAideMax}
        onActiverAide={onActiverAide}
        onValider={valider}
        vide={!complet}
        illisible={illisible}
        texteIllisible={texteIllisibleContexte(phase, valeurs)}
        tentativesUtilisees={tentativesUtilisees}
        tentativesMax={tentativesMax}
        cible={soumises && tentativesUtilisees > 0 ? cibleContexteLimites(exercice, phase, soumises) : null}
        validation={validation}
      />
    </div>
  );
}
