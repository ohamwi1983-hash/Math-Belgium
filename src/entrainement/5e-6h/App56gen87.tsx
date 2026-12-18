// Copie 5e (6h) de `5e-4h/App5gen29.tsx` (56gen87 ← 5gen29, chantier D1 « Dérivées et applications » du 07/12/2026) — copiée pour que les deux années puissent diverger.
import { useState } from "react";
import type { ReactNode } from "react";
import type { RacineEtudeLocale } from "../5e-4h/core5e/etudeLocale.types";
import type { EnsembleReelGuide } from "../5e-4h/core5e/domaineDefinition.types";
import type { ReglagesSession5e } from "../5e-4h/core5e/session5e.types";
import type { ExerciceEtudeLocale } from "../5e-4h/core5e/etudeLocale.types";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceEtudeLocale, genererExerciceEtudeLocaleLibre } from "../5e-4h/generateurs5e/etudeLocale";
import { aidesEtudeLocale, cibleEtudeLocale } from "./generateurs56/etudeLocale/ui/retoursEtudeLocale";
import { EcranSaisieLimites } from "../5e-4h/components5e/EcranSaisieLimites";
import { EnTeteExercice } from "../5e-4h/components5e/EnTeteExercice";
import { QuestionFinale } from "../5e-4h/components/QuestionFinale";
import { consigneEcranEtudeLocale, consigneGeneraleEtudeLocale, formatTermesDonneesLatex, questionFinaleEtudeLocale } from "../5e-4h/ui5e/formatEtudeLocale";
import { refusDeriveeEtudeLocale, refusValeursEtudeLocale } from "../5e-4h/moteur5e/verificationEtudeLocale";
import { soumettreReponseDeriver } from "./generateurs56/etudeLocale/moteur/sessionEtudeLocale";
import { SelecteurVarianteDev } from "../5e-4h/components5e/SelecteurVarianteDev";
import {
  activerAideSuivante,
  demarrerSessionEtudeLocale,
  niveauAideMaxEtudeLocale,
  soumettreReponseDomaine,
  soumettreReponseExtremums,
  soumettreReponseInflexions,
  soumettreReponseResoudreFPrime,
  soumettreReponseResoudreFSeconde,
  soumettreReponseTableauFPrime,
  soumettreReponseTableauFSeconde,
  tentativesMaxEcranEtudeLocale,
} from "./generateurs56/etudeLocale/moteur/sessionEtudeLocale";
import type { EcranEtudeLocale, EtatSessionEtudeLocale } from "../5e-4h/moteur5e/typesEtudeLocale";
import { ordreEcransEtudeLocale, structureFixeEtudeLocale } from "../5e-4h/moteur5e/typesEtudeLocale";
import {
  ciblesRacinesFPrime,
  ciblesRacinesFSeconde,
  ciblesValeursExtremums,
  ciblesValeursInflexions,
  diagnostiquerChampParmiCiblesExactes,
  tableauFPrimeAttendu,
  tableauFSecondeAttendu,
} from "../5e-4h/moteur5e/verificationEtudeLocale";
import type { CibleNumerique } from "../5e-4h/moteur5e/verificationEtudeLocale";
import type { ReponseTableauEtudeLocale } from "../5e-4h/moteur5e/verificationEtudeLocale";
import { formatTermesEnsembleReelLatex } from "../5e-4h/ui5e/formatDomaineDefinition";
import { EtapeDomaineEtudeLocale } from "./generateurs56/etudeLocale/composants/EtapeDomaineEtudeLocale";
import { EtapeChampsNumeriquesEtudeLocale } from "./generateurs56/etudeLocale/composants/EtapeChampsNumeriquesEtudeLocale";
import { EtapeZerosDeriveeEtudeLocale } from "./generateurs56/etudeLocale/composants/EtapeZerosDeriveeEtudeLocale";
import { EtapeTableauEtudeLocale } from "./generateurs56/etudeLocale/composants/EtapeTableauEtudeLocale";
import { TableauEtudeLocaleRecap } from "../5e-4h/components5e/TableauEtudeLocaleRecap";
import { RecapitulatifPanel } from "../5e-4h/components5e/RecapitulatifPanel";
import { calculerRecapitulatifEtudeLocale } from "./generateurs56/etudeLocale/ui/recapitulatifEtudeLocale";
import { Katex } from "../5e-4h/components/Katex";
import type { ValidationEtapeProps } from "../components/ValidationEcran";
import type { EtatPuceProgression } from "../components/ProgressionPuces";
import { ProgressionPuces } from "../components/ProgressionPuces";
import type { EntreeHistoriqueEtape } from "../components/FicheReponseEcran";
import { FicheReponseEcran } from "../components/FicheReponseEcran";
import {
  formatEnteteColonnesTableau,
  formatReponseAttenduePhaseLatex,
  labelsChampsValeurF,
  PLACEHOLDER_VALEUR_F,
  precisionAnnonceeCibles,
} from "../5e-4h/ui5e/formatEtudeLocale";
import { genererAvecCode, lireCodeDepuisUrl } from "../export/codeExercice";
import { instanceEnAttente } from "../export/exerciceAffiche";
import { correctionDetailleeEtudeLocale, lettreEcranEtudeLocale } from "./generateurs56/etudeLocale/corrigeDetaille";
import { CorrigeDetailleEcran } from "../components/CorrigeDetailleEcran";
import { lignesDeLEtape } from "../export/corrigeTableau";
import { casParticulierFacultatif, tirerSansCasParticulier } from "../export/casParticulierFacultatif";
import { profilEtudeLocale, PARAMETRES_ETUDE_LOCALE } from "../5e-4h/generateurs5e/profilsEvaluationDerivees28-30";

/** Tirages NEUFS sans cas particulier (« cas particulier facultatif partout », 10/12/2026) ; un `?code=` rejoue sa graine telle quelle. */
const CAS = casParticulierFacultatif("56gen87", profilEtudeLocale, PARAMETRES_ETUDE_LOCALE);

const REGLAGES_DEMO: ReglagesSession5e = { nombreExercices: 1, tentativesMax: 3 };

/** Option « f′ et f″ données / à calculer » de l'écran (lot C, question 3 ; défaut : données). */
type ModeDerivees = "donnees" | "calculer";

function avecMode(e: ExerciceEtudeLocale, mode: ModeDerivees): ExerciceEtudeLocale {
  return { ...e, deriveesACalculer: mode === "calculer" };
}

function nouvelleSession(mode: ModeDerivees = "donnees"): EtatSessionEtudeLocale {
  return demarrerSessionEtudeLocale(REGLAGES_DEMO, () => tirerSansCasParticulier(CAS, genererExerciceEtudeLocaleLibre, null, (e) => avecMode(e, mode)));
}

/** Réglage « dérivée(s) donnée(s) ⁄ à calculer » de l'exercice repris d'« Énoncé complet » (montré tel quel : l'appli le
 * rejoue elle-même), pour le rejouer à l'identique ; sinon `undefined` (`exerciceAffiche.ts::instanceEnAttente`). */
function modeDeReprise(): ModeDerivees | undefined {
  const e = instanceEnAttente() as ExerciceEtudeLocale | undefined;
  return e ? (e.deriveesACalculer ? "calculer" : "donnees") : undefined;
}

/** Première session : si l'URL porte le code d'un exercice imprimé (`?code=XXXXXX`), son PREMIER
 * exercice est cette instance — tirée avec les MÊMES fonctions que l'adaptateur d'export
 * (`generateurs5e/etudeLocale/exportEvaluation.ts`) ; la suite reste un tirage normal. */
function sessionInitiale(): EtatSessionEtudeLocale {
  const code = lireCodeDepuisUrl();
  if (!code) return nouvelleSession(modeDeReprise() ?? "donnees");
  return demarrerSessionEtudeLocale(REGLAGES_DEMO, () => genererAvecCode(code, CATALOGUE_VARIANTES, genererExerciceEtudeLocale, (id) => construireAvecVarianteId(id)));
}

function racinesExtremumsRetenues(exercice: EtatSessionEtudeLocale["exerciceCourant"]): RacineEtudeLocale[] {
  return exercice.racinesFPrime.filter((_, i) => exercice.classificationFPrime[i] !== "ni_lun_ni_lautre");
}

function racinesInflexionsRetenues(exercice: EtatSessionEtudeLocale["exerciceCourant"]): RacineEtudeLocale[] {
  return exercice.racinesFSeconde.filter((_, i) => exercice.classificationFSeconde[i] === "pi");
}

/** Réponse réellement attendue de l'écran qui vient de se clore — même dispatch que l'ancien
 * `ResultatPanelEtudeLocale.tsx` (supprimé, remplacé par la validation inline) : les écrans
 * "tableauFPrime"/"tableauFSeconde" rendent le tableau étendu en lecture seule plutôt qu'une simple
 * ligne de fragments Katex. */
function reponseAttendueEtudeLocale(exercice: EtatSessionEtudeLocale["exerciceCourant"], ecran: EcranEtudeLocale) {
  if (ecran === "tableauFPrime" || ecran === "tableauFSeconde") {
    const mode = ecran === "tableauFPrime" ? "fprime" : "fseconde";
    const attendu = mode === "fprime" ? tableauFPrimeAttendu(exercice) : tableauFSecondeAttendu(exercice);
    const enteteColonnes = formatEnteteColonnesTableau(exercice, attendu.colonnes, mode);
    return <TableauEtudeLocaleRecap colonnes={attendu.colonnes} enteteColonnes={enteteColonnes} mode={mode} attendu={attendu} />;
  }
  return (
    <span className="equation-box-termes">
      {formatReponseAttenduePhaseLatex(exercice, ecran).map((frag, i) => (
        <Katex key={i} expression={frag} />
      ))}
    </span>
  );
}

/** Saisie refusée sans tentative (illisible, arrondie) — même fonction que le moteur (lot B). */
function controlerSaisieNumerique(reponses: string[], cibles: CibleNumerique[]): string | null {
  return refusValeursEtudeLocale(reponses, cibles);
}

interface TransitionEnAttente {
  etatSuivant: EtatSessionEtudeLocale;
  revele: boolean;
}

/** Puces de progression — structure FIXE (`structureFixeEtudeLocale`, déduite du type de f et de
 * la présence de f'', donc de ce que l'élève voit déjà) : leur nombre ne révèle plus la structure
 * (2 puces = racine double…) dès le premier écran (audit 5e ch. 5, décision J). Un écran prévu mais
 * sans objet pour cet exercice (aucun extremum à évaluer) n'apparaît comme « sans-objet » qu'une
 * fois dépassé — ou dès la validation du dernier écran réel (`exerciceTermine`). Icône "revele"
 * pilotée par `etat.revelesPartiels[ecran]` (jamais `scoresPartiels[ecran] === 0`, point A). */
function calculerSegmentsProgression(
  etat: EtatSessionEtudeLocale,
  aideParPhase: Partial<Record<EcranEtudeLocale, boolean>>,
  exerciceTermine: boolean,
): EtatPuceProgression[] {
  const structure = structureFixeEtudeLocale(etat.exerciceCourant);
  const reels = ordreEcransEtudeLocale(etat.exerciceCourant);
  const indexCourant = structure.indexOf(etat.phase);
  return structure.map((ecran, i) => {
    if (!reels.includes(ecran)) return i < indexCourant || exerciceTermine ? "sans-objet" : "a-venir";
    if (ecran === etat.phase) return "courante";
    const score = etat.scoresPartiels[ecran];
    if (score === undefined) return "a-venir";
    if (etat.revelesPartiels[ecran]) return "revele";
    return aideParPhase[ecran] ? "aide" : "correcte";
  });
}

/** Index dans l'historique (écrans RÉELLEMENT clos, dans l'ordre) d'une puce de la structure fixe —
 * `null` pour une puce sans objet. */
function indexHistoriquePourPuce(etat: EtatSessionEtudeLocale, indexPuce: number): number | null {
  const ecran = structureFixeEtudeLocale(etat.exerciceCourant)[indexPuce];
  const reels = ordreEcransEtudeLocale(etat.exerciceCourant);
  const i = reels.indexOf(ecran);
  return i === -1 ? null : i;
}

/** Texte court pour un ensemble réel saisi par l'élève (écran "domaine") — réutilise
 * `formatTermesEnsembleReelLatex` (même source que `App5gen3.tsx::LigneDomaineTermes`), affiché via
 * KaTeX plutôt que du LaTeX brut. */
function TexteEnsembleReel({ ensemble }: { ensemble: EnsembleReelGuide }) {
  const termes = formatTermesEnsembleReelLatex(ensemble);
  return (
    <span className="equation-box-termes">
      {termes.map((t, i) => (
        <Katex key={i} expression={t} />
      ))}
    </span>
  );
}

/** Texte court pour une réponse de tableau de signes/variations (écrans "tableauFPrime"/
 * "tableauFSeconde") — énumère les valeurs saisies colonne par colonne, jamais recalculé depuis
 * l'attendu (qui reste dans `reponseAttendueEtudeLocale`, jamais ici). */
function texteTableauEtudeLocale(reponse: ReponseTableauEtudeLocale): string {
  const signes = reponse.signes.map((s) => s ?? "?").join(" ");
  const ligne2 = reponse.ligne2.map((v) => v ?? "·").join(" ");
  return `signes : ${signes} ; ligne 2 : ${ligne2}`;
}

export function App56gen87() {
  const [etat, setEtat] = useState<EtatSessionEtudeLocale>(sessionInitiale);
  const [mode, setMode] = useState<ModeDerivees>(() => (etat.exerciceCourant.deriveesACalculer ? "calculer" : "donnees"));
  const [enAttente, setEnAttente] = useState<TransitionEnAttente | null>(null);
  /** Consultation en lecture seule des écrans déjà clos — tenu ICI, à part de
   * `EtatSessionEtudeLocale`, jamais dans le moteur (même principe que `AppAnalyseFonction.tsx`, 4e). */
  const [historique, setHistorique] = useState<EntreeHistoriqueEtape[]>([]);
  const [ficheOuverteIndex, setFicheOuverteIndex] = useState<number | null>(null);
  /** Niveau d'aide RÉELLEMENT utilisé par écran close — capturé ici (présentation), `niveauAide`
   * (moteur) étant remis à 0 à chaque transition (même patron que `App5gen31.tsx::aideParPhase`). */
  const [aideParPhase, setAideParPhase] = useState<Partial<Record<EcranEtudeLocale, boolean>>>({});
  /** Compteur de génération dans la clé d'écran : les champs repartent vides après « Nouvel
   * exercice » ou « Générer » (même patron que `App5gen20.tsx`). */
  const [numeroGeneration, setNumeroGeneration] = useState(0);

  function ajouterHistorique(votreReponse: ReactNode, nouvelEtat: EtatSessionEtudeLocale) {
    const recap = calculerRecapitulatifEtudeLocale(nouvelEtat);
    const derniere = recap[recap.length - 1];
    if (!derniere) return;
    setHistorique((h) => [
      ...h,
      {
        corrigeDetaille: corrigeDetailleEcranCourant(),
        titre: derniere.libelle,
        votreReponse,
        correcte: !derniere.revele,
        reponseAttendue: derniere.revele ? (derniere.estLatex ? <Katex expression={derniere.valeur} /> : derniere.valeur) : undefined,
      },
    ]);
  }

  function terminerEtape(nouvelEtat: EtatSessionEtudeLocale, votreReponse?: ReactNode) {
    const transitionDEcran = nouvelEtat.phase !== etat.phase || nouvelEtat.terminee !== etat.terminee;
    if (transitionDEcran) {
      if (votreReponse !== undefined) ajouterHistorique(votreReponse, nouvelEtat);
      if (etat.niveauAide > 0) setAideParPhase((m) => ({ ...m, [etat.phase]: true }));
      setEnAttente({ etatSuivant: nouvelEtat, revele: nouvelEtat.derniereEtapeRevelee });
      return;
    }
    setEtat(nouvelEtat);
  }

  function passerEcranSuivant() {
    if (!enAttente) return;
    if (enAttente.etatSuivant.terminee) {
      setEtat(nouvelleSession(mode));
      setHistorique([]);
      setAideParPhase({});
      setNumeroGeneration((g) => g + 1);
    } else {
      setEtat(enAttente.etatSuivant);
    }
    setEnAttente(null);
  }

  function forcerVariante(id: string) {
    setEnAttente(null);
    setHistorique([]);
    setAideParPhase({});
    setNumeroGeneration((g) => g + 1);
    setEtat(demarrerSessionEtudeLocale(REGLAGES_DEMO, () => tirerSansCasParticulier(CAS, () => construireAvecVarianteId(id), id, (e) => avecMode(e, mode))));
  }

  function changerMode(m: ModeDerivees) {
    if (m === mode) return;
    setMode(m);
    setEnAttente(null);
    setHistorique([]);
    setAideParPhase({});
    setNumeroGeneration((g) => g + 1);
    setEtat(nouvelleSession(m));
  }

  const exercice = etat.exerciceCourant;
  const tentativesUtilisees = etat.etapeCourante.tentativesUtilisees;
  const tentativesMax = tentativesMaxEcranEtudeLocale(etat);
  const cleEcran = `${numeroGeneration}-${etat.indexExercice}-${etat.phase}`;

  /** Corrigé détaillé « comme au tableau » de l'écran en cours — UNE seule source pour la validation
   * (après la réponse) et pour l'entrée d'historique de l'étape (fiche de sa puce). */
  function corrigeDetailleEcranCourant() {
    return <CorrigeDetailleEcran etapes={lignesDeLEtape(correctionDetailleeEtudeLocale(exercice), lettreEcranEtudeLocale(exercice, etat.phase))} />;
  }

  const validation: ValidationEtapeProps | null = enAttente
    ? {
        revele: enAttente.revele,
        reponseAttendue: reponseAttendueEtudeLocale(exercice, etat.phase),
        corrigeDetaille: corrigeDetailleEcranCourant(),
        labelSuivant: enAttente.etatSuivant.terminee ? "Nouvel exercice" : "Écran suivant",
        onSuivant: passerEcranSuivant,
      }
    : null;

  return (
    <div className="app-shell">
      <header className="app-header">
        <p className="app-eyebrow">5e (6h) — Entraînement</p>
        <h1 className="app-title">Étude locale (extremums et points critiques)</h1>
        <p className="app-subtitle">Dérivées et applications</p>
        <div className="options-grid" role="group" aria-label="Dérivées f′ et f″">
          <button type="button" className={`btn${mode === "donnees" ? " toggle-active" : ""}`} aria-pressed={mode === "donnees"} onClick={() => changerMode("donnees")}>
            f′ et f″ données
          </button>
          <button type="button" className={`btn${mode === "calculer" ? " toggle-active" : ""}`} aria-pressed={mode === "calculer"} onClick={() => changerMode("calculer")}>
            f′ et f″ à calculer
          </button>
        </div>
        <ProgressionPuces
          segments={calculerSegmentsProgression(etat, aideParPhase, enAttente?.etatSuivant.terminee ?? false)}
          onSegmentClick={(index) => setFicheOuverteIndex(indexHistoriquePourPuce(etat, index))}
        />
      </header>
      <SelecteurVarianteDev options={CATALOGUE_VARIANTES} onGenerer={forcerVariante} />
      <main className="card">
        <div className="card-body">
          <RecapitulatifPanel entrees={calculerRecapitulatifEtudeLocale(etat)} />
          <EcranCourant
            exercice={exercice}
            phase={etat.phase}
            etat={etat}
            tentativesUtilisees={tentativesUtilisees}
            tentativesMax={tentativesMax}
            cleEcran={cleEcran}
            terminerEtape={terminerEtape}
            setEtat={setEtat}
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

interface EcranProps {
  exercice: EtatSessionEtudeLocale["exerciceCourant"];
  phase: EcranEtudeLocale;
  etat: EtatSessionEtudeLocale;
  tentativesUtilisees: number;
  tentativesMax: number;
  cleEcran: string;
  terminerEtape: (nouvelEtat: EtatSessionEtudeLocale, votreReponse?: ReactNode) => void;
  setEtat: (etat: EtatSessionEtudeLocale) => void;
  validation: ValidationEtapeProps | null;
}

function EcranCourant({ exercice, phase, etat, tentativesUtilisees, tentativesMax, cleEcran, terminerEtape, setEtat, validation }: EcranProps) {
  const niveauAideMax = niveauAideMaxEtudeLocale();
  const onActiverAide = () => setEtat(activerAideSuivante(etat));

  switch (phase) {
    case "deriverFPrime":
    case "deriverFSeconde":
      return (
        <EcranSaisieLimites
          key={cleEcran}
          enTete={
            <>
              <EnTeteExercice
                consigneGenerale={consigneGeneraleEtudeLocale(exercice)}
                blocDonnees={
                  <div className="equation-box equation-box-donnees">
                    {formatTermesDonneesLatex(exercice).map((frag, i) => (
                      <Katex key={i} expression={frag} />
                    ))}
                  </div>
                }
              />
              <QuestionFinale question={questionFinaleEtudeLocale(exercice)} />
            </>
          }
          consigne={[{ type: "texte", valeur: consigneEcranEtudeLocale(phase) }]}
          champs={[{ label: phase === "deriverFPrime" ? "f'(x)=" : "f''(x)=", placeholder: "ex : 6x^2 − 2", apercu: true }]}
          aides={aidesEtudeLocale(exercice, phase)}
          niveauAide={etat.niveauAide}
          niveauAideMax={niveauAideMax}
          onActiverAide={onActiverAide}
          tentativesUtilisees={tentativesUtilisees}
          tentativesMax={tentativesMax}
          texteIllisible={(v) => refusDeriveeEtudeLocale(v[0]) ?? ""}
          illisible={(v) => refusDeriveeEtudeLocale(v[0]) !== null}
          cible={(v) => cibleEtudeLocale(exercice, phase, v)}
          onValider={(v) => terminerEtape(soumettreReponseDeriver(etat, v[0]), v[0])}
          validation={validation}
        />
      );

    case "domaine":
      return (
        <EtapeDomaineEtudeLocale
          key={cleEcran}
          exercice={exercice}
          tentativesUtilisees={tentativesUtilisees}
          tentativesMax={tentativesMax}
          niveauAide={etat.niveauAide}
          niveauAideMax={niveauAideMax}
          onActiverAide={onActiverAide}
          onValider={(reponse) => terminerEtape(soumettreReponseDomaine(etat, reponse), <TexteEnsembleReel ensemble={reponse} />)}
          validation={validation}
        />
      );

    case "resoudreFPrime": {
      return (
        <EtapeZerosDeriveeEtudeLocale
          key={cleEcran}
          exercice={exercice}
          phase="resoudreFPrime"
          precisionAnnoncee={precisionAnnonceeCibles(ciblesRacinesFPrime(exercice))}
          tentativesUtilisees={tentativesUtilisees}
          tentativesMax={tentativesMax}
          niveauAide={etat.niveauAide}
          niveauAideMax={niveauAideMax}
          onActiverAide={onActiverAide}
          onValider={(reponses) => terminerEtape(soumettreReponseResoudreFPrime(etat, reponses), reponses.join(" ; "))}
          diagnostiquer={(t) => diagnostiquerChampParmiCiblesExactes(t, ciblesRacinesFPrime(exercice))}
          controlerSaisie={(reponses) => controlerSaisieNumerique(reponses, ciblesRacinesFPrime(exercice))}
          aides={aidesEtudeLocale(exercice, "resoudreFPrime")}
          cible={(v) => cibleEtudeLocale(exercice, "resoudreFPrime", v)}
          validation={validation}
        />
      );
    }

    case "tableauFPrime":
      return (
        <EtapeTableauEtudeLocale
          key={cleEcran}
          exercice={exercice}
          phase="tableauFPrime"
          tentativesUtilisees={tentativesUtilisees}
          tentativesMax={tentativesMax}
          niveauAide={etat.niveauAide}
          niveauAideMax={niveauAideMax}
          onActiverAide={onActiverAide}
          onValider={(reponse) => terminerEtape(soumettreReponseTableauFPrime(etat, reponse), texteTableauEtudeLocale(reponse))}
          validation={validation}
        />
      );

    case "extremums": {
      const racines = racinesExtremumsRetenues(exercice);
      return (
        <EtapeChampsNumeriquesEtudeLocale
          key={cleEcran}
          exercice={exercice}
          phase="extremums"
          labels={labelsChampsValeurF(racines)}
          placeholders={racines.map(() => PLACEHOLDER_VALEUR_F)}
          precisionAnnoncee={precisionAnnonceeCibles(ciblesValeursExtremums(exercice))}
          tentativesUtilisees={tentativesUtilisees}
          tentativesMax={tentativesMax}
          niveauAide={etat.niveauAide}
          niveauAideMax={niveauAideMax}
          onActiverAide={onActiverAide}
          onValider={(reponses) => terminerEtape(soumettreReponseExtremums(etat, reponses), reponses.join(" ; "))}
          diagnostiquer={(t) => diagnostiquerChampParmiCiblesExactes(t, ciblesValeursExtremums(exercice))}
          controlerSaisie={(reponses) => controlerSaisieNumerique(reponses, ciblesValeursExtremums(exercice))}
          aides={aidesEtudeLocale(exercice, "extremums")}
          cible={(v) => cibleEtudeLocale(exercice, "extremums", v)}
          validation={validation}
        />
      );
    }

    case "resoudreFSeconde": {
      return (
        <EtapeZerosDeriveeEtudeLocale
          key={cleEcran}
          exercice={exercice}
          phase="resoudreFSeconde"
          precisionAnnoncee={precisionAnnonceeCibles(ciblesRacinesFSeconde(exercice))}
          tentativesUtilisees={tentativesUtilisees}
          tentativesMax={tentativesMax}
          niveauAide={etat.niveauAide}
          niveauAideMax={niveauAideMax}
          onActiverAide={onActiverAide}
          onValider={(reponses) => terminerEtape(soumettreReponseResoudreFSeconde(etat, reponses), reponses.join(" ; "))}
          diagnostiquer={(t) => diagnostiquerChampParmiCiblesExactes(t, ciblesRacinesFSeconde(exercice))}
          controlerSaisie={(reponses) => controlerSaisieNumerique(reponses, ciblesRacinesFSeconde(exercice))}
          aides={aidesEtudeLocale(exercice, "resoudreFSeconde")}
          cible={(v) => cibleEtudeLocale(exercice, "resoudreFSeconde", v)}
          validation={validation}
        />
      );
    }

    case "tableauFSeconde":
      return (
        <EtapeTableauEtudeLocale
          key={cleEcran}
          exercice={exercice}
          phase="tableauFSeconde"
          tentativesUtilisees={tentativesUtilisees}
          tentativesMax={tentativesMax}
          niveauAide={etat.niveauAide}
          niveauAideMax={niveauAideMax}
          onActiverAide={onActiverAide}
          onValider={(reponse) => terminerEtape(soumettreReponseTableauFSeconde(etat, reponse), texteTableauEtudeLocale(reponse))}
          validation={validation}
        />
      );

    case "inflexions": {
      const racines = racinesInflexionsRetenues(exercice);
      return (
        <EtapeChampsNumeriquesEtudeLocale
          key={cleEcran}
          exercice={exercice}
          phase="inflexions"
          labels={labelsChampsValeurF(racines)}
          placeholders={racines.map(() => PLACEHOLDER_VALEUR_F)}
          precisionAnnoncee={precisionAnnonceeCibles(ciblesValeursInflexions(exercice))}
          tentativesUtilisees={tentativesUtilisees}
          tentativesMax={tentativesMax}
          niveauAide={etat.niveauAide}
          niveauAideMax={niveauAideMax}
          onActiverAide={onActiverAide}
          onValider={(reponses) => terminerEtape(soumettreReponseInflexions(etat, reponses), reponses.join(" ; "))}
          diagnostiquer={(t) => diagnostiquerChampParmiCiblesExactes(t, ciblesValeursInflexions(exercice))}
          controlerSaisie={(reponses) => controlerSaisieNumerique(reponses, ciblesValeursInflexions(exercice))}
          aides={aidesEtudeLocale(exercice, "inflexions")}
          cible={(v) => cibleEtudeLocale(exercice, "inflexions", v)}
          validation={validation}
        />
      );
    }
  }
}
