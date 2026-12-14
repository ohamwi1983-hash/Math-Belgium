import type { CSSProperties } from "react";
import { Katex } from "../5e-4h/components/Katex";
import { normaliserSigneMoins } from "../../lib/normaliserSaisie";

/**
 * GRILLE DE MATRICE (5e (6h), « Géométrie analytique de l'espace », 56gen165–176, 14/12/2026) : un champ par terme,
 * rangés en lignes et colonnes entre deux grandes parenthèses (bords arrondis à gauche et à droite, comme une matrice
 * écrite au tableau), barre verticale avant la colonne des termes indépendants (`barre`), étiquettes « L₁ », « L₂ »… à
 * gauche des lignes. Mode `matrice` du socle d'écrans (`ui5e/ecransTrigo.types.ts::SaisieMatrice`).
 *
 * - Frappe JAMAIS bloquée (`type="text"`, pas d'`inputMode`) : seul `normaliserSigneMoins` est appliqué (CLAUDE.md).
 * - Téléphone (390 px) : colonnes `minmax(44px, 72px)`, police 16 px (pas de zoom iOS), cibles ≥ 44 px de haut ; une
 *   matrice 3 × 4 tient en 300 px environ.
 * - Lecteur d'écran : chaque case a son nom (« ligne 2, coefficient de y ») ; la grille est un groupe nommé.
 * - Cases DONNÉES (`fixes`) : affichées en KaTeX, non modifiables (ex. les zéros déjà obtenus).
 */

interface Props {
  label: string;
  lignes: number;
  colonnes: number;
  barre?: number;
  etiquettesLignes?: string[];
  nomsColonnes?: string[];
  fixes?: (string | null)[][];
  cases: string[];
  onChange: (index: number, valeur: string) => void;
  erreur: boolean;
  desactive: boolean;
  onEntree: () => void;
}

const BORD = "2px solid currentColor";

export function GrilleMatrice({ label, lignes, colonnes, barre, etiquettesLignes, nomsColonnes, fixes, cases, onChange, erreur, desactive, onEntree }: Props) {
  const grille: CSSProperties = {
    display: "grid",
    gridTemplateColumns: `repeat(${colonnes}, minmax(44px, 72px))`,
    gap: "6px 6px",
    padding: "4px 8px",
    borderLeft: BORD,
    borderRight: BORD,
    borderRadius: 14,
    minWidth: 0,
  };
  return (
    <div role="group" aria-label={label} style={{ display: "flex", alignItems: "stretch", gap: 6, maxWidth: "100%", margin: "6px 0 10px" }}>
      {etiquettesLignes && (
        <div style={{ display: "grid", gridTemplateRows: `repeat(${lignes}, 1fr)`, gap: 6, padding: "4px 0" }} aria-hidden="true">
          {etiquettesLignes.map((e, i) => (
            <span key={i} style={{ display: "flex", alignItems: "center", minHeight: 44 }}>
              <Katex expression={e} />
            </span>
          ))}
        </div>
      )}
      <div style={grille}>
        {Array.from({ length: lignes * colonnes }, (_, k) => {
          const i = Math.floor(k / colonnes);
          const j = k % colonnes;
          const barreIci = barre !== undefined && j === barre;
          const style: CSSProperties = {
            width: "100%",
            minWidth: 0,
            minHeight: 44,
            padding: "6px 4px",
            textAlign: "center",
            fontSize: 16,
            ...(barreIci ? { borderLeftWidth: 3 } : {}),
          };
          const conteneur: CSSProperties = barreIci ? { borderLeft: BORD, paddingLeft: 6 } : {};
          const fixe = fixes?.[i]?.[j] ?? null;
          const nom = `${etiquettesLignes ? `ligne ${etiquettesLignes[i].replace(/[_{}]/g, "")}` : `ligne ${i + 1}`}, ${nomsColonnes?.[j] ?? `colonne ${j + 1}`}`;
          return (
            <div key={k} style={{ ...conteneur, display: "flex", alignItems: "center", justifyContent: "center", minWidth: 0 }}>
              {fixe !== null ? (
                <span aria-label={`${nom} : ${fixe}`}>
                  <Katex expression={fixe} />
                </span>
              ) : (
                <input
                  type="text"
                  aria-label={nom}
                  className={`text-input ${erreur ? "is-erronee" : ""}`}
                  style={style}
                  value={cases[k] ?? ""}
                  disabled={desactive}
                  autoComplete="off"
                  autoCapitalize="off"
                  autoCorrect="off"
                  spellCheck={false}
                  onChange={(e) => onChange(k, normaliserSigneMoins(e.target.value))}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") onEntree();
                  }}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
