// Copie 6e (4h) de `6e-6h/App6gen13.tsx` (64gen4 ← 6gen13, chantier GÉNÉRATEURS A du 14/12/2026) — copiée pour que les deux années puissent diverger.
import { useState } from "react";
import type { ReactNode } from "react";
import type { ReglagesSession6e } from "../6e-6h/core6e/session6e.types";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceProprietesLogarithme } from "./generateurs64/proprietesLogarithme";
import { NIVEAU_AIDE_MAX, activerAideSuivante, demarrerSessionProprietesLogarithme, soumettreReponse, tentativesMaxEcran } from "./generateurs64/proprietesLogarithme/moteur/sessionProprietesLogarithme";
import { ecranDeLaPhase } from "./generateurs64/proprietesLogarithme/moteur/typesProprietesLogarithme";
import type { EtatSessionProprietesLogarithme, PhaseProprietesLogarithme } from "./generateurs64/proprietesLogarithme/moteur/typesProprietesLogarithme";
import { diagnostiquerEcran } from "./generateurs64/proprietesLogarithme/moteur/verificationProprietesLogarithme";
import { Katex } from "../6e-6h/components/Katex";
import { EtapeProprieteLogarithme } from "./generateurs64/proprietesLogarithme/composants/EtapeProprieteLogarithme";
import { EtapeChoixProprieteLogarithme } from "./generateurs64/proprietesLogarithme/composants/EtapeChoixProprieteLogarithme";
import { SelecteurVarianteDev } from "../6e-6h/components6e/SelecteurVarianteDev";
import { OPTIONS_PROPRIETES, PLACEHOLDER_TRANSFORMATION, consigneGenerale, etatActuel, expressionDemandeeLatex, consigneEcran, aideNiveau1, aideNiveau2, formatReponseAttenduePhaseLatex, libellePhase } from "./generateurs64/proprietesLogarithme/ui/formatProprietesLogarithme";
import { calculerRecapitulatifProprietesLogarithme, calculerSegmentsProgressionProprietesLogarithme } from "./generateurs64/proprietesLogarithme/ui/recapitulatifProprietesLogarithme";
import { RecapitulatifPanel } from "../6e-6h/components6e/RecapitulatifPanel";
import type { EtatPuceProgression } from "../components/ProgressionPuces";
import { ProgressionPuces } from "../components/ProgressionPuces";
import type { EntreeHistoriqueEtape } from "../components/FicheReponseEcran";
import { FicheReponseEcran } from "../components/FicheReponseEcran";
import { genererAvecCode, lireCodeDepuisUrl } from "../export/codeExercice";
import { sansCasParticulier } from "../export/casParticulierFacultatif";
import { correctionDetailleeProprietesLogarithme } from "./generateurs64/proprietesLogarithme/corrigeDetaille";
import { CorrigeDetailleEcran } from "../components/CorrigeDetailleEcran";
import { lettreEtape, lignesDeLEtape } from "../export/corrigeTableau";

const REGLAGES_DEMO: ReglagesSession6e = { nombreExercices: 1, tentativesMax: 3 };

function nouvelleSession(): EtatSessionProprietesLogarithme {
  return demarrerSessionProprietesLogarithme(REGLAGES_DEMO, sansCasParticulier(undefined, genererExerciceProprietesLogarithme));
}

/** Première session : si l'URL porte le code d'un exercice imprimé (`?code=XXXXXX`), son PREMIER
 * exercice est cette instance — tirée avec les MÊMES fonctions de génération que l'adaptateur
 * d'export (`generateurs6e/proprietesLogarithme/exportEvaluation.ts`) ; la suite de la session reste un tirage normal. */
function sessionInitiale(): EtatSessionProprietesLogarithme {
  const code = lireCodeDepuisUrl();
  if (!code) return nouvelleSession();
  return demarrerSessionProprietesLogarithme(REGLAGES_DEMO, () => genererAvecCode(code, CATALOGUE_VARIANTES, genererExerciceProprietesLogarithme, (id) => construireAvecVarianteId(id)));
}

/** État tenu en attente dès qu'un écran se termine (bonne réponse, ou tentatives épuisées) — l'état
 * de session calculé par le moteur n'est appliqué (`setEtat`) qu'au clic sur le bouton de
 * `ValidationEcran`, jamais immédiatement (convention CLAUDE.md, "validation/invalidation avant de
 * passer à l'écran suivant"). */
interface TransitionEnAttente {
  etatSuivant: EtatSessionProprietesLogarithme;
  revele: boolean;
}

/** `64gen4` (6e (4h), « Fonctions exponentielles et logarithmes ») : copie séparée de 6gen13 — « Propriétés du logarithme » : 5 combinaisons sans « changement de base » (ex. 20 a, 21 b du manuel 4h) ; catalogue réduit dans
 * `generateurs64/…/index.ts`, écrans, aides, corrigé et papier d'origine. */
export function App64gen4() {
  const [etat, setEtat] = useState<EtatSessionProprietesLogarithme>(sessionInitiale);
  const [enAttente, setEnAttente] = useState<TransitionEnAttente | null>(null);
  /** Consultation en lecture seule des écrans déjà clos (puces cliquables de `ProgressionPuces`) —
   * tenu ICI, à part de `EtatSessionProprietesLogarithme`, jamais dans le moteur. Remis à vide à
   * chaque nouvel exercice (mêmes endroits que `enAttente`). */
  const [historique, setHistorique] = useState<EntreeHistoriqueEtape[]>([]);
  const [ficheOuverteIndex, setFicheOuverteIndex] = useState<number | null>(null);
  /** Aide utilisée PAR ÉCRAN DÉJÀ CLOS (indexé par `phase`, le même index numérique que les
   * segments de `ProgressionPuces`) — le moteur ne garde aucune trace persistante de l'aide une fois
   * l'écran refermé (`niveauAide` est remis à 0 à chaque transition), capturé ICI au moment exact de
   * la clôture réelle (même garde que `terminerEtape`). Remis à vide comme `historique`. */
  const [aideUtiliseeParPhase, setAideUtiliseeParPhase] = useState<Partial<Record<PhaseProprietesLogarithme, boolean>>>({});
  /** Incrémenté à CHAQUE nouvel exercice (y compris via le sélecteur de développement) — entre dans
   * la `key` des écrans pour qu'un nouvel exercice reparte toujours de champs vides, même quand il
   * démarre sur le même index d'écran que le précédent. */
  const [numeroExercice, setNumeroExercice] = useState(0);

  function terminerEtape(nouvelEtat: EtatSessionProprietesLogarithme, votreReponse?: ReactNode) {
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
            titre: libellePhase(exercice, etat.phase),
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
      setHistorique([]);
      setAideUtiliseeParPhase({});
      setNumeroExercice((n) => n + 1);
    } else {
      setEtat(enAttente.etatSuivant);
    }
    setEnAttente(null);
  }

  function forcerVariante(id: string) {
    setEnAttente(null);
    setHistorique([]);
    setAideUtiliseeParPhase({});
    setNumeroExercice((n) => n + 1);
    setEtat(demarrerSessionProprietesLogarithme(REGLAGES_DEMO, sansCasParticulier(undefined, () => construireAvecVarianteId(id), id)));
  }

  const exercice = etat.exerciceCourant;
  const phase = etat.phase;
  const tentativesUtilisees = etat.etapeCourante.tentativesUtilisees;
  const tentativesMax = tentativesMaxEcran(etat);
  const ecran = ecranDeLaPhase(exercice, phase);
  const niveauAide = etat.niveauAide;

  // Corrigé détaillé « comme au tableau » de l'étape algébrique (mêmes lignes que le papier,
  // `corrigeDetaille.ts`) : écran de choix et écran de transformation d'une même étape.
  /** Corrigé détaillé « comme au tableau » de l'écran en cours — UNE seule source pour la validation
   * (après la réponse) et pour l'entrée d'historique de l'étape (fiche de sa puce). */
  function corrigeDetailleEcranCourant() {
    return <CorrigeDetailleEcran etapes={lignesDeLEtape(correctionDetailleeProprietesLogarithme(exercice), lettreEtape(ecran.etape))} />;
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

  const propsCommun = {
    consigneGenerale: consigneGenerale(exercice),
    expressionLatex: expressionDemandeeLatex(exercice),
    etatActuel: etatActuel(exercice, phase),
    consigneEcran: consigneEcran(exercice, phase),
    aideNiveau1: aideNiveau1(),
    aideNiveau2: aideNiveau2(exercice, phase),
    niveauAide,
    niveauAideMax: NIVEAU_AIDE_MAX,
    onActiverAide: () => setEtat(activerAideSuivante(etat)),
    validation,
  };
  const libelleChoix = (id: string) => OPTIONS_PROPRIETES.find((o) => o.id === id)?.label ?? id;

  // "aide" (puce jaune) : post-traite les segments déjà calculés par `calculerSegmentsProgressionProprietesLogarithme`
  // avec `aideUtiliseeParPhase` capturé localement ci-dessus — indexé directement par `phase` (index
  // numérique), jamais besoin d'une séquence de noms à traduire (contrairement à l'ancienne version
  // à 2 écrans fixes).
  const segments: EtatPuceProgression[] = calculerSegmentsProgressionProprietesLogarithme(etat).map((segment, index) =>
    segment === "correcte" && aideUtiliseeParPhase[index] ? "aide" : segment,
  );

  return (
    <div className="app-shell">
      <header className="app-header">
        <p className="app-eyebrow">6e (4h) — Entraînement</p>
        <h1 className="app-title">Propriétés du logarithme</h1>
        <p className="app-subtitle">Fonctions exponentielles et logarithmes</p>
        <SelecteurVarianteDev options={CATALOGUE_VARIANTES} onGenerer={forcerVariante} />
        <ProgressionPuces segments={segments} onSegmentClick={(index) => setFicheOuverteIndex(index)} />
      </header>
      <main className="card">
        <RecapitulatifPanel entrees={calculerRecapitulatifProprietesLogarithme(etat)} />
        {ecran.kind === "choix" ? (
          <EtapeChoixProprieteLogarithme
            key={`${numeroExercice}-${phase}`}
            {...propsCommun}
            options={OPTIONS_PROPRIETES}
            onValider={(choix) => terminerEtape(soumettreReponse(etat, choix), libelleChoix(choix))}
          />
        ) : (
          <EtapeProprieteLogarithme
            key={`${numeroExercice}-${phase}`}
            {...propsCommun}
            tentativesUtilisees={tentativesUtilisees}
            tentativesMax={tentativesMax}
            placeholder={PLACEHOLDER_TRANSFORMATION}
            diagnostiquer={(texte) => diagnostiquerEcran(exercice, phase, texte)}
            onValider={(texte) => terminerEtape(soumettreReponse(etat, texte), texte)}
          />
        )}
      </main>

      {ficheOuverteIndex !== null && historique[ficheOuverteIndex] && (
        <FicheReponseEcran entree={historique[ficheOuverteIndex]} onFermer={() => setFicheOuverteIndex(null)} />
      )}
    </div>
  );
}
