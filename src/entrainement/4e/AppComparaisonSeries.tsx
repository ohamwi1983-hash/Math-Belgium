import { useState, type ReactNode } from "react";
import type { ReglagesSession } from "./core/session.types";
import {
  activerAideSuivante,
  demarrerSessionComparaisonSeries,
  soumettreReponseCentrage,
  soumettreReponseDispersion,
  soumettreReponseInterpretation,
  soumettreReponseSeuil,
} from "./moteur/sessionComparaisonSeries";
import type { EtatSessionComparaisonSeries } from "./moteur/typesComparaisonSeries";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceComparaisonSeries } from "./generateurs/comparaisonSeries";
import type { VarianteComparaisonSeries } from "./core/comparaisonSeries.types";
import { SelecteurVarianteDev } from "./components/SelecteurVarianteDev";
import { EtapeCentrageComparaison } from "./components/EtapeCentrageComparaison";
import { EtapeDispersionComparaison } from "./components/EtapeDispersionComparaison";
import { EtapeInterpretationComparaison } from "./components/EtapeInterpretationComparaison";
import { EtapeSeuilComparaison } from "./components/EtapeSeuilComparaison";
import { SegmentsInline } from "./components/SegmentsInline";
import { OPTIONS_ARGUMENT_DISPERSION, formatEnonceTexte, segmentsReponseAttendue } from "./ui/formatComparaisonSeries";
import { EnTeteExercice } from "./components/EnTeteExercice";
import { DonneesComparaisonSeries } from "./components/DonneesComparaisonSeries";
import { genererAvecCode, lireCodeDepuisUrl } from "../export/codeExercice";
import { CorrigeDetailleEcran } from "../components/CorrigeDetailleEcran";
import { lettreEtape, lignesDeLEtape } from "../export/corrigeTableau";
import { correctionDetailleeComparaisonSeries } from "./generateurs/comparaisonSeries/corrigeDetaille";
import { ProgressionPuces } from "../components/ProgressionPuces";
import { FicheReponseEcran } from "../components/FicheReponseEcran";
import { ecranClos, saisieTexte, segmentsDepuisHistorique, type EcranClos } from "./ui/historiqueProgression";
import type { ReponseDispersion } from "./moteur/verificationComparaisonSeries";
import { casParticulierFacultatif, sansCasParticulier, tirerSansCasParticulier } from "../export/casParticulierFacultatif";
import { profilComparaisonSeries } from "./generateurs/profilsEvaluationStatistique";

/** Tirages NEUFS sans cas particulier (« cas particulier facultatif partout », 10/12/2026) ; un `?code=` rejoue sa graine telle quelle. */
const CAS = casParticulierFacultatif("gen38", profilComparaisonSeries);

const REGLAGES_DEMO: ReglagesSession = {
  nombreExercices: 1,
  tentativesMax: 3,
  affichageReponseApresEchec: true,
  affichageExplication: true,
};

function nouvelleSession(): EtatSessionComparaisonSeries {
  return demarrerSessionComparaisonSeries(REGLAGES_DEMO, sansCasParticulier(CAS, genererExerciceComparaisonSeries));
}

/** Première session : si l'URL porte `?code=` (QR code d'une feuille d'exercices), rouvre EXACTEMENT
 * l'exercice imprimé — mêmes fonctions et même catalogue que l'adaptateur d'export
 * (`generateurs/comparaisonSeries/exportEvaluation.ts`) ; les exercices suivants sont tirés
 * normalement. */
function sessionInitiale(): EtatSessionComparaisonSeries {
  const code = lireCodeDepuisUrl();
  if (!code) return nouvelleSession();
  let premier = true;
  return demarrerSessionComparaisonSeries(REGLAGES_DEMO, () => {
    if (!premier) return tirerSansCasParticulier(CAS, genererExerciceComparaisonSeries);
    premier = false;
    return genererAvecCode(code, CATALOGUE_VARIANTES, genererExerciceComparaisonSeries, (id) => construireAvecVarianteId(id as VarianteComparaisonSeries));
  });
}

/** État tenu en attente dès qu'un écran se termine (bonne réponse, ou tentatives épuisées) — l'état
 * de session calculé par le moteur n'est appliqué (`setEtat`) qu'au clic sur le bouton de
 * `ValidationEcran`. */
interface TransitionEnAttente {
  etatSuivant: EtatSessionComparaisonSeries;
  revele: boolean;
}

/** Réponse de l'écran « dispersion » telle que l'élève l'a choisie (série + libellés des arguments). */
function reponseDispersionAffichee(reponse: ReponseDispersion): ReactNode {
  return (
    <>
      Série {reponse.serie}
      {reponse.arguments.map((id) => {
        const option = OPTIONS_ARGUMENT_DISPERSION.find((o) => o.id === id);
        return (
          <span key={id}>
            {" ; "}
            {option ? <SegmentsInline segments={option.label} /> : id}
          </span>
        );
      })}
    </>
  );
}

/** Pas de `Phase` (comme "Quel angle ?"/"Transformations graphiques") : un seul écran par
 * exercice, dont la FORME dépend de `exercice.question.type` (4 possibles) — voir
 * `sessionComparaisonSeries.ts`. Mono-écran : la transition n'est jamais qu'une clôture
 * d'exercice (`terminee` passe à `true`, `nombreExercices` vaut 1). */
export function AppComparaisonSeries() {
  const [etat, setEtat] = useState<EtatSessionComparaisonSeries>(sessionInitiale);
  const [enAttente, setEnAttente] = useState<TransitionEnAttente | null>(null);
  /** Écrans clos de l'exercice en cours (puces cliquables → fiche en lecture seule). */
  const [historique, setHistorique] = useState<EcranClos[]>([]);
  const [ficheOuverteIndex, setFicheOuverteIndex] = useState<number | null>(null);

  function viderHistorique() {
    setHistorique([]);
    setFicheOuverteIndex(null);
  }

  function terminerEtape(nouvelEtat: EtatSessionComparaisonSeries, votreReponse: ReactNode) {
    const transitionDEcran = nouvelEtat.terminee !== etat.terminee;
    if (transitionDEcran) {
      const resultat = nouvelEtat.resultats[nouvelEtat.resultats.length - 1];
      setHistorique((h) => [...h, ecranClos("Comparaison", votreReponse, resultat.revele, etat.niveauAide > 0, reponseAttendueEcran(), corrigeDetailleEcranCourant())]);
      setEnAttente({ etatSuivant: nouvelEtat, revele: resultat.revele });
      return;
    }
    setEtat(nouvelEtat);
  }

  /** Incrémenté à chaque nouvel exercice : entre dans la `key` de l'écran et du graphique pour
   * qu'aucune saisie ni sélection de point de l'exercice précédent ne survive (audit chapitre 4). */
  const [numeroExercice, setNumeroExercice] = useState(0);

  function passerEcranSuivant() {
    if (!enAttente) return;
    if (enAttente.etatSuivant.terminee) {
      setNumeroExercice((n) => n + 1);
      viderHistorique();
    }
    setEtat(enAttente.etatSuivant.terminee ? nouvelleSession() : enAttente.etatSuivant);
    setEnAttente(null);
  }

  const exercice = etat.exerciceCourant;
  const question = exercice.question;

  function onGenererDev(varianteId: string) {
    setEnAttente(null);
    viderHistorique();
    setNumeroExercice((n) => n + 1);
    setEtat(demarrerSessionComparaisonSeries(REGLAGES_DEMO, sansCasParticulier(CAS, () => construireAvecVarianteId(varianteId as VarianteComparaisonSeries), varianteId)));
  }

  function reponseAttendueEcran() {
    return <SegmentsInline segments={segmentsReponseAttendue(exercice)} />;
  }

  /** Corrigé détaillé « comme au tableau » de l'écran unique — UNE seule source pour la validation
   * (après la réponse) et pour l'entrée d'historique (fiche de la puce). */
  function corrigeDetailleEcranCourant() {
    return <CorrigeDetailleEcran etapes={lignesDeLEtape(correctionDetailleeComparaisonSeries(exercice), lettreEtape(0))} />;
  }

  const validation = enAttente
    ? {
        revele: enAttente.revele,
        reponseAttendue: reponseAttendueEcran(),
        labelSuivant: enAttente.etatSuivant.terminee ? "Nouvel exercice" : "Écran suivant",
        onSuivant: passerEcranSuivant,
        corrigeDetaille: corrigeDetailleEcranCourant(),
      }
    : null;

  return (
    <div className="app-shell">
      <header className="app-header">
        <p className="app-eyebrow">4e — Entraînement</p>
        <h1 className="app-title">Comparaison de deux séries statistiques</h1>
        <p className="app-subtitle">Chapitre 4</p>
        <SelecteurVarianteDev options={CATALOGUE_VARIANTES} onGenerer={onGenererDev} />
      </header>

      <main className="card">
        <ProgressionPuces segments={segmentsDepuisHistorique(historique, 1, !enAttente)} onSegmentClick={(index) => setFicheOuverteIndex(index)} />

        <div className="card-body">
          <EnTeteExercice consigneGenerale={formatEnonceTexte(exercice)} blocDonnees={<DonneesComparaisonSeries key={numeroExercice} exercice={exercice} />} />
          {question.type === "centrage" ? (
            <EtapeCentrageComparaison
              key={numeroExercice}
              exercice={exercice}
              question={question}
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              niveauAide={etat.niveauAide}
              onActiverAide={() => setEtat(activerAideSuivante(etat))}
              onValider={(choix) => terminerEtape(soumettreReponseCentrage(etat, choix), `Série ${choix}`)}
              validation={validation}
            />
          ) : question.type === "dispersion" ? (
            <EtapeDispersionComparaison
              key={numeroExercice}
              exercice={exercice}
              question={question}
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              niveauAide={etat.niveauAide}
              onActiverAide={() => setEtat(activerAideSuivante(etat))}
              onValider={(reponse) => terminerEtape(soumettreReponseDispersion(etat, reponse), reponseDispersionAffichee(reponse))}
              validation={validation}
            />
          ) : question.type === "seuil" ? (
            <EtapeSeuilComparaison
              key={numeroExercice}
              exercice={exercice}
              question={question}
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              niveauAide={etat.niveauAide}
              onActiverAide={() => setEtat(activerAideSuivante(etat))}
              onValider={(texte) => terminerEtape(soumettreReponseSeuil(etat, texte), saisieTexte(texte))}
              validation={validation}
            />
          ) : (
            <EtapeInterpretationComparaison
              key={numeroExercice}
              exercice={exercice}
              question={question}
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              niveauAide={etat.niveauAide}
              onActiverAide={() => setEtat(activerAideSuivante(etat))}
              onValider={(choix) => terminerEtape(soumettreReponseInterpretation(etat, choix), `Série ${choix}`)}
              validation={validation}
            />
          )}{" "}
        </div>
      </main>

      {ficheOuverteIndex !== null && historique[ficheOuverteIndex] && (
        <FicheReponseEcran entree={historique[ficheOuverteIndex].entree} onFermer={() => setFicheOuverteIndex(null)} />
      )}
    </div>
  );
}
