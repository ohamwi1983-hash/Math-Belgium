import "./basculeMode.css";
import type { ModeExercices } from "../../lib/modeExercices";

/**
 * Interrupteur « Pas à pas ⁄ Énoncé complet » (décision du professeur du 17/12/2026, maquette 3) : deux boutons
 * `aria-pressed` dans un groupe nommé. Rendu deux fois par `EntrainementPage` : dans la barre du haut (≥ 900 px,
 * `.gen-bascule-barre`) et en rangée sous la barre (téléphone et tablette, `.gen-bascule-ligne`) — la CSS n'en montre
 * qu'un. Absent pour un générateur sans adaptateur papier (`modeExercices.ts::aEnonceComplet`).
 */
export function BasculeMode({ mode, onMode, place }: { mode: ModeExercices; onMode: (m: ModeExercices) => void; place: "barre" | "ligne" }) {
  return (
    <div className={`gen-bascule${place === "barre" ? " gen-bascule-barre" : ""} no-export`} role="group" aria-label="Façon de faire l’exercice">
      <button type="button" aria-pressed={mode === "pas-a-pas"} onClick={() => onMode("pas-a-pas")} title="Un écran par étape, avec les aides">
        Pas à pas
      </button>
      <button type="button" aria-pressed={mode === "enonce-complet"} onClick={() => onMode("enonce-complet")} title="Tout l’énoncé d’un coup, puis la résolution détaillée">
        Énoncé complet
      </button>
    </div>
  );
}
