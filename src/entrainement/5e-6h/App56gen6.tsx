// Copie 5e (6h) de `5e-4h/App5gen16.tsx` (56gen6 ← 5gen16, chantier D du 26/11/2026) — copiée pour que les deux années puissent diverger.
import { useState } from "react";
import type { ReglagesSession5e } from "../5e-4h/core5e/session5e.types";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceConvergenceSuite } from "./generateurs56/convergenceSuites";
import type { VarianteConvergenceSuite } from "../5e-4h/core5e/convergenceSuites.types";
import { SelecteurVarianteDev } from "../5e-4h/components5e/SelecteurVarianteDev";
import {
  niveauAideMaxConvergenceSuite,
  activerAideSuivante,
  demarrerSessionConvergenceSuite,
  soumettreReponseClassificationArithmetique,
  soumettreReponseClassificationGeometrique,
  soumettreReponseClassifierQuelconque,
  soumettreReponseDiviserQuelconque,
  tentativesMaxConvergenceSuite,
} from "./generateurs56/convergenceSuites/moteur/sessionConvergenceSuites";
import { ordreComplet } from "./generateurs56/convergenceSuites/moteur/typesConvergenceSuites";
import { correctionDetailleeConvergenceSuite } from "./generateurs56/convergenceSuites/corrigeDetaille";
import { CorrigeDetailleEcran } from "../components/CorrigeDetailleEcran";
import { lettreEtape, lignesDeLEtape } from "../export/corrigeTableau";
import type { EtatSessionConvergenceSuite, PhaseConvergenceSuite } from "./generateurs56/convergenceSuites/moteur/typesConvergenceSuites";
import { diagnostiquerClassifierQuelconque, diagnostiquerDiviserQuelconque, erreurMethodeDiviserQuelconque, MESSAGE_ERREUR_DIVISION } from "./generateurs56/convergenceSuites/moteur/verificationConvergenceSuites";
import { diagnostiquerNombre } from "../5e-4h/moteur5e/verificationSuiteArithmetique";
import type { ClassificationQuelconque, ExerciceConvergenceSuite } from "../5e-4h/core5e/convergenceSuites.types";
import { formatExpressionDiviseeLatex, LIBELLE_PHASE_CONVERGENCE_SUITE, libelleClassificationAttendue, optionsClassification, texteAideNiveau2 } from "./generateurs56/convergenceSuites/ui/formatConvergenceSuites";
import { EtapeClassificationConvergence } from "./generateurs56/convergenceSuites/composants/EtapeClassificationConvergence";
import { EtapeDiviserQuelconque } from "./generateurs56/convergenceSuites/composants/EtapeDiviserQuelconque";
import { CalculatriceScientifique } from "../5e-4h/components5e/CalculatriceScientifique";
import { calculerRecapitulatifConvergenceSuite } from "./generateurs56/convergenceSuites/ui/recapitulatifConvergenceSuites";
import { RecapitulatifPanel } from "../5e-4h/components5e/RecapitulatifPanel";
import type { EtatPuceProgression } from "../components/ProgressionPuces";
import { ProgressionPuces } from "../components/ProgressionPuces";
import type { EntreeHistoriqueEtape } from "../components/FicheReponseEcran";
import { FicheReponseEcran } from "../components/FicheReponseEcran";
import { Katex } from "../5e-4h/components/Katex";
import { genererAvecCode, lireCodeDepuisUrl } from "../export/codeExercice";
import { sansCasParticulier } from "../export/casParticulierFacultatif";

const REGLAGES_DEMO: ReglagesSession5e = { nombreExercices: 1, tentativesMax: 3 };

function nouvelleSession(): EtatSessionConvergenceSuite {
  return demarrerSessionConvergenceSuite(REGLAGES_DEMO, sansCasParticulier(undefined, genererExerciceConvergenceSuite));
}

/** Première session : si l'URL porte le code d'un exercice imprimé (`?code=XXXXXX`), son PREMIER
 * exercice est cette instance — tirée avec les MÊMES fonctions que l'adaptateur d'export
 * (`generateurs5e/convergenceSuites/exportEvaluation.ts`) ; la suite reste un tirage normal. */
function sessionInitiale(): EtatSessionConvergenceSuite {
  const code = lireCodeDepuisUrl();
  if (!code) return nouvelleSession();
  return demarrerSessionConvergenceSuite(REGLAGES_DEMO, () =>
    genererAvecCode(code, CATALOGUE_VARIANTES, genererExerciceConvergenceSuite, (id) => construireAvecVarianteId(id as VarianteConvergenceSuite)),
  );
}

/** Puces de progression — pas de `ORDRE_PHASES` statique : la séquence réelle dépend de
 * `exercice.variante` (1 écran pour "arithmetique"/"geometrique", 2 pour "quelconque"), toujours
 * recalculée via `ordreComplet(exercice)` (même principe que 5gen14/5gen15). Même heuristique
 * `score === 0 ⟺ révélée` que `calculerRecapitulatifConvergenceSuite`. */
function calculerSegmentsProgression(
  etat: EtatSessionConvergenceSuite,
  aideUtiliseeParPhase: Partial<Record<PhaseConvergenceSuite, boolean>>,
): EtatPuceProgression[] {
  return ordreComplet(etat.exerciceCourant).map((phase) => {
    if (phase === etat.phase) return "courante";
    const score = etat.scoresPartiels[phase];
    if (score === undefined) return "a-venir";
    if (score === 0) return "revele";
    return aideUtiliseeParPhase[phase] ? "aide" : "correcte";
  });
}

/** Libellé lisible de la réponse choisie (`votreReponse`) — recherché dans le même catalogue
 * d'options que celui affiché à l'élève (`optionsClassification`), jamais retapé. */
function labelClassificationChoisie(exercice: ExerciceConvergenceSuite, phase: PhaseConvergenceSuite, classification: string, valeur?: string): string {
  const option = optionsClassification(exercice, phase).find((o) => o.id === classification);
  const label = option?.label ?? classification;
  return option?.requiertValeur && valeur !== undefined ? `${label} (${valeur})` : label;
}

interface TransitionEnAttente {
  etatSuivant: EtatSessionConvergenceSuite;
  revele: boolean;
}

function reponseAttenduePourPhase(exercice: ExerciceConvergenceSuite, phase: PhaseConvergenceSuite) {
  if (phase === "diviserQuelconque" && exercice.variante === "quelconque") return <Katex expression={formatExpressionDiviseeLatex(exercice)} />;
  if (phase === "classifierQuelconque") {
    return (
      <>
        {libelleClassificationAttendue(exercice, "classifierQuelconque")}
        {exercice.variante === "quelconque" && exercice.classification === "limiteValeur" && (
          <>
            {" — "}
            <Katex expression={texteAideNiveau2(exercice, "classifierQuelconque")} />
          </>
        )}
      </>
    );
  }
  return libelleClassificationAttendue(exercice, phase);
}

export function App56gen6() {
  const [etat, setEtat] = useState<EtatSessionConvergenceSuite>(sessionInitiale);
  const [enAttente, setEnAttente] = useState<TransitionEnAttente | null>(null);
  /** Consultation en lecture seule des écrans déjà clos (puces cliquables de `ProgressionPuces`) —
   * tenu ICI, à part de `EtatSessionConvergenceSuite`, jamais dans le moteur. Remis à vide à chaque
   * nouvel exercice, comme `enAttente`. */
  const [historique, setHistorique] = useState<EntreeHistoriqueEtape[]>([]);
  const [ficheOuverteIndex, setFicheOuverteIndex] = useState<number | null>(null);
  /** Capture locale de `etat.niveauAide > 0` pour chaque phase CLOSE — le moteur remet
   * `niveauAide` à 0 à chaque transition de phase (même mécanique que les autres générateurs de
   * ce chantier). */
  const [aideUtiliseeParPhase, setAideUtiliseeParPhase] = useState<Partial<Record<PhaseConvergenceSuite, boolean>>>({});
  /** Compteur de générations : fait partie de la clé d'écran, pour que « Générer » ou « Nouvel
   * exercice » remontent l'écran (champs vides) même quand le nouvel exercice commence par le même
   * écran que le précédent (audit 5c3b point 8). */
  const [numeroGeneration, setNumeroGeneration] = useState(0);

  /** `votreReponse` : UNIQUEMENT formatée/poussée dans l'historique quand l'étape se clôt
   * RÉELLEMENT (`transitionDEcran`) — jamais à chaque clic sur "Valider" (même garde
   * qu'`AppAnalyseFonction.tsx`). Réutilise `calculerRecapitulatifConvergenceSuite` pour la réponse
   * ATTENDUE. */
  function terminerEtape(nouvelEtat: EtatSessionConvergenceSuite, votreReponse?: string) {
    const transitionDEcran = nouvelEtat.phase !== etat.phase || nouvelEtat.terminee !== etat.terminee;
    if (transitionDEcran) {
      const revele = nouvelEtat.derniereEtapeRevelee;
      setAideUtiliseeParPhase((m) => ({ ...m, [etat.phase]: etat.niveauAide > 0 }));
      // Fiche de la puce : l'écran qui VIENT de se clore (`etat.phase`), jamais la dernière ligne
      // du récapitulatif — celui-ci ne contient que l'expression divisée, d'où des fiches absentes
      // (arithmétique, géométrique) ou au mauvais titre (« Conclure » affiché comme « Diviser »).
      if (votreReponse !== undefined) {
        setHistorique((h) => [
          ...h,
          {
            corrigeDetaille: corrigeDetailleEcranCourant(),
            titre: LIBELLE_PHASE_CONVERGENCE_SUITE[etat.phase],
            votreReponse,
            correcte: !revele,
            reponseAttendue: revele ? reponseAttenduePourPhase(etat.exerciceCourant, etat.phase) : undefined,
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
      setAideUtiliseeParPhase({});
      setNumeroGeneration((g) => g + 1);
    } else {
      setEtat(enAttente.etatSuivant);
    }
    setEnAttente(null);
  }

  function forcerVariante(id: string) {
    setEnAttente(null);
    setHistorique([]);
    setAideUtiliseeParPhase({});
    setNumeroGeneration((g) => g + 1);
    setEtat(demarrerSessionConvergenceSuite(REGLAGES_DEMO, sansCasParticulier(undefined, () => construireAvecVarianteId(id as VarianteConvergenceSuite), id)));
  }

  const exercice = etat.exerciceCourant;
  const tentativesUtilisees = etat.etapeCourante.tentativesUtilisees;
  const tentativesMax = tentativesMaxConvergenceSuite(etat, etat.phase);
  const cleEcran = `${numeroGeneration}-${etat.indexExercice}-${etat.phase}`;
  const phase = etat.phase;

  /** Corrigé détaillé « comme au tableau » de l'écran en cours — UNE seule source pour la validation
   * (après la réponse) et pour l'entrée d'historique de l'étape (fiche de sa puce). */
  function corrigeDetailleEcranCourant() {
    return <CorrigeDetailleEcran etapes={lignesDeLEtape(correctionDetailleeConvergenceSuite(exercice), lettreEtape(ordreComplet(exercice).indexOf(phase)))} />;
  }

  const validation = enAttente
    ? {
        revele: enAttente.revele,
        reponseAttendue: reponseAttenduePourPhase(exercice, phase),
        corrigeDetaille: corrigeDetailleEcranCourant(),
        labelSuivant: enAttente.etatSuivant.terminee ? "Nouvel exercice" : "Écran suivant",
        onSuivant: passerEcranSuivant,
      }
    : null;

  return (
    <div className="app-shell">
      <header className="app-header">
        <p className="app-eyebrow">5e (6h) — Entraînement</p>
        <h1 className="app-title">Convergence et divergence des suites</h1>
        <p className="app-subtitle">Nombres réels et suites</p>
        <ProgressionPuces segments={calculerSegmentsProgression(etat, aideUtiliseeParPhase)} onSegmentClick={(index) => setFicheOuverteIndex(index)} />
      </header>
      <SelecteurVarianteDev options={CATALOGUE_VARIANTES} onGenerer={forcerVariante} />
      <main className="card">
        <div className="card-body">
          <RecapitulatifPanel entrees={calculerRecapitulatifConvergenceSuite(etat)} />
          <>
              {phase === "classificationArithmetique" && (
                <EtapeClassificationConvergence
                  key={cleEcran}
                  exercice={exercice}
                  phase="classificationArithmetique"
                  tentativesUtilisees={tentativesUtilisees}
                  tentativesMax={tentativesMax}
                  niveauAide={etat.niveauAide}
                  niveauAideMax={niveauAideMaxConvergenceSuite(exercice, etat.phase)}
                  onActiverAide={() => setEtat(activerAideSuivante(etat))}
                  onValider={(reponse) =>
                    terminerEtape(
                      soumettreReponseClassificationArithmetique(etat, reponse.classification as never),
                      labelClassificationChoisie(exercice, "classificationArithmetique", reponse.classification),
                    )
                  }
                  validation={validation}
                />
              )}

              {phase === "classificationGeometrique" && (
                <EtapeClassificationConvergence
                  key={cleEcran}
                  exercice={exercice}
                  phase="classificationGeometrique"
                  tentativesUtilisees={tentativesUtilisees}
                  tentativesMax={tentativesMax}
                  niveauAide={etat.niveauAide}
                  niveauAideMax={niveauAideMaxConvergenceSuite(exercice, etat.phase)}
                  onActiverAide={() => setEtat(activerAideSuivante(etat))}
                  onValider={(reponse) =>
                    terminerEtape(
                      soumettreReponseClassificationGeometrique(etat, reponse.classification as never),
                      labelClassificationChoisie(exercice, "classificationGeometrique", reponse.classification),
                    )
                  }
                  validation={validation}
                />
              )}

              {phase === "diviserQuelconque" && (
                <EtapeDiviserQuelconque
                  key={cleEcran}
                  exercice={exercice}
                  tentativesUtilisees={tentativesUtilisees}
                  tentativesMax={tentativesMax}
                  niveauAide={etat.niveauAide}
                  niveauAideMax={niveauAideMaxConvergenceSuite(exercice, etat.phase)}
                  onActiverAide={() => setEtat(activerAideSuivante(etat))}
                  onValider={(texte) => terminerEtape(soumettreReponseDiviserQuelconque(etat, texte), texte)}
                  diagnostiquer={(texte) => (exercice.variante === "quelconque" ? diagnostiquerDiviserQuelconque(texte, exercice) : "parse_error")}
                  messageMethode={(texte) => {
                    const erreur = exercice.variante === "quelconque" ? erreurMethodeDiviserQuelconque(texte, exercice) : null;
                    return erreur === null ? null : MESSAGE_ERREUR_DIVISION[erreur];
                  }}
                  validation={validation}
                />
              )}

              {phase === "classifierQuelconque" && (
                <EtapeClassificationConvergence
                  key={cleEcran}
                  exercice={exercice}
                  phase="classifierQuelconque"
                  tentativesUtilisees={tentativesUtilisees}
                  tentativesMax={tentativesMax}
                  niveauAide={etat.niveauAide}
                  niveauAideMax={niveauAideMaxConvergenceSuite(exercice, etat.phase)}
                  onActiverAide={() => setEtat(activerAideSuivante(etat))}
                  onValider={(reponse) =>
                    terminerEtape(
                      soumettreReponseClassifierQuelconque(etat, { classification: reponse.classification as never, valeur: reponse.valeur }),
                      labelClassificationChoisie(exercice, "classifierQuelconque", reponse.classification, reponse.valeur),
                    )
                  }
                  diagnostiquer={(reponse) =>
                    exercice.variante === "quelconque"
                      ? diagnostiquerClassifierQuelconque(
                          { classification: reponse.classification as ClassificationQuelconque, valeur: reponse.valeur },
                          exercice,
                        )
                      : "parse_error"
                  }
                  diagnostiquerValeur={(valeur) =>
                    exercice.variante === "quelconque" && exercice.classification === "limiteValeur"
                      ? diagnostiquerNombre(valeur, exercice.limiteValeur as number)
                      : "parse_error"
                  }
                  validation={validation}
                />
              )}
              {phase === "classifierQuelconque" && <CalculatriceScientifique />}
            </>
        </div>
      </main>

      {ficheOuverteIndex !== null && historique[ficheOuverteIndex] && (
        <FicheReponseEcran entree={historique[ficheOuverteIndex]} onFermer={() => setFicheOuverteIndex(null)} />
      )}
    </div>
  );
}
