// Copie 5e (6h) de `5e-4h/App5gen3.tsx` (56gen54 ← 5gen3, chantier D1 « Limites et asymptotes » du 04/12/2026) — copiée pour que les deux années puissent diverger.
import type { PropsAncienne } from "./commun56/AppMixte56";
import { AppMixte56 } from "./commun56/AppMixte56";
import { CATALOGUE_PAIRES } from "./generateurs56/composerFonctions/paires56";
import { CATALOGUE_DPI_56, CATALOGUE_NOUVEAU_54, DEFINITION_NOUVEAU_54, estDpi, estNouveau54, genererNouveau54, varianteNouveau54 } from "./generateurs56/composerFonctions/mixte56";
import type { ExerciceNouveau54, PhaseNouveau54 } from "./generateurs56/composerFonctions/mixte56";
import { useState, type ReactNode } from "react";
import type { ReglagesSession5e } from "../5e-4h/core5e/session5e.types";
import type { ComparateurSeuil, CompositionDirigee, ExerciceComposerFonctions, SensComposition } from "../5e-4h/core5e/composerFonctions.types";
import type { EnsembleReelGuide } from "../5e-4h/core5e/domaineDefinition.types";
import { CATALOGUE_COMBOS, CATALOGUE_SENS, construireAvecCombos, construireAvecComboSensTire, genererExerciceComposerFonctions } from "./generateurs56/composerFonctions";
import { genererAvecCode, lireCodeDepuisUrl } from "../export/codeExercice";
import { correctionDetailleeComposerFonctions, lettrePhaseComposer } from "./generateurs56/composerFonctions/corrigeDetaille";
import { CorrigeDetailleEcran } from "../components/CorrigeDetailleEcran";
import { lignesDeLEtape } from "../export/corrigeTableau";
import { SelecteurVarianteDev } from "../5e-4h/components5e/SelecteurVarianteDev";
import {
  NIVEAU_AIDE_MAX_COMPOSER_FONCTIONS,
  activerAideSuivante,
  demarrerSessionComposerFonctions,
  soumettreReponseC1,
  soumettreReponseC2,
  soumettreReponseConditions,
  soumettreReponseDomaine,
  soumettreReponseFormule,
} from "./generateurs56/composerFonctions/moteur/sessionComposerFonctions";
import type { EtatSessionComposerFonctions, PhaseComposerFonctions } from "./generateurs56/composerFonctions/moteur/typesComposerFonctions";
import { diagnostiquerFormuleDirectionSimplifiee } from "./generateurs56/composerFonctions/moteur/verificationComposerFonctions";
import { DonneesComposerFonctions } from "./generateurs56/composerFonctions/composants/DonneesComposerFonctions";
import { EtapeFormuleComposerFonctions } from "./generateurs56/composerFonctions/composants/EtapeFormuleComposerFonctions";
import { EtapeConditionsComposerFonctions } from "./generateurs56/composerFonctions/composants/EtapeConditionsComposerFonctions";
import { EtapeDomaineComposerFonctions } from "./generateurs56/composerFonctions/composants/EtapeDomaineComposerFonctions";
import { Katex } from "../5e-4h/components/Katex";
import { formatTermesEnsembleReelLatex } from "../5e-4h/ui5e/formatDomaineDefinition";
import {
  PLACEHOLDER_FORMULE,
  consigneC1,
  consigneC2,
  consigneConditions,
  consigneDomaine,
  consigneFormule,
  estPhaseFRondG,
  formatTermesConditionsLatex,
  latexAideC1Niveau2,
  latexAideC2Niveau2,
  latexAideConditionsNiveau2,
  latexAideDomaineNiveau2,
  latexAideFormuleNiveau2,
  libellePhaseComposerFonctions,
  texteAideC1Niveau1,
  texteAideC2Niveau1,
  texteAideConditionsNiveau1,
  texteAideDomaineNiveau1,
  texteAideFormuleNiveau1,
} from "./generateurs56/composerFonctions/ui/formatComposerFonctions";
import { calculerRecapitulatifComposerFonctions } from "./generateurs56/composerFonctions/ui/recapitulatifComposerFonctions";
import { cibleDomaineComposee, cibleEnsemble, cibleFormuleComposee } from "../5e-4h/ui5e/retoursFonctions1";
import { RecapitulatifPanel } from "../5e-4h/components5e/RecapitulatifPanel";
import { ProgressionPuces } from "../components/ProgressionPuces";
import { FicheReponseEcran } from "../components/FicheReponseEcran";
import { ecranClos, saisieEnLatex, segmentsDepuisHistorique, type EcranClos } from "../4e/ui/historiqueProgression";
import type { ReponseCondition } from "./generateurs56/composerFonctions/moteur/verificationComposerFonctions";
import { rendreEcranNouveau54, texteSaisieNouveau54 } from "./generateurs56/composerFonctions/ecransNouveau54";
import { casParticulierFacultatif, sansCasParticulier } from "../export/casParticulierFacultatif";
import { profilComposerFonctions } from "../5e-4h/generateurs5e/profilsEvaluationFonctions3-4";
import { profilDomaineParImage } from "./generateurs56/composerFonctions/domaineParImage/profil";

/** Tirages neufs sans cas particulier (« cas particulier facultatif partout », 10/12/2026) : profil de l'adaptateur mixte. */
const CAS = casParticulierFacultatif<ExerciceComposerFonctions | ExerciceNouveau54>("56gen54", (x) => (estNouveau54(x) ? estDpi(x) ? profilDomaineParImage(x) : { casParticulier: null } : profilComposerFonctions(x)));

const REGLAGES_DEMO: ReglagesSession5e = { nombreExercices: 1, tentativesMax: 3 };

function nouvelleSession(): EtatSessionComposerFonctions {
  return demarrerSessionComposerFonctions(REGLAGES_DEMO, sansCasParticulier(undefined, genererExerciceComposerFonctions));
}

/** `?code=` (QR code des feuilles) : rouvre EXACTEMENT l'instance imprimée — même catalogue et mêmes
 * fonctions de génération que l'adaptateur des feuilles (`composerFonctions/exportEvaluation.ts`). */
function sessionInitiale(): EtatSessionComposerFonctions {
  const code = lireCodeDepuisUrl();
  if (!code) return nouvelleSession();
  return demarrerSessionComposerFonctions(REGLAGES_DEMO, () => genererAvecCode(code, CATALOGUE_COMBOS, genererExerciceComposerFonctions, construireAvecComboSensTire));
}

/** D.1 — panneau dev "forcer une variante" : les 10 combinaisons de familles × 3 sous-variantes de
 * sens = 30 entrées (2 axes de tirage indépendants combinés en un seul catalogue plat, même
 * principe que gen57, 4e, pour un générateur à 2 axes). */
const OPTIONS_COMPOSITION = CATALOGUE_COMBOS.flatMap((combo) =>
  CATALOGUE_SENS.map((sens) => ({ id: `${combo.id}::${sens.id}`, label: `${combo.label} — ${sens.label}` })),
);

function directionDe(exercice: ExerciceComposerFonctions, phase: PhaseComposerFonctions): CompositionDirigee | null {
  return estPhaseFRondG(phase) ? exercice.fRondG : exercice.gRondF;
}

function directionCourante(etat: EtatSessionComposerFonctions): CompositionDirigee {
  const dir = directionDe(etat.exerciceCourant, etat.phase);
  if (dir === null) throw new Error("directionCourante : aucune composition disponible pour la phase courante");
  return dir;
}

function LigneDomaineTermes({ ensemble }: { ensemble: EnsembleReelGuide }) {
  const termes = formatTermesEnsembleReelLatex(ensemble);
  return (
    <span className="equation-box-termes">
      {termes.map((t, i) => (
        <Katex key={i} expression={t} />
      ))}
    </span>
  );
}

/** Réponse réellement attendue de la phase qui vient de se clore — même dispatch par PRÉFIXE de
 * phase (formule/conditions/c1/c2/domaine) que l'ancien `ResultatPanelComposerFonctions.tsx`
 * (supprimé, remplacé par la validation inline), jamais par nom exact. */
function reponseAttendueComposerFonctions(exercice: ExerciceComposerFonctions, phase: PhaseComposerFonctions) {
  const dir = directionDe(exercice, phase);
  if (dir === null) return null;
  if (phase.startsWith("formule")) return <Katex expression={`(${estPhaseFRondG(phase) ? "f\\circ g" : "g\\circ f"})(x) = ${dir.latex}`} />;
  if (phase.startsWith("conditions")) {
    const termes = formatTermesConditionsLatex(dir);
    return (
      <span className="equation-box-termes">
        {termes.map((t, i) => (
          <Katex key={i} expression={t} />
        ))}
      </span>
    );
  }
  if (phase.startsWith("c1")) return <LigneDomaineTermes ensemble={dir.interieure.domaine} />;
  if (phase.startsWith("c2")) return dir.domaineApresCarre !== null ? <LigneDomaineTermes ensemble={dir.domaineApresCarre} /> : null;
  return <LigneDomaineTermes ensemble={dir.domaine} />;
}

/** Révélation RÉELLE de la phase qui vient de se clore. Tant que l'exercice n'est pas terminé,
 * `revelesPartiels` (moteur) porte déjà la valeur pour `etat.phase` (juste écrite par `apresPhase`).
 * Mais à la clôture de l'exercice (`nouvelEtat.terminee`), `cloturerExerciceOuSuivant` ne recopie
 * PAS `revelesPartiels` dans l'état retourné (seul `resultats` reçoit l'entrée complète) — il faut
 * alors lire la révélation de CETTE phase dans le dernier `resultat.reveles` ajouté. */
function reveleDeLaTransition(etat: EtatSessionComposerFonctions, nouvelEtat: EtatSessionComposerFonctions): boolean {
  if (nouvelEtat.terminee) {
    const dernierResultat = nouvelEtat.resultats[nouvelEtat.resultats.length - 1];
    return dernierResultat.reveles[etat.phase] ?? false;
  }
  return nouvelEtat.revelesPartiels[etat.phase] ?? false;
}

interface TransitionEnAttente {
  etatSuivant: EtatSessionComposerFonctions;
  revele: boolean;
}

/* Puces : une par phase de la séquence RÉELLE de CET exercice (`etat.ordre`, dynamique — 2 à 10
 * écrans selon `sens`/richesse de chaque direction), construites depuis l'historique des écrans
 * clos (`segmentsDepuisHistorique`) et cliquables (fiche en lecture seule, dernier écran compris). */

const LATEX_COMPARATEUR: Record<ComparateurSeuil, string> = { eq: "=", ne: "\\neq", ge: "\\geq", gt: ">", le: "\\leq", lt: "<" };

/** Conditions posées : comparateur choisi et seuil TEL QUE TAPÉ (jamais la valeur relue). */
function conditionsSaisiesAffichees(dir: CompositionDirigee, reponse: ReponseCondition[], seuils: string[]): ReactNode {
  return (
    <span className="equation-box-termes">
      {reponse.map((r, i) => (
        <span key={i}>
          <Katex expression={`${dir.nomInterieure}(x) ${LATEX_COMPARATEUR[r.comparateur]}`} /> {saisieEnLatex(seuils[i] ?? "")}
        </span>
      ))}
    </span>
  );
}

export function App56gen54Ancienne({ premier, controle }: PropsAncienne<ExerciceComposerFonctions> = {}) {
  const [etat, setEtat] = useState<EtatSessionComposerFonctions>(() => (premier ? demarrerSessionComposerFonctions(REGLAGES_DEMO, () => premier) : sessionInitiale()));
  const [enAttente, setEnAttente] = useState<TransitionEnAttente | null>(null);
  /** Incrémenté à chaque « Générer » (variante forcée) et à chaque nouvel exercice : il entre dans la
   * `key` des écrans, pour que les champs soient toujours vidés, même si la phase reste la même. */
  const [generation, setGeneration] = useState(0);
  /** Écrans clos de l'exercice en cours (puces cliquables → fiche en lecture seule). */
  const [historique, setHistorique] = useState<EcranClos[]>([]);
  const [ficheOuverteIndex, setFicheOuverteIndex] = useState<number | null>(null);

  function viderHistorique() {
    setHistorique([]);
    setFicheOuverteIndex(null);
  }

  function terminerEtape(nouvelEtat: EtatSessionComposerFonctions, votreReponse: ReactNode) {
    const transitionDEcran = nouvelEtat.phase !== etat.phase || nouvelEtat.terminee !== etat.terminee;
    if (transitionDEcran) {
      const revele = reveleDeLaTransition(etat, nouvelEtat);
      setHistorique((h) => [
        ...h,
        ecranClos(libellePhaseComposerFonctions(etat.phase), votreReponse, revele, etat.niveauAide > 0, reponseAttendueComposerFonctions(exercice, etat.phase), corrigeDetailleEcranCourant()),
      ]);
      setEnAttente({ etatSuivant: nouvelEtat, revele });
      return;
    }
    setEtat(nouvelEtat);
  }

  function passerEcranSuivant() {
    if (!enAttente) return;
    if (enAttente.etatSuivant.terminee && controle) {
      controle.suivant();
      return;
    }
    if (enAttente.etatSuivant.terminee) {
      setGeneration((n) => n + 1);
      viderHistorique();
    }
    setEtat(enAttente.etatSuivant.terminee ? nouvelleSession() : enAttente.etatSuivant);
    setEnAttente(null);
  }

  function forcerVariante(id: string) {
    if (controle) {
      controle.variante(id);
      return;
    }
    setEnAttente(null);
    viderHistorique();
    const [comboId, sensId] = id.split("::") as [string, SensComposition];
    setGeneration((n) => n + 1);
    setEtat(demarrerSessionComposerFonctions(REGLAGES_DEMO, () => construireAvecCombos(comboId, sensId)));
  }

  const exercice = etat.exerciceCourant;
  const donnees = <DonneesComposerFonctions exercice={exercice} />;
  const recapitulatif = calculerRecapitulatifComposerFonctions(etat);
  const dir = directionCourante(etat);

  /** Corrigé détaillé « comme au tableau » de l'écran en cours — UNE seule source pour la validation
   * (après la réponse) et pour l'entrée d'historique de l'étape (fiche de sa puce). */
  function corrigeDetailleEcranCourant() {
    return <CorrigeDetailleEcran etapes={lignesDeLEtape(correctionDetailleeComposerFonctions(exercice), lettrePhaseComposer(exercice, etat.phase))} />;
  }

  const validation = enAttente
    ? {
        revele: enAttente.revele,
        reponseAttendue: reponseAttendueComposerFonctions(exercice, etat.phase),
        corrigeDetaille: corrigeDetailleEcranCourant(),
        labelSuivant: enAttente.etatSuivant.terminee ? "Nouvel exercice" : "Écran suivant",
        onSuivant: passerEcranSuivant,
      }
    : null;

  return (
    <div className="app-shell">
      <header className="app-header">
        <p className="app-eyebrow">5e (6h) — Entraînement</p>
        <h1 className="app-title">Composer f et g</h1>
        <p className="app-subtitle">Limites et asymptotes</p>
        <ProgressionPuces segments={segmentsDepuisHistorique(historique, etat.ordre.length, !enAttente)} onSegmentClick={(index) => setFicheOuverteIndex(index)} />
      </header>
      <SelecteurVarianteDev options={controle?.catalogue ?? OPTIONS_COMPOSITION} onGenerer={forcerVariante} />
      <main className="card">
        <div className="card-body">
          <RecapitulatifPanel entrees={recapitulatif} />
          {etat.phase.startsWith("formule") && (
            <EtapeFormuleComposerFonctions
              key={`${generation}-${etat.phase}`}
              consigne={consigneFormule(dir)}
              donnees={donnees}
              placeholder={PLACEHOLDER_FORMULE}
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              niveauAide={etat.niveauAide}
              niveauAideMax={NIVEAU_AIDE_MAX_COMPOSER_FONCTIONS}
              onActiverAide={() => setEtat(activerAideSuivante(etat))}
              texteAideNiveau1={texteAideFormuleNiveau1(dir)}
              latexAideNiveau2={latexAideFormuleNiveau2(dir)}
              onValider={(texte) => terminerEtape(soumettreReponseFormule(etat, texte), <><Katex expression={`(${estPhaseFRondG(etat.phase) ? "f\\circ g" : "g\\circ f"})(x) =`} /> {saisieEnLatex(texte)}</>)}
              diagnostiquer={(texte) => diagnostiquerFormuleDirectionSimplifiee(dir, texte)}
              cible={(texte) => cibleFormuleComposee(dir, dir === exercice.fRondG ? exercice.gRondF : exercice.fRondG, texte)}
              validation={validation}
            />
          )}
          {etat.phase.startsWith("conditions") && (
            <EtapeConditionsComposerFonctions
              key={`${generation}-${etat.phase}`}
              dir={dir}
              consigne={consigneConditions(dir)}
              donnees={donnees}
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              niveauAide={etat.niveauAide}
              niveauAideMax={NIVEAU_AIDE_MAX_COMPOSER_FONCTIONS}
              onActiverAide={() => setEtat(activerAideSuivante(etat))}
              texteAideNiveau1={texteAideConditionsNiveau1(dir)}
              latexAideNiveau2={latexAideConditionsNiveau2(dir)}
              onValider={(reponse, seuils) => terminerEtape(soumettreReponseConditions(etat, reponse), conditionsSaisiesAffichees(dir, reponse, seuils))}
              validation={validation}
            />
          )}
          {etat.phase.startsWith("c1") && (
            <EtapeDomaineComposerFonctions
              key={`${generation}-${etat.phase}`}
              consigne={consigneC1(dir)}
              donnees={donnees}
              prefixApercu="x\in"
              attendu={dir.interieure.domaine}
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              niveauAide={etat.niveauAide}
              niveauAideMax={NIVEAU_AIDE_MAX_COMPOSER_FONCTIONS}
              onActiverAide={() => setEtat(activerAideSuivante(etat))}
              texteAideNiveau1={texteAideC1Niveau1(dir)}
              latexAideNiveau2={latexAideC1Niveau2(dir)}
              onValider={(reponse) => terminerEtape(soumettreReponseC1(etat, reponse), <LigneDomaineTermes ensemble={reponse} />)}
              cible={(saisi) => cibleEnsemble(saisi, dir.interieure.domaine)}
              validation={validation}
            />
          )}
          {etat.phase.startsWith("c2") && (
            <EtapeDomaineComposerFonctions
              key={`${generation}-${etat.phase}`}
              consigne={consigneC2(dir)}
              donnees={donnees}
              prefixApercu="x\in"
              attendu={dir.domaineApresCarre ?? undefined}
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              niveauAide={etat.niveauAide}
              niveauAideMax={NIVEAU_AIDE_MAX_COMPOSER_FONCTIONS}
              onActiverAide={() => setEtat(activerAideSuivante(etat))}
              texteAideNiveau1={texteAideC2Niveau1(dir)}
              latexAideNiveau2={latexAideC2Niveau2(dir)}
              onValider={(reponse) => terminerEtape(soumettreReponseC2(etat, reponse), <LigneDomaineTermes ensemble={reponse} />)}
              cible={(saisi) => (dir.domaineApresCarre ? cibleEnsemble(saisi, dir.domaineApresCarre) : null)}
              validation={validation}
            />
          )}
          {etat.phase.startsWith("domaine") && (
            <EtapeDomaineComposerFonctions
              key={`${generation}-${etat.phase}`}
              consigne={consigneDomaine(dir)}
              donnees={donnees}
              prefixApercu={`\\operatorname{dom}(${estPhaseFRondG(etat.phase) ? "f\\circ g" : "g\\circ f"}) =`}
              attendu={dir.domaine}
              tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
              tentativesMax={etat.reglages.tentativesMax}
              niveauAide={etat.niveauAide}
              niveauAideMax={NIVEAU_AIDE_MAX_COMPOSER_FONCTIONS}
              onActiverAide={() => setEtat(activerAideSuivante(etat))}
              texteAideNiveau1={texteAideDomaineNiveau1(dir)}
              latexAideNiveau2={latexAideDomaineNiveau2(dir)}
              onValider={(reponse) => terminerEtape(soumettreReponseDomaine(etat, reponse), <LigneDomaineTermes ensemble={reponse} />)}
              cible={(saisi) => cibleDomaineComposee(dir, saisi)}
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

// --- 5e (6h) : paires du manuel, trois étages et « domaine par l'image » ajoutés en fin de catalogue (chantier D1) ---
const CATALOGUE_56GEN54 = [...CATALOGUE_COMBOS, ...CATALOGUE_NOUVEAU_54];

/** Tirage de l'appli : une variante ajoutée une fois sur trois, sinon le tirage d'origine (celui de l'adaptateur et
 * des `?code=` libres, inchangé). */
export function genererExercice56gen54Libre(): ExerciceComposerFonctions | ExerciceNouveau54 {
  return Math.random() < 1 / 3 ? genererNouveau54() : genererExerciceComposerFonctions();
}

/** Même loi que `genererExercice56gen54Libre`, la variante tirée d'abord (hors graine) : une variante ajoutée une fois sur
 * trois (paires du manuel deux fois sur trois, à parts égales — `genererPaires` ; domaine par l'image une fois sur trois, à
 * parts égales — `genererExerciceDomaineParImage`), sinon `null` (tirage d'origine, celui de l'adaptateur). */
export function varianteLibre56gen54(): string | null {
  if (Math.random() >= 1 / 3) return null;
  const parmi = Math.random() < 2 / 3 ? CATALOGUE_PAIRES : CATALOGUE_DPI_56;
  return parmi[Math.floor(Math.random() * parmi.length)]!.id;
}

export function variante56gen54(id: string): ExerciceComposerFonctions | ExerciceNouveau54 {
  return id.startsWith("paires-") || id.startsWith("image-") ? varianteNouveau54(id) : construireAvecComboSensTire(id);
}

export function App56gen54() {
  return (
    <AppMixte56<ExerciceComposerFonctions, ExerciceNouveau54, PhaseNouveau54>
      catalogue={CATALOGUE_56GEN54}
      genererLibreAdaptateur={genererExerciceComposerFonctions}
      genererLibre={genererExercice56gen54Libre}
      varianteLibre={varianteLibre56gen54}
      genererVariante={variante56gen54}
      estNouvelle={estNouveau54}
      casParticulier={CAS}
      genererLibreNouvelle={genererNouveau54}
      rendreAncienne={(p) => <App56gen54Ancienne key={p.key} premier={p.premier} controle={p.controle} />}
      configNouvelle={{ id: "56gen54", titre: "Composer f et g", eyebrow: "5e (6h) — Entraînement", sousTitre: "Limites et asymptotes", definition: DEFINITION_NOUVEAU_54 }}
      voie1={{ rendreEcran: rendreEcranNouveau54, texteSaisie: texteSaisieNouveau54 }}
    />
  );
}
