// Copie 5e (6h) de `5e-4h/App5gen32.tsx` (56gen96 ← 5gen32, chantier D2 « Dérivées et applications » du 07/12/2026) — copiée pour que les deux années puissent diverger.
import { useState } from "react";
import { correctionDetailleeOptimisation, lettreEcranOptimisation } from "./generateurs56/optimisationGeometrique/corrigeDetaille";
import { CorrigeDetailleEcran } from "../components/CorrigeDetailleEcran";
import { lignesDeLEtape } from "../export/corrigeTableau";
import type { ReactNode } from "react";
import type { ReglagesSession5e } from "../5e-4h/core5e/session5e.types";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceOptimisation, genererExerciceOptimisationLibre } from "./generateurs56/optimisationGeometrique";
import { messageChoixOptimisation } from "./generateurs56/optimisationGeometrique/ui/retoursOptimisation";
import { SelecteurVarianteDev } from "../5e-4h/components5e/SelecteurVarianteDev";
import { genererAvecCode, lireCodeDepuisUrl } from "../export/codeExercice";
import { sansCasParticulier } from "../export/casParticulierFacultatif";
import {
  activerAideSuivante,
  demarrerSessionOptimisation,
  niveauAideMaxOptimisation,
  soumettreReponseEcran,
} from "./generateurs56/optimisationGeometrique/moteur/sessionOptimisationGeometrique";
import type { EcranOptimisation, EtatSessionOptimisation } from "./generateurs56/optimisationGeometrique/moteur/typesOptimisationGeometrique";
import { ordreEcransOptimisation } from "./generateurs56/optimisationGeometrique/moteur/typesOptimisationGeometrique";
import { EtapeGeneriqueOptimisation } from "./generateurs56/optimisationGeometrique/composants/EtapeGeneriqueOptimisation";
import { champsEcran, formatReponseAttendueEcranLatex, LIBELLE_ECRAN } from "./generateurs56/optimisationGeometrique/ui/formatOptimisationGeometrique";
import { calculerRecapitulatifOptimisation } from "./generateurs56/optimisationGeometrique/ui/recapitulatifOptimisation";
import { RecapitulatifPanel } from "../5e-4h/components5e/RecapitulatifPanel";
import type { EtatPuceProgression } from "../components/ProgressionPuces";
import { ProgressionPuces } from "../components/ProgressionPuces";
import type { EntreeHistoriqueEtape } from "../components/FicheReponseEcran";
import { FicheReponseEcran } from "../components/FicheReponseEcran";
import { Katex } from "../5e-4h/components/Katex";

const REGLAGES_DEMO: ReglagesSession5e = { nombreExercices: 1, tentativesMax: 3 };

function nouvelleSession(): EtatSessionOptimisation {
  return demarrerSessionOptimisation(REGLAGES_DEMO, sansCasParticulier(undefined, genererExerciceOptimisationLibre));
}

/** Première session : si l'URL porte le code d'un exercice imprimé (`?code=XXXXXX`), son PREMIER
 * exercice est cette instance — tirée avec les MÊMES fonctions de génération que l'adaptateur
 * d'export (`generateurs5e/optimisationGeometrique/exportEvaluation.ts`) ; la suite de la session reste un tirage normal. */
function sessionInitiale(): EtatSessionOptimisation {
  const code = lireCodeDepuisUrl();
  if (!code) return nouvelleSession();
  return demarrerSessionOptimisation(REGLAGES_DEMO, () => genererAvecCode(code, CATALOGUE_VARIANTES, genererExerciceOptimisation, (id) => construireAvecVarianteId(id)));
}

/** État tenu en attente dès qu'un écran se termine — l'état de session calculé par le moteur n'est
 * appliqué (`setEtat`) qu'au clic sur le bouton de `ValidationEcran` (convention CLAUDE.md). */
interface TransitionEnAttente {
  etatSuivant: EtatSessionOptimisation;
  revele: boolean;
  /** Choix fermé faux (une seule tentative) : message propre au choix, à la place de « Tentatives épuisées ». */
  messageRevele?: string | null;
}

/** Même source que `calculerRecapitulatifOptimisation` (`revelesPartiels[ecran]`) —
 * `ordreEcransOptimisation(exercice)` donne la séquence RÉELLE (4 écrans pour "cubique", 6-7 pour
 * les autres familles, fixée dès le tirage).
 *
 * `aideUtiliseeParPhase` : état local dédié (voir `App56gen96`, ci-dessous) — rien dans
 * `EtatSessionOptimisation` ne trace le niveau d'aide d'un écran déjà clos (`niveauAide` est remis
 * à 0 à l'écran suivant). Écrit une seule fois, au moment exact de la clôture réelle de chaque
 * écran (`terminerEtape`), donc fiable pour tout écran déjà clos. */
function calculerSegmentsProgression(
  etat: EtatSessionOptimisation,
  aideUtiliseeParPhase: Partial<Record<string, boolean>>,
): EtatPuceProgression[] {
  return ordreEcransOptimisation(etat.exerciceCourant).map((ecran) => {
    if (ecran === etat.phase) return "courante";
    const score = etat.scoresPartiels[ecran];
    if (score === undefined) return "a-venir";
    if (etat.revelesPartiels[ecran]) return "revele";
    return aideUtiliseeParPhase[ecran] ? "aide" : "correcte";
  });
}

/** Réponse de l'élève pour UN écran, pour la fiche des puces : libellé en KaTeX, saisie en texte
 * brut (une saisie fausse ou incomplète, ex. « 2x^ », ne doit jamais produire d'erreur KaTeX). */
function formatReponsesEcran(exercice: EtatSessionOptimisation["exerciceCourant"], ecran: EcranOptimisation, reponses: Record<string, string>): ReactNode {
  const morceaux: ReactNode[] = [];
  for (const champ of champsEcran(exercice, ecran)) {
    const valeur = reponses[champ.id];
    if (valeur === undefined || valeur === "") continue;
    const valeurAffichee = champ.kind === "choix" ? (champ.options.find((o) => o.id === valeur)?.label ?? valeur) : valeur;
    morceaux.push(
      <span key={champ.id} style={{ marginRight: "1em", display: "inline-block" }}>
        {champ.kind === "texte" ? <Katex expression={champ.label} /> : `${champ.label} : `}
        {champ.kind === "texte" ? ` ${valeurAffichee}` : valeurAffichee}
      </span>,
    );
  }
  return <>{morceaux}</>;
}

export function App56gen96() {
  const [etat, setEtat] = useState<EtatSessionOptimisation>(sessionInitiale);
  const [enAttente, setEnAttente] = useState<TransitionEnAttente | null>(null);
  /** Consultation en lecture seule des écrans déjà clos (puces cliquables de `ProgressionPuces`) —
   * tenu ICI, à part de `EtatSessionOptimisation`, jamais dans le moteur (même principe que
   * `AppAnalyseFonction.tsx`, 4e). Remis à vide à chaque nouvel exercice. */
  const [historique, setHistorique] = useState<EntreeHistoriqueEtape[]>([]);
  const [ficheOuverteIndex, setFicheOuverteIndex] = useState<number | null>(null);
  const [aideUtiliseeParPhase, setAideUtiliseeParPhase] = useState<Partial<Record<string, boolean>>>({});
  /** Incrémenté à chaque nouvel exercice (« Nouvel exercice », variante forcée) : fait partie de la
   * clé d'écran, donc les champs repartent vides même si la phase et l'index sont identiques. */
  const [numeroGeneration, setNumeroGeneration] = useState(0);

  /** Réponse ATTENDUE : jamais `calculerRecapitulatifOptimisation` (qui réaffiche la dernière
   * réponse SOUMISE par l'élève, pas la vraie réponse — voir son commentaire de tête de fichier,
   * trompeur pour un écran révélé où cette réponse soumise est FAUSSE) — `
   * formatReponseAttendueEcranLatex` est la vraie source ATTENDUE, déjà réutilisée telle quelle par
   * le bloc `validation` ci-dessous pour l'écran COURANT revélé. */
  function ajouterHistorique(votreReponse: ReactNode, ecranClos: EcranOptimisation, nouvelEtat: EtatSessionOptimisation) {
    setHistorique((h) => [
      ...h,
      {
        corrigeDetaille: corrigeDetailleEcranCourant(),
        titre: LIBELLE_ECRAN[ecranClos],
        votreReponse,
        correcte: !nouvelEtat.derniereEtapeRevelee,
        reponseAttendue: nouvelEtat.derniereEtapeRevelee ? (
          <Katex expression={formatReponseAttendueEcranLatex(nouvelEtat.exerciceCourant, ecranClos)} />
        ) : undefined,
      },
    ]);
  }

  /** `votreReponse` : UNIQUEMENT formatée/poussée dans l'historique quand l'écran se clôt
   * RÉELLEMENT (même garde `transitionDEcran` que celui qui déclenche déjà `setEnAttente`), et
   * JAMAIS pour le DERNIER écran de l'exercice (`nouvelEtat.resultats.length > etat.resultats.length`)
   * — jamais consultable : sa puce reste "courante" tant que `enAttente` est actif (calculée depuis
   * `etat`, pas encore transitionné), puis l'exercice entier redémarre à zéro dès "Nouvel exercice"
   * (`nouvelleSession()`), comme pour la dernière étape ("tableauSignes"/"graphique") des autres
   * générateurs déjà migrés. */
  function terminerEtape(nouvelEtat: EtatSessionOptimisation, votreReponse?: ReactNode, reponses?: Record<string, string>) {
    const transitionDEcran = nouvelEtat.phase !== etat.phase || nouvelEtat.terminee !== etat.terminee;
    if (transitionDEcran) {
      setAideUtiliseeParPhase((m) => ({ ...m, [etat.phase]: etat.niveauAide > 0 }));
      const exerciceTermine = nouvelEtat.resultats.length > etat.resultats.length;
      if (!exerciceTermine && votreReponse !== undefined) {
        ajouterHistorique(votreReponse, etat.phase, nouvelEtat);
      }
      setEnAttente({ etatSuivant: nouvelEtat, revele: nouvelEtat.derniereEtapeRevelee, messageRevele: nouvelEtat.derniereEtapeRevelee && reponses ? messageChoixOptimisation(etat.exerciceCourant, etat.phase, reponses) : null });
      return;
    }
    setEtat(nouvelEtat);
  }

  function passerEcranSuivant() {
    if (!enAttente) return;
    if (enAttente.etatSuivant.terminee) {
      setNumeroGeneration((n) => n + 1);
      setEtat(nouvelleSession());
      setHistorique([]);
      setAideUtiliseeParPhase({});
      setFicheOuverteIndex(null);
    } else {
      setEtat(enAttente.etatSuivant);
    }
    setEnAttente(null);
  }

  function forcerVariante(id: string) {
    setNumeroGeneration((n) => n + 1);
    setEnAttente(null);
    setHistorique([]);
    setAideUtiliseeParPhase({});
    setFicheOuverteIndex(null);
    setEtat(demarrerSessionOptimisation(REGLAGES_DEMO, sansCasParticulier(undefined, () => construireAvecVarianteId(id), id)));
  }

  const exercice = etat.exerciceCourant;
  const tentativesUtilisees = etat.etapeCourante.tentativesUtilisees;
  const tentativesMax = etat.reglages.tentativesMax;
  const cleEcran = `${numeroGeneration}-${etat.indexExercice}-${etat.phase}`;
  const niveauAideMax = niveauAideMaxOptimisation();

  /** Corrigé détaillé « comme au tableau » de l'écran en cours — UNE seule source pour la validation
   * (après la réponse) et pour l'entrée d'historique de l'étape (fiche de sa puce). */
  function corrigeDetailleEcranCourant() {
    return <CorrigeDetailleEcran etapes={lignesDeLEtape(correctionDetailleeOptimisation(exercice), lettreEcranOptimisation(exercice, etat.phase))} />;
  }

  const validation = enAttente
    ? {
        revele: enAttente.revele,
        ...(enAttente.messageRevele ? { messageRevele: enAttente.messageRevele } : {}),
        corrigeDetaille: corrigeDetailleEcranCourant(),
        reponseAttendue: <Katex expression={formatReponseAttendueEcranLatex(exercice, etat.phase)} />,
        labelSuivant: enAttente.etatSuivant.terminee ? "Nouvel exercice" : "Écran suivant",
        onSuivant: passerEcranSuivant,
      }
    : null;

  return (
    <div className="app-shell">
      <header className="app-header">
        <p className="app-eyebrow">5e (6h) — Entraînement</p>
        <h1 className="app-title">Optimisation géométrique</h1>
        <p className="app-subtitle">Dérivées et applications</p>
        <ProgressionPuces
          segments={calculerSegmentsProgression(etat, aideUtiliseeParPhase)}
          onSegmentClick={(index) => setFicheOuverteIndex(index)}
        />
      </header>
      <SelecteurVarianteDev options={CATALOGUE_VARIANTES} onGenerer={forcerVariante} />
      <main className="card">
        <div className="card-body">
          <RecapitulatifPanel entrees={calculerRecapitulatifOptimisation(etat)} />
          <EtapeGeneriqueOptimisation
            key={cleEcran}
            exercice={exercice}
            phase={etat.phase}
            tentativesUtilisees={tentativesUtilisees}
            tentativesMax={tentativesMax}
            niveauAide={etat.niveauAide}
            niveauAideMax={niveauAideMax}
            onActiverAide={() => setEtat(activerAideSuivante(etat))}
            onValider={(reponses) =>
              terminerEtape(soumettreReponseEcran(etat, reponses), formatReponsesEcran(exercice, etat.phase, reponses), reponses)
            }
            validation={validation}
          />
        </div>
      </main>

      {ficheOuverteIndex !== null && historique[ficheOuverteIndex] && (
        <FicheReponseEcran entree={historique[ficheOuverteIndex]} onFermer={() => setFicheOuverteIndex(null)} />
      )}
    </div>
  );
}
