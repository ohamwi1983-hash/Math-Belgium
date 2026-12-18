// Copie 5e (6h) de `5e-4h/App5gen12.tsx` (56gen32 ← 5gen12, chantier D1 du 02/12/2026) — copiée pour que les deux années puissent diverger.
import { AppMixte56 } from "./commun56/AppMixte56";
import type { ExerciceGeometrieCercle } from "../5e-4h/core5e/geometrieCercle.types";
import { CATALOGUE_CONTEXTES56, DEFINITION_CONTEXTES56, estContexte56, genererFragmentPlat, genererTerrainJeu } from "./generateurs56/geometrieCercle/contextes56";
import type { ExerciceContexte56, PhaseContexte56 } from "./generateurs56/geometrieCercle/contextes56";
import type { PropsAncienne } from "./commun56/AppMixte56";
import { useState } from "react";
import type { ReglagesSession5e } from "../5e-4h/core5e/session5e.types";
import { CATALOGUE_SCENARIOS, construireAvecScenarioId, genererExerciceGeometrieCercle } from "./generateurs56/geometrieCercle";
import type { ScenarioGeometrieCercle } from "../5e-4h/core5e/geometrieCercle.types";
import { SelecteurVarianteDev } from "../5e-4h/components5e/SelecteurVarianteDev";
import {
  activerAideSuivante,
  demarrerSessionGeometrieCercle,
  niveauAideMaxGeometrieCercle,
  soumettreReponse,
} from "./generateurs56/geometrieCercle/moteur/sessionGeometrieCercle";
import type { EtatSessionGeometrieCercle, PhaseGeometrieCercle } from "../5e-4h/moteur5e/typesGeometrieCercle";
import { diagnostiquerChamp } from "../5e-4h/moteur5e/verificationGeometrieCercle";
import { formatValeurPhaseLatex, phasesDuScenario } from "./generateurs56/geometrieCercle/ui/formatGeometrieCercle";
import { EtapeChampGeometrieCercle } from "./generateurs56/geometrieCercle/composants/EtapeChampGeometrieCercle";
import { CalculatriceScientifique } from "../5e-4h/components5e/CalculatriceScientifique";
import { Katex } from "../5e-4h/components/Katex";
import { calculerRecapitulatifGeometrieCercle } from "./generateurs56/geometrieCercle/ui/recapitulatifGeometrieCercle";
import { RecapitulatifPanel } from "../5e-4h/components5e/RecapitulatifPanel";
import type { EtatPuceProgression } from "../components/ProgressionPuces";
import { ProgressionPuces } from "../components/ProgressionPuces";
import type { EntreeHistoriqueEtape } from "../components/FicheReponseEcran";
import { FicheReponseEcran } from "../components/FicheReponseEcran";
import { genererAvecCode, lireCodeDepuisUrl } from "../export/codeExercice";
import { sansCasParticulier } from "../export/casParticulierFacultatif";
import { correctionDetailleeGeometrieCercle, lettreGeometrieCercle } from "./generateurs56/geometrieCercle/corrigeDetaille";
import { CorrigeDetailleEcran } from "../components/CorrigeDetailleEcran";
import { lignesDeLEtape } from "../export/corrigeTableau";
import { rendreEcranContextes56 } from "./generateurs56/geometrieCercle/ecransContextes56";

const REGLAGES_DEMO: ReglagesSession5e = { nombreExercices: 1, tentativesMax: 3 };

/**
 * Écrans dont la cible est un angle/une aire non remarquable (acos/atan/sin sans table de valeurs
 * exactes) — voir CLAUDE.md, section "Calculatrice scientifique", pour le détail par scénario.
 *
 * Les 4 phases de `secteurBalaye` ("conversionRad"/"aireGrandSecteur"/"airePetitSecteur"/
 * "aireBalayee") sont une EXCEPTION SCÉNARIO-SPÉCIFIQUE DÉLIBÉRÉE à cette règle générale (C.2) : la
 * calculatrice y est disponible sur LES 4 écrans de la variante, y compris ceux dont le calcul ne
 * requiert à proprement parler qu'une multiplication simple une fois θ(rad) connu — décision
 * documentée, pas un oubli, voir docs/historique-5e-transversal.md pour la règle générale dont ceci
 * déroge. Les phases de `segmentCirculaire`/`lentille` ci-dessous restent, elles, sous la règle
 * générale (uniquement les écrans à calcul trigonométrique non remarquable).
 */
const PHASES_CALCULATRICE = new Set<PhaseGeometrieCercle>([
  "conversionRad",
  "aireGrandSecteur",
  "airePetitSecteur",
  "aireBalayee",
  "angleTheta",
  "aireTriangle",
  "angle1",
  "triangle1",
  "angle2",
  "triangle2",
]);

function nouvelleSession(): EtatSessionGeometrieCercle {
  return demarrerSessionGeometrieCercle(REGLAGES_DEMO, sansCasParticulier(undefined, genererExerciceGeometrieCercle));
}

/** Première session : si l'URL porte le code d'un exercice imprimé (`?code=XXXXXX`), le premier
 * exercice est EXACTEMENT celui de la feuille — même tirage que l'adaptateur d'export
 * (`generateurs5e/geometrieCercle/exportEvaluation.ts` : `CATALOGUE_SCENARIOS`,
 * `construireAvecScenarioId`, `genererExerciceGeometrieCercle`) ; ensuite, tirages libres. */
function sessionInitiale(): EtatSessionGeometrieCercle {
  const code = lireCodeDepuisUrl();
  if (!code) return nouvelleSession();
  const premier = genererAvecCode(code, CATALOGUE_SCENARIOS, genererExerciceGeometrieCercle, (id) => construireAvecScenarioId(id as ScenarioGeometrieCercle));
  return demarrerSessionGeometrieCercle(REGLAGES_DEMO, () => premier);
}

interface TransitionEnAttente {
  etatSuivant: EtatSessionGeometrieCercle;
  revele: boolean;
}

/** Même source que `calculerRecapitulatifGeometrieCercle` (`revelesPartiels[phase]`) — la
 * séquence de phases dépend du scénario de l'exercice courant (`phasesDuScenario`), jamais un
 * seul ordre générique (voir `moteur5e/typesGeometrieCercle.ts`). */
function calculerSegmentsProgression(
  etat: EtatSessionGeometrieCercle,
  aideUtiliseeParPhase: Partial<Record<PhaseGeometrieCercle, boolean>>,
): EtatPuceProgression[] {
  return phasesDuScenario(etat.exerciceCourant.scenario).map((phase: PhaseGeometrieCercle) => {
    if (phase === etat.phase) return "courante";
    const score = etat.scoresPartiels[phase];
    if (score === undefined) return "a-venir";
    if (etat.revelesPartiels[phase]) return "revele";
    return aideUtiliseeParPhase[phase] ? "aide" : "correcte";
  });
}

export function App56gen32Ancienne({ premier, controle }: PropsAncienne<ExerciceGeometrieCercle> = {}) {
  const [etat, setEtat] = useState<EtatSessionGeometrieCercle>(() => (premier ? demarrerSessionGeometrieCercle(REGLAGES_DEMO, () => premier) : sessionInitiale()));
  /** Numéro d'exercice — fait partie de la `key` du champ : un nouvel exercice qui recommence par
   * la même phase remonte quand même le champ (saisie remise à zéro). */
  const [numeroExercice, setNumeroExercice] = useState(0);
  const [enAttente, setEnAttente] = useState<TransitionEnAttente | null>(null);
  /** Consultation en lecture seule des écrans déjà clos (puces cliquables de `ProgressionPuces`) —
   * tenu ICI, à part de `EtatSessionGeometrieCercle`, jamais dans le moteur. Remis à vide à chaque
   * nouvel exercice, comme `enAttente`. */
  const [historique, setHistorique] = useState<EntreeHistoriqueEtape[]>([]);
  const [ficheOuverteIndex, setFicheOuverteIndex] = useState<number | null>(null);
  /** Capture locale de `etat.niveauAide > 0` pour chaque phase CLOSE — le moteur remet
   * `niveauAide` à 0 à chaque transition de phase (même mécanique que 5gen10/5gen11). */
  const [aideUtiliseeParPhase, setAideUtiliseeParPhase] = useState<Partial<Record<PhaseGeometrieCercle, boolean>>>({});

  /** `votreReponse` : UNIQUEMENT formatée/poussée dans l'historique quand l'étape se clôt
   * RÉELLEMENT (`transitionDEcran`) — jamais à chaque clic sur "Valider" (même garde
   * qu'`AppAnalyseFonction.tsx`). Réutilise `calculerRecapitulatifGeometrieCercle` pour la réponse
   * ATTENDUE. */
  function terminerEtape(nouvelEtat: EtatSessionGeometrieCercle, votreReponse?: string) {
    const transitionDEcran = nouvelEtat.phase !== etat.phase || nouvelEtat.terminee !== etat.terminee;
    if (transitionDEcran) {
      const revele = nouvelEtat.derniereEtapeRevelee;
      setAideUtiliseeParPhase((m) => ({ ...m, [etat.phase]: etat.niveauAide > 0 }));
      if (votreReponse !== undefined) {
        const recap = calculerRecapitulatifGeometrieCercle(nouvelEtat);
        const derniere = recap[recap.length - 1];
        if (derniere) {
          setHistorique((h) => [
            ...h,
            {
              corrigeDetaille: corrigeDetailleEcranCourant(),
              titre: derniere.libelle,
              votreReponse,
              correcte: !derniere.revele,
              reponseAttendue: derniere.revele ? (derniere.estLatex ? <Katex expression={derniere.valeur} /> : derniere.valeur) : undefined,
            },
          ]);
        }
      }
      setEnAttente({ etatSuivant: nouvelEtat, revele });
      return;
    }
    setEtat(nouvelEtat);
  }

  function passerEcranSuivant() {
    if (!enAttente) return;
    if (enAttente.etatSuivant.terminee) {
      if (controle) {
        controle.suivant();
        return;
      }
      setEtat(nouvelleSession());
      setNumeroExercice((n) => n + 1);
      setHistorique([]);
      setAideUtiliseeParPhase({});
    } else {
      setEtat(enAttente.etatSuivant);
    }
    setEnAttente(null);
  }

  function forcerVariante(id: string) {
    if (controle) {
      controle.variante(id);
      return;
    }
    setEnAttente(null);
    setNumeroExercice((n) => n + 1);
    setHistorique([]);
    setAideUtiliseeParPhase({});
    setEtat(demarrerSessionGeometrieCercle(REGLAGES_DEMO, sansCasParticulier(undefined, () => construireAvecScenarioId(id as ScenarioGeometrieCercle), id)));
  }

  const exercice = etat.exerciceCourant;
  const tentativesUtilisees = etat.etapeCourante.tentativesUtilisees;
  const tentativesMax = etat.reglages.tentativesMax;

  /** Corrigé détaillé « comme au tableau » de l'écran en cours — UNE seule source pour la validation
   * (après la réponse) et pour l'entrée d'historique de l'étape (fiche de sa puce). */
  function corrigeDetailleEcranCourant() {
    return <CorrigeDetailleEcran etapes={lignesDeLEtape(correctionDetailleeGeometrieCercle(exercice), lettreGeometrieCercle(exercice, etat.phase))} />;
  }

  const validation = enAttente
    ? {
        revele: enAttente.revele,
        reponseAttendue: <Katex expression={formatValeurPhaseLatex(exercice, etat.phase)} />,
        corrigeDetaille: corrigeDetailleEcranCourant(),
        labelSuivant: enAttente.etatSuivant.terminee ? "Nouvel exercice" : "Écran suivant",
        onSuivant: passerEcranSuivant,
      }
    : null;

  return (
    <div className="app-shell">
      <header className="app-header">
        <p className="app-eyebrow">5e (6h) — Entraînement</p>
        <h1 className="app-title">Problèmes de géométrie du cercle</h1>
        <p className="app-subtitle">Fonctions trigonométriques</p>
        <ProgressionPuces segments={calculerSegmentsProgression(etat, aideUtiliseeParPhase)} onSegmentClick={(index) => setFicheOuverteIndex(index)} />
      </header>
      <SelecteurVarianteDev options={controle?.catalogue ?? CATALOGUE_SCENARIOS} onGenerer={forcerVariante} />
      <main className="card">
        <div className="card-body">
          <RecapitulatifPanel entrees={calculerRecapitulatifGeometrieCercle(etat)} />
          <EtapeChampGeometrieCercle
            key={`${numeroExercice}-${etat.phase}`}
            exercice={exercice}
            phase={etat.phase}
            tentativesUtilisees={tentativesUtilisees}
            tentativesMax={tentativesMax}
            niveauAide={etat.niveauAide}
            niveauAideMax={niveauAideMaxGeometrieCercle(etat.phase)}
            onActiverAide={() => setEtat(activerAideSuivante(etat))}
            onValider={(texte) => terminerEtape(soumettreReponse(etat, texte), texte)}
            diagnostiquer={(texte) => diagnostiquerChamp(exercice, etat.phase, texte)}
            validation={validation}
          />
          {PHASES_CALCULATRICE.has(etat.phase) && <CalculatriceScientifique />}
        </div>
      </main>

      {ficheOuverteIndex !== null && historique[ficheOuverteIndex] && (
        <FicheReponseEcran entree={historique[ficheOuverteIndex]} onFermer={() => setFicheOuverteIndex(null)} />
      )}
    </div>
  );
}

// --- 5e (6h) : contextes « terrain de jeu » et « fragment de plat » ajoutés en fin de catalogue (chantier D1) ---
const CATALOGUE_56GEN32 = [...CATALOGUE_SCENARIOS, ...CATALOGUE_CONTEXTES56];

/** Tirage de l'appli : un contexte ajouté deux fois sur cinq, sinon le tirage d'origine (celui de
 * l'adaptateur et des `?code=` libres, inchangé). */
export function genererExercice56gen32Libre(): ExerciceGeometrieCercle | ExerciceContexte56 {
  const x = Math.random();
  return x < 0.2 ? genererTerrainJeu() : x < 0.4 ? genererFragmentPlat() : genererExerciceGeometrieCercle();
}

export function variante56gen32(id: string): ExerciceGeometrieCercle | ExerciceContexte56 {
  return id === "terrainJeu" ? genererTerrainJeu() : id === "fragmentPlat" ? genererFragmentPlat() : construireAvecScenarioId(id as ScenarioGeometrieCercle);
}

export function App56gen32() {
  return (
    <AppMixte56<ExerciceGeometrieCercle, ExerciceContexte56, PhaseContexte56>
      catalogue={CATALOGUE_56GEN32}
      genererLibreAdaptateur={genererExerciceGeometrieCercle}
      genererLibre={genererExercice56gen32Libre}
      genererVariante={variante56gen32}
      estNouvelle={estContexte56}
      genererLibreNouvelle={() => (Math.random() < 0.5 ? genererTerrainJeu() : genererFragmentPlat())}
      rendreAncienne={(p) => <App56gen32Ancienne key={p.key} premier={p.premier} controle={p.controle} />}
      configNouvelle={{ id: "56gen32", titre: "Problèmes de géométrie du cercle", eyebrow: "5e (6h) — Entraînement", sousTitre: "Fonctions trigonométriques", definition: DEFINITION_CONTEXTES56, largeurFigure: 330 }}
      voie1={{ rendreEcran: rendreEcranContextes56 }}
    />
  );
}
