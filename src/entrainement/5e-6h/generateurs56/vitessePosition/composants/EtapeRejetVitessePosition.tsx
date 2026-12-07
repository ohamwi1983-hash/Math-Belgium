// Copie 5e (6h) de `5e-4h/components5e/EtapeRejetVitessePosition.tsx` (56gen100 ← 5gen35, chantier D2 « Dérivées et applications » du 07/12/2026) — copiée pour que les deux années puissent diverger.
import { useState } from "react";
import type { ExerciceVitessePosition } from "../../../../5e-4h/core5e/vitessePosition.types";
import { consigneEcranRiche, texteAideNiveau1, texteAideNiveau2 } from "../ui/formatVitessePosition";
import { classeOptionChoixFerme } from "../../../../4e/ui/choixFige";
import { Katex } from "../../../../5e-4h/components/Katex";
import { ValidationEcran } from "../../../../components/ValidationEcran";
import type { ValidationEtapeProps } from "../../../../components/ValidationEcran";
import { BoutonAide } from "../../../../5e-4h/components5e/BoutonAide";
import { TexteRiche5e } from "../../../../5e-4h/components5e/TexteRiche5e";

interface Props {
  exercice: ExerciceVitessePosition;
  niveauAide: number;
  niveauAideMax: number;
  onActiverAide: () => void;
  onValider: (indexChoisi: number) => void;
  validation?: ValidationEtapeProps | null;
}

/** Écran "rejet" — QCM « pourquoi rejette-t-on l'autre solution », UNE seule tentative (choix fermé,
 * décision D de l'audit) : l'écran se clôt dès la première validation. 4 options de longueur
 * comparable, ordre mélangé à la construction (`exercice.optionsRejetRacine`). */
export function EtapeRejetVitessePosition({ exercice, niveauAide, niveauAideMax, onActiverAide, onValider, validation }: Props) {
  const [index, setIndex] = useState<number | null>(null);
  const aides = niveauAide >= 2 ? [texteAideNiveau1("rejet"), texteAideNiveau2("rejet", exercice)] : niveauAide >= 1 ? [texteAideNiveau1("rejet")] : [];
  const bonne = exercice.optionsRejetRacine.findIndex((o) => o.correcte);

  return (
    <div>
      <p className="prompt-text">
        <TexteRiche5e texte={consigneEcranRiche(exercice, "rejet")} />
      </p>
      <div className="options-grid">
        {exercice.optionsRejetRacine.map((option, i) => (
          <button key={i} type="button" className={classeOptionChoixFerme<number | null>(i, { selection: index, choisie: validation ? index : null, bonne })} disabled={!!validation} onClick={() => setIndex(i)}>
            {option.texte}
          </button>
        ))}
      </div>
      {aides.length > 0 && (
        <div className="aide-5e">
          {aides.map((aide, i) => (
            <div key={i}>
              <p>
                <TexteRiche5e texte={aide.texte} />
              </p>
              {aide.latex && <Katex expression={aide.latex} block />}
            </div>
          ))}
        </div>
      )}
      {!validation && (
        <>
          <BoutonAide niveauAide={niveauAide} niveauAideMax={niveauAideMax} onActiverAide={onActiverAide} />
          <button type="button" className="btn btn-primary" disabled={index === null} onClick={() => index !== null && onValider(index)}>
            Valider
          </button>
        </>
      )}
      {validation && <ValidationEcran {...validation} />}
    </div>
  );
}
