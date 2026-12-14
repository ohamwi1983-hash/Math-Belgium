// Copie 6e (4h) de `6e-6h/App6gen14.tsx` (64gen5 ← 6gen14, chantier GÉNÉRATEURS A du 14/12/2026) — copiée pour que les deux années puissent diverger.
import { useState } from "react";
import type { ReactNode } from "react";
import type { ReglagesSession6e } from "../6e-6h/core6e/session6e.types";
import { CATALOGUE_FAMILLES, construireAvecFamilleId, genererExerciceEquationsExpLog } from "./generateurs64/equationsExpLog";
import {
  activerAideSuivante,
  demarrerSessionEquationsExpLog,
  niveauAideMaxCourant,
  tentativesMaxCourant,
  soumettreReponseAEcran1,
  soumettreReponseAEcran2,
  soumettreReponseBEcran1,
  soumettreReponseBEcran2,
  soumettreReponseCEcran1,
  soumettreReponseCEcran2,
  soumettreReponseCEcran3,
  soumettreReponseDEcran1,
  soumettreReponseDEcran2,
  soumettreReponseEEcran1,
  soumettreReponseEEcran2,
  soumettreReponseEEcran3,
  soumettreReponseGEcran1,
  soumettreReponseGEcran2,
} from "./generateurs64/equationsExpLog/moteur/sessionEquationsExpLog";
import type { EtatSessionEquationsExpLog, PhaseEquationsExpLog } from "./generateurs64/equationsExpLog/moteur/typesEquationsExpLog";
import {
  diagnostiquerAEcran1,
  diagnostiquerAEcran2,
  diagnostiquerBEcran1,
  diagnostiquerBEcran2,
  diagnostiquerCEcran1,
  diagnostiquerCEcran2,
  diagnostiquerCEcran3,
  diagnostiquerDEcran2,
  diagnostiquerEEcran2,
  diagnostiquerEEcran3,
  diagnostiquerGEcran1,
} from "./generateurs64/equationsExpLog/moteur/verificationEquationsExpLog";
import { EtapeCEEquationsExpLog } from "./generateurs64/equationsExpLog/composants/EtapeCEEquationsExpLog";
import { EtapeChampEquationsExpLog } from "./generateurs64/equationsExpLog/composants/EtapeChampEquationsExpLog";
import { EtapeListeEquationsExpLog } from "./generateurs64/equationsExpLog/composants/EtapeListeEquationsExpLog";
import { EtapeStatutGEquationsExpLog } from "./generateurs64/equationsExpLog/composants/EtapeStatutGEquationsExpLog";
import { CalculatriceScientifique } from "../6e-6h/components6e/CalculatriceScientifique";
import { SelecteurVarianteDev } from "../6e-6h/components6e/SelecteurVarianteDev";
import { Katex } from "../6e-6h/components/Katex";
import type { IssueSimplificationG } from "../6e-6h/core6e/equationsExpLog.types";
import { formatEnsembleReelLatex } from "../6e-6h/ui6e/formatEnsembleReel";
import { LIBELLE_PHASE, PHASES_PAR_FAMILLE, aideNiveau1, aideNiveau2, blocDonnees, consigneEcran, consigneGenerale, formatReponseAttenduePhaseLatex } from "./generateurs64/equationsExpLog/ui/formatEquationsExpLog";
import { calculerRecapitulatifEquationsExpLog, calculerSegmentsProgressionEquationsExpLog } from "./generateurs64/equationsExpLog/ui/recapitulatifEquationsExpLog";
import { RecapitulatifPanel } from "../6e-6h/components6e/RecapitulatifPanel";
import type { EtatPuceProgression } from "../components/ProgressionPuces";
import { ProgressionPuces } from "../components/ProgressionPuces";
import type { EntreeHistoriqueEtape } from "../components/FicheReponseEcran";
import { FicheReponseEcran } from "../components/FicheReponseEcran";
import { genererAvecCode, lireCodeDepuisUrl } from "../export/codeExercice";
import { correctionDetailleeEquationsExpLog } from "./generateurs64/equationsExpLog/corrigeDetaille";
import { CorrigeDetailleEcran } from "../components/CorrigeDetailleEcran";
import { lettreEtape, lignesDeLEtape } from "../export/corrigeTableau";
import { casParticulierFacultatif, sansCasParticulier } from "../export/casParticulierFacultatif";
import { profilEquationsExpLog } from "../6e-6h/generateurs6e/profilsEvaluationLogarithmes";

/** Tirages NEUFS sans cas particulier (« cas particulier facultatif partout », 10/12/2026) ; un `?code=` rejoue sa graine telle quelle. */
const CAS = casParticulierFacultatif("64gen5", profilEquationsExpLog);

/** Mêmes 3 libellés que `OPTIONS` (`components6e/EtapeStatutGEquationsExpLog.tsx`, non exporté) —
 * répliqués ICI pour formater "votre réponse" dans la fiche de consultation. */
const LIBELLE_ISSUE_G: Record<IssueSimplificationG, string> = {
  vide_ce: "∅ — la solution trouvée viole la CE",
  vide_discriminant: "∅ — discriminant négatif",
  vrai_partout: "Vrai sur tout le domaine (= la CE)",
};

const REGLAGES_DEMO: ReglagesSession6e = { nombreExercices: 1, tentativesMax: 3 };

function nouvelleSession(): EtatSessionEquationsExpLog {
  return demarrerSessionEquationsExpLog(REGLAGES_DEMO, sansCasParticulier(CAS, genererExerciceEquationsExpLog));
}

/** Première session : si l'URL porte le code d'un exercice imprimé (`?code=XXXXXX`), son PREMIER
 * exercice est cette instance — tirée avec les MÊMES fonctions de génération que l'adaptateur
 * d'export (`generateurs6e/equationsExpLog/exportEvaluation.ts`) ; la suite de la session reste un tirage normal. */
function sessionInitiale(): EtatSessionEquationsExpLog {
  const code = lireCodeDepuisUrl();
  if (!code) return nouvelleSession();
  return demarrerSessionEquationsExpLog(REGLAGES_DEMO, () => genererAvecCode(code, CATALOGUE_FAMILLES, genererExerciceEquationsExpLog, (id) => construireAvecFamilleId(id as Parameters<typeof construireAvecFamilleId>[0])));
}

/** État tenu en attente dès qu'un écran se termine (bonne réponse, ou tentatives épuisées) — l'état
 * de session calculé par le moteur n'est appliqué (`setEtat`) qu'au clic sur le bouton de
 * `ValidationEcran`, jamais immédiatement (convention CLAUDE.md, "validation/invalidation avant de
 * passer à l'écran suivant"). */
interface TransitionEnAttente {
  etatSuivant: EtatSessionEquationsExpLog;
  revele: boolean;
}

/** `64gen5` (6e (4h), « Fonctions exponentielles et logarithmes ») : copie séparée de 6gen14 — « Résoudre une équation exponentielle ou logarithmique » : familles A à E, G retirée (ex. 16, 22, 23, 24 du manuel 4h) ; catalogue réduit dans
 * `generateurs64/…/index.ts`, écrans, aides, corrigé et papier d'origine. */
export function App64gen5() {
  const [etat, setEtat] = useState<EtatSessionEquationsExpLog>(sessionInitiale);
  /** Compteur d'exercices AFFICHÉS — `etat.indexExercice` reste à 0 (`nombreExercices: 1`), il ne
   * distingue donc pas deux exercices successifs. Incrémenté à chaque nouvel exercice, il entre dans
   * la `key` des écrans pour vider la saisie même quand la phase est la même. */
  const [numeroExercice, setNumeroExercice] = useState(0);
  const [enAttente, setEnAttente] = useState<TransitionEnAttente | null>(null);
  /** Consultation en lecture seule des écrans déjà clos (puces cliquables de `ProgressionPuces`) —
   * tenu ICI, à part de `EtatSessionEquationsExpLog`, jamais dans le moteur. Remis à vide à chaque
   * nouvel exercice (mêmes endroits que `enAttente`). */
  const [historique, setHistorique] = useState<EntreeHistoriqueEtape[]>([]);
  const [ficheOuverteIndex, setFicheOuverteIndex] = useState<number | null>(null);
  /** Aide utilisée PAR PHASE DÉJÀ CLOSE — le moteur ne garde aucune trace persistante de l'aide une
   * fois la phase refermée (`niveauAide` est remis à 0 à chaque transition), capturé ICI au moment
   * exact de la clôture réelle (même garde que `terminerEtape`). Remis à vide comme `historique`. */
  const [aideUtiliseeParPhase, setAideUtiliseeParPhase] = useState<Partial<Record<PhaseEquationsExpLog, boolean>>>({});

  function terminerEtape(nouvelEtat: EtatSessionEquationsExpLog, votreReponse?: ReactNode) {
    const transitionDEcran = nouvelEtat.phase !== etat.phase || nouvelEtat.terminee !== etat.terminee;
    if (transitionDEcran) {
      const revele = nouvelEtat.derniereTransitionRevelee;
      // `votreReponse`/`niveauAide` : UNIQUEMENT capturés dans la branche de transition RÉELLE —
      // jamais à chaque clic sur "Valider".
      if (votreReponse !== undefined) {
        const valeurs = formatReponseAttenduePhaseLatex(exercice, etat.phase);
        setHistorique((h) => [
          ...h,
          {
            corrigeDetaille: corrigeDetailleEcranCourant(),
            titre: LIBELLE_PHASE[etat.phase],
            votreReponse,
            correcte: !revele,
            reponseAttendue: revele ? (
              <span className="equation-box-termes">
                {valeurs.map((frag, i) => (
                  <Katex key={i} expression={frag} />
                ))}
              </span>
            ) : undefined,
          },
        ]);
      }
      if (etat.niveauAide > 0) {
        setAideUtiliseeParPhase((m) => ({ ...m, [etat.phase]: true }));
      }
      setEnAttente({ etatSuivant: nouvelEtat, revele });
      return;
    }
    setEtat(nouvelEtat);
  }

  function passerEcranSuivant() {
    if (!enAttente) return;
    if (enAttente.etatSuivant.terminee) {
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
    setEnAttente(null);
    setNumeroExercice((n) => n + 1);
    setHistorique([]);
    setAideUtiliseeParPhase({});
    setEtat(demarrerSessionEquationsExpLog(REGLAGES_DEMO, sansCasParticulier(CAS, () => construireAvecFamilleId(id as Parameters<typeof construireAvecFamilleId>[0]), id)));
  }

  const exercice = etat.exerciceCourant;
  const phase = etat.phase;
  const tentativesUtilisees = etat.etapeCourante.tentativesUtilisees;
  const tentativesMax = tentativesMaxCourant(etat);
  const cle = `${numeroExercice}-${phase}`;
  const niveauAide = etat.niveauAide;
  const niveauAideMax = niveauAideMaxCourant(etat);
  const aide1 = aideNiveau1(exercice, phase);
  const aide2 = aideNiveau2(exercice, phase);
  const consigneG = consigneGenerale(exercice);
  const donnees = blocDonnees(exercice);
  const consigne = consigneEcran(exercice, phase);

  // Corrigé détaillé « comme au tableau » de l'étape (mêmes lignes que le papier, `corrigeDetaille.ts`),
  // affiché sous la réponse attendue quand elle est révélée.
  /** Corrigé détaillé « comme au tableau » de l'écran en cours — UNE seule source pour la validation
   * (après la réponse) et pour l'entrée d'historique de l'étape (fiche de sa puce). */
  function corrigeDetailleEcranCourant() {
    return <CorrigeDetailleEcran etapes={lignesDeLEtape(correctionDetailleeEquationsExpLog(exercice), lettreEtape(PHASES_PAR_FAMILLE[exercice.famille].indexOf(phase)))} />;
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

  const propsChampCommun = {
    consigneGenerale: consigneG,
    blocDonnees: donnees,
    consigneEcran: consigne,
    aideNiveau1: aide1,
    aideNiveau2: aide2,
    tentativesUtilisees,
    tentativesMax,
    niveauAide,
    niveauAideMax,
    onActiverAide: () => setEtat(activerAideSuivante(etat)),
    validation,
  };

  // Calculatrice scientifique — visible uniquement sur les écrans où un calcul décimal/logarithme
  // à la main est réellement en jeu (même inventaire écran par écran que 6gen12) : jamais sur un
  // écran purement symbolique (poser la CE, développer/combiner des logs, choisir un verdict).
  const calculatriceVisible = phase === "aEcran1" || phase === "aEcran2" || phase === "bEcran2" || phase === "cEcran2" || phase === "cEcran3" || phase === "dEcran2" || phase === "eEcran3";

  // "aide" (puce jaune) : post-traite les segments déjà calculés par `calculerSegmentsProgressionEquationsExpLog`
  // avec `aideUtiliseeParPhase` capturé localement ci-dessus.
  const sequence = PHASES_PAR_FAMILLE[exercice.famille];
  const segments: EtatPuceProgression[] = calculerSegmentsProgressionEquationsExpLog(etat).map((segment, index) =>
    segment === "correcte" && aideUtiliseeParPhase[sequence[index]] ? "aide" : segment,
  );

  return (
    <div className="app-shell">
      <header className="app-header">
        <p className="app-eyebrow">6e (4h) — Entraînement</p>
        <h1 className="app-title">Résoudre une équation exponentielle ou logarithmique</h1>
        <p className="app-subtitle">Fonctions exponentielles et logarithmes</p>
        <SelecteurVarianteDev options={CATALOGUE_FAMILLES} onGenerer={forcerVariante} />
        <ProgressionPuces segments={segments} onSegmentClick={(index) => setFicheOuverteIndex(index)} />
      </header>
      <main className="card">
        <RecapitulatifPanel entrees={calculerRecapitulatifEquationsExpLog(etat)} />
        {phase === "aEcran1" && exercice.famille === "A" && (
          <EtapeChampEquationsExpLog key={cle} {...propsChampCommun} placeholder="ex : -ln(70)/ln(4)" diagnostiquer={(t) => diagnostiquerAEcran1(exercice, t)} onValider={(texte) => terminerEtape(soumettreReponseAEcran1(etat, texte), texte)} />
        )}
        {phase === "aEcran2" && exercice.famille === "A" && (
          <EtapeChampEquationsExpLog key={cle} {...propsChampCommun} placeholder="ex : (ln(70)/ln(4)+40)/3" diagnostiquer={(t) => diagnostiquerAEcran2(exercice, t)} onValider={(texte) => terminerEtape(soumettreReponseAEcran2(etat, texte), texte)} />
        )}

        {phase === "bEcran1" && exercice.famille === "B" && (
          <EtapeChampEquationsExpLog
            key={cle}
            {...propsChampCommun}
            placeholder="ex : (4*x+999)*ln(11)=(x-6)*ln(13)"
            diagnostiquer={(t) => diagnostiquerBEcran1(exercice, t)}
            onValider={(texte) => terminerEtape(soumettreReponseBEcran1(etat, texte), texte)}
          />
        )}
        {phase === "bEcran2" && exercice.famille === "B" && (
          <EtapeChampEquationsExpLog key={cle} {...propsChampCommun} placeholder="ex : (ln(13)-ln(11))/(4*ln(11)-ln(13))" diagnostiquer={(t) => diagnostiquerBEcran2(exercice, t)} onValider={(texte) => terminerEtape(soumettreReponseBEcran2(etat, texte), texte)} />
        )}

        {phase === "cEcran1" && exercice.famille === "C" && (
          <EtapeChampEquationsExpLog
            key={cle}
            {...propsChampCommun}
            placeholder="ex : 4*t^2-9*t+1=0"
            diagnostiquer={(t) => diagnostiquerCEcran1(exercice, t)}
            onValider={(texte) => terminerEtape(soumettreReponseCEcran1(etat, texte), texte)}
          />
        )}
        {phase === "cEcran2" && exercice.famille === "C" && (
          <EtapeListeEquationsExpLog
            key={cle}
            {...propsChampCommun}
            placeholder="ex : 7/2"
            labelAjout="+ Ajouter une valeur de t"
            labelAucune="Pas de solution"
            diagnostiquer={(t) => diagnostiquerCEcran2(exercice, t)}
            onValider={(textes) => terminerEtape(soumettreReponseCEcran2(etat, textes), textes.length === 0 ? "Pas de solution" : textes.join(" ; "))}
          />
        )}
        {phase === "cEcran3" && exercice.famille === "C" && (
          <EtapeListeEquationsExpLog
            key={cle}
            {...propsChampCommun}
            placeholder="ex : ln(45)/ln(4)"
            labelAjout="+ Ajouter une valeur de x"
            labelAucune="Pas de solution"
            diagnostiquer={(t) => diagnostiquerCEcran3(exercice, t)}
            onValider={(textes) => terminerEtape(soumettreReponseCEcran3(etat, textes), textes.length === 0 ? "Pas de solution" : textes.join(" ; "))}
          />
        )}

        {phase === "dEcran1" && exercice.famille === "D" && (
          <EtapeCEEquationsExpLog key={cle} {...propsChampCommun} onValider={(reponse) => terminerEtape(soumettreReponseDEcran1(etat, reponse), <Katex expression={formatEnsembleReelLatex(reponse)} />)} />
        )}
        {phase === "dEcran2" && exercice.famille === "D" && (
          <EtapeChampEquationsExpLog key={cle} {...propsChampCommun} placeholder="ex : 6^(-2)" diagnostiquer={(t) => diagnostiquerDEcran2(exercice, t)} onValider={(texte) => terminerEtape(soumettreReponseDEcran2(etat, texte), texte)} />
        )}

        {phase === "eEcran1" && exercice.famille === "E" && <EtapeCEEquationsExpLog key={cle} {...propsChampCommun} onValider={(reponse) => terminerEtape(soumettreReponseEEcran1(etat, reponse), <Katex expression={formatEnsembleReelLatex(reponse)} />)} />}
        {phase === "eEcran2" && exercice.famille === "E" && (
          <EtapeChampEquationsExpLog
            key={cle}
            {...propsChampCommun}
            placeholder="ex : (x-6)*(x-8)=3*x+1"
            diagnostiquer={(t) => diagnostiquerEEcran2(exercice, t)}
            onValider={(texte) => terminerEtape(soumettreReponseEEcran2(etat, texte), texte)}
          />
        )}
        {phase === "eEcran3" && exercice.famille === "E" && (
          <EtapeListeEquationsExpLog
            key={cle}
            {...propsChampCommun}
            placeholder="ex : 15/2"
            labelAjout="+ Ajouter une solution"
            labelAucune="Pas de solution"
            diagnostiquer={(t) => diagnostiquerEEcran3(exercice, t)}
            onValider={(textes) => terminerEtape(soumettreReponseEEcran3(etat, textes), textes.length === 0 ? "Pas de solution" : textes.join(" ; "))}
          />
        )}

        {phase === "gEcran1" && exercice.famille === "G" && (
          <EtapeChampEquationsExpLog key={cle} {...propsChampCommun} placeholder="ex : 7*x-4=9*x+13" diagnostiquer={(t) => diagnostiquerGEcran1(exercice, t)} onValider={(texte) => terminerEtape(soumettreReponseGEcran1(etat, texte), texte)} />
        )}
        {phase === "gEcran2" && exercice.famille === "G" && (
          <EtapeStatutGEquationsExpLog key={cle} {...propsChampCommun} onValider={(choix) => terminerEtape(soumettreReponseGEcran2(etat, choix), LIBELLE_ISSUE_G[choix])} />
        )}

        {calculatriceVisible && <CalculatriceScientifique />}
      </main>

      {ficheOuverteIndex !== null && historique[ficheOuverteIndex] && (
        <FicheReponseEcran entree={historique[ficheOuverteIndex]} onFermer={() => setFicheOuverteIndex(null)} />
      )}
    </div>
  );
}
