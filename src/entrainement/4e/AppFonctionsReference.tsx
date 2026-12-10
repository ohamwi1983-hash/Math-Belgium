import { useState } from "react";
import type { ReactNode } from "react";
import type { ReglagesFamillesFonctionReference, ReponseCurseursFonctionReference } from "./core/fonctionsReference.types";
import type { ReglagesSession } from "./core/session.types";
import { activerAide, demarrerSessionFonctionReference, soumettreChoixFamille, soumettreReponse } from "./moteur/sessionFonctionsReference";
import type { EtatSessionFonctionReference } from "./moteur/typesFonctionsReference";
import { CATALOGUE_VARIANTES, construireAvecFamille, creerGenerateurFonctionReference, genererExerciceFonctionReference } from "./generateurs/fonctionsReference";
import { genererAvecCode, lireCodeDepuisUrl } from "../export/codeExercice";
import type { FamilleReference } from "./core/fonctionsReference.types";
import { calculerRecapitulatifFonctionReference } from "./ui/recapitulatifFonctionsReference";
import { formatEquationFonctionReferenceLatex } from "./ui/formatFonctionsReference";
import { libelleFamille } from "./ui/famillesReferenceLabels";
import { SelecteurVarianteDev } from "./components/SelecteurVarianteDev";
import { EtapeReconnaissanceFonction } from "./components/EtapeReconnaissanceFonction";
import { EtapeFonctionsReferenceExercice } from "./components/EtapeFonctionsReferenceExercice";
import { Katex } from "./components/Katex";
import type { EtatPuceProgression } from "../components/ProgressionPuces";
import { ProgressionPuces } from "../components/ProgressionPuces";
import type { EntreeHistoriqueEtape } from "../components/FicheReponseEcran";
import { FicheReponseEcran } from "../components/FicheReponseEcran";
import { EnTeteExercice } from "./components/EnTeteExercice";
import { MafsGraphFonctionsReference } from "./components/MafsGraphFonctionsReference";
import { CorrigeDetailleEcran } from "../components/CorrigeDetailleEcran";
import { correctionDetailleeFonctionsReference } from "./generateurs/fonctionsReference/corrigeDetaille";
import { casParticulierFacultatif, sansCasParticulier, tirerSansCasParticulier } from "../export/casParticulierFacultatif";
import { profilFonctionReference, PARAMETRES_TRANSFORMATIONS } from "./generateurs/profilsEvaluation4eCh2Ch3";

/** Tirages NEUFS sans cas particulier (« cas particulier facultatif partout », 10/12/2026) ; un `?code=` rejoue sa graine telle quelle. */
const CAS = casParticulierFacultatif("gen10", profilFonctionReference, PARAMETRES_TRANSFORMATIONS);

/** Étapes du corrigé détaillé couvertes par chaque écran : « reconnaissance » = a ; « exercice » =
 * translations, facteurs et équation (b, c, d). */
const LETTRES_PHASE = { reconnaissance: ["a"], exercice: ["b", "c", "d"] } as const;

const CONSIGNE_GENERALE = "Étudie les transformations graphiques de cette fonction de référence.";

const NOMBRE_EXERCICES_ALEATOIRE = 5;

/** Valeurs par défaut des 6 curseurs + 2 toggles (écran "exercice") — jamais déjà corrects (même
 * principe que partout ailleurs dans le projet). */
const CURSEURS_INITIAUX: ReponseCurseursFonctionReference = { th: 0, tv: 0, ch: 1, eh: 1, ev: 1, cv: 1, sox: false, soy: false };

const REGLAGES_BASE = {
  tentativesMax: 3,
  affichageReponseApresEchec: true,
  affichageExplication: true,
} as const;

/**
 * Démarre (ou redémarre) une session à partir du réglage de sélection des familles
 * (`prompt-reglage-nombre-par-famille.md`) — `nombreExercices` se déduit de la somme des
 * quantités en mode "personnalisé" (aucun réglage séparé), reste la constante historique en mode
 * "aléatoire".
 */
function demarrer(reglagesFamilles: ReglagesFamillesFonctionReference): EtatSessionFonctionReference {
  const nombreExercices =
    reglagesFamilles.mode === "aleatoire"
      ? NOMBRE_EXERCICES_ALEATOIRE
      : Object.values(reglagesFamilles.quantites).reduce((total: number, quantite: number) => total + quantite, 0);
  const reglagesSession: ReglagesSession = { ...REGLAGES_BASE, nombreExercices };
  return demarrerSessionFonctionReference(reglagesSession, sansCasParticulier(CAS, creerGenerateurFonctionReference(reglagesFamilles)));
}

/** Réglage de tirage par défaut : uniforme parmi les 6 familles. L'ancien premier écran de réglages
 * (aléatoire / nombre d'exercices par famille) est supprimé à la demande de l'utilisateur — le
 * sélecteur de variantes (`SelecteurVarianteDev`, une variante par famille) couvre déjà le choix
 * d'une famille précise. */
const REGLAGES_ALEATOIRES: ReglagesFamillesFonctionReference = {
  mode: "aleatoire",
  quantites: { carre: 0, cube: 0, racine_carree: 0, racine_cubique: 0, inverse: 0, valeur_absolue: 0 },
};

/** Session ouverte par le QR code d'une feuille imprimée (`?code=XXXXXX`) : le PREMIER exercice est
 * l'instance imprimée — tirée avec les MÊMES fonctions de génération
 * que l'adaptateur d'export (`generateurs/fonctionsReference/exportEvaluation.ts`) ; les exercices
 * suivants sont des tirages normaux. `null` sans code dans l'URL. */
function sessionDepuisCode(): EtatSessionFonctionReference | null {
  const code = lireCodeDepuisUrl();
  if (!code) return null;
  let premier = true;
  const generateur = () => {
    if (!premier) return tirerSansCasParticulier(CAS, genererExerciceFonctionReference);
    premier = false;
    return genererAvecCode(code, CATALOGUE_VARIANTES, genererExerciceFonctionReference, (id) => construireAvecFamille(id as FamilleReference));
  };
  return demarrerSessionFonctionReference({ ...REGLAGES_BASE, nombreExercices: NOMBRE_EXERCICES_ALEATOIRE }, generateur);
}

/** État tenu en attente dès qu'un écran se termine (bonne réponse, ou tentatives épuisées) — l'état
 * de session calculé par le moteur n'est appliqué (`setEtat`) qu'au clic sur le bouton de
 * `ValidationEcran`, jamais immédiatement (convention CLAUDE.md, "validation/invalidation avant de
 * passer à l'écran suivant"). */
interface TransitionEnAttente {
  etatSuivant: EtatSessionFonctionReference;
  revele: boolean;
  /** `true` ⟺ la phase qui vient de se clore était "exercice" — la SEULE qui clôt un exercice
   * (`etat.indexExercice` avance, ou la session entière se termine) et fasse donc redémarrer
   * "reconnaissance" à vide pour l'exercice suivant. `historique`/`ficheOuverteIndex` ne doivent
   * être remis à zéro qu'à CE moment précis (jamais quand "reconnaissance" vient juste de clore
   * vers "exercice" DANS LE MÊME exercice — sinon l'entrée qu'on vient de pousser serait effacée
   * avant que la puce ne devienne cliquable). */
  nouvelExercice: boolean;
}

/** Reproduit exactement ce que `ResultatPanelFonctionsReference.tsx` affichait pour UNE phase
 * donnée, scopé à l'exercice/phase qui vient juste de se terminer (`etatAvant.exerciceCourant`/
 * `etatAvant.phase`, jamais l'état suivant) — "exercice" clôture TOUJOURS l'exercice (2 notes
 * indépendantes, équation/curseurs), donc son `xxxRevele` ne se lit que sur le dernier
 * `resultats[...]` de `nouvelEtat` (jamais sur `nouvelEtat.etapeEquation`/`etapeCurseurs`,
 * remis à zéro dès que l'exercice suivant démarre). */
function reponseAttenduePhase(etatAvant: EtatSessionFonctionReference, nouvelEtat: EtatSessionFonctionReference): ReactNode {
  const exercice = etatAvant.exerciceCourant;
  if (etatAvant.phase === "reconnaissance") {
    return <>Famille attendue : {libelleFamille(exercice.famille)}</>;
  }

  const resultat = nouvelEtat.resultats[nouvelEtat.resultats.length - 1];
  return (
    <>
      {resultat.equationRevele && (
        <div>
          Fonction attendue : <Katex expression={formatEquationFonctionReferenceLatex(exercice)} />
        </div>
      )}
      {resultat.curseursRevele && (
        <p>
          Curseurs attendus : TH = {exercice.th} ; TV = {exercice.tv} ; CH = {exercice.ch} ; EH = {exercice.eh} ; EV = {exercice.ev} ; CV ={" "}
          {exercice.cv} ; SOX = {exercice.sox ? "Oui" : "Non"} ; SOY = {exercice.soy ? "Oui" : "Non"}
        </p>
      )}
    </>
  );
}

/** Signal `revele` de la phase qui vient JUSTE de se terminer (`etatAvant.phase`, avant la
 * transition) — "reconnaissance" l'expose directement sur `nouvelEtat.etapeReconnaissance.revelee`
 * (jamais clôturante) ; "exercice" clôture TOUJOURS l'exercice (2 notes indépendantes), donc lu sur
 * le dernier `resultats[...]` de `nouvelEtat`. */
function releveRevelePhase(etatAvant: EtatSessionFonctionReference, nouvelEtat: EtatSessionFonctionReference): boolean {
  if (etatAvant.phase === "reconnaissance") return nouvelEtat.etapeReconnaissance.revelee;
  const resultat = nouvelEtat.resultats[nouvelEtat.resultats.length - 1];
  return resultat.equationRevele || resultat.curseursRevele;
}

/**
 * Segments de la barre de puces pour les 2 phases FIXES de l'exercice courant (`PhaseFonctionReference`,
 * typesFonctionsReference.ts) : "reconnaissance" (jamais sautée) puis "exercice". "reconnaissance"
 * reprend exactement la même lecture que `calculerRecapitulatifFonctionReference`
 * (ui/recapitulatifFonctionsReference.ts) : `etat.etapeReconnaissance.revelee`, qui garde son état
 * terminal jusqu'à la clôture de l'exercice (voir sessionFonctionsReference.ts). "exercice" (dernière
 * phase) n'a pas de branche "close" propre : une fois notée, un nouvel exercice démarre (ou la
 * session se termine) — même principe que la dernière phase d'AppAnalyseFonction.tsx. Ce indicateur
 * est ORTHOGONAL au bloc "Exercice N / Total" ci-dessous (`.card-progress-step`/`.progress-track`,
 * partagé avec les générateurs AppQuiz*) : celui-ci mesure la progression dans la SESSION (plusieurs
 * exercices), jamais remplacé ici — voir le rapport de migration pour ce choix.
 */
function calculerSegmentsProgression(etat: EtatSessionFonctionReference): EtatPuceProgression[] {
  return [
    etat.phase === "reconnaissance" ? "courante" : etat.etapeReconnaissance.revelee ? "revele" : "correcte",
    etat.phase === "exercice" ? "courante" : "a-venir",
  ];
}

/** Première session : l'exercice du QR code s'il y en a un, sinon directement un tirage aléatoire
 * (plus d'écran de réglages avant le premier exercice). */
function sessionInitiale(): EtatSessionFonctionReference {
  return sessionDepuisCode() ?? demarrer(REGLAGES_ALEATOIRES);
}

export function AppFonctionsReference() {
  const [etat, setEtat] = useState<EtatSessionFonctionReference>(sessionInitiale);
  const [enAttente, setEnAttente] = useState<TransitionEnAttente | null>(null);

  /** Curseurs de l'écran "exercice", remontés ici (plutôt que locaux à `EtapeFonctionsReferenceExercice`)
   * pour rester visibles au moment de calculer `blocDonnees` (`live`, courbe manipulable affichée
   * uniquement si l'aide est activée). Reset explicite à chaque changement de phase — même
   * comportement que l'ancien `useState` local, remonté à chaque nouvelle occurrence de l'écran
   * "exercice" (après "reconnaissance", jamais en restant sur "exercice" après un essai raté). */
  const [curseurs, setCurseurs] = useState<ReponseCurseursFonctionReference>(CURSEURS_INITIAUX);
  const [phasePourCurseurs, setPhasePourCurseurs] = useState(etat.phase);
  /** Compteur de génération, dans la clé des écrans : un nouvel exercice (ou une variante forcée)
   * remonte l'écran même s'il revient à la même phase (champs vidés). */
  const [generation, setGeneration] = useState(0);
  if (phasePourCurseurs !== etat.phase) {
    setPhasePourCurseurs(etat.phase);
    setCurseurs(CURSEURS_INITIAUX);
  }

  /** Consultation en lecture seule de l'écran "reconnaissance" déjà clos (puce cliquable de
   * `ProgressionPuces`) — tenu ICI, à part de `EtatSessionFonctionReference`, jamais dans le
   * moteur. "exercice" (toujours courante tant que l'exercice n'est pas clos, voir
   * `calculerSegmentsProgression`) n'a jamais de puce "correcte"/"revele" : rien n'y est jamais
   * poussé (même convention que la dernière phase des autres générateurs du chantier). Remis à
   * vide à chaque nouvel exercice (voir `nouvelExercice` sur `TransitionEnAttente`). */
  const [historique, setHistorique] = useState<EntreeHistoriqueEtape[]>([]);
  const [ficheOuverteIndex, setFicheOuverteIndex] = useState<number | null>(null);

  function onGenererDev(familleId: string) {
    setEnAttente(null);
    const reglagesSession: ReglagesSession = { ...REGLAGES_BASE, nombreExercices: NOMBRE_EXERCICES_ALEATOIRE };
    setEtat(demarrerSessionFonctionReference(reglagesSession, sansCasParticulier(CAS, () => construireAvecFamille(familleId as FamilleReference), familleId)));
    setGeneration((g) => g + 1);
    setCurseurs(CURSEURS_INITIAUX);
    setHistorique([]);
    setFicheOuverteIndex(null);
  }

  /** Appelé juste avant `terminerEtape`, avec l'état DÉJÀ mis à jour par `soumettreChoixFamille` —
   * réutilise `releveRevelePhase`/`reponseAttenduePhase`, déjà écrites pour `validation` sur ce
   * même générateur à ce même point exact (`etat`/`nouvelEtat` juste avant la transition). Jamais
   * appelée pour "exercice" (voir le commentaire de `historique` ci-dessus). */
  function ajouterHistorique(etatAvant: EtatSessionFonctionReference, votreReponse: ReactNode, nouvelEtat: EtatSessionFonctionReference) {
    const revele = releveRevelePhase(etatAvant, nouvelEtat);
    setHistorique((h) => [
      ...h,
      {
        corrigeDetaille: corrigeDetailleEcranCourant(),
        titre: "Famille",
        votreReponse,
        correcte: !revele,
        reponseAttendue: revele ? reponseAttenduePhase(etatAvant, nouvelEtat) : undefined,
      },
    ]);
  }

  /** `votreReponse` : UNIQUEMENT formatée/poussée dans l'historique quand l'étape se clôt
   * réellement (`transitionDEcran`) — jamais à chaque clic sur "Valider" (même garde-fou que
   * `AppAnalyseFonction.tsx`, bug déjà rencontré et corrigé là-bas). */
  function terminerEtape(nouvelEtat: EtatSessionFonctionReference, votreReponse?: ReactNode) {
    const transitionDEcran = nouvelEtat.phase !== etat.phase || nouvelEtat.terminee !== etat.terminee;
    if (transitionDEcran) {
      if (votreReponse !== undefined) {
        ajouterHistorique(etat, votreReponse, nouvelEtat);
      }
      setEnAttente({ etatSuivant: nouvelEtat, revele: releveRevelePhase(etat, nouvelEtat), nouvelExercice: etat.phase === "exercice" });
      return;
    }
    setEtat(nouvelEtat);
  }

  function passerEcranSuivant() {
    if (!enAttente) return;
    if (enAttente.etatSuivant.terminee) {
      // Session ENTIÈREMENT terminée (les N exercices) — une nouvelle série aléatoire démarre
      // directement (plus d'écran de réglages).
      setEtat(demarrer(REGLAGES_ALEATOIRES));
    } else {
      setEtat(enAttente.etatSuivant);
    }
    if (enAttente.nouvelExercice) {
      setGeneration((g) => g + 1);
      setHistorique([]);
      setFicheOuverteIndex(null);
    }
    setEnAttente(null);
  }

  /** Corrigé détaillé « comme au tableau » de l'écran en cours — UNE seule source pour la validation
   * (après la réponse) et pour l'entrée d'historique de l'étape (fiche de sa puce). */
  function corrigeDetailleEcranCourant() {
    return (
          <CorrigeDetailleEcran
            etapes={correctionDetailleeFonctionsReference(etat.exerciceCourant).filter((l) => (LETTRES_PHASE[etat.phase] as readonly string[]).includes(l.sousQuestion ?? ""))}
          />
        );
  }

  const validation = enAttente
    ? {
        revele: enAttente.revele,
        reponseAttendue: reponseAttenduePhase(etat, enAttente.etatSuivant),
        labelSuivant: enAttente.etatSuivant.terminee ? "Nouvel exercice" : "Écran suivant",
        onSuivant: passerEcranSuivant,
        corrigeDetaille: corrigeDetailleEcranCourant(),
      }
    : null;

  /** Bloc de données centralisé (`EnTeteExercice`) — la courbe cible (`cible={etat.exerciceCourant}`)
   * est identique sur les 2 écrans. `live` (courbe manipulable par les curseurs ci-dessus) ne
   * s'affiche que sur l'écran "exercice" et seulement une fois l'aide activée — `null` sinon,
   * identique au comportement d'avant sur l'écran "reconnaissance" (pas de prop `live`). */
  const live = etat.phase === "exercice" && etat.aideUtilisee ? { ...etat.exerciceCourant, ...curseurs } : null;
  const blocDonnees = <MafsGraphFonctionsReference cible={etat.exerciceCourant} live={live} />;

  return (
    <div className="app-shell">
      <header className="app-header">
        <p className="app-eyebrow">4e — Entraînement</p>
        <h1 className="app-title">Transformations graphiques — fonctions de référence</h1>
        <p className="app-subtitle">Chapitre 3</p>
        <SelecteurVarianteDev options={CATALOGUE_VARIANTES} onGenerer={onGenererDev} />
      </header>

      <main className="card">
        <div className="card-progress">
          <div className="card-progress-row">
            <span className="card-progress-step">
              Exercice {etat.indexExercice + 1} / {etat.reglages.nombreExercices}
            </span>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${(etat.indexExercice / etat.reglages.nombreExercices) * 100}%` }} />
          </div>
        </div>
        <ProgressionPuces segments={calculerSegmentsProgression(etat)} onSegmentClick={(index) => setFicheOuverteIndex(index)} />
        <div className="card-body">
          <EnTeteExercice consigneGenerale={CONSIGNE_GENERALE} blocDonnees={blocDonnees} />
          {etat.phase === "reconnaissance" ? (
            <EtapeReconnaissanceFonction
              key={`${generation}-reconnaissance`}
              tentativesUtilisees={etat.etapeReconnaissance.tentativesUtilisees}
              tentativesMax={1}
              onChoisir={(choix) => terminerEtape(soumettreChoixFamille(etat, choix), libelleFamille(choix))}
              validation={validation}
            />
          ) : (
            <EtapeFonctionsReferenceExercice
              key={`${generation}-exercice`}
              exercice={etat.exerciceCourant}
              recapitulatif={calculerRecapitulatifFonctionReference(etat)}
              tentativesEquation={etat.etapeEquation.tentativesUtilisees}
              tentativesCurseurs={etat.etapeCurseurs.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              equationFermee={etat.etapeEquation.terminee}
              curseursFermee={etat.etapeCurseurs.terminee}
              aideActivee={etat.aideUtilisee}
              curseurs={curseurs}
              onChangeCurseurs={setCurseurs}
              onActiverAide={() => setEtat(activerAide(etat))}
              onValider={(reponse) => terminerEtape(soumettreReponse(etat, reponse))}
              validation={validation}
            />
          )}
        </div>
      </main>

      {ficheOuverteIndex !== null && historique[ficheOuverteIndex] && (
        <FicheReponseEcran entree={historique[ficheOuverteIndex]} onFermer={() => setFicheOuverteIndex(null)} />
      )}
    </div>
  );
}
