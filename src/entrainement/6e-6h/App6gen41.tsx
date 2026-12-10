import { useState } from "react";
import type { ReactNode } from "react";
import type { ReglagesSession6e } from "./core6e/session6e.types";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceTrianglesComplexes } from "./generateurs6e/trianglesComplexes";
import type { IdVarianteTrianglesComplexes } from "./generateurs6e/trianglesComplexes";
import { genererAvecCode, lireCodeDepuisUrl } from "../export/codeExercice";
import { NIVEAU_AIDE_MAX, activerAideSuivante, demarrerSessionTrianglesComplexes, soumettreReponseEcran } from "./moteur6e/sessionTrianglesComplexes";
import type { EtatSessionTrianglesComplexes } from "./moteur6e/typesTrianglesComplexes";
import { PHASES_CHOIX_UNIQUE, phasesPourExercice, tentativesMaxPhase } from "./moteur6e/typesTrianglesComplexes";
import type { ExerciceTrianglesComplexes } from "./core6e/trianglesComplexes.types";
import { PlanArgandMini } from "./components6e/PlanArgandMini";
import { diagnostiquerEcran } from "./moteur6e/verificationTrianglesComplexes";
import { Katex } from "./components/Katex";
import { CalculatriceScientifique } from "./components6e/CalculatriceScientifique";
import { EtapeTrianglesComplexes } from "./components6e/EtapeTrianglesComplexes";
import { SelecteurVarianteDev } from "./components6e/SelecteurVarianteDev";
import {
  blocDonnees,
  champsEcran,
  choixEcran,
  consigneEcran,
  consigneGenerale,
  formatReponseAttenduePhaseLatex,
  niveauAideMaxEcran,
  LIBELLE_PHASE,
  aideNiveau1 as formatAideNiveau1,
  aideNiveau2 as formatAideNiveau2,
} from "./ui6e/formatTrianglesComplexes";
import { calculerRecapitulatifTrianglesComplexes, calculerSegmentsProgressionTrianglesComplexes } from "./ui6e/recapitulatifTrianglesComplexes";
import { RecapitulatifPanel } from "./components6e/RecapitulatifPanel";
import { ProgressionPuces } from "../components/ProgressionPuces";
import type { EntreeHistoriqueEtape } from "../components/FicheReponseEcran";
import { FicheReponseEcran } from "../components/FicheReponseEcran";
import { correctionDetailleeTriangles } from "./generateurs6e/trianglesComplexes/corrigeDetaille";
import { CorrigeDetailleEcran } from "../components/CorrigeDetailleEcran";
import { lettreEtape, lignesDeLEtape } from "../export/corrigeTableau";
import { casParticulierFacultatif, sansCasParticulier } from "../export/casParticulierFacultatif";
import { profilTrianglesComplexes } from "./generateurs6e/profilsEvaluationComplexes40-42";

/** Tirages NEUFS sans cas particulier (« cas particulier facultatif partout », 10/12/2026) ; un `?code=` rejoue sa graine telle quelle. */
const CAS = casParticulierFacultatif("6gen41", profilTrianglesComplexes);

/**
 * `6gen41` — Propriétés géométriques de triangles via les nombres complexes (chapitre 7, "Nombres
 * complexes", générateur bâti sur l'infrastructure partagée établie par `6gen34`
 * (`moteur6e/expressionComplexe.ts`+`verificationComplexes.ts`) et `6gen37`
 * (`generateurs6e/formeTrigonometrique/familleA.ts`, `calculerModule`/`calculerArgument`/
 * `combinerModuleAngle`/`angles.ts`). Même patron que `App6gen37.tsx` : un dispatcher générique
 * piloté par `ui6e/formatTrianglesComplexes.ts`/`moteur6e/verificationTrianglesComplexes.ts`, PAS de
 * JSX par famille/écran — UN SEUL composant écran (`EtapeTrianglesComplexes`, champs+choix combinés)
 * suffit pour les 4 familles (contrairement à 6gen37, qui avait un écran de choix séparé).
 */

const REGLAGES_DEMO: ReglagesSession6e = { nombreExercices: 1, tentativesMax: 3 };

/** Figure d'énoncé (audit 6e ch. 5, décision K) : le triangle étudié dans le plan complexe —
 * familles A à D, affiché SEULEMENT une fois le dernier écran de verdict validé (décision du
 * coordinateur : isocèle, angle droit, centre ou cohérence se liraient à l'œil sur la figure — voir
 * `figureVisible` dans le composant). Pas de figure pour la famille E : l'alignement ou l'angle
 * droit s'y lirait à l'œil, alors que l'exercice porte précisément sur le critère du quotient. */
function figureEnonce(e: ExerciceTrianglesComplexes) {
  switch (e.famille) {
    case "A":
      return <PlanArgandMini points={[{ x: e.A.re, y: e.A.im, label: "A" }, { x: e.B.re, y: e.B.im, label: "B" }, { x: e.C.re, y: e.C.im, label: "C" }]} polygones={[[[e.A.re, e.A.im], [e.B.re, e.B.im], [e.C.re, e.C.im]]]} />;
    case "B":
      return <PlanArgandMini points={[{ x: e.O.re, y: e.O.im, label: "O" }, { x: e.A.re, y: e.A.im, label: "A" }, { x: e.B.re, y: e.B.im, label: "B" }]} polygones={[[[e.O.re, e.O.im], [e.A.re, e.A.im], [e.B.re, e.B.im]]]} />;
    case "C":
      return (
        <PlanArgandMini
          points={[{ x: e.B.re, y: e.B.im, label: "B" }, { x: e.F.re, y: e.F.im, label: "F" }, { x: e.A.re, y: e.A.im, label: "A", role: "image" }]}
          polygones={[[[0, 0], [e.B.re, e.B.im], [e.F.re, e.F.im]]]}
        />
      );
    case "D":
      return (
        <PlanArgandMini
          points={[{ x: e.A.re, y: e.A.im, label: "A" }, { x: e.B.re, y: e.B.im, label: "B" }, { x: e.C.re, y: e.C.im, label: "C", role: "image" }, { x: e.D.re, y: e.D.im, label: "D", role: "image" }]}
          polygones={[
            [[0, 0], [e.A.re, e.A.im], [e.B.re, e.B.im]],
            [[0, 0], [e.C.re, e.C.im], [e.D.re, e.D.im]],
          ]}
        />
      );
    case "E":
      return undefined;
  }
}

function nouvelleSession(): EtatSessionTrianglesComplexes {
  return demarrerSessionTrianglesComplexes(REGLAGES_DEMO, sansCasParticulier(CAS, genererExerciceTrianglesComplexes));
}

/** Première session : si l'URL porte le code d'un exercice imprimé (`?code=XXXXXX`), son PREMIER
 * exercice est cette instance — tirée avec les MÊMES fonctions de génération que l'adaptateur
 * d'export (`generateurs6e/trianglesComplexes/exportEvaluation.ts`) ; la suite de la session reste un tirage normal. */
function sessionInitiale(): EtatSessionTrianglesComplexes {
  const code = lireCodeDepuisUrl();
  if (!code) return nouvelleSession();
  return demarrerSessionTrianglesComplexes(REGLAGES_DEMO, () => genererAvecCode(code, CATALOGUE_VARIANTES, genererExerciceTrianglesComplexes, (id) => construireAvecVarianteId(id as IdVarianteTrianglesComplexes)));
}

interface TransitionEnAttente {
  etatSuivant: EtatSessionTrianglesComplexes;
  revele: boolean;
}

export function App6gen41() {
  const [etat, setEtat] = useState<EtatSessionTrianglesComplexes>(sessionInitiale);
  const [enAttente, setEnAttente] = useState<TransitionEnAttente | null>(null);
  /** Consultation en lecture seule des écrans déjà clos — tenu ICI, à part de
   * `EtatSessionTrianglesComplexes` (voir `App6gen39.tsx`, même mécanisme). */
  const [historique, setHistorique] = useState<EntreeHistoriqueEtape[]>([]);
  const [aideUtiliseeFermees, setAideUtiliseeFermees] = useState<boolean[]>([]);
  const [ficheOuverteIndex, setFicheOuverteIndex] = useState<number | null>(null);
  /** Compteur de génération (audit 6e ch. 5, point commun 9) : un nouvel exercice qui recommence
   * sur la même phase remonte quand même l'écran (champs et choix vidés). */
  const [generation, setGeneration] = useState(0);

  function terminerEtape(nouvelEtat: EtatSessionTrianglesComplexes, votreReponse?: ReactNode) {
    const transitionDEcran = nouvelEtat.phase !== etat.phase || nouvelEtat.terminee !== etat.terminee;
    if (transitionDEcran) {
      if (votreReponse !== undefined) {
        const revele = nouvelEtat.derniereTransitionRevelee;
        setHistorique((h) => [
          ...h,
          {
            corrigeDetaille: corrigeDetailleEcranCourant(),
            titre: LIBELLE_PHASE[etat.phase],
            votreReponse,
            correcte: !revele,
            reponseAttendue: revele ? (
              <span className="equation-box-termes">
                {formatReponseAttenduePhaseLatex(etat.exerciceCourant, etat.phase).map((frag, i) => (
                  <Katex key={i} expression={frag} />
                ))}
              </span>
            ) : undefined,
          },
        ]);
        setAideUtiliseeFermees((a) => [...a, etat.niveauAide > 0]);
      }
      setEnAttente({ etatSuivant: nouvelEtat, revele: nouvelEtat.derniereTransitionRevelee });
      return;
    }
    setEtat(nouvelEtat);
  }

  function passerEcranSuivant() {
    if (!enAttente) return;
    if (enAttente.etatSuivant.terminee) {
      setEtat(nouvelleSession());
      setHistorique([]);
      setAideUtiliseeFermees([]);
      setGeneration((g) => g + 1);
    } else {
      setEtat(enAttente.etatSuivant);
    }
    setEnAttente(null);
  }

  function forcerVariante(id: string) {
    setEnAttente(null);
    setHistorique([]);
    setAideUtiliseeFermees([]);
    setGeneration((g) => g + 1);
    setEtat(demarrerSessionTrianglesComplexes(REGLAGES_DEMO, sansCasParticulier(CAS, () => construireAvecVarianteId(id as IdVarianteTrianglesComplexes), id)));
  }

  const exercice = etat.exerciceCourant;
  const phase = etat.phase;

  // Figure masquée pendant (et avant) les écrans de verdict : visible à partir de la validation du
  // DERNIER écran de choix de l'exercice (A : rectangle ? ; B : rectangle ? ; C : conclusion ;
  // D : cohérence), jamais avant.
  const sequence = phasesPourExercice(exercice);
  const verdicts = sequence.filter((p) => PHASES_CHOIX_UNIQUE.includes(p));
  const indexDernierVerdict = verdicts.length > 0 ? sequence.indexOf(verdicts[verdicts.length - 1]) : -1;
  const indexPhase = sequence.indexOf(phase);
  const figureVisible = indexPhase > indexDernierVerdict || (indexPhase === indexDernierVerdict && enAttente !== null);

  // Calculatrice flottante — SEUL écran du générateur avec un vrai calcul décimal/irrationnel
  // (famille B écran 4, angles via loi des cosinus : arccos d'un ratio décimal, réponse attendue en
  // degrés, tolérance 0,5° — `moteur6e/verificationTrianglesComplexes.ts`) — mirroir `App6gen9.tsx`
  // (`phase === "cEcran3" && <CalculatriceScientifique />`). Mode initial "DEG" (convention
  // transversale "DEG par défaut si applicable au contexte"), jamais le "RAD" par défaut du reste du
  // chantier 6e (contexte historique exponentielles/logarithmes, sans angle en degrés).
  const calculatriceVisible = exercice.famille === "B" && phase === "bEcran4";

  // Hook DEV-ONLY (jamais en dehors de import.meta.env.DEV/?dev=1) : expose l'exercice tiré tel
  // quel sur `window` — permet à la vérification Playwright (build de production) de reconstruire
  // la réponse EXACTE attendue à chaque écran depuis les vrais paramètres tirés, jamais en
  // re-parsant le LaTeX affiché (fragile). Jamais consommé par le code applicatif lui-même — mirroir
  // `App6gen37.tsx`.
  const modeDevActif = import.meta.env.DEV || new URLSearchParams(window.location.search).get("dev") === "1";
  if (modeDevActif) {
    (window as unknown as { __debug6gen41?: unknown }).__debug6gen41 = { exercice, phase };
  }

  const aideCommun = {
    tentativesUtilisees: etat.etapeCourante.tentativesUtilisees,
    tentativesMax: tentativesMaxPhase(phase, etat.reglages.tentativesMax),
    niveauAide: etat.niveauAide,
    niveauAideMax: Math.min(NIVEAU_AIDE_MAX, niveauAideMaxEcran(exercice, phase)),
    onActiverAide: () => setEtat(activerAideSuivante(etat)),
  };

  /** Corrigé détaillé « comme au tableau » de l'écran en cours — UNE seule source pour la validation
   * (après la réponse) et pour l'entrée d'historique de l'étape (fiche de sa puce). */
  function corrigeDetailleEcranCourant() {
    return <CorrigeDetailleEcran etapes={lignesDeLEtape(correctionDetailleeTriangles(exercice), lettreEtape(sequence.indexOf(phase)))} />;
  }

  const validation = enAttente
    ? {
        revele: enAttente.revele,
        corrigeDetaille: corrigeDetailleEcranCourant(),
        reponseAttendue: (
          <span className="equation-box-termes">
            {formatReponseAttenduePhaseLatex(exercice, phase).map((frag, i) => (
              <Katex key={i} expression={frag} />
            ))}
          </span>
        ),
        labelSuivant: enAttente.etatSuivant.terminee ? "Nouvel exercice" : "Écran suivant",
        onSuivant: passerEcranSuivant,
      }
    : null;

  const segmentsBase = calculerSegmentsProgressionTrianglesComplexes(etat);
  const segments = segmentsBase.map((s, i) => (s === "correcte" && aideUtiliseeFermees[i] ? ("aide" as const) : s));

  return (
    <div className="app-shell">
      <header className="app-header">
        <p className="app-eyebrow">6e — Entraînement</p>
        <h1 className="app-title">Propriétés géométriques de triangles via les nombres complexes</h1>
        <p className="app-subtitle">Chapitre 5 — Nombres complexes</p>
        <SelecteurVarianteDev options={CATALOGUE_VARIANTES} onGenerer={forcerVariante} />
        <ProgressionPuces segments={segments} onSegmentClick={(index) => setFicheOuverteIndex(index)} />
      </header>
      <main className="card">
        <RecapitulatifPanel entrees={calculerRecapitulatifTrianglesComplexes(etat)} />
        <EtapeTrianglesComplexes
          key={`${generation}-${phase}`}
          {...aideCommun}
          consigneGenerale={consigneGenerale(exercice)}
          blocDonnees={blocDonnees(exercice)}
          figure={figureVisible ? figureEnonce(exercice) : undefined}
          consigneEcran={consigneEcran(exercice, phase)}
          champs={champsEcran(exercice, phase)}
          choix={choixEcran(exercice, phase)}
          aideNiveau1={formatAideNiveau1(exercice, phase)}
          aideNiveau2={formatAideNiveau2(exercice, phase)}
          diagnostiquer={(valeurs) => diagnostiquerEcran(exercice, phase, valeurs)}
          onValider={(valeurs) => {
            const champs = champsEcran(exercice, phase);
            const choixDisponibles = choixEcran(exercice, phase);
            const partiesTexte = champs.map((c, i) => `${c.label} ${valeurs[i]}`);
            const partieChoix =
              choixDisponibles.length > 0
                ? [choixDisponibles.find((c) => c.id === valeurs[valeurs.length - 1])?.label ?? valeurs[valeurs.length - 1]]
                : [];
            terminerEtape(soumettreReponseEcran(etat, valeurs), [...partiesTexte, ...partieChoix].join(" ; "));
          }}
          validation={validation}
        />
        {calculatriceVisible && <CalculatriceScientifique modeInitial="DEG" />}
      </main>

      {ficheOuverteIndex !== null && historique[ficheOuverteIndex] && (
        <FicheReponseEcran entree={historique[ficheOuverteIndex]} onFermer={() => setFicheOuverteIndex(null)} />
      )}
    </div>
  );
}
