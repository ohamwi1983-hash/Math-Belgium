// Copie 6e (4h) de `6e-6h/App6gen25.tsx` (64gen19 ← 6gen25, chantier GÉNÉRATEURS A du chapitre 2, 14/12/2026) — copiée pour que les deux années puissent diverger.
import { useState } from "react";
import type { ReactNode } from "react";
import type { ReglagesSession6e } from "../6e-6h/core6e/session6e.types";
import { genererAvecCode, lireCodeDepuisUrl } from "../export/codeExercice";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceIntegralesDefinies } from "./generateurs64/integralesDefinies";
import type { IdVarianteIntegralesDefinies } from "./generateurs64/integralesDefinies";
import { NIVEAU_AIDE_MAX, activerAideSuivante, demarrerSessionIntegralesDefinies, soumettreReponseEcran } from "./generateurs64/integralesDefinies/moteur/sessionIntegralesDefinies";
import type { EtatSessionIntegralesDefinies, PhaseIntegralesDefinies } from "../6e-6h/moteur6e/typesIntegralesDefinies";
import { diagnostiquerEcran, refusSaisieIntegralesDefinies } from "../6e-6h/moteur6e/verificationIntegralesDefinies";
import { messageSpecifiqueEcran } from "../6e-6h/moteur6e/verificationCalculPrimitives";
import type { PhaseCalculPrimitives } from "../6e-6h/moteur6e/typesCalculPrimitives";
import { EtapeChampsCalculPrimitives } from "../6e-6h/components6e/EtapeChampsCalculPrimitives";
import { EtapeResoudreMIntegralesDefinies } from "./generateurs64/integralesDefinies/composants/EtapeResoudreMIntegralesDefinies";
import { SelecteurVarianteDev } from "../6e-6h/components6e/SelecteurVarianteDev";
import { Katex } from "../6e-6h/components/Katex";
import { LIBELLE_PHASE, blocDonnees, champsEcran, consigneEcran, consigneGenerale, formatReponseAttenduePhaseLatex, aideNiveau1 as formatAideNiveau1, aideNiveau2 as formatAideNiveau2 } from "./generateurs64/integralesDefinies/ui/formatIntegralesDefinies";
import { calculerRecapitulatifIntegralesDefinies, calculerSegmentsProgressionIntegralesDefinies } from "./generateurs64/integralesDefinies/ui/recapitulatifIntegralesDefinies";
import { RecapitulatifPanel } from "../6e-6h/components6e/RecapitulatifPanel";
import { ProgressionPuces } from "../components/ProgressionPuces";
import type { EntreeHistoriqueEtape } from "../components/FicheReponseEcran";
import { FicheReponseEcran } from "../components/FicheReponseEcran";
import { correctionDetailleeIntegralesDefinies } from "./generateurs64/integralesDefinies/corrigeDetaille";
import { phasesPourExercice as phasesCorrige25 } from "../6e-6h/moteur6e/typesIntegralesDefinies";
import { CorrigeDetailleEcran } from "../components/CorrigeDetailleEcran";
import { lettreEtape, lignesDeLEtape } from "../export/corrigeTableau";
import { casParticulierFacultatif, sansCasParticulier } from "../export/casParticulierFacultatif";
import { profilIntegralesDefinies } from "./generateurs64/integralesDefinies/profilEvaluation";

/** Tirages NEUFS sans cas particulier (« cas particulier facultatif partout », 10/12/2026) ; un `?code=` rejoue sa graine telle quelle. */
const CAS = casParticulierFacultatif("64gen19", profilIntegralesDefinies);

/**
 * `6gen25` — Intégrales définies, paramètre et valeur moyenne (chapitre 4, "Intégrales et
 * primitives"). Construit AU-DESSUS de `6gen23` ("Calcul de primitives") : les écrans EMPRUNTÉS
 * (calcul de la primitive, familles A/B/C/G) sont rendus par le MÊME composant générique
 * `EtapeChampsCalculPrimitives` que 6gen23 (rien de spécifique à 6gen23 dans ce composant — il ne
 * consomme que `ChampDef[]`/`AideAvecLatex`, tous deux réexportés tels quels par
 * `ui6e/formatIntegralesDefinies.ts`) ; seul l'écran "resoudreM" (add-as-needed) utilise un
 * composant dédié. Aucune calculatrice scientifique — mêmes raisons que 6gen23.
 */

const REGLAGES_DEMO: ReglagesSession6e = { nombreExercices: 1, tentativesMax: 3 };

function nouvelleSession(): EtatSessionIntegralesDefinies {
  return demarrerSessionIntegralesDefinies(REGLAGES_DEMO, sansCasParticulier(CAS, genererExerciceIntegralesDefinies));
}

/** Premier exercice : celui du QR code d'une feuille (`?code=`), tiré avec les MÊMES fonctions que
 * l'adaptateur d'export — sinon un exercice libre. */
function sessionInitiale(): EtatSessionIntegralesDefinies {
  const code = lireCodeDepuisUrl();
  if (!code) return nouvelleSession();
  return demarrerSessionIntegralesDefinies(REGLAGES_DEMO, () =>
    genererAvecCode(code, CATALOGUE_VARIANTES, genererExerciceIntegralesDefinies, (id) => construireAvecVarianteId(id as IdVarianteIntegralesDefinies)),
  );
}

/** État tenu en attente dès qu'un écran se termine (bonne réponse, ou tentatives épuisées) — l'état
 * de session calculé par le moteur n'est appliqué (`setEtat`) qu'au clic sur le bouton de
 * `ValidationEcran`, jamais immédiatement (convention CLAUDE.md, "validation/invalidation avant de
 * passer à l'écran suivant"). */
interface TransitionEnAttente {
  etatSuivant: EtatSessionIntegralesDefinies;
  revele: boolean;
}

export function App64gen19() {
  const [etat, setEtat] = useState<EtatSessionIntegralesDefinies>(sessionInitiale);
  const [enAttente, setEnAttente] = useState<TransitionEnAttente | null>(null);
  /** Consultation en lecture seule des écrans déjà clos (puces cliquables de `ProgressionPuces`) —
   * tenu ICI, jamais dans le moteur. Remis à vide à chaque nouvel exercice/variante forcée, comme
   * `enAttente`. */
  const [historique, setHistorique] = useState<EntreeHistoriqueEtape[]>([]);
  const [ficheOuverteIndex, setFicheOuverteIndex] = useState<number | null>(null);
  /** Numéro de l'exercice affiché, inclus dans la `key` de l'écran : un nouvel exercice (ou une
   * variante forcée) qui commence sur la MÊME phase que le précédent remonte ainsi le composant et
   * vide les champs (audit : la saisie précédente restait affichée après « Générer »). */
  const [numeroExercice, setNumeroExercice] = useState(0);

  /** `phaseFermee` est TOUJOURS l'ancien `etat.phase` — réutilise
   * `calculerRecapitulatifIntegralesDefinies` pour la réponse ATTENDUE. Garde sur le libellé : le
   * dernier écran de l'exercice n'avance jamais `etat.phase` au-delà de lui-même, donc SANS cette
   * garde on repousserait l'entrée de l'écran PRÉCÉDENT une seconde fois (bug déjà rencontré sur la
   * référence 4e, `AppAnalyseFonction.tsx`). */
  function ajouterHistorique(phaseFermee: PhaseIntegralesDefinies, votreReponse: ReactNode, nouvelEtat: EtatSessionIntegralesDefinies) {
    const recap = calculerRecapitulatifIntegralesDefinies(nouvelEtat);
    const derniere = recap[recap.length - 1];
    if (!derniere || derniere.libelle !== LIBELLE_PHASE[phaseFermee]) return;
    setHistorique((h) => [
      ...h,
      {
        corrigeDetaille: corrigeDetailleEcranCourant(),
        titre: derniere.libelle,
        votreReponse,
        correcte: !derniere.revele,
        reponseAttendue: derniere.revele ? (
          <span className="equation-box-donnees">{(derniere.valeurs ?? [derniere.valeur]).map((f, i) => <Katex key={i} expression={f} />)}</span>
        ) : undefined,
      },
    ]);
  }

  function terminerEtape(nouvelEtat: EtatSessionIntegralesDefinies, votreReponse?: ReactNode) {
    const transitionDEcran = nouvelEtat.phase !== etat.phase || nouvelEtat.terminee !== etat.terminee;
    if (transitionDEcran) {
      if (votreReponse !== undefined) {
        ajouterHistorique(etat.phase, votreReponse, nouvelEtat);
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
      setNumeroExercice((k) => k + 1);
    } else {
      setEtat(enAttente.etatSuivant);
    }
    setEnAttente(null);
    setFicheOuverteIndex(null);
  }

  function forcerVariante(id: string) {
    setEnAttente(null);
    setNumeroExercice((k) => k + 1);
    setHistorique([]);
    setFicheOuverteIndex(null);
    setEtat(demarrerSessionIntegralesDefinies(REGLAGES_DEMO, sansCasParticulier(CAS, () => construireAvecVarianteId(id as IdVarianteIntegralesDefinies), id)));
  }

  const exercice = etat.exerciceCourant;
  const phase = etat.phase;

  // Hook DEV-ONLY (jamais en dehors de import.meta.env.DEV/?dev=1) — même patron que 6gen23, voir
  // son en-tête `App6gen23.tsx`.
  const modeDevActif = import.meta.env.DEV || new URLSearchParams(window.location.search).get("dev") === "1";
  if (modeDevActif) {
    (window as unknown as { __debug64gen19?: unknown }).__debug64gen19 = { exercice, phase };
  }

  /** Corrigé détaillé « comme au tableau » de l'écran en cours — UNE seule source pour la validation
   * (après la réponse) et pour l'entrée d'historique de l'étape (fiche de sa puce). */
  function corrigeDetailleEcranCourant() {
    return <CorrigeDetailleEcran etapes={lignesDeLEtape(correctionDetailleeIntegralesDefinies(exercice), lettreEtape(phasesCorrige25(exercice).indexOf(phase)))} />;
  }

  const validation = enAttente
    ? {
        revele: enAttente.revele,
        reponseAttendue: (
          <span className="equation-box-donnees">
            {formatReponseAttenduePhaseLatex(exercice, phase).map((frag, i) => (
              <Katex key={i} expression={frag} />
            ))}
          </span>
        ),
        labelSuivant: enAttente.etatSuivant.terminee ? "Nouvel exercice" : "Écran suivant",
        onSuivant: passerEcranSuivant,
        // Corrigé détaillé « comme au tableau » de l'étape (même source que le papier,
        // `generateurs6e/integralesDefinies/corrigeDetaille.ts`), affiché sous la réponse attendue quand elle est révélée.
        corrigeDetaille: corrigeDetailleEcranCourant(),
      }
    : null;

  const aideCommun = {
    tentativesUtilisees: etat.etapeCourante.tentativesUtilisees,
    tentativesMax: etat.reglages.tentativesMax,
    niveauAide: etat.niveauAide,
    niveauAideMax: NIVEAU_AIDE_MAX,
    onActiverAide: () => setEtat(activerAideSuivante(etat)),
    validation,
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <p className="app-eyebrow">6e (4h) — Entraînement</p>
        <h1 className="app-title">Intégrales définies et valeur moyenne</h1>
        <p className="app-subtitle">Intégrales et primitives</p>
        <SelecteurVarianteDev options={CATALOGUE_VARIANTES} onGenerer={forcerVariante} />
        <ProgressionPuces segments={calculerSegmentsProgressionIntegralesDefinies(etat)} onSegmentClick={(index) => setFicheOuverteIndex(index)} />
      </header>
      <main className="card">
        <RecapitulatifPanel entrees={calculerRecapitulatifIntegralesDefinies(etat)} />
        {phase === "resoudreM" && (
          <EtapeResoudreMIntegralesDefinies
            key={`${numeroExercice}-${phase}`}
            {...aideCommun}
            consigneGenerale={consigneGenerale(exercice)}
            blocDonnees={blocDonnees(exercice)}
            consigneEcran={consigneEcran(exercice, phase)}
            placeholder={champsEcran(exercice, phase)[0]?.placeholder ?? ""}
            labelAjout="+ Ajouter une valeur de m"
            aideNiveau1={formatAideNiveau1(exercice, phase)}
            aideNiveau2={formatAideNiveau2(exercice, phase)}
            onValider={(valeurs) => terminerEtape(soumettreReponseEcran(etat, valeurs), valeurs.join(" ; "))}
          />
        )}
        {phase !== "resoudreM" && (
          <EtapeChampsCalculPrimitives
            key={`${numeroExercice}-${phase}`}
            {...aideCommun}
            consigneGenerale={consigneGenerale(exercice)}
            blocDonnees={blocDonnees(exercice)}
            consigneEcran={consigneEcran(exercice, phase)}
            champs={champsEcran(exercice, phase)}
            aideNiveau1={formatAideNiveau1(exercice, phase)}
            aideNiveau2={formatAideNiveau2(exercice, phase)}
            diagnostiquer={(valeurs) => diagnostiquerEcran(exercice, phase, valeurs)}
            messageSpecifique={(valeurs) => messageSpecifiqueEcran(exercice.primitive, phase as PhaseCalculPrimitives, valeurs)}
            prevalider={(valeurs) => refusSaisieIntegralesDefinies(exercice, phase, valeurs)}
            onValider={(valeurs) => terminerEtape(soumettreReponseEcran(etat, valeurs), valeurs.join(" ; "))}
          />
        )}
      </main>

      {ficheOuverteIndex !== null && historique[ficheOuverteIndex] && (
        <FicheReponseEcran entree={historique[ficheOuverteIndex]} onFermer={() => setFicheOuverteIndex(null)} />
      )}
    </div>
  );
}
