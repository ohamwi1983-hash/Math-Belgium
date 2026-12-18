// Copie 6e (4h) de `src/entrainement/6e-6h/App6gen32.tsx` (64gen63, « Probabilité », chantier GÉNÉRATEURS B du 14/12/2026).
import { useState } from "react";
import type { ReactNode } from "react";
import type { ReglagesSession6e } from "../6e-6h/core6e/session6e.types";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceIndependanceBayes } from "./generateurs64/independanceConditionnelle/generateurs6e/independanceBayes";
import type { IdVarianteIndependanceBayes } from "./generateurs64/independanceConditionnelle/generateurs6e/independanceBayes";
import { NIVEAU_AIDE_MAX, activerAideSuivante, demarrerSessionIndependanceBayes, soumettreReponseEcran, tentativesMaxCourant } from "./generateurs64/independanceConditionnelle/moteur6e/sessionIndependanceBayes";
import { phasesPourExercice } from "../6e-6h/moteur6e/typesIndependanceBayes";
import type { EtatSessionIndependanceBayes, PhaseIndependanceBayes } from "../6e-6h/moteur6e/typesIndependanceBayes";
import { diagnostiquerEcran } from "../6e-6h/moteur6e/verificationIndependanceBayes";
import { Katex } from "../6e-6h/components/Katex";
import { EtapeChampsIndependanceBayes } from "./generateurs64/independanceConditionnelle/components6e/EtapeChampsIndependanceBayes";
import { EtapeChoixIndependanceBayes } from "./generateurs64/independanceConditionnelle/components6e/EtapeChoixIndependanceBayes";
import { SelecteurVarianteDev } from "../6e-6h/components6e/SelecteurVarianteDev";
import { LIBELLE_PHASE, aideNiveau1 as formatAideNiveau1, aideNiveau2 as formatAideNiveau2, blocDonnees, champsEcran, choixEcran, consigneEcran, consigneGenerale, estEcranChoix, formatReponseAttenduePhaseLatex, tableauDonnees, tableauEtatActuel } from "./generateurs64/independanceConditionnelle/ui6e/formatIndependanceBayes";
import { calculerRecapitulatifIndependanceBayes, calculerSegmentsProgressionIndependanceBayes } from "./generateurs64/independanceConditionnelle/ui6e/recapitulatifIndependanceBayes";
import { RecapitulatifPanel } from "../6e-6h/components6e/RecapitulatifPanel";
import type { EtatPuceProgression } from "../components/ProgressionPuces";
import { ProgressionPuces } from "../components/ProgressionPuces";
import type { EntreeHistoriqueEtape } from "../components/FicheReponseEcran";
import { FicheReponseEcran } from "../components/FicheReponseEcran";
import { genererAvecCode, lireCodeDepuisUrl } from "../export/codeExercice";
import { sansCasParticulier } from "../export/casParticulierFacultatif";
import { CorrigeDetailleEcran } from "../components/CorrigeDetailleEcran";
import { lignesDeLEtape } from "../export/corrigeTableau";
import { correctionDetailleeIndependanceBayes, lettreEcranIndependanceBayes } from "./generateurs64/independanceConditionnelle/generateurs6e/independanceBayes/corrigeDetaille";

/**
 * `6gen32` — Indépendance, conditionnement et Bayes (chapitre 8, "Probabilités", 3e générateur du
 * chapitre après `6gen30`). Même patron que `App6gen30.tsx` : aucun bloc JSX par famille/écran, un
 * seul dispatch piloté par `ui6e/formatIndependanceBayes.ts` et `moteur6e/
 * verificationIndependanceBayes.ts` (`diagnostiquerEcran`). Un seul écran à choix (`bIndepEcran2`,
 * une tentative) rendu par `EtapeChoixIndependanceBayes` ; tous les autres par
 * `EtapeChampsIndependanceBayes`.
 */

const REGLAGES_DEMO: ReglagesSession6e = { nombreExercices: 1, tentativesMax: 3 };

function nouvelleSession(): EtatSessionIndependanceBayes {
  return demarrerSessionIndependanceBayes(REGLAGES_DEMO, sansCasParticulier(undefined, genererExerciceIndependanceBayes));
}

/** Première session : si l'URL porte le code d'un exercice imprimé (`?code=XXXXXX`), son PREMIER
 * exercice est cette instance — tirée avec les MÊMES fonctions de génération que l'adaptateur
 * d'export (`generateurs6e/independanceBayes/exportEvaluation.ts`) ; la suite reste un tirage normal. */
function sessionInitiale(): EtatSessionIndependanceBayes {
  const code = lireCodeDepuisUrl();
  if (!code) return nouvelleSession();
  return demarrerSessionIndependanceBayes(REGLAGES_DEMO, () => genererAvecCode(code, CATALOGUE_VARIANTES, genererExerciceIndependanceBayes, (id) => construireAvecVarianteId(id as IdVarianteIndependanceBayes)));
}

interface TransitionEnAttente {
  etatSuivant: EtatSessionIndependanceBayes;
  revele: boolean;
}

export function App64gen63() {
  const [etat, setEtat] = useState<EtatSessionIndependanceBayes>(sessionInitiale);
  const [enAttente, setEnAttente] = useState<TransitionEnAttente | null>(null);
  /** Consultation en lecture seule des écrans déjà clos (puces cliquables de `ProgressionPuces`) —
   * tenu ICI, à part de `EtatSessionIndependanceBayes`, jamais dans le moteur : la saisie de
   * l'élève n'a aucune autre utilité une fois l'étape close. Remis à vide à chaque nouvel exercice,
   * comme `enAttente`. */
  const [historique, setHistorique] = useState<EntreeHistoriqueEtape[]>([]);
  const [ficheOuverteIndex, setFicheOuverteIndex] = useState<number | null>(null);
  /** Puce "aide" (jaune) : le moteur ne garde `niveauAide` que pour l'écran COURANT (remis à 0 au
   * changement de phase) — on la persiste donc nous-mêmes ici, phase par phase, au même point que
   * `historique`. */
  const [aideParPhase, setAideParPhase] = useState<Partial<Record<PhaseIndependanceBayes, boolean>>>({});
  /** Compteur de générations : entre dans la `key` de l'écran, pour que les champs repartent VIDES
   * après « Générer » ou « Nouvel exercice », même si la nouvelle phase porte le même nom. */
  const [generation, setGeneration] = useState(0);

  /** `votreReponse` : UNIQUEMENT formaté/poussé dans l'historique quand l'étape se clôt RÉELLEMENT
   * (même garde que la transition d'écran elle-même) — jamais à chaque tentative ratée. */
  function terminerEtape(nouvelEtat: EtatSessionIndependanceBayes, votreReponse?: ReactNode) {
    const transitionDEcran = nouvelEtat.phase !== etat.phase || nouvelEtat.terminee !== etat.terminee;
    if (transitionDEcran) {
      const phaseFermee = etat.phase;
      const revele = nouvelEtat.derniereTransitionRevelee;
      setAideParPhase((prev) => ({ ...prev, [phaseFermee]: etat.niveauAide > 0 }));
      if (votreReponse !== undefined) {
        setHistorique((h) => [
          ...h,
          {
            corrigeDetaille: corrigeDetailleEcranCourant(),
            titre: LIBELLE_PHASE[phaseFermee],
            votreReponse,
            correcte: !revele,
            reponseAttendue: revele ? (
              <span className="equation-box-termes">
                {formatReponseAttenduePhaseLatex(exercice, phaseFermee).map((frag, i) => (
                  <Katex key={i} expression={frag} />
                ))}
              </span>
            ) : undefined,
          },
        ]);
      }
      setEnAttente({ etatSuivant: nouvelEtat, revele });
      return;
    }
    setEtat(nouvelEtat);
  }

  function passerEcranSuivant() {
    if (!enAttente) return;
    if (enAttente.etatSuivant.terminee) {
      setEtat(nouvelleSession());
      setHistorique([]);
      setAideParPhase({});
      setGeneration((g) => g + 1);
    } else {
      setEtat(enAttente.etatSuivant);
    }
    setEnAttente(null);
  }

  function forcerVariante(id: string) {
    setEnAttente(null);
    setHistorique([]);
    setAideParPhase({});
    setGeneration((g) => g + 1);
    setEtat(demarrerSessionIndependanceBayes(REGLAGES_DEMO, sansCasParticulier(undefined, () => construireAvecVarianteId(id as IdVarianteIndependanceBayes), id)));
  }

  const exercice = etat.exerciceCourant;
  const phase = etat.phase;

  // Hook DEV-ONLY (jamais en dehors de import.meta.env.DEV/?dev=1, même garde que
  // `SelecteurVarianteDev`) : expose l'exercice tiré tel quel sur `window` — permet à la
  // vérification Playwright (build de production) de reconstruire la réponse EXACTE attendue à
  // chaque écran depuis les vrais paramètres tirés, plutôt que de re-parser le rendu affiché.
  const modeDevActif = import.meta.env.DEV || new URLSearchParams(window.location.search).get("dev") === "1";
  if (modeDevActif) {
    (window as unknown as { __debug64gen63?: unknown }).__debug64gen63 = { exercice, phase };
  }

  const aideCommun = {
    tentativesUtilisees: etat.etapeCourante.tentativesUtilisees,
    tentativesMax: tentativesMaxCourant(etat),
    niveauAide: etat.niveauAide,
    niveauAideMax: NIVEAU_AIDE_MAX,
    onActiverAide: () => setEtat(activerAideSuivante(etat)),
  };

  /** Corrigé détaillé « comme au tableau » de l'écran en cours — UNE seule source pour la validation
   * (après la réponse) et pour l'entrée d'historique de l'étape (fiche de sa puce). */
  function corrigeDetailleEcranCourant() {
    return <CorrigeDetailleEcran etapes={lignesDeLEtape(correctionDetailleeIndependanceBayes(exercice), lettreEcranIndependanceBayes(exercice, phase))} />;
  }

  const validation = enAttente
    ? {
        revele: enAttente.revele,
        reponseAttendue: (
          <span className="equation-box-termes">
            {formatReponseAttenduePhaseLatex(exercice, phase).map((frag, i) => (
              <Katex key={i} expression={frag} />
            ))}
          </span>
        ),
        // Corrigé détaillé « comme au tableau » de l'écran (même source que le papier), affiché par
        // `ValidationEcran` quand les tentatives sont épuisées.
        corrigeDetaille: corrigeDetailleEcranCourant(),
        labelSuivant: enAttente.etatSuivant.terminee ? "Nouvel exercice" : "Écran suivant",
        onSuivant: passerEcranSuivant,
      }
    : null;

  const propsCommun = {
    consigneGenerale: consigneGenerale(exercice),
    blocDonnees: blocDonnees(exercice),
    tableauDonnees: tableauDonnees(exercice) ?? tableauEtatActuel(exercice, phase),
    consigneEcran: consigneEcran(exercice, phase),
    aideNiveau1: formatAideNiveau1(exercice, phase),
    aideNiveau2: formatAideNiveau2(exercice, phase),
    ...aideCommun,
    validation,
  };

  /** Surcharge locale de `calculerSegmentsProgressionIndependanceBayes` : "correcte" devient "aide"
   * quand `aideParPhase` montre que l'écran a été fermé avec de l'aide active. */
  const segmentsBase = calculerSegmentsProgressionIndependanceBayes(etat);
  const segments: EtatPuceProgression[] = phasesPourExercice(exercice).map((p, i) =>
    segmentsBase[i] === "correcte" && aideParPhase[p] ? "aide" : segmentsBase[i],
  );

  return (
    <div className="app-shell">
      <header className="app-header">
        <p className="app-eyebrow">6e (4h) — Entraînement</p>
        <h1 className="app-title">Indépendance et probabilité conditionnelle</h1>
        <p className="app-subtitle">Probabilité</p>
        <SelecteurVarianteDev options={CATALOGUE_VARIANTES} onGenerer={forcerVariante} />
        <ProgressionPuces segments={segments} onSegmentClick={(index) => setFicheOuverteIndex(index)} />
      </header>
      <main className="card">
        <RecapitulatifPanel entrees={calculerRecapitulatifIndependanceBayes(etat)} />
        {estEcranChoix(phase) ? (
          <EtapeChoixIndependanceBayes
            key={`${generation}-${etat.indexExercice}-${phase}`}
            {...propsCommun}
            options={choixEcran(exercice, phase)}
            diagnostiquer={(choixId) => diagnostiquerEcran(exercice, phase, [choixId])}
            onValider={(choixId) =>
              terminerEtape(soumettreReponseEcran(etat, [choixId]), choixEcran(exercice, phase).find((o) => o.id === choixId)?.label ?? choixId)
            }
          />
        ) : (
          <EtapeChampsIndependanceBayes
            key={`${generation}-${etat.indexExercice}-${phase}`}
            {...propsCommun}
            champs={champsEcran(exercice, phase)}
            diagnostiquer={(valeurs) => diagnostiquerEcran(exercice, phase, valeurs)}
            onValider={(valeurs) =>
              terminerEtape(soumettreReponseEcran(etat, valeurs), champsEcran(exercice, phase).map((c, i) => `${c.label} : ${valeurs[i]}`).join(" ; "))
            }
          />
        )}
      </main>

      {ficheOuverteIndex !== null && historique[ficheOuverteIndex] && (
        <FicheReponseEcran entree={historique[ficheOuverteIndex]} onFermer={() => setFicheOuverteIndex(null)} />
      )}
    </div>
  );
}
