import { useState } from "react";
import type { ExerciceBoiteMoustachesLecture } from "../core/boiteMoustaches.types";
import type { ReponseLecture } from "../moteur/verificationBoiteMoustaches";
import { diagnostiquerLecture } from "../moteur/verificationBoiteMoustaches";
import { niveauAideMaxPourPhase } from "../moteur/sessionBoiteMoustaches";
import { LABEL_Q1, LABEL_Q2, LABEL_Q3, LABEL_X_MAX, LABEL_X_MIN, segmentsAideLectureNiveau1, segmentsAideLectureNiveau2, segmentsConsigneLecture } from "../ui/formatBoiteMoustaches";
import { formatMessageErreur } from "../ui/messageErreur";
import { BoiteMoustachesGraph } from "./BoiteMoustachesGraph";
import { Katex } from "./Katex";
import { SegmentsInline } from "./SegmentsInline";
import { ValidationEcran } from "../../components/ValidationEcran";
import type { ValidationEtapeProps } from "../../components/ValidationEcran";
import { BoutonAide } from "./BoutonAide";
import { normaliserSigneMoins } from "../../../lib/normaliserSaisie";
import { MessageIllisible, useTentativeLisible } from "./RetourSaisie";
import { messageIllisible } from "../../components/saisieIllisible";

interface Props {
  exercice: ExerciceBoiteMoustachesLecture;
  tentativesUtilisees: number;
  tentativesMax: number;
  niveauAide: number;
  onActiverAide: () => void;
  onValider: (reponse: ReponseLecture) => void;
  /** Présent une fois l'écran terminé (bonne réponse, ou tentatives épuisées) — gèle le
   * champ, remplace "Valider" par le bloc `ValidationEcran` (convention CLAUDE.md,
   * "validation/invalidation avant de passer à l'écran suivant"). */
  validation?: ValidationEtapeProps | null;
}

const CHAMPS: { cle: keyof ReponseLecture; label: string }[] = [
  { cle: "min", label: LABEL_X_MIN },
  { cle: "q1", label: LABEL_Q1 },
  { cle: "mediane", label: LABEL_Q2 },
  { cle: "q3", label: LABEL_Q3 },
  { cle: "max", label: LABEL_X_MAX },
];

/** Écran "lecture" — boîte à moustaches déjà tracée (statique, aucune interaction), 5 champs libres
 * indépendants. Toujours terminal. */
export function EtapeLecture({ exercice, tentativesUtilisees, tentativesMax, niveauAide, onActiverAide, onValider, validation}: Props) {
  const [reponse, setReponse] = useState<ReponseLecture>({ min: "", q1: "", mediane: "", q3: "", max: "" });
  const maxAide = niveauAideMaxPourPhase("lecture");

  const complet = CHAMPS.every(({ cle }) => reponse[cle].trim() !== "");
  const saisie = useTentativeLisible();
  /** Saisie illisible : message propre au champ, rien n'est transmis (aucune tentative). */
  const messageSiIllisible = (): string | null => {
    const ev = diagnostiquerLecture(exercice, reponse);
    return CHAMPS.some(({ cle }) => ev[cle] === "parse_error") ? messageIllisible("Nombre non reconnu : écris la valeur lue dans chaque case (virgule ou point)", "12 ou 7,5") : null;
  };
  const apresEchec = tentativesUtilisees > 0;
  const statut = apresEchec ? diagnostiquerLecture(exercice, reponse) : null;

  return (
    <div>
      <p className="prompt-text">
        <SegmentsInline segments={segmentsConsigneLecture(exercice)} />
      </p>

      <BoiteMoustachesGraph bornePlage={exercice.bornePlage} lignes={[{ valeurs: exercice.valeurs }]} />

      {CHAMPS.map(({ cle, label }) => (
        <div className="field field-inline" key={cle}>
          <label className="field-label field-label-minuscule" htmlFor={`lecture-${cle}`}>
            <Katex expression={label} /> =
          </label>
          <input
            id={`lecture-${cle}`}
            className={`text-input${statut && statut[cle] !== "correct" ? " is-erronee" : ""}`}
            value={reponse[cle]}
            onChange={(e) => setReponse((prec) => ({ ...prec, [cle]: normaliserSigneMoins(e.target.value) }))}
          />
        </div>
      ))}

      {niveauAide >= 1 && (
        <div className="triangle-quelconque-aide">
          <p>
            <SegmentsInline segments={segmentsAideLectureNiveau1()} />
          </p>
        </div>
      )}
      {niveauAide >= 2 && (
        <div className="triangle-quelconque-aide">
          <p>
            <SegmentsInline segments={segmentsAideLectureNiveau2(exercice)} />
          </p>
        </div>
      )}
      {!validation && (
        <>
        <BoutonAide niveauAide={niveauAide} niveauAideMax={maxAide} onActiverAide={onActiverAide} />

        <button type="button" className="btn btn-primary" disabled={!complet} onClick={() => saisie.essayer(messageSiIllisible(), () => onValider(reponse))}>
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
