// Copie 5e (6h) de `5e-4h/App5gen7.tsx` (56gen31 ← 5gen7, chantier D1 du 02/12/2026) — copiée pour que les deux années puissent diverger.
import { AppMixte56 } from "./commun56/AppMixte56";
import { CATALOGUE_INSCRIT, DEFINITION_INSCRIT, estInscrit, genererInscrit } from "./generateurs56/polygonesArcsSecteurs/inscrit56";
import type { ExerciceInscrit, PhaseInscrit } from "./generateurs56/polygonesArcsSecteurs/inscrit56";
import type { PropsAncienne } from "./commun56/AppMixte56";
import { useState } from "react";
import type { ReactNode } from "react";
import type { ExercicePolygonesArcsSecteurs } from "../5e-4h/core5e/polygonesArcsSecteurs.types";
import type { EtatSessionPolygonesArcsSecteurs, PhasePolygonesArcsSecteurs } from "../5e-4h/moteur5e/typesPolygonesArcsSecteurs";
import type { ReglagesSession5e } from "../5e-4h/core5e/session5e.types";
import { CATALOGUE_VARIANTES_POLYGONES, construireAvecPresence, genererExercicePolygonesArcsSecteurs, genererPolygonesAvecVariante } from "./generateurs56/polygonesArcsSecteurs";
import { genererAvecCode, lireCodeDepuisUrl } from "../export/codeExercice";
import { sansCasParticulier } from "../export/casParticulierFacultatif";
import { SelecteurVarianteDev } from "../5e-4h/components5e/SelecteurVarianteDev";

const OPTIONS_PRESENCE = [
  { id: "00", label: "Aucun écran optionnel" },
  { id: "10", label: "Arc multi-pas seul" },
  { id: "01", label: "Secteur multi-pas seul" },
  { id: "11", label: "Arc ET secteur multi-pas" },
];
import {
  activerAideSuivante,
  demarrerSessionPolygonesArcsSecteurs,
  niveauAideMax,
  soumettreReponseCercleEntier,
  soumettreReponseEcranUnChamp,
} from "./generateurs56/polygonesArcsSecteurs/moteur/sessionPolygonesArcsSecteurs";
import { cibleEcranUnChamp, diagnostiquerCercleEntier } from "./generateurs56/polygonesArcsSecteurs/moteur/verificationPolygonesArcsSecteurs";
import { diagnostiquerValeurArcSecteur } from "../5e-4h/moteur5e/verificationArcsSecteurs";
import { EtapeCercleEntier } from "./generateurs56/polygonesArcsSecteurs/composants/EtapeCercleEntier";
import { EtapeEcranUnChampPolygone } from "./generateurs56/polygonesArcsSecteurs/composants/EtapeEcranUnChampPolygone";
import {
  consigneGenerale,
  formatAireTotaleAttendueLatex,
  formatArcElementaireAttendueLatex,
  formatArcMultiPasAttendueLatex,
  formatCirconferenceAttendueLatex,
  formatSecteurElementaireAttendueLatex,
  formatSecteurMultiPasAttendueLatex,
} from "../5e-4h/ui5e/formatPolygonesArcsSecteurs";
import { Katex } from "../5e-4h/components/Katex";
import { EnTeteExercice } from "../5e-4h/components5e/EnTeteExercice";
import { calculerRecapitulatifPolygonesArcsSecteurs } from "./generateurs56/polygonesArcsSecteurs/ui/recapitulatifPolygonesArcsSecteurs";
import { RecapitulatifPanel } from "../5e-4h/components5e/RecapitulatifPanel";
import type { EtatPuceProgression } from "../components/ProgressionPuces";
import { ProgressionPuces } from "../components/ProgressionPuces";
import type { EntreeHistoriqueEtape } from "../components/FicheReponseEcran";
import { FicheReponseEcran } from "../components/FicheReponseEcran";
import { correctionDetailleePolygonesArcsSecteurs, lettrePolygone } from "./generateurs56/polygonesArcsSecteurs/corrigeDetaille";
import { CorrigeDetailleEcran } from "../components/CorrigeDetailleEcran";
import { lignesDeLEtape } from "../export/corrigeTableau";
import { rendreEcranInscrit } from "./generateurs56/polygonesArcsSecteurs/ecransInscrit56";

const REGLAGES_DEMO: ReglagesSession5e = { nombreExercices: 1, tentativesMax: 3 };

function nouvelleSession(): EtatSessionPolygonesArcsSecteurs {
  return demarrerSessionPolygonesArcsSecteurs(REGLAGES_DEMO, sansCasParticulier(undefined, genererExercicePolygonesArcsSecteurs));
}

/** Première session : si l'URL porte le code d'un exercice imprimé (`?code=XXXXXX`, QR code de la
 * feuille), son exercice est CETTE instance — tirée avec les MÊMES fonctions que l'adaptateur
 * d'export (`generateurs5e/polygonesArcsSecteurs/exportEvaluation.ts`). La suite reste un tirage normal. */
function sessionInitiale(): EtatSessionPolygonesArcsSecteurs {
  const code = lireCodeDepuisUrl();
  if (!code) return nouvelleSession();
  const exercice = genererAvecCode(code, CATALOGUE_VARIANTES_POLYGONES, genererExercicePolygonesArcsSecteurs, genererPolygonesAvecVariante);
  return demarrerSessionPolygonesArcsSecteurs(REGLAGES_DEMO, () => exercice);
}

/** Révèle le champ `xxxRevele` de la phase qui vient de se terminer (`phase` = `etat.phase`, AVANT
 * la mise à jour). Non terminal : lu directement sur `nouvelEtat` (posé par `transitionApresEcran`
 * à la clôture de la phase). Terminal ("secteurElementaire" quand `secteurMultiPas` est absent, ou
 * "secteurMultiPas") : `cloturerExerciceOuSuivant` ne pose ce champ que DANS le `resultats` ajouté. */
function releveDeLaPhase(phase: PhasePolygonesArcsSecteurs, nouvelEtat: EtatSessionPolygonesArcsSecteurs): boolean {
  if (nouvelEtat.terminee) {
    const resultat = nouvelEtat.resultats[nouvelEtat.resultats.length - 1];
    if (phase === "secteurMultiPas") return resultat.secteurMultiPasRevele;
    return resultat.secteurElementaireRevele;
  }
  switch (phase) {
    case "cercleEntier":
      return nouvelEtat.cercleEntierRevele;
    case "arcElementaire":
      return nouvelEtat.arcElementaireRevele;
    case "arcMultiPas":
      return nouvelEtat.arcMultiPasRevele;
    case "secteurElementaire":
      return nouvelEtat.secteurElementaireRevele;
    default:
      throw new Error("releveDeLaPhase : phase non-terminale inattendue");
  }
}

/** Réponse attendue de la phase qui vient de se terminer — réplique exactement la `LigneRecap`
 * correspondante de l'ancien `ResultatPanelPolygone.tsx`. Dérivée PUREMENT de `exercice`. */
function reponseAttenduePhase(exercice: ExercicePolygonesArcsSecteurs, phase: PhasePolygonesArcsSecteurs): ReactNode {
  switch (phase) {
    case "cercleEntier":
      return (
        <>
          <Katex expression={`\\text{Circonférence} = ${formatCirconferenceAttendueLatex(exercice)}`} />{" "}
          <Katex expression={`\\text{Aire} = ${formatAireTotaleAttendueLatex(exercice)}`} />
        </>
      );
    case "arcElementaire":
      return <Katex expression={formatArcElementaireAttendueLatex(exercice)} />;
    case "arcMultiPas":
      return <Katex expression={formatArcMultiPasAttendueLatex(exercice) as string} />;
    case "secteurElementaire":
      return <Katex expression={formatSecteurElementaireAttendueLatex(exercice)} />;
    case "secteurMultiPas":
      return <Katex expression={formatSecteurMultiPasAttendueLatex(exercice) as string} />;
  }
}

/** Séquence RÉELLE des écrans traversés par CET exercice (3 à 5 écrans selon la présence des 2
 * écrans optionnels) — même ordre que `phaseApres` (`moteur5e/typesPolygonesArcsSecteurs.ts`),
 * jamais un unique `ORDRE_PHASES` fixe (2 écrans optionnels indépendants l'un de l'autre, même
 * esprit que les 2 variantes d'`AppRelationVectorielle.tsx`, 4e). */
function sequenceDesPhases(exercice: ExercicePolygonesArcsSecteurs): PhasePolygonesArcsSecteurs[] {
  const sequence: PhasePolygonesArcsSecteurs[] = ["cercleEntier", "arcElementaire"];
  if (exercice.arcMultiPas !== null) sequence.push("arcMultiPas");
  sequence.push("secteurElementaire");
  if (exercice.secteurMultiPas !== null) sequence.push("secteurMultiPas");
  return sequence;
}

/** Même ternaire que `releveDeLaPhase` (ci-dessus) pour lire `scoreXxxExercice`/`xxxRevele` —
 * jamais une valeur recalculée séparément. "secteurMultiPas" (toujours terminal quand présent,
 * voir `transitionApresEcran`, `moteur5e/sessionPolygonesArcsSecteurs.ts`) n'a pas de champ
 * `scoreSecteurMultiPasExercice` à la racine — jamais atteint ici puisque la 1re garde
 * (`phase === etat.phase`) le capture déjà comme "courante" tant que l'exercice est en cours. */
function calculerSegmentsProgression(
  etat: EtatSessionPolygonesArcsSecteurs,
  aideUtiliseeParPhase: Partial<Record<string, boolean>>,
): EtatPuceProgression[] {
  return sequenceDesPhases(etat.exerciceCourant).map((phase) => {
    if (phase === etat.phase) return "courante";
    const score =
      phase === "cercleEntier"
        ? etat.scoreCercleEntierExercice
        : phase === "arcElementaire"
          ? etat.scoreArcElementaireExercice
          : phase === "arcMultiPas"
            ? etat.scoreArcMultiPasExercice
            : etat.scoreSecteurElementaireExercice;
    if (score === null) return "a-venir";
    const revele =
      phase === "cercleEntier"
        ? etat.cercleEntierRevele
        : phase === "arcElementaire"
          ? etat.arcElementaireRevele
          : phase === "arcMultiPas"
            ? etat.arcMultiPasRevele
            : etat.secteurElementaireRevele;
    if (revele) return "revele";
    return aideUtiliseeParPhase[phase] ? "aide" : "correcte";
  });
}

/** Libellés courts pour la fiche de consultation — jamais de second vocabulaire pour les phases déjà
 * nommées par `consigneGenerale`/les `Etape*.tsx` (phrases complètes, pas de libellé court dédié
 * existant à réutiliser). */
const LIBELLE_PHASE: Record<PhasePolygonesArcsSecteurs, string> = {
  cercleEntier: "Cercle entier",
  arcElementaire: "Arc élémentaire",
  arcMultiPas: "Arc surligné",
  secteurElementaire: "Secteur élémentaire",
  secteurMultiPas: "Secteur surligné",
};

/** État tenu en attente dès qu'un écran se termine — l'état de session calculé par le moteur n'est
 * appliqué (`setEtat`) qu'au clic sur le bouton de `ValidationEcran` (convention CLAUDE.md). */
interface TransitionEnAttente {
  etatSuivant: EtatSessionPolygonesArcsSecteurs;
  revele: boolean;
}

export function App56gen31Ancienne({ premier, controle }: PropsAncienne<ExercicePolygonesArcsSecteurs> = {}) {
  const [etat, setEtat] = useState<EtatSessionPolygonesArcsSecteurs>(() => (premier ? demarrerSessionPolygonesArcsSecteurs(REGLAGES_DEMO, () => premier) : sessionInitiale()));
  const [enAttente, setEnAttente] = useState<TransitionEnAttente | null>(null);
  /** Consultation en lecture seule des écrans déjà clos (puces cliquables de `ProgressionPuces`) —
   * tenu ICI, à part de `EtatSessionPolygonesArcsSecteurs`, jamais dans le moteur. Remis à vide à
   * chaque nouvel exercice. */
  const [historique, setHistorique] = useState<EntreeHistoriqueEtape[]>([]);
  const [ficheOuverteIndex, setFicheOuverteIndex] = useState<number | null>(null);
  const [aideUtiliseeParPhase, setAideUtiliseeParPhase] = useState<Partial<Record<string, boolean>>>({});

  /** Réutilise `reponseAttenduePhase` — EXACTEMENT la même source que la bannière `validation`
   * ci-dessous pour l'écran COURANT revélé. */
  function ajouterHistorique(votreReponse: ReactNode, phaseClose: PhasePolygonesArcsSecteurs, nouvelEtat: EtatSessionPolygonesArcsSecteurs) {
    const revele = releveDeLaPhase(phaseClose, nouvelEtat);
    setHistorique((h) => [
      ...h,
      {
        corrigeDetaille: corrigeDetailleEcranCourant(),
        titre: LIBELLE_PHASE[phaseClose],
        votreReponse,
        correcte: !revele,
        reponseAttendue: revele ? reponseAttenduePhase(nouvelEtat.exerciceCourant, phaseClose) : undefined,
      },
    ]);
  }

  /** `votreReponse` : UNIQUEMENT poussée dans l'historique quand l'écran se clôt RÉELLEMENT (même
   * garde `transitionDEcran` que celui qui déclenche déjà `setEnAttente`), et JAMAIS pour la
   * DERNIÈRE phase de l'exercice (variable selon la présence des écrans optionnels — "secteurMultiPas"
   * ou "secteurElementaire", voir `sequenceDesPhases`) : détectée dynamiquement via
   * `nouvelEtat.resultats.length > etat.resultats.length` plutôt que par un nom de phase fixe. */
  function terminerEtape(nouvelEtat: EtatSessionPolygonesArcsSecteurs, votreReponse?: ReactNode) {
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
    setEtat(demarrerSessionPolygonesArcsSecteurs(REGLAGES_DEMO, () => construireAvecPresence(id[0] === "1", id[1] === "1")));
  }

  const exercice = etat.exerciceCourant;
  const tentativesUtilisees = etat.etapeCourante.tentativesUtilisees;
  const tentativesMax = etat.reglages.tentativesMax;
  const niveauAideMaxEcran = niveauAideMax(etat.phase);

  /** Corrigé détaillé « comme au tableau » de l'écran en cours — UNE seule source pour la validation
   * (après la réponse) et pour l'entrée d'historique de l'étape (fiche de sa puce). */
  function corrigeDetailleEcranCourant() {
    return <CorrigeDetailleEcran etapes={lignesDeLEtape(correctionDetailleePolygonesArcsSecteurs(exercice), lettrePolygone(exercice, etat.phase))} />;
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
        <h1 className="app-title">Polygones, arcs et secteurs</h1>
        <p className="app-subtitle">Fonctions trigonométriques</p>
        <ProgressionPuces
          segments={calculerSegmentsProgression(etat, aideUtiliseeParPhase)}
          onSegmentClick={(index) => setFicheOuverteIndex(index)}
        />
      </header>
      <SelecteurVarianteDev options={controle?.catalogue ?? OPTIONS_PRESENCE} onGenerer={forcerVariante} />
      <main className="card">
        <div className="card-body">
          <EnTeteExercice consigneGenerale={consigneGenerale(exercice)} blocDonnees={null} />
          <RecapitulatifPanel entrees={calculerRecapitulatifPolygonesArcsSecteurs(etat)} />
          {etat.phase === "cercleEntier" ? (
            <EtapeCercleEntier
              exercice={exercice}
              tentativesUtilisees={tentativesUtilisees}
              tentativesMax={tentativesMax}
              niveauAide={etat.niveauAide}
              niveauAideMax={niveauAideMaxEcran}
              onActiverAide={() => setEtat(activerAideSuivante(etat))}
              onValider={(r) => terminerEtape(soumettreReponseCercleEntier(etat, r), `Circonférence = ${r.circonference} ; Aire = ${r.aire}`)}
              diagnostiquer={(r) => diagnostiquerCercleEntier(exercice, r)}
              validation={validation}
            />
          ) : (
            <EtapeEcranUnChampPolygone
              key={etat.phase}
              exercice={exercice}
              phase={etat.phase as Exclude<PhasePolygonesArcsSecteurs, "cercleEntier">}
              tentativesUtilisees={tentativesUtilisees}
              tentativesMax={tentativesMax}
              niveauAide={etat.niveauAide}
              niveauAideMax={niveauAideMaxEcran}
              onActiverAide={() => setEtat(activerAideSuivante(etat))}
              onValider={(texte) => terminerEtape(soumettreReponseEcranUnChamp(etat, texte), `${LIBELLE_PHASE[etat.phase]} = ${texte}`)}
              diagnostiquer={(texte) =>
                diagnostiquerValeurArcSecteur(
                  texte,
                  cibleEcranUnChamp(exercice, etat.phase as Exclude<PhasePolygonesArcsSecteurs, "cercleEntier">),
                )
              }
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

// --- 5e (6h) : variante « polygone inscrit et figure composée » ajoutée en fin de catalogue (chantier D1) ---
const CATALOGUE_56GEN31 = [...CATALOGUE_VARIANTES_POLYGONES, ...CATALOGUE_INSCRIT];

/** Tirage de l'appli : « polygone inscrit » une fois sur quatre, sinon le tirage d'origine (celui de
 * l'adaptateur et des `?code=` libres, inchangé). */
export function genererExercice56gen31Libre(): ExercicePolygonesArcsSecteurs | ExerciceInscrit {
  return Math.random() < 0.25 ? genererInscrit() : genererExercicePolygonesArcsSecteurs();
}

export function variante56gen31(id: string): ExercicePolygonesArcsSecteurs | ExerciceInscrit {
  return id === "inscrit" ? genererInscrit() : genererPolygonesAvecVariante(id);
}

export function App56gen31() {
  return (
    <AppMixte56<ExercicePolygonesArcsSecteurs, ExerciceInscrit, PhaseInscrit>
      catalogue={CATALOGUE_56GEN31}
      genererLibreAdaptateur={genererExercicePolygonesArcsSecteurs}
      genererLibre={genererExercice56gen31Libre}
      genererVariante={variante56gen31}
      estNouvelle={estInscrit}
      genererLibreNouvelle={genererInscrit}
      rendreAncienne={(p) => <App56gen31Ancienne key={p.key} premier={p.premier} controle={p.controle} />}
      configNouvelle={{ id: "56gen31", titre: "Polygones, arcs et secteurs", eyebrow: "5e (6h) — Entraînement", sousTitre: "Fonctions trigonométriques", definition: DEFINITION_INSCRIT, largeurFigure: 260 }}
      voie1={{ rendreEcran: rendreEcranInscrit }}
    />
  );
}
