// Copie 6e (4h) de `src/entrainement/6e-6h/App6gen8.tsx` (64gen10, « Fonctions exponentielles et logarithmes »).
import type { PropsCote64 } from "../../commun64/AppMixte64";
import { useState } from "react";
import type { ReglagesSession6e } from "../../../6e-6h/core6e/session6e.types";
import {
  CATALOGUE_FAMILLES,
  construireAvecFamilleId,
  genererExerciceGraphiqueDeriveeExponentielle,
} from "./generateurs6e/graphiquesDeriveeExponentielles/index";
import {
  NIVEAU_AIDE_MAX,
  activerAideSuivante,
  tentativesMaxCourant,
  demarrerSessionGraphiqueDeriveeExponentielle,
  soumettreReponseDerivee,
  soumettreReponseSelection,
} from "./moteur6e/sessionGraphiquesDeriveeExponentielles";
import type { EtatSessionGraphiqueDeriveeExponentielle } from "./moteur6e/typesGraphiquesDeriveeExponentielles";
import { Katex } from "../../../6e-6h/components/Katex";
import { EtapeDeriveeGraphExpo } from "./components6e/EtapeDeriveeGraphExpo";
import { EtapeSelectionGraphiqueDeriveeExpo } from "./components6e/EtapeSelectionGraphiqueDeriveeExpo";
import { GrapheOptionDeriveeExpo } from "./components6e/GrapheOptionDeriveeExpo";
import { SelecteurVarianteDev } from "../../../6e-6h/components6e/SelecteurVarianteDev";
import { correctionDetailleeGraphiquesDeriveeExponentielles, sequenceGraphiquesDeriveeExponentielles } from "./generateurs6e/graphiquesDeriveeExponentielles/corrigeDetaille";
import { CorrigeDetailleEcran } from "../../../components/CorrigeDetailleEcran";
import { lettreEtape, lignesDeLEtape } from "../../../export/corrigeTableau";
import {
  aideDeriveeNiveau1,
  aideDeriveeNiveau2,
  aideSelectionNiveau1,
  aideSelectionNiveau2,
  calculerViewBoxGraphique,
  consigneEcranDerivee,
  formatDeriveeCorrecteLatex,
  formatFonctionLatex,
  placeholderDerivee,
  rappelDomaineDerivee,
} from "./ui6e/formatGraphiquesDeriveeExponentielles";
import { calculerRecapitulatifGraphiquesDeriveeExponentielles, calculerSegmentsProgressionGraphiquesDeriveeExponentielles } from "./ui6e/recapitulatifGraphiquesDeriveeExponentielles";
import { RecapitulatifPanel } from "../../../6e-6h/components6e/RecapitulatifPanel";
import type { EtatPuceProgression } from "../../../components/ProgressionPuces";
import { ProgressionPuces } from "../../../components/ProgressionPuces";
import type { EntreeHistoriqueEtape } from "../../../components/FicheReponseEcran";
import { FicheReponseEcran } from "../../../components/FicheReponseEcran";
import { MESSAGES_ILLISIBLE_EXPO } from "../../../6e-6h/components6e/RetourSaisieExpo";
import { lisibleExpression } from "../../../6e-6h/moteur6e/lectureSaisieExpo";
import { cibleDeriveeGraphique } from "../../../6e-6h/ui6e/retoursExponentielles";
import { genererAvecCode, lireCodeDepuisUrl } from "../../../export/codeExercice";
import { sansCasParticulier } from "../../../export/casParticulierFacultatif";

const REGLAGES_DEMO: ReglagesSession6e = { nombreExercices: 1, tentativesMax: 3 };

function nouvelleSession(): EtatSessionGraphiqueDeriveeExponentielle {
  return demarrerSessionGraphiqueDeriveeExponentielle(REGLAGES_DEMO, sansCasParticulier(undefined, genererExerciceGraphiqueDeriveeExponentielle));
}

/** Première session : si l'URL porte le code d'un exercice imprimé (`?code=XXXXXX`), son premier
 * exercice est cette instance — tirée avec les MÊMES fonctions que l'adaptateur d'export
 * (`generateurs6e/graphiquesDeriveeExponentielles/exportEvaluation.ts`), comme `App6gen14.tsx`. */
function sessionInitiale(): EtatSessionGraphiqueDeriveeExponentielle {
  const code = lireCodeDepuisUrl();
  if (!code) return nouvelleSession();
  return demarrerSessionGraphiqueDeriveeExponentielle(REGLAGES_DEMO, () => genererAvecCode(code, CATALOGUE_FAMILLES, genererExerciceGraphiqueDeriveeExponentielle, (id) => construireAvecFamilleId(id as Parameters<typeof construireAvecFamilleId>[0])));
}

interface TransitionEnAttente {
  etatSuivant: EtatSessionGraphiqueDeriveeExponentielle;
  revele: boolean;
}

export function App64gen10Exp({ premier, controle }: PropsCote64<EtatSessionGraphiqueDeriveeExponentielle["exerciceCourant"]> = {}) {
  const [etat, setEtat] = useState<EtatSessionGraphiqueDeriveeExponentielle>(() => (premier !== undefined ? demarrerSessionGraphiqueDeriveeExponentielle(REGLAGES_DEMO, () => premier) : sessionInitiale()));
  /** Compteur d'exercices affichés : dans la `key` des écrans, pour vider la saisie même quand deux
   * exercices successifs commencent par le même écran. */
  const [numeroExercice, setNumeroExercice] = useState(0);
  const [enAttente, setEnAttente] = useState<TransitionEnAttente | null>(null);
  /** Consultation en lecture seule de l'écran "derivee" déjà clos (familles B/D uniquement — voir
   * `typesGraphiquesDeriveeExponentielles.ts`) — tenu ICI, à part de
   * `EtatSessionGraphiqueDeriveeExponentielle`, jamais dans le moteur (même principe que la
   * référence 4e, `AppAnalyseFonction.tsx`). Au plus 1 entrée possible pour ce générateur (2 écrans
   * max), jamais besoin d'un index : `ficheOuverte` suffit. */
  const [historiqueDerivee, setHistoriqueDerivee] = useState<EntreeHistoriqueEtape | null>(null);
  const [ficheOuverte, setFicheOuverte] = useState(false);
  /** Vrai si l'écran "derivee" a été clos avec `niveauAide>0` — capturé ICI au moment précis de la
   * clôture (`scoreDeriveePartiel` ne retient que le score (anciennement pénalisé), qui ne permet pas de
   * distinguer "pénalité d'aide" de "pénalité de tentatives" une fois l'écran clos). */
  const [aideDeriveeUtilisee, setAideDeriveeUtilisee] = useState(false);

  function terminerEtape(nouvelEtat: EtatSessionGraphiqueDeriveeExponentielle, votreReponse?: string) {
    const transitionDEcran = nouvelEtat.phase !== etat.phase || nouvelEtat.terminee !== etat.terminee;
    if (transitionDEcran) {
      // Seul l'écran "derivee" a un écran suivant ("selection") depuis lequel le revoir — "selection"
      // clôt directement l'exercice entier, jamais revisitée (voir le commentaire de
      // `historiqueDerivee` ci-dessus).
      if (votreReponse !== undefined && etat.phase === "derivee") {
        const recap = calculerRecapitulatifGraphiquesDeriveeExponentielles(nouvelEtat);
        const derniere = recap[0];
        if (derniere) {
          setHistoriqueDerivee({
            corrigeDetaille: corrigeDetailleEcranCourant(),
            titre: derniere.libelle,
            votreReponse,
            correcte: !derniere.revele,
            reponseAttendue: derniere.revele ? <Katex expression={derniere.valeur} /> : undefined,
          });
        }
        if (etat.niveauAide > 0) {
          setAideDeriveeUtilisee(true);
        }
      }
      setEnAttente({ etatSuivant: nouvelEtat, revele: nouvelEtat.derniereTransitionRevelee });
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
      setHistoriqueDerivee(null);
      setAideDeriveeUtilisee(false);
    } else {
      setEtat(enAttente.etatSuivant);
    }
    setEnAttente(null);
  }

  function forcerVariante(id: string) {
    setEnAttente(null);
    setNumeroExercice((n) => n + 1);
    setHistoriqueDerivee(null);
    setAideDeriveeUtilisee(false);
    setEtat(
      demarrerSessionGraphiqueDeriveeExponentielle(REGLAGES_DEMO, sansCasParticulier(undefined, () => construireAvecFamilleId(id as Parameters<typeof construireAvecFamilleId>[0]), id)),
    );
  }

  const exercice = etat.exerciceCourant;

  const tentativesUtilisees = etat.etapeCourante.tentativesUtilisees;
  const tentativesMax = tentativesMaxCourant(etat);
  // Inclut le numéro d'exercice affiché (`indexExercice` reste à 0 : une session = un exercice) dans la clé — la phase seule peut rester identique entre 2 exercices
  // consécutifs (ex. familles A puis C, toutes deux à un seul écran "selection"), ce qui
  // empêcherait React de remonter le composant et laisserait la saisie/sélection de l'exercice
  // précédent persister visuellement (leçon déjà retenue à plusieurs reprises sur ce projet — voir
  // CLAUDE.md, "5gen6/5gen7").
  const cle = `${numeroExercice}-${etat.phase}`;

  const modeDevActif = import.meta.env.DEV || new URLSearchParams(window.location.search).get("dev") === "1";
  if (modeDevActif) {
    (window as unknown as { __debug64gen10?: unknown }).__debug64gen10 = { exercice, phase: etat.phase };
  }

  // Corrigé détaillé « comme au tableau » de l'écran (source unique avec le papier).
  /** Corrigé détaillé « comme au tableau » de l'écran en cours — UNE seule source pour la validation
   * (après la réponse) et pour l'entrée d'historique de l'étape (fiche de sa puce). */
  function corrigeDetailleEcranCourant() {
    return (
    <CorrigeDetailleEcran etapes={lignesDeLEtape(correctionDetailleeGraphiquesDeriveeExponentielles(exercice), lettreEtape(sequenceGraphiquesDeriveeExponentielles(exercice).indexOf(etat.phase)))} />
  );
  }

  const validation = enAttente
    ? {
        revele: enAttente.revele,
        corrigeDetaille: corrigeDetailleEcranCourant(),
        reponseAttendue:
          etat.phase === "derivee" ? (
            formatDeriveeCorrecteLatex(exercice) && <Katex expression={formatDeriveeCorrecteLatex(exercice) as string} />
          ) : (
            <GrapheOptionDeriveeExpo exercice={exercice} index={exercice.indexCorrect} viewBox={calculerViewBoxGraphique(exercice)} largeur={150} hauteur={150} />
          ),
        labelSuivant: enAttente.etatSuivant.terminee ? "Nouvel exercice" : "Écran suivant",
        onSuivant: passerEcranSuivant,
      }
    : null;

  // "aide" (puce jaune) remplace "correcte" pour l'écran "derivee" s'il a été clos avec
  // `aideDeriveeUtilisee` — jamais recalculé depuis le score (voir son commentaire ci-dessus). Les 2
  // écrans possibles ("derivee" puis "selection") sont TOUJOURS les 2 premiers segments quand
  // "derivee" existe pour cet exercice (voir `calculerSegmentsProgressionGraphiquesDeriveeExponentielles`).
  const segmentsBase = calculerSegmentsProgressionGraphiquesDeriveeExponentielles(etat);
  const segments: EtatPuceProgression[] =
    segmentsBase.length === 2 && segmentsBase[0] === "correcte" && aideDeriveeUtilisee ? ["aide", segmentsBase[1]] : segmentsBase;
  // Seul le 1ᵉʳ segment (écran "derivee") a quelque chose à consulter : "selection" (dernier) clôt
  // directement l'exercice, jamais revisitée (voir le commentaire de `historiqueDerivee`).
  const indexSegmentDerivee = segmentsBase.length === 2 ? 0 : null;

  return (
    <div className="app-shell">
      <header className="app-header">
        <p className="app-eyebrow">6e (4h) — Entraînement</p>
        <h1 className="app-title">Graphique de la fonction dérivée</h1>
        <p className="app-subtitle">Fonctions exponentielles et logarithmes</p>
        <SelecteurVarianteDev options={controle?.catalogue ?? CATALOGUE_FAMILLES} onGenerer={controle ? controle.variante : forcerVariante} />
        <ProgressionPuces
          segments={segments}
          onSegmentClick={indexSegmentDerivee !== null ? (index) => index === indexSegmentDerivee && setFicheOuverte(true) : undefined}
        />
      </header>
      <main className="card">
        <RecapitulatifPanel entrees={calculerRecapitulatifGraphiquesDeriveeExponentielles(etat)} />
        <div className="card-body">
          {etat.phase === "derivee" && (
            <EtapeDeriveeGraphExpo
              key={cle}
              consigneEcran={consigneEcranDerivee()}
              fonctionLatex={formatFonctionLatex(exercice)}
              rappelDomaine={rappelDomaineDerivee(exercice)}
              placeholder={placeholderDerivee(exercice)}
              lire={(texte) => lisibleExpression(texte, ["x"])}
              messageIllisible={MESSAGES_ILLISIBLE_EXPO.expressionX}
              cible={(texte) => cibleDeriveeGraphique(exercice, texte)}
              aideNiveau1={aideDeriveeNiveau1(exercice)}
              aideNiveau2={aideDeriveeNiveau2(exercice)}
              tentativesUtilisees={tentativesUtilisees}
              tentativesMax={tentativesMax}
              niveauAide={etat.niveauAide}
              niveauAideMax={NIVEAU_AIDE_MAX}
              onActiverAide={() => setEtat(activerAideSuivante(etat))}
              onValider={(texte) => terminerEtape(soumettreReponseDerivee(etat, texte), texte)}
              validation={validation}
            />
          )}
          {etat.phase === "selection" && (
            <EtapeSelectionGraphiqueDeriveeExpo
              key={cle}
              exercice={exercice}
              aideNiveau1={aideSelectionNiveau1(exercice)}
              aideNiveau2={aideSelectionNiveau2(exercice)}
              tentativesUtilisees={tentativesUtilisees}
              tentativesMax={tentativesMax}
              niveauAide={etat.niveauAide}
              niveauAideMax={NIVEAU_AIDE_MAX}
              onActiverAide={() => setEtat(activerAideSuivante(etat))}
              onValider={(index) => terminerEtape(soumettreReponseSelection(etat, index))}
              validation={validation}
            />
          )}
        </div>
      </main>
      {ficheOuverte && historiqueDerivee && <FicheReponseEcran entree={historiqueDerivee} onFermer={() => setFicheOuverte(false)} />}
    </div>
  );
}
