import type { ContexteVoie1 } from "../../commun56/AppVoie156";
import { EcranEnsembleVoie1, EcranListeValeurs, fr } from "../../commun56/ecransVoie1";
import { MESSAGES_ILLISIBLE_FONCTIONS } from "../../../5e-4h/ui5e/retoursFonctions1";
import { LATEX_DOM_F } from "../../../5e-4h/ui5e/formatDomaineDefinition";
import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { ExerciceIrr, PhaseIrr } from "./irrationnelles56";
import { slotsCEIrr, verifierCEIrr } from "./irrationnelles56";
import { useState } from "react";
import { ComboboxTexte } from "./composants/EtapeCEDomaineDefinition";
import { OPTIONS_SYMBOLE_CE } from "../../../5e-4h/ui5e/formatDomaineDefinition";
import type { SymboleCE } from "../../../5e-4h/core5e/domaineDefinition.types";
import { PiedEcranFonctions } from "../../../5e-4h/components5e/PiedEcranFonctions";

/**
 * 56gen51 `irr-*` — « voie 1 » (lot 1 du 05/12/2026, `.claude/rules/saisie-reponses.md`) : écrans de la copie de 5gen1.
 * Domaine : `EnsembleReelGuideBuilder` (« ℝ (tout) », « ℝ (sauf) », « Intervalle(s) », crochets qui basculent,
 * ±∞ par bouton), consigne de la copie « Exprime le domaine de définition de f en notation ensembliste. » — plus
 * d'ensemble tapé ni de boutons qui insèrent « ∪ », « ∞ ». Valeurs qui annulent : une ligne « x = » par valeur avec
 * « + Ajouter une valeur » (jamais de liste tapée avec « ; »).
 */

/** « Donne les valeurs… » → « Détermine les valeurs… » (verbe du professeur). */
function determine(f: Frag[]): Frag[] {
  return f.map((x, i) => (i === 0 && x.type === "texte" ? { ...x, valeur: x.valeur.replace(/^Donne /, "Détermine ") } : x));
}

export function rendreEcranIrr(ctx: ContexteVoie1<ExerciceIrr, PhaseIrr>) {
  if (ctx.phase === "conditions") return <EcranCEIrr ctx={ctx} />;
  if (ctx.phase === "racines")
    return <EcranListeValeurs ctx={ctx} consigne={fr(determine(ctx.def.consigne(ctx.exercice, "racines")))} label="x" placeholder="ex : 13/7" texteIllisible={MESSAGES_ILLISIBLE_FONCTIONS.nombre} />;
  return <EcranEnsembleVoie1 ctx={ctx} consigne="Exprime le domaine de définition de f en notation ensembliste." prefixApercu={`${LATEX_DOM_F} =`} />;
}

/**
 * Conditions d'existence à la façon du professeur (copie de 5gen1, `EtapeCEDomaineDefinition`, même DOM) : « Cette
 * fonction a-t-elle une condition d'existence ? » → « Aucune CE » / « Au moins une CE », puis une ligne par condition :
 * expression choisie dans une liste (vraies conditions et distracteurs) + type (≠ 0, ≥ 0, > 0), « + Ajouter une
 * condition », « × ». Une seule tentative, comme chez le professeur. Le jugement (`verifierCEIrr`) se fait ici ; le
 * moteur reçoit l'option juste (« o0 ») ou une réponse fausse, et le papier ne change pas.
 */
function EcranCEIrr({ ctx }: { ctx: ContexteVoie1<ExerciceIrr, PhaseIrr> }) {
  const slots = slotsCEIrr(ctx.exercice);
  const options = slots.map((s) => ({ id: s.id, latex: s.texte, texte: s.texte }));
  const [aBesoin, setABesoin] = useState<boolean | null>(null);
  const [lignes, setLignes] = useState<{ slotId: string; symbole: SymboleCE | null }[]>([{ slotId: slots[0]!.id, symbole: null }]);
  const [incomplet, setIncomplet] = useState(false);
  const [soumis, setSoumis] = useState<string | null>(null);
  const gele = !!ctx.validation;
  const montrerErreurs = ctx.tentativesUtilisees > 0;
  const complet = aBesoin === false || (aBesoin === true && lignes.length > 0 && lignes.every((l) => l.symbole !== null));

  function valider() {
    if (!complet) {
      setIncomplet(true);
      return;
    }
    setIncomplet(false);
    const reponse = aBesoin === false ? { aucuneCE: true as const } : { aucuneCE: false as const, lignes: lignes.map((l) => ({ slotId: l.slotId, symbole: l.symbole as SymboleCE })) };
    const v = verifierCEIrr(ctx.exercice, reponse) ? "o0" : "faux";
    setSoumis(v);
    ctx.valider([v]);
  }

  return (
    <div>
      {ctx.enTete}
      <p className="prompt-text">Cette fonction a-t-elle une condition d'existence ?</p>
      <div className="options-grid">
        <button type="button" disabled={gele} className={aBesoin === false ? "btn toggle-active" : "btn"} onClick={() => setABesoin(false)}>
          Aucune CE
        </button>
        <button type="button" disabled={gele} className={aBesoin === true ? "btn toggle-active" : "btn"} onClick={() => setABesoin(true)}>
          Au moins une CE
        </button>
      </div>
      {aBesoin === true && (
        <div className="contenu-conditionnel">
          <p className="prompt-text">Écris la ou les conditions d'existence de f(x) (sans les résoudre).</p>
          {lignes.map((ligne, i) => {
            const slot = slots.find((s) => s.id === ligne.slotId);
            return (
              <div key={i} className="liste-morceaux-ligne">
                <div className="ce-ligne-champs">
                  <ComboboxTexte
                    options={options}
                    valeur={ligne.slotId}
                    onChange={(id) => setLignes((arr) => arr.map((l, j) => (j === i ? { ...l, slotId: id } : l)))}
                    ariaLabel="Expression concernée"
                  />
                  <ComboboxTexte
                    options={OPTIONS_SYMBOLE_CE}
                    valeur={ligne.symbole ?? ""}
                    onChange={(sym) => {
                      setIncomplet(false);
                      setLignes((arr) => arr.map((l, j) => (j === i ? { ...l, symbole: sym as SymboleCE } : l)));
                    }}
                    erronee={montrerErreurs && ligne.symbole !== null && slot?.attendu !== ligne.symbole}
                    ariaLabel="Type d'inégalité"
                    placeholder="Choisis…"
                  />
                </div>
                {lignes.length > 1 && !gele && (
                  <button type="button" className="btn liste-morceaux-retirer" aria-label="Retirer cette condition" onClick={() => setLignes((arr) => arr.filter((_, j) => j !== i))}>
                    ×
                  </button>
                )}
              </div>
            );
          })}
          {!gele && (
            <button
              type="button"
              className="btn liste-morceaux-ajouter"
              onClick={() => {
                setIncomplet(false);
                setLignes((arr) => [...arr, { slotId: slots[0]!.id, symbole: null }]);
              }}
            >
              + Ajouter une condition
            </button>
          )}
        </div>
      )}
      <PiedEcranFonctions
        aides={ctx.aides}
        niveauAide={ctx.niveauAide}
        niveauAideMax={ctx.niveauAideMax}
        onActiverAide={ctx.onActiverAide}
        onValider={valider}
        vide={aBesoin === null}
        illisible={incomplet}
        texteIllisible="Choisis le type de chaque condition (≠ 0, ≥ 0 ou > 0), ou retire la ligne inutile. Cette saisie ne compte pas comme une tentative."
        tentativesUtilisees={ctx.tentativesUtilisees}
        tentativesMax={ctx.tentativesMax}
        cible={soumis && montrerErreurs ? ctx.cible([soumis]) : null}
        validation={ctx.validation}
      />
    </div>
  );
}
