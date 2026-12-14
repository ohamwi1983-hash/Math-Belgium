// Copie 6e (4h) de `6e-6h/App6gen24.tsx` (64gen17 ← 6gen24, chantier GÉNÉRATEURS A du chapitre 2, 14/12/2026) — copiée pour que les deux années puissent diverger.
import { useState } from "react";
import type { ReactNode } from "react";
import type { ReglagesSession6e } from "../6e-6h/core6e/session6e.types";
import { genererAvecCode, lireCodeDepuisUrl } from "../export/codeExercice";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, construireQuellePrimitive } from "./generateurs64/quellePrimitive";
import type { IdVarianteQuellePrimitive } from "./generateurs64/quellePrimitive";
import { NIVEAU_AIDE_MAX, activerAideSuivante, demarrerSessionQuellePrimitive, soumettreReponseEcran } from "./generateurs64/quellePrimitive/moteur/sessionQuellePrimitive";
import type { EtatSessionQuellePrimitive, PhaseQuellePrimitive } from "./generateurs64/quellePrimitive/moteur/typesQuellePrimitive";
import { diagnostiquerEcranQuellePrimitive, messageSpecifiqueQuellePrimitive } from "./generateurs64/quellePrimitive/moteur/verificationQuellePrimitive";
import { EtapeChampsCalculPrimitives } from "../6e-6h/components6e/EtapeChampsCalculPrimitives";
import { SelecteurVarianteDev } from "../6e-6h/components6e/SelecteurVarianteDev";
import { Katex } from "../6e-6h/components/Katex";
import { LIBELLE_PHASE, blocDonneesQuellePrimitive, champsQuellePrimitive, consigneEcranQuellePrimitive, consigneGeneraleQuellePrimitive, formatReponseAttenduePhaseLatexQuellePrimitive, aideNiveau1QuellePrimitive, aideNiveau2QuellePrimitive } from "./generateurs64/quellePrimitive/ui/formatQuellePrimitive";
import { calculerRecapitulatifQuellePrimitive, calculerSegmentsProgressionQuellePrimitive } from "./generateurs64/quellePrimitive/ui/recapitulatifQuellePrimitive";
import { RecapitulatifPanel } from "../6e-6h/components6e/RecapitulatifPanel";
import { ProgressionPuces } from "../components/ProgressionPuces";
import type { EntreeHistoriqueEtape } from "../components/FicheReponseEcran";
import { FicheReponseEcran } from "../components/FicheReponseEcran";
import { correctionDetailleeQuellePrimitive } from "./generateurs64/quellePrimitive/corrigeDetaille";
import { phasesPourExercice as phasesCorrige24 } from "./generateurs64/quellePrimitive/moteur/typesQuellePrimitive";
import { CorrigeDetailleEcran } from "../components/CorrigeDetailleEcran";
import { lettreEtape, lignesDeLEtape } from "../export/corrigeTableau";
import { casParticulierFacultatif, sansCasParticulier } from "../export/casParticulierFacultatif";
import { profilQuellePrimitive } from "./generateurs64/quellePrimitive/profilEvaluation";

/** Tirages NEUFS sans cas particulier (« cas particulier facultatif partout », 10/12/2026) ; un `?code=` rejoue sa graine telle quelle. */
const CAS = casParticulierFacultatif("64gen17", profilQuellePrimitive);

/**
 * `6gen24` — Quelle primitive ? (condition initiale) (chapitre 4, "Intégrales et primitives",
 * PROLONGE `6gen23`). Réutilise `EtapeChampsCalculPrimitives` (6gen23) TEL QUEL — composant DÉJÀ
 * générique (voir son en-tête : "GÉNÉRALISATION délibérée", paramétré uniquement par `ChampDef[]`/
 * `AideAvecLatex`, aucun couplage à un type d'exercice précis) : la même mécanique "consigne
 * générale → bloc données → bloc état actuel → bloc de travail" convient aussi bien aux écrans
 * empruntés qu'à notre écran final (2 champs, C puis F(x)) — écrire un second composant identique
 * n'aurait fait que dupliquer du code déjà testé. `SelecteurVarianteDev`/`LigneRecap`/`BoutonAide`
 * (via `EtapeChampsCalculPrimitives`) sont de la même façon des briques `components6e/` déjà
 * génériques, réutilisées sans modification (composants ↔ composants, réutilisation libre —
 * CLAUDE.md).
 */

const REGLAGES_DEMO: ReglagesSession6e = { nombreExercices: 1, tentativesMax: 3 };

function nouvelleSession(): EtatSessionQuellePrimitive {
  return demarrerSessionQuellePrimitive(REGLAGES_DEMO, sansCasParticulier(CAS, construireQuellePrimitive));
}

/** Premier exercice : celui du QR code d'une feuille (`?code=`), tiré avec les MÊMES fonctions que
 * l'adaptateur d'export — sinon un exercice libre. */
function sessionInitiale(): EtatSessionQuellePrimitive {
  const code = lireCodeDepuisUrl();
  if (!code) return nouvelleSession();
  return demarrerSessionQuellePrimitive(REGLAGES_DEMO, () =>
    genererAvecCode(code, CATALOGUE_VARIANTES, construireQuellePrimitive, (id) => construireAvecVarianteId(id as IdVarianteQuellePrimitive)),
  );
}

/** État tenu en attente dès qu'un écran se termine (bonne réponse, ou tentatives épuisées) — l'état
 * de session calculé par le moteur n'est appliqué (`setEtat`) qu'au clic sur le bouton de
 * `ValidationEcran`, jamais immédiatement (convention CLAUDE.md, "validation/invalidation avant de
 * passer à l'écran suivant"). */
interface TransitionEnAttente {
  etatSuivant: EtatSessionQuellePrimitive;
  revele: boolean;
}

export function App64gen17() {
  const [etat, setEtat] = useState<EtatSessionQuellePrimitive>(sessionInitiale);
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
   * `calculerRecapitulatifQuellePrimitive` pour la réponse ATTENDUE. Garde sur le libellé : le
   * dernier écran de l'exercice n'avance jamais `etat.phase` au-delà de lui-même, donc SANS cette
   * garde on repousserait l'entrée de l'écran PRÉCÉDENT une seconde fois (bug déjà rencontré sur la
   * référence 4e, `AppAnalyseFonction.tsx`). */
  function ajouterHistorique(phaseFermee: PhaseQuellePrimitive, votreReponse: ReactNode, nouvelEtat: EtatSessionQuellePrimitive) {
    const recap = calculerRecapitulatifQuellePrimitive(nouvelEtat);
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

  function terminerEtape(nouvelEtat: EtatSessionQuellePrimitive, votreReponse?: ReactNode) {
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
    setEtat(demarrerSessionQuellePrimitive(REGLAGES_DEMO, sansCasParticulier(CAS, () => construireAvecVarianteId(id as IdVarianteQuellePrimitive), id)));
  }

  const exercice = etat.exerciceCourant;
  const phase = etat.phase;

  // Hook DEV-ONLY (jamais en dehors de import.meta.env.DEV/?dev=1, même garde que
  // `SelecteurVarianteDev`) : expose l'exercice tiré tel quel sur `window` — permet à la
  // vérification Playwright (build de production) de reconstruire la réponse EXACTE attendue à
  // chaque écran depuis les vrais paramètres tirés, plutôt que de re-parser le LaTeX affiché
  // (fragile). Jamais consommé par le code applicatif lui-même.
  const modeDevActif = import.meta.env.DEV || new URLSearchParams(window.location.search).get("dev") === "1";
  if (modeDevActif) {
    (window as unknown as { __debug64gen17?: unknown }).__debug64gen17 = { exercice, phase };
  }

  /** Corrigé détaillé « comme au tableau » de l'écran en cours — UNE seule source pour la validation
   * (après la réponse) et pour l'entrée d'historique de l'étape (fiche de sa puce). */
  function corrigeDetailleEcranCourant() {
    return <CorrigeDetailleEcran etapes={lignesDeLEtape(correctionDetailleeQuellePrimitive(exercice), lettreEtape(phasesCorrige24(exercice).indexOf(phase)))} />;
  }

  const validation = enAttente
    ? {
        revele: enAttente.revele,
        reponseAttendue: (
          <span className="equation-box-donnees">
            {formatReponseAttenduePhaseLatexQuellePrimitive(exercice, phase).map((frag, i) => (
              <Katex key={i} expression={frag} />
            ))}
          </span>
        ),
        labelSuivant: enAttente.etatSuivant.terminee ? "Nouvel exercice" : "Écran suivant",
        onSuivant: passerEcranSuivant,
        // Corrigé détaillé « comme au tableau » de l'étape (même source que le papier,
        // `generateurs6e/quellePrimitive/corrigeDetaille.ts`), affiché sous la réponse attendue quand elle est révélée.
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
        <h1 className="app-title">Quelle primitive ? (condition initiale)</h1>
        <p className="app-subtitle">Intégrales et primitives</p>
        <SelecteurVarianteDev options={CATALOGUE_VARIANTES} onGenerer={forcerVariante} />
        <ProgressionPuces segments={calculerSegmentsProgressionQuellePrimitive(etat)} onSegmentClick={(index) => setFicheOuverteIndex(index)} />
      </header>
      <main className="card">
        <RecapitulatifPanel entrees={calculerRecapitulatifQuellePrimitive(etat)} />
        <EtapeChampsCalculPrimitives
          key={`${numeroExercice}-${phase}`}
          {...aideCommun}
          consigneGenerale={consigneGeneraleQuellePrimitive()}
          blocDonnees={blocDonneesQuellePrimitive(exercice)}
          consigneEcran={consigneEcranQuellePrimitive(exercice, phase)}
          champs={champsQuellePrimitive(exercice, phase)}
          aideNiveau1={aideNiveau1QuellePrimitive(exercice, phase)}
          aideNiveau2={aideNiveau2QuellePrimitive(exercice, phase)}
          diagnostiquer={(valeurs) => diagnostiquerEcranQuellePrimitive(exercice, phase, valeurs)}
          messageSpecifique={(valeurs) => messageSpecifiqueQuellePrimitive(exercice, phase, valeurs)}
          onValider={(valeurs) => terminerEtape(soumettreReponseEcran(etat, valeurs), valeurs.join(" ; "))}
        />
      </main>

      {ficheOuverteIndex !== null && historique[ficheOuverteIndex] && (
        <FicheReponseEcran entree={historique[ficheOuverteIndex]} onFermer={() => setFicheOuverteIndex(null)} />
      )}
    </div>
  );
}
