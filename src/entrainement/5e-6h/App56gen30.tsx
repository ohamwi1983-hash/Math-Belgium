// Copie 5e (6h) de `5e-4h/App5gen6.tsx` (56gen30 ← 5gen6, chantier D1 du 02/12/2026) — copiée pour que les deux années puissent diverger.
import { AppMixte56 } from "./commun56/AppMixte56";
import { CATALOGUE_DEGRES, DEFINITION_DEGRES, estDegres, genererDegres, genererPartage } from "./generateurs56/arcsSecteurs/degres56";
import type { ExerciceDegres, PhaseDegres } from "./generateurs56/arcsSecteurs/degres56";
import type { PropsAncienne } from "./commun56/AppMixte56";
import { useState } from "react";
import type { ReactNode } from "react";
import type { ExerciceArcSecteur, QuantiteArcSecteur } from "../5e-4h/core5e/arcsSecteurs.types";
import type { ReglagesSession5e } from "../5e-4h/core5e/session5e.types";
import { CATALOGUE_VARIANTES_ARC_SECTEUR, genererArcSecteurAvecVariante, genererExerciceArcSecteur, genererExerciceConversion, genererExerciceDeuxVersTrois } from "../5e-4h/generateurs5e/arcsSecteurs";
import { genererAvecCode, lireCodeDepuisUrl } from "../export/codeExercice";
import { sansCasParticulier } from "../export/casParticulierFacultatif";
import { SelecteurVarianteDev } from "../5e-4h/components5e/SelecteurVarianteDev";

const OPTIONS_MODE = [
  { id: "deuxVersTrois", label: "Deux données, trois inconnues" },
  { id: "conversion", label: "Conversion pure (deg ↔ rad)" },
];
import {
  NIVEAU_AIDE_MAX_ARC_SECTEUR,
  activerAideSuivante,
  demarrerSessionArcSecteur,
  soumettreReponseArcSecteur,
} from "./generateurs56/arcsSecteurs/moteur/sessionArcsSecteurs";
import type { EtatSessionArcSecteur, PhaseArcSecteur } from "./generateurs56/arcsSecteurs/moteur/typesArcsSecteurs";
import { quantitesManquantes } from "./generateurs56/arcsSecteurs/moteur/typesArcsSecteurs";
import { diagnostiquerValeurArcSecteur } from "../5e-4h/moteur5e/verificationArcsSecteurs";
import { diagnostiquerQuantiteArcSecteur } from "./generateurs56/arcsSecteurs/moteur/toleranceArcsSecteurs";
import { EtapeConversionArcSecteur } from "./generateurs56/arcsSecteurs/composants/EtapeConversionArcSecteur";
import { EtapeQuantiteArcSecteur } from "./generateurs56/arcsSecteurs/composants/EtapeQuantiteArcSecteur";
import { formatValeurCibleConversionLatex, formatValeurQuantiteLatex, LABELS, segmentsDonneesConnues } from "./generateurs56/arcsSecteurs/ui/formatArcsSecteurs";
import { Katex } from "../5e-4h/components/Katex";
import { EnTeteExercice } from "../5e-4h/components5e/EnTeteExercice";

/** Consigne par mode (audit 5e ch. 2, point 8 : « Calcule la longueur de cet arc ou l'aire de ce
 * secteur » s'affichait aussi pour une conversion, et ne disait pas qu'on demande θ et r). */
const CONSIGNE_DEUX_VERS_TROIS = "Deux grandeurs de ce secteur circulaire sont données. Retrouve les trois autres parmi l'angle θ (en degrés et en radians), le rayon r, la longueur s de l'arc et l'aire A du secteur.";
const CONSIGNE_CONVERSION = "Convertis cette mesure d'angle.";
import { calculerRecapitulatifArcSecteur } from "./generateurs56/arcsSecteurs/ui/recapitulatifArcSecteur";
import { correctionDetailleeArcSecteur } from "./generateurs56/arcsSecteurs/corrigeDetaille";
import { CorrigeDetailleEcran } from "../components/CorrigeDetailleEcran";
import { lettreEtape, lignesDeLEtape } from "../export/corrigeTableau";
import { RecapitulatifPanel } from "../5e-4h/components5e/RecapitulatifPanel";
import type { EtatPuceProgression } from "../components/ProgressionPuces";
import { ProgressionPuces } from "../components/ProgressionPuces";
import type { EntreeHistoriqueEtape } from "../components/FicheReponseEcran";
import { FicheReponseEcran } from "../components/FicheReponseEcran";
import { rendreEcranDegres } from "./generateurs56/arcsSecteurs/ecransDegres56";

const REGLAGES_DEMO: ReglagesSession5e = { nombreExercices: 1, tentativesMax: 3 };

function nouvelleSession(): EtatSessionArcSecteur {
  return demarrerSessionArcSecteur(REGLAGES_DEMO, sansCasParticulier(undefined, genererExerciceArcSecteur));
}

/** Première session : si l'URL porte le code d'un exercice imprimé (`?code=XXXXXX`, QR code de la
 * feuille), son exercice est CETTE instance — tirée avec les MÊMES fonctions que l'adaptateur
 * d'export (`generateurs5e/arcsSecteurs/exportEvaluation.ts`). La suite reste un tirage normal. */
function sessionInitiale(): EtatSessionArcSecteur {
  const code = lireCodeDepuisUrl();
  if (!code) return nouvelleSession();
  const exercice = genererAvecCode(code, CATALOGUE_VARIANTES_ARC_SECTEUR, genererExerciceArcSecteur, genererArcSecteurAvecVariante);
  return demarrerSessionArcSecteur(REGLAGES_DEMO, () => exercice);
}

/** Révèle le champ `revele` de la phase qui vient de se terminer (`phase` = `etat.phase`, AVANT la
 * mise à jour). Non terminal (mode "deuxVersTrois", encore des quantités à traiter) : lu
 * directement sur `nouvelEtat.revelesPartiels` (mis à jour par le moteur). Terminal (dernière
 * quantité du mode "deuxVersTrois", ou unique écran du mode "conversion") :
 * `cloturerExerciceOuSuivant` ne pose ce champ que DANS le `resultats` ajouté. */
function releveDeLaPhase(phase: PhaseArcSecteur, nouvelEtat: EtatSessionArcSecteur): boolean {
  if (nouvelEtat.terminee) {
    const resultat = nouvelEtat.resultats[nouvelEtat.resultats.length - 1];
    return resultat.mode === "conversion" ? resultat.revele : (resultat.reveles[phase as QuantiteArcSecteur] ?? false);
  }
  return nouvelEtat.revelesPartiels[phase as QuantiteArcSecteur] ?? false;
}

/** Réponse attendue de la phase qui vient de se terminer — réplique exactement la `LigneRecap`
 * correspondante de l'ancien `ResultatPanelArcSecteur.tsx`. Dérivée PUREMENT de `exercice` (aucune
 * valeur RETENUE par continuité dans ce générateur, contrairement à 5gen5). */
function reponseAttenduePhase(exercice: ExerciceArcSecteur, phase: PhaseArcSecteur): ReactNode {
  if (exercice.mode === "conversion") return <Katex expression={formatValeurCibleConversionLatex(exercice)} />;
  return <Katex expression={formatValeurQuantiteLatex(phase as QuantiteArcSecteur, exercice)} />;
}

/** Une puce par quantité manquante (mode "deuxVersTrois", séquence dynamique — voir
 * `quantitesManquantes`) — une seule puce toujours "courante" pour le mode "conversion" (unique
 * écran, jamais de séquence à proprement parler). */
function calculerSegmentsProgression(
  etat: EtatSessionArcSecteur,
  aideUtiliseeParPhase: Partial<Record<string, boolean>>,
): EtatPuceProgression[] {
  const exercice = etat.exerciceCourant;
  if (exercice.mode === "conversion") return ["courante"];
  return quantitesManquantes(exercice).map((quantite) => {
    if (quantite === etat.phase) return "courante";
    const revele = etat.revelesPartiels[quantite];
    if (revele === undefined) return "a-venir";
    if (revele) return "revele";
    return aideUtiliseeParPhase[quantite] ? "aide" : "correcte";
  });
}

/** État tenu en attente dès qu'un écran se termine — l'état de session calculé par le moteur n'est
 * appliqué (`setEtat`) qu'au clic sur le bouton de `ValidationEcran` (convention CLAUDE.md). */
interface TransitionEnAttente {
  etatSuivant: EtatSessionArcSecteur;
  revele: boolean;
}

export function App56gen30Ancienne({ premier, controle }: PropsAncienne<ExerciceArcSecteur> = {}) {
  const [etat, setEtat] = useState<EtatSessionArcSecteur>(() => (premier ? demarrerSessionArcSecteur(REGLAGES_DEMO, () => premier) : sessionInitiale()));
  const [enAttente, setEnAttente] = useState<TransitionEnAttente | null>(null);
  /** Consultation en lecture seule des quantités déjà closes (puces cliquables de
   * `ProgressionPuces`, mode "deuxVersTrois" uniquement — le mode "conversion" n'a qu'un seul écran,
   * toujours "courante", jamais clos ni consultable) — tenu ICI, à part de
   * `EtatSessionArcSecteur`, jamais dans le moteur. Remis à vide à chaque nouvel exercice. */
  const [historique, setHistorique] = useState<EntreeHistoriqueEtape[]>([]);
  const [ficheOuverteIndex, setFicheOuverteIndex] = useState<number | null>(null);
  const [aideUtiliseeParPhase, setAideUtiliseeParPhase] = useState<Partial<Record<string, boolean>>>({});
  /** Numéro de l'exercice affiché — clé des écrans, pour que leurs champs repartent vides à chaque
   * nouvel exercice, même quand deux exercices de suite ont le même écran (deux conversions). */
  const [numeroExercice, setNumeroExercice] = useState(0);

  /** Réutilise `reponseAttenduePhase` — EXACTEMENT la même source que la bannière `validation`
   * ci-dessous pour l'écran COURANT revélé. */
  function ajouterHistorique(votreReponse: ReactNode, phaseClose: PhaseArcSecteur, nouvelEtat: EtatSessionArcSecteur) {
    const revele = releveDeLaPhase(phaseClose, nouvelEtat);
    setHistorique((h) => [
      ...h,
      {
        corrigeDetaille: corrigeDetailleEcranCourant(),
        titre: LABELS[phaseClose as QuantiteArcSecteur],
        votreReponse,
        correcte: !revele,
        reponseAttendue: revele ? reponseAttenduePhase(nouvelEtat.exerciceCourant, phaseClose) : undefined,
      },
    ]);
  }

  /** `votreReponse` : UNIQUEMENT poussée dans l'historique quand l'écran se clôt RÉELLEMENT (même
   * garde `transitionDEcran` que celui qui déclenche déjà `setEnAttente`), et JAMAIS pour la
   * DERNIÈRE quantité de l'exercice (mode "deuxVersTrois") — jamais consultable, même principe que
   * les autres générateurs 5e déjà migrés. Le mode "conversion" ne passe JAMAIS de `votreReponse`
   * du tout (son unique appelant, ci-dessous, ne passe que l'argument `nouvelEtat`) : son unique
   * écran n'est jamais clos tant qu'il est affiché (`calculerSegmentsProgression` le garde toujours
   * "courante"), donc rien à consulter. */
  function terminerEtape(nouvelEtat: EtatSessionArcSecteur, votreReponse?: ReactNode) {
    const transitionDEcran = nouvelEtat.phase !== etat.phase || nouvelEtat.terminee !== etat.terminee;
    if (transitionDEcran) {
      setAideUtiliseeParPhase((m) => ({ ...m, [etat.phase]: etat.niveauAide > 0 }));
      const exerciceTermine = nouvelEtat.resultats.length > etat.resultats.length;
      if (!exerciceTermine && votreReponse !== undefined) {
        ajouterHistorique(votreReponse, etat.phase, nouvelEtat);
      }
      setEnAttente({ etatSuivant: nouvelEtat, revele: releveDeLaPhase(etat.phase, nouvelEtat) });
      return;
    }
    setEtat(nouvelEtat);
  }

  function passerEcranSuivant() {
    if (!enAttente) return;
    if (enAttente.etatSuivant.terminee) {
      if (controle) {
        controle.suivant();
        return;
      }
      setEtat(nouvelleSession());
      setNumeroExercice((n) => n + 1);
      setHistorique([]);
      setAideUtiliseeParPhase({});
      setFicheOuverteIndex(null);
    } else {
      setEtat(enAttente.etatSuivant);
    }
    setEnAttente(null);
  }

  function forcerVariante(id: string) {
    if (controle) {
      controle.variante(id);
      return;
    }
    setEnAttente(null);
    setHistorique([]);
    setAideUtiliseeParPhase({});
    setFicheOuverteIndex(null);
    setNumeroExercice((n) => n + 1);
    setEtat(demarrerSessionArcSecteur(REGLAGES_DEMO, id === "conversion" ? genererExerciceConversion : genererExerciceDeuxVersTrois));
  }

  const exercice = etat.exerciceCourant;
  const tentativesUtilisees = etat.etapeCourante.tentativesUtilisees;
  const tentativesMax = etat.reglages.tentativesMax;

  /** Corrigé détaillé « comme au tableau » de l'écran en cours — UNE seule source pour la validation
   * (après la réponse) et pour l'entrée d'historique de l'étape (fiche de sa puce). */
  function corrigeDetailleEcranCourant() {
    return <CorrigeDetailleEcran etapes={lignesDeLEtape(correctionDetailleeArcSecteur(exercice), lettreEtape(exercice.mode === "conversion" ? 0 : quantitesManquantes(exercice).indexOf(etat.phase as QuantiteArcSecteur)))} />;
  }

  const validation = enAttente
    ? {
        revele: enAttente.revele,
        reponseAttendue: reponseAttenduePhase(exercice, etat.phase),
        corrigeDetaille: corrigeDetailleEcranCourant(),
        labelSuivant: enAttente.etatSuivant.terminee ? "Nouvel exercice" : "Écran suivant",
        onSuivant: passerEcranSuivant,
      }
    : null;

  return (
    <div className="app-shell">
      <header className="app-header">
        <p className="app-eyebrow">5e (6h) — Entraînement</p>
        <h1 className="app-title">Arcs et secteurs</h1>
        <p className="app-subtitle">Fonctions trigonométriques</p>
        <ProgressionPuces
          segments={calculerSegmentsProgression(etat, aideUtiliseeParPhase)}
          onSegmentClick={(index) => setFicheOuverteIndex(index)}
        />
      </header>
      <SelecteurVarianteDev options={controle?.catalogue ?? OPTIONS_MODE} onGenerer={forcerVariante} />
      <main className="card">
        <div className="card-body">
          <EnTeteExercice
            consigneGenerale={exercice.mode === "conversion" ? CONSIGNE_CONVERSION : CONSIGNE_DEUX_VERS_TROIS}
            blocDonnees={
              exercice.mode === "deuxVersTrois" ? (
                <div className="equation-box equation-box-donnees">
                  {segmentsDonneesConnues(exercice, exercice.connues).map((s, i) => (
                    <Katex key={i} expression={s} />
                  ))}
                </div>
              ) : null
            }
          />
          <RecapitulatifPanel entrees={calculerRecapitulatifArcSecteur(etat)} />
          {exercice.mode === "deuxVersTrois" && (
            <EtapeQuantiteArcSecteur
              key={`${numeroExercice}-${etat.phase}`}
              exercice={exercice}
              phase={etat.phase as QuantiteArcSecteur}
              tentativesUtilisees={tentativesUtilisees}
              tentativesMax={tentativesMax}
              niveauAide={etat.niveauAide}
              niveauAideMax={NIVEAU_AIDE_MAX_ARC_SECTEUR}
              onActiverAide={() => setEtat(activerAideSuivante(etat))}
              onValider={(texte) => terminerEtape(soumettreReponseArcSecteur(etat, texte), `${LABELS[etat.phase as QuantiteArcSecteur]} = ${texte}`)}
              diagnostiquer={(texte) => diagnostiquerQuantiteArcSecteur(texte, exercice, etat.phase as QuantiteArcSecteur)}
              validation={validation}
            />
          )}
          {exercice.mode === "conversion" && (
            <EtapeConversionArcSecteur
              key={`${numeroExercice}-conversion`}
              exercice={exercice}
              tentativesUtilisees={tentativesUtilisees}
              tentativesMax={tentativesMax}
              niveauAide={etat.niveauAide}
              niveauAideMax={NIVEAU_AIDE_MAX_ARC_SECTEUR}
              onActiverAide={() => setEtat(activerAideSuivante(etat))}
              onValider={(texte) => terminerEtape(soumettreReponseArcSecteur(etat, texte))}
              diagnostiquer={(texte) => diagnostiquerValeurArcSecteur(texte, exercice.valeurCible)}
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

// --- 5e (6h) : variantes « en degrés » et « cercle partagé en n arcs » ajoutées en fin de catalogue (chantier D1) ---
const CATALOGUE_56GEN30 = [...CATALOGUE_VARIANTES_ARC_SECTEUR, ...CATALOGUE_DEGRES];

/** Tirage de l'appli : une variante ajoutée une fois sur trois, sinon le tirage d'origine (celui de
 * l'adaptateur et des `?code=` libres, inchangé). */
export function genererExercice56gen30Libre(): ExerciceArcSecteur | ExerciceDegres {
  const x = Math.random();
  return x < 1 / 6 ? genererDegres() : x < 1 / 3 ? genererPartage() : genererExerciceArcSecteur();
}

export function variante56gen30(id: string): ExerciceArcSecteur | ExerciceDegres {
  return id === "degres" ? genererDegres() : id === "partage" ? genererPartage() : genererArcSecteurAvecVariante(id);
}

export function App56gen30() {
  return (
    <AppMixte56<ExerciceArcSecteur, ExerciceDegres, PhaseDegres>
      catalogue={CATALOGUE_56GEN30}
      genererLibreAdaptateur={genererExerciceArcSecteur}
      genererLibre={genererExercice56gen30Libre}
      genererVariante={variante56gen30}
      estNouvelle={estDegres}
      genererLibreNouvelle={() => (Math.random() < 0.5 ? genererDegres() : genererPartage())}
      rendreAncienne={(p) => <App56gen30Ancienne key={p.key} premier={p.premier} controle={p.controle} />}
      configNouvelle={{ id: "56gen30", titre: "Arcs et secteurs", eyebrow: "5e (6h) — Entraînement", sousTitre: "Fonctions trigonométriques", definition: DEFINITION_DEGRES }}
      voie1={{ rendreEcran: rendreEcranDegres }}
    />
  );
}
