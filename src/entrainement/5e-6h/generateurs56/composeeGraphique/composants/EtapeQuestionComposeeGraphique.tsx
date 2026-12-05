// Copie 5e (6h) de `5e-4h/components5e/EtapeQuestionComposeeGraphique.tsx` (56gen55 ← 5gen4, chantier D1 « Limites et asymptotes » du 04/12/2026) — copiée pour que les deux années puissent diverger.
import { useState } from "react";
import type { ReactNode } from "react";
import type { ExerciceComposeeGraphique, QuestionComposeeGraphique } from "../../../../5e-4h/core5e/composeeGraphique.types";
import type { ReponseQuestionComposeeGraphique } from "../moteur/verificationComposeeGraphique";
import { CONSIGNE_GENERALE_COMPOSEE_GRAPHIQUE, consigneQuestion, labelChampResultat } from "../ui/formatComposeeGraphique";
import type { StatutVerification } from "../../../../5e-4h/moteur/statutVerification";
import type { ValidationEtapeProps } from "../../../../components/ValidationEcran";
import { parserNombreOuFraction } from "../../../../5e-4h/moteur/verificationAnalyseFonction";
import { MESSAGES_ILLISIBLE_FONCTIONS, aidesComposeeGraphique, cibleComposeeGraphique } from "../../../../5e-4h/ui5e/retoursFonctions1";
import { EnTeteExercice } from "../../../../5e-4h/components5e/EnTeteExercice";
import { PiedEcranFonctions } from "../../../../5e-4h/components5e/PiedEcranFonctions";
import type { AideTrig } from "../../../../5e-4h/ui5e/aidesTrigonometrie";
import type { FragmentConsigne } from "../../../../export/genererFeuilleExercices";

/** Famille AJOUTÉE qui passe par cet écran (« voie 1 », 56gen55 `racineInverse`, lot 1 du 05/12/2026) : énoncé,
 * consigne, étiquette, aides, lecture et message ciblé de la famille ; boutons « N'existe pas » / « Existe », champ
 * sans placeholder, message d'illisible et figeage du choix : ceux de l'écran d'origine. Absent : écran d'origine. */
export interface SurMesureQuestionComposee {
  enTete: ReactNode;
  consigne: ReactNode;
  label: ReactNode;
  aides: AideTrig[];
  illisible: (reponse: ReponseQuestionComposeeGraphique) => boolean;
  cible: (reponse: ReponseQuestionComposeeGraphique) => FragmentConsigne[] | null;
}

interface Props {
  exercice: ExerciceComposeeGraphique;
  surMesure?: SurMesureQuestionComposee;
  question: QuestionComposeeGraphique;
  /** Bloc "données" persistant (`PaireGraphesComposeeGraphique`, les 2 courbes) — rendu APRÈS la
   * consigne générale (A.2/A.9), la question spécifique venant ENSUITE (E.3 : "sous le deuxième
   * graphique, après les deux graphiques"). */
  donnees: ReactNode;
  tentativesUtilisees: number;
  tentativesMax: number;
  niveauAide: number;
  niveauAideMax: number;
  onActiverAide: () => void;
  onValider: (reponse: ReponseQuestionComposeeGraphique) => void;
  /** Statut à 3 valeurs (A.1), calculé côté présentation pour différencier le message affiché après
   * une tentative échouée — optionnel, un appelant qui ne le fournit pas garde le message générique
   * historique. */
  diagnostiquer?: (reponse: ReponseQuestionComposeeGraphique) => StatutVerification;
  /** Présent une fois l'écran terminé (bonne réponse, ou tentatives épuisées) — gèle le
   * champ, remplace "Valider" par le bloc `ValidationEcran` (convention CLAUDE.md,
   * "validation/invalidation avant de passer à l'écran suivant"). */
  validation?: ValidationEtapeProps | null;
}

/**
 * Un écran = une question, l'existence et la valeur du résultat final f(g(a)) — texte libre OU
 * "n'existe pas" (bascule dédiée plutôt qu'un champ qu'on laisserait vide). La valeur intermédiaire
 * g(a) n'est plus un champ soumis (retiré, retour utilisateur direct au-delà de la spec d'origine) :
 * l'élève la calcule mentalement, guidé par l'aide si besoin (`pointRevele`, révélé sur le graphe de
 * la fonction interne). Le champ résultat accepte tout nombre réel — négatifs et décimaux compris,
 * aucun clavier restreint imposé (E.4) — jamais un filtrage de caractères, la validation se fait
 * entièrement à la soumission (`diagnostiquer`).
 */
export function EtapeQuestionComposeeGraphique({ exercice, question, surMesure, donnees, tentativesUtilisees, tentativesMax, niveauAide, niveauAideMax, onActiverAide, onValider, diagnostiquer, validation}: Props) {
  // `null` tant que l'élève n'a pas encore cliqué — aucun choix pré-sélectionné au début de chaque
  // question (retour utilisateur direct : "Existe" restait sélectionné par défaut).
  const [resultatExiste, setResultatExiste] = useState<boolean | null>(null);
  const [resultatValeur, setResultatValeur] = useState("");
  const [illisible, setIllisible] = useState(false);
  const [soumise, setSoumise] = useState<ReponseQuestionComposeeGraphique | null>(null);
  const montrerErreurs = tentativesUtilisees > 0;
  // Après une tentative ratée, l'existence était forcément bien choisie (un mauvais choix clôt la
  // question) : le choix est figé, seule la valeur reste à corriger.
  const existenceFigee = tentativesUtilisees > 0;

  const complet = resultatExiste !== null && (!resultatExiste || resultatValeur.trim() !== "");
  /** Recalculé à chaque rendu depuis la saisie actuelle (jamais depuis `dernierStatut`, figé à la
   * dernière soumission) — même convention que le pattern de référence 4e (A.2). Champ absent tant
   * que "Existe" n'est pas choisi, donc jamais erroné avant cet état. */
  const resultatValeurErronee =
    montrerErreurs &&
    resultatExiste === true &&
    diagnostiquer !== undefined &&
    diagnostiquer({ resultatExiste: true, resultatValeur }) !== "correct";

  function valider() {
    if (resultatExiste === null || !complet) return;
    const reponse: ReponseQuestionComposeeGraphique = {
      resultatExiste,
      resultatValeur: resultatExiste ? resultatValeur : null,
    };
    // Valeur illisible : message, rien n'est transmis (aucune tentative consommée).
    if (surMesure ? surMesure.illisible(reponse) : diagnostiquer?.(reponse) === "parse_error") {
      setIllisible(true);
      return;
    }
    setIllisible(false);
    setSoumise(reponse);
    onValider(reponse);
  }
  const cible = surMesure
    ? soumise && montrerErreurs
      ? surMesure.cible(soumise)
      : null
    : soumise && soumise.resultatExiste === question.resultatExiste
      ? cibleComposeeGraphique(exercice, question, { resultatExiste: soumise.resultatExiste, valeur: soumise.resultatValeur === null ? null : parserNombreOuFraction(soumise.resultatValeur) })
      : null;

  return (
    <div>
      {surMesure ? surMesure.enTete : <EnTeteExercice consigneGenerale={CONSIGNE_GENERALE_COMPOSEE_GRAPHIQUE} blocDonnees={donnees} />}
      <p className="prompt-text">{surMesure ? surMesure.consigne : consigneQuestion(question)}</p>
      <div className="options-grid">
        <button type="button" className={`btn ${resultatExiste === false ? "toggle-active" : ""}`} disabled={existenceFigee || !!validation} onClick={() => setResultatExiste(false)}>
          N'existe pas
        </button>
        <button type="button" className={`btn ${resultatExiste === true ? "toggle-active" : ""}`} disabled={existenceFigee || !!validation} onClick={() => setResultatExiste(true)}>
          Existe
        </button>
      </div>
      {resultatExiste === true && (
        <div className="field-row contenu-conditionnel">
          <div className="field field-inline">
            <label className="field-label field-label-minuscule">{surMesure ? surMesure.label : labelChampResultat(question)}</label>
            <input
              type="text"
              className={`text-input${resultatValeurErronee ? " is-erronee" : ""}`}
              value={resultatValeur}
              disabled={!!validation}
              onChange={(e) => {
                setIllisible(false);
                setResultatValeur(e.target.value);
              }}
            />
          </div>
        </div>
      )}
      <PiedEcranFonctions
        aides={surMesure ? surMesure.aides : aidesComposeeGraphique(question)}
        niveauAide={niveauAide}
        niveauAideMax={niveauAideMax}
        onActiverAide={onActiverAide}
        onValider={valider}
        vide={!complet}
        illisible={illisible}
        texteIllisible={MESSAGES_ILLISIBLE_FONCTIONS.nombre}
        tentativesUtilisees={montrerErreurs ? tentativesUtilisees : 0}
        tentativesMax={tentativesMax}
        cible={cible}
        validation={validation}
      />
    </div>
  );
}
