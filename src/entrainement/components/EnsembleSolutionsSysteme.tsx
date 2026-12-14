import type { ReactNode } from "react";
import { Katex } from "../5e-4h/components/Katex";
import { normaliserSigneMoins } from "../../lib/normaliserSaisie";
import type { FormeEnsembleSolutions } from "../5e-4h/ui5e/ecransTrigo.types";

/**
 * ENSEMBLE DES SOLUTIONS d'un système d'équations linéaires, CONSTRUIT (jamais tapé en entier : `saisie-reponses.md`,
 * A-6, comme `EnsembleReelGuideBuilder`) — 5e (6h), « Géométrie analytique de l'espace », 56gen165–176, 14/12/2026.
 * Mode `ensembleSolutions` du socle d'écrans (`ui5e/ecransTrigo.types.ts::SaisieEnsembleSolutions`).
 *
 * 1. Boutons de FORME : « Un seul triplet » (ou couple), « Aucune solution », « Une infinité, en fonction de λ »,
 *    « … de λ et μ » ;
 * 2. puis un champ par inconnue, « x = », « y = », « z = » (côte à côte dès 640 px, un par ligne sur téléphone), avec
 *    l'exemple « ex : … » de la forme ; aperçu KaTeX de S au-dessus.
 * Frappe jamais bloquée (`normaliserSigneMoins` seul). La vérification se fait par SUBSTITUTION dans le générateur.
 */

interface Props {
  label: string;
  inconnues: string[];
  formes: FormeEnsembleSolutions[];
  placeholders: Partial<Record<FormeEnsembleSolutions, string>>;
  forme: FormeEnsembleSolutions | null;
  champs: string[];
  apercu?: (forme: FormeEnsembleSolutions, champs: string[]) => string | null;
  aideSaisie?: string;
  /** Noms KaTeX des paramètres (défaut λ, μ ; 6e (4h) : r, s — ajout pur du 14/12/2026, 64gen49–56). */
  parametres?: [string, string];
  erreur: boolean;
  desactive: boolean;
  onForme: (f: FormeEnsembleSolutions) => void;
  onChamp: (i: number, valeur: string) => void;
  onEntree: () => void;
}

function libelleForme(f: FormeEnsembleSolutions, n: number, [p1, p2]: [string, string]): ReactNode {
  if (f === "unique") return n === 2 ? "Un seul couple" : "Un seul triplet";
  if (f === "vide") return (
    <>
      Aucune solution (<Katex expression="S=\varnothing" />)
    </>
  );
  if (f === "lambda") return (
    <>
      Une infinité, en fonction de <Katex expression={p1} />
    </>
  );
  return (
    <>
      Une infinité, en fonction de <Katex expression={p1} /> et <Katex expression={p2} />
    </>
  );
}

export function EnsembleSolutionsSysteme({ label, inconnues, formes, placeholders, forme, champs, apercu, aideSaisie, parametres = ["\\lambda", "\\mu"], erreur, desactive, onForme, onChamp, onEntree }: Props) {
  const latexApercu = forme && forme !== "vide" && apercu && champs.every((c) => (c ?? "").trim() !== "") ? apercu(forme, champs) : null;
  return (
    <div data-champ-ensemble="">
      <div className="options-grid" role="group" aria-label={label} style={{ gridTemplateColumns: "1fr" }}>
        {formes.map((f) => (
          <button
            key={f}
            type="button"
            aria-pressed={forme === f}
            className={`btn ${forme === f ? "toggle-active" : ""} ${erreur && forme === f ? "is-erronee" : ""}`}
            disabled={desactive}
            onClick={() => onForme(f)}
            style={{ whiteSpace: "normal", textAlign: "left", justifyContent: "flex-start", minHeight: 44 }}
          >
            <span>{libelleForme(f, inconnues.length, parametres)}</span>
          </button>
        ))}
      </div>
      {forme && forme !== "vide" && (
        <div className="contenu-conditionnel">
          {latexApercu && (
            <div className="apercu-expression-latex" style={{ overflowX: "auto", maxWidth: "100%" }}>
              <Katex expression={latexApercu} />
            </div>
          )}
          <div className={`field-row field-row-wrap${inconnues.length === 3 ? " field-row-trois" : ""}`}>
            {inconnues.map((x, i) => (
              <div key={x} className="field field-inline">
                <label className="field-label field-label-minuscule">
                  <Katex expression={`${x}=`} />
                </label>
                <input
                  type="text"
                  aria-label={`${label} : ${x.replace(/[_{}]/g, "")}`}
                  className={`text-input ${erreur ? "is-erronee" : ""}`}
                  value={champs[i] ?? ""}
                  placeholder={placeholders[forme] ?? ""}
                  disabled={desactive}
                  autoComplete="off"
                  autoCapitalize="off"
                  autoCorrect="off"
                  spellCheck={false}
                  onChange={(e) => onChamp(i, normaliserSigneMoins(e.target.value))}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") onEntree();
                  }}
                />
              </div>
            ))}
          </div>
          {aideSaisie && forme !== "unique" && !desactive && (
            <p className="prompt-text" style={{ fontSize: "0.85rem", opacity: 0.8 }}>
              {aideSaisie}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
