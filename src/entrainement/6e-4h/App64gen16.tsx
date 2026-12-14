// Copie 6e (4h) de `6e-6h/App6gen23.tsx` (64gen16 ← 6gen23, chantier GÉNÉRATEURS A du chapitre 2, 14/12/2026) — copiée pour que les deux années puissent diverger.
import { useState } from "react";
import type { ReactNode } from "react";
import type { ReglagesSession6e } from "../6e-6h/core6e/session6e.types";
import { genererAvecCode, lireCodeDepuisUrl } from "../export/codeExercice";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceCalculPrimitives } from "./generateurs64/calculPrimitives";
import type { IdVarianteCalculPrimitives64 as IdVarianteCalculPrimitives } from "./generateurs64/calculPrimitives";
import { NIVEAU_AIDE_MAX, activerAideSuivante, demarrerSessionCalculPrimitives, soumettreReponseEcran } from "./generateurs64/calculPrimitives/moteur/sessionCalculPrimitives";
import type { EtatSessionCalculPrimitives, PhaseCalculPrimitives } from "../6e-6h/moteur6e/typesCalculPrimitives";
import { diagnostiquerEcran, messageSpecifiqueEcran } from "../6e-6h/moteur6e/verificationCalculPrimitives";
import { EtapeChampsCalculPrimitives } from "../6e-6h/components6e/EtapeChampsCalculPrimitives";
import { SelecteurVarianteDev } from "../6e-6h/components6e/SelecteurVarianteDev";
import { Katex } from "../6e-6h/components/Katex";
import { LIBELLE_PHASE, blocDonnees, champsEcran, consigneEcran, consigneGenerale, formatReponseAttenduePhaseLatex, aideNiveau1 as formatAideNiveau1, aideNiveau2 as formatAideNiveau2 } from "./generateurs64/calculPrimitives/ui/formatCalculPrimitives64";
import { calculerRecapitulatifCalculPrimitives, calculerSegmentsProgressionCalculPrimitives } from "./generateurs64/calculPrimitives/ui/recapitulatifCalculPrimitives";
import { RecapitulatifPanel } from "../6e-6h/components6e/RecapitulatifPanel";
import { ProgressionPuces } from "../components/ProgressionPuces";
import type { EntreeHistoriqueEtape } from "../components/FicheReponseEcran";
import { FicheReponseEcran } from "../components/FicheReponseEcran";
import { correctionDetailleeCalculPrimitives } from "./generateurs64/calculPrimitives/corrigeDetaille";
import { phasesPourExercice as phasesCorrige23 } from "../6e-6h/moteur6e/typesCalculPrimitives";
import { CorrigeDetailleEcran } from "../components/CorrigeDetailleEcran";
import { lettreEtape, lignesDeLEtape } from "../export/corrigeTableau";
import { casParticulierFacultatif, sansCasParticulier } from "../export/casParticulierFacultatif";
import { profilCalculPrimitives } from "./generateurs64/calculPrimitives/profilEvaluation";

/** Tirages NEUFS sans cas particulier (« cas particulier facultatif partout », 10/12/2026) ; un `?code=` rejoue sa graine telle quelle. */
const CAS = casParticulierFacultatif("64gen16", profilCalculPrimitives);

/**
 * `6gen23` — Calcul de primitives (chapitre 4, "Intégrales et primitives"). Contrairement aux
 * générateurs précédents du chantier, ce fichier ne contient PAS de bloc JSX par famille/écran : un
 * seul rendu `<EtapeChampsCalculPrimitives>`, entièrement piloté par les fonctions de dispatch de
 * `ui6e/formatCalculPrimitives.ts` (`champsEcran`, `consigneEcran`, etc.) et `verificationCalculPrimitives.ts`
 * (`diagnostiquerEcran`) — voir l'en-tête de ces deux fichiers pour la justification (déviation
 * délibérée du patron `6gen18`, ~24 écrans à travers 7 familles rendraient un JSX par écran
 * ingérable). Aucune calculatrice scientifique : tous les champs de ce générateur attendent une
 * EXPRESSION symbolique (jamais une valeur décimale calculée à la main), contrairement à 6gen16/18.
 */

const REGLAGES_DEMO: ReglagesSession6e = { nombreExercices: 1, tentativesMax: 3 };

function nouvelleSession(): EtatSessionCalculPrimitives {
  return demarrerSessionCalculPrimitives(REGLAGES_DEMO, sansCasParticulier(CAS, genererExerciceCalculPrimitives));
}

/** Premier exercice : celui du QR code d'une feuille (`?code=`), tiré avec les MÊMES fonctions que
 * l'adaptateur d'export — sinon un exercice libre. */
function sessionInitiale(): EtatSessionCalculPrimitives {
  const code = lireCodeDepuisUrl();
  if (!code) return nouvelleSession();
  return demarrerSessionCalculPrimitives(REGLAGES_DEMO, () =>
    genererAvecCode(code, CATALOGUE_VARIANTES, genererExerciceCalculPrimitives, (id) => construireAvecVarianteId(id as IdVarianteCalculPrimitives)),
  );
}

/** État tenu en attente dès qu'un écran se termine (bonne réponse, ou tentatives épuisées) — l'état
 * de session calculé par le moteur n'est appliqué (`setEtat`) qu'au clic sur le bouton de
 * `ValidationEcran`, jamais immédiatement (convention CLAUDE.md, "validation/invalidation avant de
 * passer à l'écran suivant"). */
interface TransitionEnAttente {
  etatSuivant: EtatSessionCalculPrimitives;
  revele: boolean;
}

export function App64gen16() {
  const [etat, setEtat] = useState<EtatSessionCalculPrimitives>(sessionInitiale);
  const [enAttente, setEnAttente] = useState<TransitionEnAttente | null>(null);
  /** Consultation en lecture seule des écrans déjà clos (puces cliquables de `ProgressionPuces`) —
   * tenu ICI, jamais dans le moteur : la saisie de l'élève n'a aucune autre utilité une fois l'écran
   * clos. Remis à vide à chaque nouvel exercice/variante forcée, comme `enAttente`. */
  const [historique, setHistorique] = useState<EntreeHistoriqueEtape[]>([]);
  const [ficheOuverteIndex, setFicheOuverteIndex] = useState<number | null>(null);
  /** Numéro de l'exercice affiché, inclus dans la `key` de l'écran : un nouvel exercice (ou une
   * variante forcée) qui commence sur la MÊME phase que le précédent remonte ainsi le composant et
   * vide les champs (audit : la saisie précédente restait affichée après « Générer »). */
  const [numeroExercice, setNumeroExercice] = useState(0);

  /** `phaseFermee` est TOUJOURS l'ancien `etat.phase` (jamais `nouvelEtat.phase`) — réutilise
   * `calculerRecapitulatifCalculPrimitives` pour la réponse ATTENDUE. Garde sur le libellé : le
   * dernier écran de l'exercice n'avance jamais `etat.phase` au-delà de lui-même (`phasesPourExercice`
   * ne le voit donc jamais comme "clos"), donc SANS cette garde on repousserait l'entrée de l'écran
   * PRÉCÉDENT une seconde fois (bug déjà rencontré sur la référence 4e, `AppAnalyseFonction.tsx`). */
  function ajouterHistorique(phaseFermee: PhaseCalculPrimitives, votreReponse: ReactNode, nouvelEtat: EtatSessionCalculPrimitives) {
    const recap = calculerRecapitulatifCalculPrimitives(nouvelEtat);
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

  function terminerEtape(nouvelEtat: EtatSessionCalculPrimitives, votreReponse?: ReactNode) {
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
    setEtat(demarrerSessionCalculPrimitives(REGLAGES_DEMO, sansCasParticulier(CAS, () => construireAvecVarianteId(id as IdVarianteCalculPrimitives), id)));
  }

  const exercice = etat.exerciceCourant;
  const phase = etat.phase;

  // Hook DEV-ONLY (jamais en dehors de import.meta.env.DEV/?dev=1, même garde que
  // `SelecteurVarianteDev`) : expose l'exercice tiré tel quel sur `window` — permet à la
  // vérification Playwright (build de production) de reconstruire la réponse EXACTE attendue à
  // chaque écran depuis les vrais paramètres tirés, plutôt que de re-parser le LaTeX affiché
  // (fragile). Jamais consommé par le code applicatif lui-même, uniquement par un script de test
  // externe — voir `docs/historique-6e.md` pour la vérification Playwright de 6gen23.
  const modeDevActif = import.meta.env.DEV || new URLSearchParams(window.location.search).get("dev") === "1";
  if (modeDevActif) {
    (window as unknown as { __debug64gen16?: unknown }).__debug64gen16 = { exercice, phase };
  }

  /** Corrigé détaillé « comme au tableau » de l'écran en cours — UNE seule source pour la validation
   * (après la réponse) et pour l'entrée d'historique de l'étape (fiche de sa puce). */
  function corrigeDetailleEcranCourant() {
    return <CorrigeDetailleEcran etapes={lignesDeLEtape(correctionDetailleeCalculPrimitives(exercice), lettreEtape(phasesCorrige23(exercice).indexOf(phase)))} />;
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
        // `generateurs6e/calculPrimitives/corrigeDetaille.ts`), affiché sous la réponse attendue quand elle est révélée.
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
        <h1 className="app-title">Calcul de primitives</h1>
        <p className="app-subtitle">Intégrales et primitives</p>
        <SelecteurVarianteDev options={CATALOGUE_VARIANTES} onGenerer={forcerVariante} />
        <ProgressionPuces segments={calculerSegmentsProgressionCalculPrimitives(etat)} onSegmentClick={(index) => setFicheOuverteIndex(index)} />
      </header>
      <main className="card">
        <RecapitulatifPanel entrees={calculerRecapitulatifCalculPrimitives(etat)} />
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
          messageSpecifique={(valeurs) => messageSpecifiqueEcran(exercice, phase, valeurs)}
          onValider={(valeurs) => terminerEtape(soumettreReponseEcran(etat, valeurs), valeurs.join(" ; "))}
        />
      </main>

      {ficheOuverteIndex !== null && historique[ficheOuverteIndex] && (
        <FicheReponseEcran entree={historique[ficheOuverteIndex]} onFermer={() => setFicheOuverteIndex(null)} />
      )}
    </div>
  );
}
