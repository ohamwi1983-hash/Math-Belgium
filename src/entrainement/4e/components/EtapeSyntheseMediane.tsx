import { useState } from "react";
import type { ExerciceMedianeClasses } from "../core/mediane.types";
import type { ReponseSynthese } from "../moteur/verificationMediane";
import { diagnostiquerSynthese } from "../moteur/verificationMediane";
import { NIVEAU_AIDE_MAX_SYNTHESE } from "../moteur/sessionMediane";
import { LABEL_X_MAX, LABEL_X_MIN, PLACEHOLDER_ETENDUE, PLACEHOLDER_MODE, PLACEHOLDER_XMAX, PLACEHOLDER_XMIN, TEXTE_AIDE_SYNTHESE_1_APRES, TEXTE_AIDE_SYNTHESE_1_AVANT, TEXTE_AIDE_SYNTHESE_1_ENTRE_1, TEXTE_AIDE_SYNTHESE_1_ENTRE_2, TEXTE_AIDE_SYNTHESE_1_ENTRE_3, consigneSynthese, formatClasseTexte, texteAideSyntheseNiveau2 } from "../ui/formatMediane";
import { formatMessageErreur } from "../ui/messageErreur";
import { Katex } from "./Katex";
import { ValidationEcran } from "../../components/ValidationEcran";
import type { ValidationEtapeProps } from "../../components/ValidationEcran";
import { BoutonAide } from "./BoutonAide";
import { normaliserSigneMoins } from "../../../lib/normaliserSaisie";
import { TexteInsistance } from "../../components/TexteInsistance";
import { MessageIllisible, useTentativeLisible } from "./RetourSaisie";
import { messageIllisible } from "../../components/saisieIllisible";

interface Props {
  exercice: ExerciceMedianeClasses;
  tentativesUtilisees: number;
  tentativesMax: number;
  niveauAide: number;
  onActiverAide: () => void;
  onValider: (reponse: ReponseSynthese) => void;
  /** Présent une fois l'écran terminé (bonne réponse, ou tentatives épuisées) — gèle le
   * champ, remplace "Valider" par le bloc `ValidationEcran` (convention CLAUDE.md,
   * "validation/invalidation avant de passer à l'écran suivant"). */
  validation?: ValidationEtapeProps | null;
}

/**
 * Écran "synthese" (variante "classes" uniquement, dernière étape — `promptgen33modifications2.md`,
 * remplace "calculFinal") — tableau réaffiché en lecture seule, 3 champs numériques (xMin/xMax/
 * étendue, tolérance EXACTE — jamais celle des 3 écrans de lecture graphique précédents), un champ
 * CATÉGORIEL "Classe modale" (un bouton par classe, même patron exact que `EtapeClasseModale.tsx`,
 * "Mode et classe modale") et un champ numérique "Mode" — vérifié INDÉPENDAMMENT du champ "Classe
 * modale" (jamais dérivé de sa saisie, voir `verificationMediane.ts`). Le tableau classes/effectifs
 * (identique à l'écran "polygone") est centralisé dans `blocDonnees` (`EnTeteExercice`, voir
 * `AppMediane`/`AppExerciceSynthese`) — plus rendu ici.
 */
export function EtapeSyntheseMediane({ exercice, tentativesUtilisees, tentativesMax, niveauAide, onActiverAide, onValider, validation}: Props) {
  const [xMin, setXMin] = useState("");
  const [xMax, setXMax] = useState("");
  const [etendue, setEtendue] = useState("");
  const [classeModale, setClasseModale] = useState<number | null>(null);
  const [mode, setMode] = useState("");

  const complet = xMin.trim() !== "" && xMax.trim() !== "" && etendue.trim() !== "" && classeModale !== null && mode.trim() !== "";
  const saisie = useTentativeLisible();
  /** Saisie illisible : message propre au champ, rien n'est transmis (aucune tentative). */
  const messageSiIllisible = (): string | null => {
    const ev = diagnostiquerSynthese(exercice, { xMin, xMax, etendue, classeModale: classeModale ?? 0, mode });
    if (ev.xMin === "parse_error") return messageIllisible("Minimum non reconnu : écris un nombre (virgule ou point)", PLACEHOLDER_XMIN);
    if (ev.xMax === "parse_error") return messageIllisible("Maximum non reconnu : écris un nombre (virgule ou point)", PLACEHOLDER_XMAX);
    if (ev.etendue === "parse_error") return messageIllisible("Étendue non reconnue : écris un nombre (virgule ou point)", PLACEHOLDER_ETENDUE);
    if (ev.mode === "parse_error") return messageIllisible("Mode non reconnu : écris un nombre (virgule ou point)", PLACEHOLDER_MODE);
    return null;
  };
  const apresEchec = tentativesUtilisees > 0;
  const evaluation = apresEchec ? diagnostiquerSynthese(exercice, { xMin, xMax, etendue, classeModale, mode }) : null;

  return (
    <div>
      <p className="prompt-text">{consigneSynthese(exercice)}</p>

      <div className="field-row">
        <div className="field field-inline">
          <label className="field-label field-label-minuscule" htmlFor="synthese-xmin">
            <Katex expression={LABEL_X_MIN} /> =
          </label>
          <input
            id="synthese-xmin"
            className={`text-input${evaluation && evaluation.xMin !== "correct" ? " is-erronee" : ""}`}
            placeholder={PLACEHOLDER_XMIN}
            value={xMin}
            onChange={(e) => setXMin(normaliserSigneMoins(e.target.value))}
          />
        </div>
        <div className="field field-inline">
          <label className="field-label field-label-minuscule" htmlFor="synthese-xmax">
            <Katex expression={LABEL_X_MAX} /> =
          </label>
          <input
            id="synthese-xmax"
            className={`text-input${evaluation && evaluation.xMax !== "correct" ? " is-erronee" : ""}`}
            placeholder={PLACEHOLDER_XMAX}
            value={xMax}
            onChange={(e) => setXMax(normaliserSigneMoins(e.target.value))}
          />
        </div>
      </div>
      <div className="field field-inline">
        <label className="field-label" htmlFor="synthese-etendue">
          Étendue =
        </label>
        <input
          id="synthese-etendue"
          className={`text-input${evaluation && evaluation.etendue !== "correct" ? " is-erronee" : ""}`}
          placeholder={PLACEHOLDER_ETENDUE}
          value={etendue}
          onChange={(e) => setEtendue(normaliserSigneMoins(e.target.value))}
        />
      </div>

      <p className="field-label">Classe modale</p>
      <div className="options-grid-compact">
        {exercice.classes.map((_, index) => (
          <button
            key={index}
            type="button"
            className={`btn${classeModale === index ? " toggle-active" : ""}${evaluation && !evaluation.classeModale && classeModale === index ? " is-erronee" : ""}`}
            onClick={() => setClasseModale(index)}
          >
            {formatClasseTexte(exercice, index)}
          </button>
        ))}
      </div>

      <div className="field field-inline">
        <label className="field-label" htmlFor="synthese-mode">
          Mode =
        </label>
        <input
          id="synthese-mode"
          className={`text-input${evaluation && evaluation.mode !== "correct" ? " is-erronee" : ""}`}
          placeholder={PLACEHOLDER_MODE}
          value={mode}
          onChange={(e) => setMode(normaliserSigneMoins(e.target.value))}
        />
      </div>

      {niveauAide >= 1 && (
        <div className="triangle-quelconque-aide">
          <p>
            {TEXTE_AIDE_SYNTHESE_1_AVANT} <Katex expression={LABEL_X_MIN} /> {TEXTE_AIDE_SYNTHESE_1_ENTRE_1}{" "}
            <Katex expression={LABEL_X_MAX} /> {TEXTE_AIDE_SYNTHESE_1_ENTRE_2} <Katex expression={LABEL_X_MAX} /> {TEXTE_AIDE_SYNTHESE_1_ENTRE_3}{" "}
            <Katex expression={LABEL_X_MIN} />
            {TEXTE_AIDE_SYNTHESE_1_APRES}
          </p>
          {niveauAide >= 2 && <p><TexteInsistance texte={texteAideSyntheseNiveau2(exercice)} /></p>}
        </div>
      )}
      {!validation && (
        <>
        <BoutonAide niveauAide={niveauAide} niveauAideMax={NIVEAU_AIDE_MAX_SYNTHESE} onActiverAide={onActiverAide} />

        <button
          type="button"
          className="btn btn-primary"
          disabled={!complet}
          onClick={() => saisie.essayer(messageSiIllisible(), () => onValider({ xMin, xMax, etendue, classeModale: classeModale as number, mode }))}
        >
          Valider
        </button>
        {saisie.message ? (
          <MessageIllisible message={saisie.message} />
        ) : tentativesUtilisees > 0 && (
          <p className="alert-error" role="alert">
            {formatMessageErreur(tentativesUtilisees, tentativesMax)}
          </p>
        )}
        </>
      )}
      {validation && <ValidationEcran {...validation} />}
    </div>
  );
}
