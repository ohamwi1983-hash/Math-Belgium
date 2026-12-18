import { useState } from "react";
import type { ReactNode } from "react";
import type { ReglagesSession6e } from "./core6e/session6e.types";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceLimiteLogarithmique } from "./generateurs6e/limitesLogarithmiques";
import { genererAvecCode, lireCodeDepuisUrl } from "../export/codeExercice";
import { sansCasParticulier } from "../export/casParticulierFacultatif";
import {
  NIVEAU_AIDE_MAX,
  activerAideSuivante,
  demarrerSessionLimiteLogarithmique,
  soumettreReponseAConclure,
  soumettreReponseADominance,
  soumettreReponseBConclure,
  soumettreReponseBReformuler,
  soumettreReponseCConclure,
  soumettreReponseCDiagnostic,
  soumettreReponseDConclure,
  soumettreReponseDExposant,
  soumettreReponseDForme,
  tentativesMaxPhase,
} from "./moteur6e/sessionLimitesLogarithmiques";
import { phaseApres, phaseInitiale } from "./moteur6e/typesLimitesLogarithmiques";
import type { EtatSessionLimiteLogarithmique, PhaseLimiteLogarithmique } from "./moteur6e/typesLimitesLogarithmiques";
import type { ReponseLimiteLog } from "./moteur6e/verificationLimitesLogarithmiques";
import { categorieCorrecteD, diagnostiquerBConclure, diagnostiquerBReformuler, diagnostiquerSaisieValeurD } from "./moteur6e/verificationLimitesLogarithmiques";
import type { ChoixFormePuissance } from "./core6e/limitesLogarithmiques.types";
import { correctionDetailleeLimitesLog } from "./generateurs6e/limitesLogarithmiques/corrigeDetaille";
import { CorrigeDetailleEcran } from "../components/CorrigeDetailleEcran";
import { lettreEtape, lignesDeLEtape } from "../export/corrigeTableau";
import { EtapeChampLimiteLog } from "./components6e/EtapeChampLimiteLog";
import { EtapeDiagnosticC } from "./components6e/EtapeDiagnosticC";
import { EtapeDominanceA } from "./components6e/EtapeDominanceA";
import { EtapeReponseLimiteLog } from "./components6e/EtapeReponseLimiteLog";
import { SelecteurVarianteDev } from "./components6e/SelecteurVarianteDev";
import { Katex } from "./components/Katex";
import {
  aideNiveau1,
  aideNiveau2,
  OPTIONS_FORME_D,
  configDiagnosticPartiesC,
  configFormePartiesD,
  consigneEcran,
  etatActuel,
  formatCategorieLabel,
  formatLimiteEnonceLatex,
  libelleChoixFormeD,
} from "./ui6e/formatLimitesLogarithmiques";
import { calculerRecapitulatifLimiteLogarithmique, calculerSegmentsProgressionLimiteLogarithmique, valeurPourPhase } from "./ui6e/recapitulatifLimitesLogarithmiques";
import { RecapitulatifPanel } from "./components6e/RecapitulatifPanel";
import type { EtatPuceProgression } from "../components/ProgressionPuces";
import { ProgressionPuces } from "../components/ProgressionPuces";
import type { EntreeHistoriqueEtape } from "../components/FicheReponseEcran";
import { FicheReponseEcran } from "../components/FicheReponseEcran";

/** Même libellé, phase par phase, que `LIBELLE_PHASE` (`ui6e/recapitulatifLimitesLogarithmiques.ts`,
 * non exporté) — répliqué ICI pour la fiche de consultation. */
const LIBELLE_PHASE: Record<PhaseLimiteLogarithmique, string> = {
  aDominance: "Dominance (num./dénom.)",
  aConclure: "Limite",
  bReformuler: "Forme reformulée",
  bConclure: "Limite",
  cDiagnostic: "Diagnostic (num./dénom.)",
  cConclure: "Limite",
  dForme: "Forme (base, exposant)",
  dExposant: "Limite de l'exposant",
  dConclure: "Limite",
};

/** Séquence RÉELLEMENT traversée par la famille de l'exercice courant — même reconstruction que
 * `sequenceReelle` (`ui6e/recapitulatifLimitesLogarithmiques.ts`, non exporté), répliquée ICI à
 * partir de `phaseInitiale`/`phaseApres` pour aligner l'index des segments de `ProgressionPuces`
 * sur celui de `historique`. */
function sequenceReelle(exercice: Parameters<typeof phaseInitiale>[0]): PhaseLimiteLogarithmique[] {
  const sequence: PhaseLimiteLogarithmique[] = [];
  let phase: PhaseLimiteLogarithmique | "termine" = phaseInitiale(exercice);
  while (phase !== "termine") {
    sequence.push(phase);
    phase = phaseApres(phase);
  }
  return sequence;
}

/** Format court "votre réponse" pour les écrans catégoriels (`ReponseLimiteLog`, miroir élève de
 * `CibleLimiteLog`, réutilisée par A-conclure/C-diagnostic/C-conclure — voir en-tête de
 * `verificationLimitesLogarithmiques.ts`). */
function formatReponseLimiteLogCourt(r: ReponseLimiteLog): string {
  switch (r.type) {
    case "plus_infini":
      return "+∞";
    case "moins_infini":
      return "−∞";
    case "zero":
      return "0";
    case "valeur":
      return r.texte;
  }
}

const REGLAGES_DEMO: ReglagesSession6e = { nombreExercices: 1, tentativesMax: 3 };

function nouvelleSession(): EtatSessionLimiteLogarithmique {
  return demarrerSessionLimiteLogarithmique(REGLAGES_DEMO, sansCasParticulier(undefined, genererExerciceLimiteLogarithmique));
}

/** Première session : l'exercice imprimé sur une feuille (`?code=XXXXXX`) s'il y en a un — MÊMES
 * fonctions de génération que l'adaptateur d'export (`generateurs6e/limitesLogarithmiques/exportEvaluation.ts`). */
function sessionInitiale(): EtatSessionLimiteLogarithmique {
  const code = lireCodeDepuisUrl();
  if (!code) return nouvelleSession();
  return demarrerSessionLimiteLogarithmique(REGLAGES_DEMO, () =>
    genererAvecCode(code, CATALOGUE_VARIANTES, genererExerciceLimiteLogarithmique, (id) => construireAvecVarianteId(id)),
  );
}

/** État tenu en attente dès qu'un écran se termine (bonne réponse, ou tentatives épuisées) — l'état
 * de session calculé par le moteur n'est appliqué (`setEtat`) qu'au clic sur le bouton de
 * `ValidationEcran`, jamais immédiatement (convention CLAUDE.md, "validation/invalidation avant de
 * passer à l'écran suivant"). */
interface TransitionEnAttente {
  etatSuivant: EtatSessionLimiteLogarithmique;
  revele: boolean;
  /** Famille D, écrans 2 et 3 : écran clos AVANT d'épuiser les tentatives (mauvaise catégorie de
   * réponse, choix fermé qui ne se rejoue pas). */
  messageRevele?: string;
}

const MESSAGE_CATEGORIE_D = "Ce n'était pas le bon type de limite (+∞, −∞, 0 ou valeur finie) : ce choix ne se rejoue pas.";

export function App6gen17() {
  const [etat, setEtat] = useState<EtatSessionLimiteLogarithmique>(sessionInitiale);
  const [enAttente, setEnAttente] = useState<TransitionEnAttente | null>(null);
  /** Consultation en lecture seule des écrans déjà clos (puces cliquables de `ProgressionPuces`) —
   * tenu ICI, à part de `EtatSessionLimiteLogarithmique`, jamais dans le moteur. Remis à vide à
   * chaque nouvel exercice (mêmes endroits que `enAttente`). L'aide PAR PHASE DÉJÀ CLOSE n'a pas
   * besoin d'être trackée ici séparément : elle est déjà persistée côté moteur
   * (`detailsPartiels[phase].niveauAide`, voir `DetailPhaseLimiteLogarithmique`). */
  const [historique, setHistorique] = useState<EntreeHistoriqueEtape[]>([]);
  const [ficheOuverteIndex, setFicheOuverteIndex] = useState<number | null>(null);
  /** Numéro d'exercice LOCAL (incrémenté à chaque nouvel exercice, y compris via le sélecteur dev) —
   * inclus dans la `key` des écrans : `indexExercice` du moteur reste à 0 avec `nombreExercices: 1`,
   * et `key={cleEcran}` seul laissait la saisie d'un exercice dans l'exercice suivant (audit chapitre 3
   * de 6e, point 3). */
  const [numeroExercice, setNumeroExercice] = useState(0);

  function terminerEtape(nouvelEtat: EtatSessionLimiteLogarithmique, votreReponse?: ReactNode, messageRevele?: string) {
    const transitionDEcran = nouvelEtat.phase !== etat.phase || nouvelEtat.terminee !== etat.terminee;
    if (transitionDEcran) {
      // La phase qui vient PRÉCISÉMENT de se fermer est `etat.phase` (pas `nouvelEtat.phase`) — son
      // détail vit soit dans `detailsPartiels` (écran intermédiaire), soit dans le `resultats` qui
      // vient d'être poussé (dernier écran de l'exercice), même principe que `App6gen6.tsx`.
      const exerciceVientDeFinir = nouvelEtat.resultats.length > etat.resultats.length;
      const detail = exerciceVientDeFinir
        ? nouvelEtat.resultats[nouvelEtat.resultats.length - 1].details[etat.phase]
        : nouvelEtat.detailsPartiels[etat.phase];
      const revele = detail?.revele ?? false;
      // `votreReponse` : UNIQUEMENT poussée dans l'historique dans cette branche de transition
      // RÉELLE — jamais à chaque clic sur "Valider".
      if (votreReponse !== undefined) {
        setHistorique((h) => [
          ...h,
          {
            corrigeDetaille: corrigeDetailleEcranCourant(),
            titre: LIBELLE_PHASE[etat.phase],
            votreReponse,
            correcte: !revele,
            reponseAttendue: revele ? reponseAttenduePhase() : undefined,
          },
        ]);
      }
      setEnAttente({ etatSuivant: nouvelEtat, revele, ...(revele && messageRevele ? { messageRevele } : {}) });
      return;
    }
    setEtat(nouvelEtat);
  }

  function passerEcranSuivant() {
    if (!enAttente) return;
    if (enAttente.etatSuivant.terminee) {
      setEtat(nouvelleSession());
      setHistorique([]);
      setNumeroExercice((n) => n + 1);
    } else {
      setEtat(enAttente.etatSuivant);
    }
    setEnAttente(null);
  }

  function forcerVariante(id: string) {
    setEnAttente(null);
    setHistorique([]);
    setNumeroExercice((n) => n + 1);
    setEtat(demarrerSessionLimiteLogarithmique(REGLAGES_DEMO, sansCasParticulier(undefined, () => construireAvecVarianteId(id), id)));
  }

  const exercice = etat.exerciceCourant;
  const phase = etat.phase;
  const enonceLatex = formatLimiteEnonceLatex(exercice);
  // Hook DEV-ONLY (jamais en dehors de import.meta.env.DEV/?dev=1) : expose l'exercice tiré pour la
  // vérification Playwright — jamais consommé par le code applicatif (même patron que `App6gen27.tsx`).
  const modeDevActif = import.meta.env.DEV || new URLSearchParams(window.location.search).get("dev") === "1";
  if (modeDevActif) {
    (window as unknown as { __debug6gen17?: unknown }).__debug6gen17 = { exercice, phase };
  }

  const tentativesUtilisees = etat.etapeCourante.tentativesUtilisees;
  const tentativesMax = tentativesMaxPhase(etat);
  const cleEcran = `${numeroExercice}-${phase}`;
  const niveauAide = etat.niveauAide;
  const aide1 = aideNiveau1(phase, exercice);
  const aide2 = aideNiveau2(phase, exercice);
  const consigne = consigneEcran(phase, exercice);
  const etatAct = etatActuel(phase, exercice);

  // Réponse attendue = valeur EXACTE de l'écran (même source que le récapitulatif,
  // `valeurPourPhase`) — jamais une phrase générique ni un flottant brut (audit chapitre 3 de 6e,
  // point 6).
  const reponseAttenduePhase = () => {
    const { valeur, estLatex } = valeurPourPhase(exercice, phase);
    return estLatex ? <Katex expression={valeur} /> : <>{valeur}</>;
  };

  // Corrigé détaillé « comme au tableau » de l'étape, toutes familles (mêmes lignes que le papier,
  // `corrigeDetaille.ts`), affiché sous la réponse attendue quand elle est révélée.
  /** Corrigé détaillé « comme au tableau » de l'écran en cours — UNE seule source pour la validation
   * (après la réponse) et pour l'entrée d'historique de l'étape (fiche de sa puce). */
  function corrigeDetailleEcranCourant() {
    return <CorrigeDetailleEcran etapes={lignesDeLEtape(correctionDetailleeLimitesLog(exercice), lettreEtape(sequenceReelle(exercice).indexOf(phase)))} />;
  }

  const validation = enAttente
    ? {
        revele: enAttente.revele,
        ...(enAttente.messageRevele ? { messageRevele: enAttente.messageRevele } : {}),
        corrigeDetaille: corrigeDetailleEcranCourant(),
        reponseAttendue: reponseAttenduePhase(),
        labelSuivant: enAttente.etatSuivant.terminee ? "Nouvel exercice" : "Écran suivant",
        onSuivant: passerEcranSuivant,
      }
    : null;

  // "aide" (puce jaune) : post-traite les segments déjà calculés par `calculerSegmentsProgressionLimiteLogarithmique`
  // avec `detailsPartiels[phase].niveauAide`, déjà persisté côté moteur (jamais recalculé ici).
  const sequence = sequenceReelle(exercice);
  const segments: EtatPuceProgression[] = calculerSegmentsProgressionLimiteLogarithmique(etat).map((segment, index) => {
    if (segment !== "correcte") return segment;
    const detail = etat.detailsPartiels[sequence[index]];
    return detail && detail.niveauAide > 0 ? "aide" : segment;
  });

  return (
    <div className="app-shell">
      <header className="app-header">
        <p className="app-eyebrow">6e — Entraînement</p>
        <h1 className="app-title">Calculer des limites (fonctions logarithmes)</h1>
        <p className="app-subtitle">Chapitre 3 — Fonctions logarithmes</p>
        <SelecteurVarianteDev options={CATALOGUE_VARIANTES} onGenerer={forcerVariante} />
        <ProgressionPuces segments={segments} onSegmentClick={(index) => setFicheOuverteIndex(index)} />
      </header>
      <main className="card">
        <RecapitulatifPanel entrees={calculerRecapitulatifLimiteLogarithmique(etat)} />
        {phase === "aDominance" && exercice.famille === "A" && (
              <EtapeDominanceA
                key={cleEcran}
                consigneEcran={consigne}
                enonceLatex={enonceLatex}
                aideNiveau1={aide1}
                aideNiveau2={aide2}
                tentativesUtilisees={tentativesUtilisees}
                tentativesMax={tentativesMax}
                niveauAide={niveauAide}
                niveauAideMax={NIVEAU_AIDE_MAX}
                onActiverAide={() => setEtat(activerAideSuivante(etat))}
                onValider={(reponse) =>
                  terminerEtape(
                    soumettreReponseADominance(etat, reponse),
                    `Numérateur : ${formatCategorieLabel(reponse.numerateur)} — Dénominateur : ${formatCategorieLabel(reponse.denominateur)}`,
                  )
                }
                validation={validation}
              />
            )}
            {phase === "aConclure" && exercice.famille === "A" && (
              <EtapeReponseLimiteLog
                key={cleEcran}
                consigneEcran={consigne}
                enonceLatex={enonceLatex}
                etatActuel={etatAct}
                optionsCategorielles={["plus_infini", "moins_infini", "zero"]}
                autoriserValeurLibre
                aideNiveau1={aide1}
                aideNiveau2={aide2}
                tentativesUtilisees={tentativesUtilisees}
                tentativesMax={tentativesMax}
                niveauAide={niveauAide}
                niveauAideMax={NIVEAU_AIDE_MAX}
                onActiverAide={() => setEtat(activerAideSuivante(etat))}
                onValider={(reponse) => terminerEtape(soumettreReponseAConclure(etat, reponse), formatReponseLimiteLogCourt(reponse))}
                validation={validation}
              />
            )}

            {phase === "bReformuler" && (
              <EtapeChampLimiteLog
                key={cleEcran}
                consigneEcran={consigne}
                enonceLatex={enonceLatex}
                etatActuel={etatAct}
                placeholder="expression en fonction de u"
                diagnostiquer={exercice.famille === "B" ? (texte) => diagnostiquerBReformuler(exercice, texte) : undefined}
                aideNiveau1={aide1}
                aideNiveau2={aide2}
                tentativesUtilisees={tentativesUtilisees}
                tentativesMax={tentativesMax}
                niveauAide={niveauAide}
                niveauAideMax={NIVEAU_AIDE_MAX}
                onActiverAide={() => setEtat(activerAideSuivante(etat))}
                onValider={(texte) => terminerEtape(soumettreReponseBReformuler(etat, texte), texte)}
                validation={validation}
              />
            )}
            {phase === "bConclure" && (
              <EtapeChampLimiteLog
                key={cleEcran}
                consigneEcran={consigne}
                enonceLatex={enonceLatex}
                etatActuel={etatAct}
                placeholder="ex : 5/7 ou 3*ln(7)"
                diagnostiquer={exercice.famille === "B" ? (texte) => diagnostiquerBConclure(exercice, texte) : undefined}
                aideNiveau1={aide1}
                aideNiveau2={aide2}
                tentativesUtilisees={tentativesUtilisees}
                tentativesMax={tentativesMax}
                niveauAide={niveauAide}
                niveauAideMax={NIVEAU_AIDE_MAX}
                onActiverAide={() => setEtat(activerAideSuivante(etat))}
                onValider={(texte) => terminerEtape(soumettreReponseBConclure(etat, texte), texte)}
                validation={validation}
              />
            )}

            {phase === "cDiagnostic" && exercice.famille === "C" && (
              <EtapeDiagnosticC
                key={cleEcran}
                consigneEcran={consigne}
                enonceLatex={enonceLatex}
                partie1={configDiagnosticPartiesC(exercice).partie1}
                partie2={configDiagnosticPartiesC(exercice).partie2}
                aideNiveau1={aide1}
                aideNiveau2={aide2}
                tentativesUtilisees={tentativesUtilisees}
                tentativesMax={tentativesMax}
                niveauAide={niveauAide}
                niveauAideMax={NIVEAU_AIDE_MAX}
                onActiverAide={() => setEtat(activerAideSuivante(etat))}
                onValider={(reponse) =>
                  terminerEtape(
                    soumettreReponseCDiagnostic(etat, reponse),
                    `partie 1 : ${formatReponseLimiteLogCourt(reponse.partie1)} ; partie 2 : ${formatReponseLimiteLogCourt(reponse.partie2)}`,
                  )
                }
                validation={validation}
              />
            )}
            {phase === "cConclure" && (
              <EtapeReponseLimiteLog
                key={cleEcran}
                consigneEcran={consigne}
                enonceLatex={enonceLatex}
                etatActuel={etatAct}
                optionsCategorielles={["plus_infini", "moins_infini", "zero"]}
                autoriserValeurLibre
                aideNiveau1={aide1}
                aideNiveau2={aide2}
                tentativesUtilisees={tentativesUtilisees}
                tentativesMax={tentativesMax}
                niveauAide={niveauAide}
                niveauAideMax={NIVEAU_AIDE_MAX}
                onActiverAide={() => setEtat(activerAideSuivante(etat))}
                onValider={(reponse) => terminerEtape(soumettreReponseCConclure(etat, reponse), formatReponseLimiteLogCourt(reponse))}
                validation={validation}
              />
            )}

            {phase === "dForme" && exercice.famille === "D" && (
              <EtapeDiagnosticC
                key={cleEcran}
                consigneEcran={consigne}
                enonceLatex={enonceLatex}
                partie1={configFormePartiesD().partie1}
                partie2={configFormePartiesD().partie2}
                choix={{ label: "Type de forme obtenue", options: OPTIONS_FORME_D }}
                aideNiveau1={aide1}
                aideNiveau2={aide2}
                tentativesUtilisees={tentativesUtilisees}
                tentativesMax={tentativesMax}
                niveauAide={niveauAide}
                niveauAideMax={NIVEAU_AIDE_MAX}
                onActiverAide={() => setEtat(activerAideSuivante(etat))}
                onValider={(reponse) =>
                  terminerEtape(
                    soumettreReponseDForme(etat, { base: reponse.partie1, exposant: reponse.partie2, forme: (reponse.choix ?? "determinee") as ChoixFormePuissance }),
                    <>
                      base : {formatReponseLimiteLogCourt(reponse.partie1)}, exposant : {formatReponseLimiteLogCourt(reponse.partie2)}, forme : <Katex expression={libelleChoixFormeD(reponse.choix ?? "determinee")} />
                    </>,
                  )
                }
                validation={validation}
              />
            )}
            {(phase === "dExposant" || phase === "dConclure") && exercice.famille === "D" && (
              <EtapeReponseLimiteLog
                key={cleEcran}
                consigneEcran={consigne}
                enonceLatex={enonceLatex}
                etatActuel={etatAct}
                optionsCategorielles={["plus_infini", "moins_infini", "zero"]}
                autoriserValeurLibre
                placeholderValeur={phase === "dExposant" ? "ex : 7/4" : "ex : e^(7/4)"}
                diagnostiquerValeur={diagnostiquerSaisieValeurD}
                aideNiveau1={aide1}
                aideNiveau2={aide2}
                tentativesUtilisees={tentativesUtilisees}
                tentativesMax={tentativesMax}
                niveauAide={niveauAide}
                niveauAideMax={NIVEAU_AIDE_MAX}
                onActiverAide={() => setEtat(activerAideSuivante(etat))}
                onValider={(reponse) => {
                  const cible = phase === "dExposant" ? exercice.limiteProduit : exercice.limiteFinale;
                  const suivant = phase === "dExposant" ? soumettreReponseDExposant(etat, reponse) : soumettreReponseDConclure(etat, reponse);
                  terminerEtape(suivant, formatReponseLimiteLogCourt(reponse), categorieCorrecteD(cible, reponse) ? undefined : MESSAGE_CATEGORIE_D);
                }}
                validation={validation}
              />
            )}

      </main>

      {ficheOuverteIndex !== null && historique[ficheOuverteIndex] && (
        <FicheReponseEcran entree={historique[ficheOuverteIndex]} onFermer={() => setFicheOuverteIndex(null)} />
      )}
    </div>
  );
}
