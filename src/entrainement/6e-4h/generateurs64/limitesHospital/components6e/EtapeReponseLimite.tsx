// Copie 6e (4h) de `src/entrainement/6e-6h/components6e/EtapeReponseLimite.tsx` (64gen9, « Fonctions exponentielles et logarithmes »).
import { useState } from "react";
import { ApercuExpressionLatex } from "../../../../6e-6h/components/ApercuExpressionLatex";
import { Katex } from "../../../../6e-6h/components/Katex";
import type { ReponseLimite } from "../../../../6e-6h/moteur6e/verificationLimitesExponentielles";
import { RenduFragments } from "../../../../6e-6h/components/RenduFragments";
import { CONSIGNE_GENERALE } from "../ui6e/formatLimitesExponentielles";
import type { FragmentConsigne } from "../ui6e/formatLimitesExponentielles";
import { ValidationEcran } from "../../../../components/ValidationEcran";
import type { ValidationEtapeProps } from "../../../../components/ValidationEcran";
import { BoutonAide } from "../../../../6e-6h/components6e/BoutonAide";
import { EnTeteExercice } from "../../../../6e-6h/components6e/EnTeteExercice";
import { AidesExpo, MESSAGES_ILLISIBLE_EXPO, MessageRetour, tousLisibles, useTentativeLisible } from "../../../../6e-6h/components6e/RetourSaisieExpo";
import type { PropsRetourChamp } from "../../../../6e-6h/components6e/RetourSaisieExpo";

interface AideAvecLatex {
  texte: string;
  latex: string | null;
}

type OptionCategorielle = "plus_infini" | "moins_infini" | "zero";

const LABELS: Record<OptionCategorielle, string> = { plus_infini: "+\\infty", moins_infini: "-\\infty", zero: "0" };

interface Props extends PropsRetourChamp<ReponseLimite> {
  consigneEcran: FragmentConsigne[];
  enonceLatex: string;
  /** Sous-ensemble des 3 boutons catégoriels pertinents pour CET écran (voir la note de
   * conception dans `core6e/limitesExponentielles.types.ts` — un seul composant réutilisé pour
   * tous les écrans catégoriels, jamais un par écran, seule la LISTE d'options varie). */
  optionsCategorielles: OptionCategorielle[];
  /** Bouton "Valeur finie" additionnel, révélant un champ texte libre — absent pour les écrans où
   * la réponse est TOUJOURS infinie/nulle par construction (ex. B-polynomiale/globale). */
  autoriserValeurLibre: boolean;
  aideNiveau1: AideAvecLatex;
  aideNiveau2: AideAvecLatex;
  tentativesUtilisees: number;
  tentativesMax: number;
  niveauAide: number;
  niveauAideMax: number;
  onActiverAide: () => void;
  onValider: (reponse: ReponseLimite) => void;
  /** Présent une fois l'écran terminé (bonne réponse, ou tentatives épuisées) — gèle le
   * champ, remplace "Valider" par le bloc `ValidationEcran` (convention CLAUDE.md,
   * "validation/invalidation avant de passer à l'écran suivant"). */
  validation?: ValidationEtapeProps | null;
}

/**
 * Écran GÉNÉRIQUE "cible catégorielle ±∞/0/valeur" (`6gen6`) — réutilisé par les 7 écrans
 * purement catégoriels (A×2, B×3, plus les 2 sous-réponses de l'écran combiné C-facteurs via
 * `EtapeFacteursC`, qui réutilise le même jeu de boutons en interne). `App6gen6.tsx` doit le
 * rendre avec `key={phase}`.
 */
export function EtapeReponseLimite({ consigneEcran, enonceLatex, optionsCategorielles, autoriserValeurLibre, aideNiveau1, aideNiveau2, tentativesUtilisees, tentativesMax, niveauAide, niveauAideMax, onActiverAide, onValider, validation, lire, messageIllisible, cible}: Props) {
  const [statut, setStatut] = useState<ReponseLimite["type"] | null>(null);
  const [texte, setTexte] = useState("");
  const montrerErreurs = tentativesUtilisees > 0;
  const retour = useTentativeLisible<ReponseLimite>();

  function valider() {
    if (statut === null) return;
    if (statut === "valeur" && texte.trim() === "") return;
    retour.tenter(statut === "valeur" ? { type: "valeur", texte } : { type: statut }, statut !== "valeur" || tousLisibles(lire, [texte]), onValider);
  }

  return (
    <div>
      <EnTeteExercice
        consigneGenerale={CONSIGNE_GENERALE}
        blocDonnees={
          <div className="equation-box">
            <Katex expression={enonceLatex} block />
          </div>
        }
      />
      <p className="prompt-text">
        <RenduFragments fragments={consigneEcran} />
      </p>
      <div className="options-grid-compact">
        {optionsCategorielles.map((option) => (
          <button key={option} type="button" className={`btn ${statut === option ? "toggle-active" : ""} ${montrerErreurs && statut === option ? "is-erronee" : ""}`} onClick={() => setStatut(option)}>
            <Katex expression={LABELS[option]} />
          </button>
        ))}
        {autoriserValeurLibre && (
          <button type="button" className={`btn ${statut === "valeur" ? "toggle-active" : ""} ${montrerErreurs && statut === "valeur" ? "is-erronee" : ""}`} onClick={() => setStatut("valeur")}>
            Valeur finie
          </button>
        )}
      </div>
      {statut === "valeur" && (
        <>
          <ApercuExpressionLatex texte={texte} />
          <div className="field contenu-conditionnel">
            <input type="text" className="text-input" value={texte} placeholder="ex : 3/2" onChange={(e) => setTexte(e.target.value)} />
          </div>
        </>
      )}
      <AidesExpo aide1={aideNiveau1} aide2={aideNiveau2} niveauAide={niveauAide} />
      {!validation && (
        <>
        <BoutonAide niveauAide={niveauAide} niveauAideMax={niveauAideMax} onActiverAide={onActiverAide} />
        <button type="button" className="btn btn-primary" disabled={statut === null || (statut === "valeur" && texte.trim() === "")} onClick={valider}>
          Valider
        </button>
        <MessageRetour illisible={retour.illisible} tentativesUtilisees={tentativesUtilisees} tentativesMax={tentativesMax} cible={retour.soumise !== null && cible ? cible(retour.soumise) : null} texteIllisible={messageIllisible ?? MESSAGES_ILLISIBLE_EXPO.expressionX} />
        </>
      )}
      {validation && <ValidationEcran {...validation} />}
    </div>
  );
}
