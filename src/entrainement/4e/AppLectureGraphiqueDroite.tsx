import { useState, type ReactNode } from "react";
import { CorrigeDetailleEcran } from "../components/CorrigeDetailleEcran";
import { lettreEtape, lignesDeLEtape } from "../export/corrigeTableau";
import { correctionDetailleeLectureGraphiqueDroite } from "./generateurs/lectureGraphiqueDroite/corrigeDetaille";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceLectureGraphiqueDroite } from "./generateurs/lectureGraphiqueDroite";
import type { VarianteLectureGraphiqueDroite } from "./core/lectureGraphiqueDroite.types";
import type { ReglagesSession } from "./core/session.types";
import { SelecteurVarianteDev } from "./components/SelecteurVarianteDev";
import {
  activerAideSuivante,
  demarrerSessionLectureGraphiqueDroite,
  soumettreReponseCartesienne,
  soumettreReponseParametrique,
} from "./moteur/sessionLectureGraphiqueDroite";
import type { EtatSessionLectureGraphiqueDroite } from "./moteur/typesLectureGraphiqueDroite";
import { EtapeLectureCartesienne } from "./components/EtapeLectureCartesienne";
import { EtapeLectureParametrique } from "./components/EtapeLectureParametrique";
import { Katex } from "./components/Katex";
import { formatReponseAttendueLatex } from "./ui/formatLectureGraphiqueDroite";
import { genererAvecCode, lireCodeDepuisUrl } from "../export/codeExercice";
import { ProgressionPuces } from "../components/ProgressionPuces";
import { FicheReponseEcran } from "../components/FicheReponseEcran";
import { ecranClos, saisieEnLatex, segmentsDepuisHistorique, type EcranClos } from "./ui/historiqueProgression";
import { casParticulierFacultatif, sansCasParticulier } from "../export/casParticulierFacultatif";
import { profilLectureGraphiqueDroite } from "./generateurs/profilsEvaluation4eCh7Droites";

/** Tirages NEUFS sans cas particulier (« cas particulier facultatif partout », 10/12/2026) ; un `?code=` rejoue sa graine telle quelle. */
const CAS = casParticulierFacultatif("gen43", profilLectureGraphiqueDroite);

const REGLAGES_DEMO: ReglagesSession = {
  nombreExercices: 1,
  tentativesMax: 3,
  affichageReponseApresEchec: true,
  affichageExplication: true,
};

function nouvelleSession(): EtatSessionLectureGraphiqueDroite {
  return demarrerSessionLectureGraphiqueDroite(REGLAGES_DEMO, sansCasParticulier(CAS, genererExerciceLectureGraphiqueDroite));
}

/** Première session : si l'URL porte le code d'un exercice imprimé (`?code=XXXXXX`), son PREMIER
 * exercice est cette instance — tirée avec les MÊMES fonctions et le même catalogue que l'adaptateur
 * d'export (`generateurs/lectureGraphiqueDroite/exportEvaluation.ts`) ; la suite reste un tirage normal. */
function sessionInitiale(): EtatSessionLectureGraphiqueDroite {
  const code = lireCodeDepuisUrl();
  if (!code) return nouvelleSession();
  return demarrerSessionLectureGraphiqueDroite(REGLAGES_DEMO, () => genererAvecCode(code, CATALOGUE_VARIANTES, genererExerciceLectureGraphiqueDroite, (id) => construireAvecVarianteId(id as VarianteLectureGraphiqueDroite)));
}

/** État tenu en attente dès qu'un écran se termine (bonne réponse, ou tentatives épuisées) — l'état
 * de session calculé par le moteur n'est appliqué (`setEtat`) qu'au clic sur le bouton de
 * `ValidationEcran`, jamais immédiatement (convention CLAUDE.md, "validation/invalidation avant de
 * passer à l'écran suivant"). */
interface TransitionEnAttente {
  etatSuivant: EtatSessionLectureGraphiqueDroite;
  revele: boolean;
}

/** Pas de `Phase` (comme "Quel angle ?"/"Transformations graphiques") : un seul écran par exercice,
 * déterminé directement par `exerciceCourant.variante`. Mono-écran : la transition n'est jamais
 * qu'une clôture d'exercice (`terminee` passe à `true`, `nombreExercices` vaut 1). */
export function AppLectureGraphiqueDroite() {
  const [etat, setEtat] = useState<EtatSessionLectureGraphiqueDroite>(sessionInitiale);
  const [enAttente, setEnAttente] = useState<TransitionEnAttente | null>(null);
  /** Incrémenté à chaque nouvel exercice : entre dans la `key` de l'écran pour qu'aucune saisie de
   * l'exercice précédent ne survive à « Générer » ou à « Nouvel exercice » (audit chapitre 7,
   * point 2). */
  const [numeroExercice, setNumeroExercice] = useState(0);
  /** Écrans clos de l'exercice en cours (puces cliquables → fiche en lecture seule). */
  const [historique, setHistorique] = useState<EcranClos[]>([]);
  const [ficheOuverteIndex, setFicheOuverteIndex] = useState<number | null>(null);

  function viderHistorique() {
    setHistorique([]);
    setFicheOuverteIndex(null);
  }

  function terminerEtape(nouvelEtat: EtatSessionLectureGraphiqueDroite, votreReponse: ReactNode) {
    const transitionDEcran = nouvelEtat.terminee !== etat.terminee;
    if (transitionDEcran) {
      const resultat = nouvelEtat.resultats[nouvelEtat.resultats.length - 1]!;
      const titre = etat.exerciceCourant.variante === "cartesienne" ? "Équation cartésienne" : "Équations paramétriques";
      setHistorique((h) => [...h, ecranClos(titre, votreReponse, resultat.revele, etat.niveauAide > 0, reponseAttendueEcran(), corrigeDetailleEcranCourant())]);
      setEnAttente({ etatSuivant: nouvelEtat, revele: resultat.revele });
      return;
    }
    setEtat(nouvelEtat);
  }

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

  // Mono-écran (voir commentaire plus haut) : chaque exercice n'a qu'un seul écran, qui est donc
  // toujours son premier (et unique) écran.

  function onGenererDev(varianteId: string) {
    setEnAttente(null);
    viderHistorique();
    setNumeroExercice((n) => n + 1);
    setEtat(demarrerSessionLectureGraphiqueDroite(REGLAGES_DEMO, sansCasParticulier(CAS, () => construireAvecVarianteId(varianteId as VarianteLectureGraphiqueDroite), varianteId)));
  }

  function reponseAttendueEcran() {
    return <Katex expression={formatReponseAttendueLatex(exercice)} />;
  }

  /** Corrigé détaillé « comme au tableau » de l'écran unique — UNE seule source pour la validation
   * (après la réponse) et pour l'entrée d'historique (fiche de la puce). */
  function corrigeDetailleEcranCourant() {
    return <CorrigeDetailleEcran etapes={lignesDeLEtape(correctionDetailleeLectureGraphiqueDroite(exercice), lettreEtape(0))} />;
  }

  const validation = enAttente
    ? {
        revele: enAttente.revele,
        reponseAttendue: reponseAttendueEcran(),
        corrigeDetaille: corrigeDetailleEcranCourant(),
        labelSuivant: enAttente.etatSuivant.terminee ? "Nouvel exercice" : "Écran suivant",
        onSuivant: passerEcranSuivant,
      }
    : null;

  return (
    <div className="app-shell">
      <header className="app-header">
        <p className="app-eyebrow">4e — Entraînement</p>
        <h1 className="app-title">Lecture graphique — équation d'une droite</h1>
        <p className="app-subtitle">Chapitre 7 — Géométrie analytique plane</p>
        <SelecteurVarianteDev options={CATALOGUE_VARIANTES} onGenerer={onGenererDev} />
      </header>

      <main className="card">
        <ProgressionPuces segments={segmentsDepuisHistorique(historique, 1, !enAttente)} onSegmentClick={(index) => setFicheOuverteIndex(index)} />
        <div className="card-body">
        {exercice.variante === "cartesienne" ? (
          <EtapeLectureCartesienne
            key={`${numeroExercice}-cartesienne`}
            exercice={exercice}
            tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
            tentativesMax={etat.reglages.tentativesMax}
            niveauAide={etat.niveauAide}
            onActiverAide={() => setEtat(activerAideSuivante(etat))}
            onValider={(texte) => terminerEtape(soumettreReponseCartesienne(etat, texte), saisieEnLatex(texte))}
            validation={validation}
          />
        ) : (
          <EtapeLectureParametrique
            key={`${numeroExercice}-parametrique`}
            exercice={exercice}
            tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
            tentativesMax={etat.reglages.tentativesMax}
            niveauAide={etat.niveauAide}
            onActiverAide={() => setEtat(activerAideSuivante(etat))}
            onValider={(reponse) =>
              terminerEtape(
                soumettreReponseParametrique(etat, reponse),
                <>
                  <span style={{ display: "block" }}>{saisieEnLatex(reponse.texteX)}</span>
                  <span style={{ display: "block" }}>{saisieEnLatex(reponse.texteY)}</span>
                </>,
              )
            }
            validation={validation}
          />
        )}
        </div>
      </main>

      {ficheOuverteIndex !== null && historique[ficheOuverteIndex] && (
        <FicheReponseEcran entree={historique[ficheOuverteIndex].entree} onFermer={() => setFicheOuverteIndex(null)} />
      )}
    </div>
  );
}
