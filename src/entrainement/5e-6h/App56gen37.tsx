// Copie 5e (6h) de `5e-4h/App5gen53.tsx` (56gen37 ← 5gen53, chantier D1 du 02/12/2026) — copiée pour que les deux années puissent diverger.
import { AppMixte56 } from "./commun56/AppMixte56";
import type { PropsAncienne } from "./commun56/AppMixte56";
import { CATALOGUE_EQUIV, DEFINITION_EQUIV, estEquiv, genererEquiv } from "./generateurs56/associerCourbes/equivalentes56";
import type { ExerciceEquiv, PhaseEquiv } from "./generateurs56/associerCourbes/equivalentes56";
import type { ReactNode } from "react";
import { NOMS, fenetre, type ExerciceAssocierCourbes } from "./generateurs56/associerCourbes/moteur/modeleAssocierCourbes";
import { CATALOGUE_VARIANTES, construireAvecVariante, genererExerciceAssocierCourbes } from "./generateurs56/associerCourbes";
import { correctionDetailleeAssocierCourbes } from "./generateurs56/associerCourbes/corrigeDetaille";
import { genererAvecCode, lireCodeDepuisUrl } from "../export/codeExercice";
import { tirerSansCasParticulier } from "../export/casParticulierFacultatif";
import { TENTATIVES_CHOIX } from "../5e-4h/moteur5e/sessionEcransTrig";
import { CONSIGNE_GENERALE, TITRES_ECRANS, aidesEcran, consignesEcrans, enonceExercice, explicationChoix, expressionNommee, reponseEcran } from "./generateurs56/associerCourbes/ui/formatAssocierCourbes";
import { figureCourbe } from "./generateurs56/associerCourbes/ui/figureAssocierCourbes";
import { CoqueTrig5e } from "../5e-4h/components5e/CoqueTrig5e";
import { EtapeChoixTrig5e } from "../5e-4h/components5e/EtapesTrig5e";
import { RenduFragments } from "../4e/components/RenduFragments";
import { Katex } from "../5e-4h/components/Katex";

/**
 * 5gen53 — « Associer formules et courbes » (5e, chapitre 2, section `lecture-graphique`, processus 1
 * CONNAÎTRE). Quatre expressions A sin(ωx + φ) + b et leurs quatre courbes dans le désordre ; un écran
 * par courbe (choix fermé parmi les quatre expressions, UNE tentative ; un choix faux est expliqué :
 * ce que donnerait l'expression choisie). Les expressions d'une variante ne diffèrent que par le
 * paramètre piège (φ / Φ, signe de A, ω / T) ou par un paramètre chacune. Même quadrillage pour les
 * quatre courbes, chaque colonne étiquetée en multiple exact de π. `?code=` : mêmes fonctions que
 * l'adaptateur. Aucun point affiché.
 */

function exerciceInitial(): ExerciceAssocierCourbes {
  const code = lireCodeDepuisUrl();
  if (!code) return tirerSansCasParticulier(undefined, genererExerciceAssocierCourbes);
  return genererAvecCode(code, CATALOGUE_VARIANTES, genererExerciceAssocierCourbes, construireAvecVariante);
}

function courbe(e: ExerciceAssocierCourbes, k: number): ReactNode {
  return (
    <div
      style={{ width: "100%", maxWidth: 460, margin: "8px auto" }}
      dangerouslySetInnerHTML={{ __html: figureCourbe(e.expressions[e.ordre[k]!]!, fenetre(e), `Courbe ${k + 1}`).replace(/width="\d+" height="\d+"/, 'style="width:100%;height:auto;display:block"') }}
    />
  );
}

export function App56gen37Ancienne({ premier, controle }: PropsAncienne<ExerciceAssocierCourbes> = {}) {
  return (
    <CoqueTrig5e<ExerciceAssocierCourbes>
      titre="Associer formules et courbes"
      sousTitre="Fonctions trigonométriques"
      eyebrow="5e (6h) — Entraînement"
      idDebug="__debug56gen37"
      catalogue={controle?.catalogue ?? CATALOGUE_VARIANTES}
      auNouvelExercice={controle ? () => (controle.suivant(), true) : undefined}
      auChoixVariante={controle ? (id) => (controle.variante(id), true) : undefined}
      exerciceInitial={() => premier ?? exerciceInitial()}
      genererLibre={genererExerciceAssocierCourbes}
      genererVariante={construireAvecVariante}
      nombreEcrans={() => 4}
      titreEcran={(_, i) => TITRES_ECRANS[i]!}
      tentativesMax={() => TENTATIVES_CHOIX}
      reponseAttendue={(e, k) => (
        <p style={{ margin: 0 }}>
          <RenduFragments fragments={reponseEcran(e, k)} />
        </p>
      )}
      messageRevele={() => "Ce n'était pas la bonne expression (une seule tentative sur un choix fermé)."}
      corrige={correctionDetailleeAssocierCourbes}
      consigneGenerale={() => CONSIGNE_GENERALE}
      blocDonnees={(e) => (
        <>
          <p style={{ margin: "6px 0" }}>
            <RenduFragments fragments={enonceExercice()} />
          </p>
          <ul style={{ margin: "4px 0 0", paddingLeft: "1.2em", display: "grid", gap: 4 }}>
            {e.expressions.map((_, i) => (
              <li key={i} style={{ overflowX: "auto" }}>
                <Katex expression={expressionNommee(e, i)} />
              </li>
            ))}
          </ul>
        </>
      )}
      rendreEcran={({ e, ecran, niveauAide, onActiverAide, conclure, validation }) => (
        <EtapeChoixTrig5e
          consigne={consignesEcrans()[ecran]!}
          avantOptions={courbe(e, ecran)}
          options={e.expressions.map((_, i) => ({ id: String(i), fragments: [{ type: "latex" as const, valeur: expressionNommee(e, i) }] }))}
          largeurOption={240}
          attendue={String(e.ordre[ecran])}
          aides={aidesEcran(e)}
          niveauAide={niveauAide}
          onActiverAide={onActiverAide}
          validation={validation}
          libelleGroupe="Expressions"
          onValider={(id) => {
            const i = Number(id);
            const correct = i === e.ordre[ecran];
            conclure(correct, <p style={{ margin: 0 }}>{`Expression ${NOMS[i]}`}</p>, correct ? undefined : explicationChoix(e, ecran, i));
          }}
        />
      )}
    />
  );
}

// --- 5e (6h) : variante « expressions équivalentes » ajoutée en fin de catalogue (chantier D1) ----------
const CATALOGUE_56GEN37 = [...CATALOGUE_VARIANTES, ...CATALOGUE_EQUIV];

/** Tirage de l'appli : « expressions équivalentes » une fois sur quatre, sinon le tirage d'origine (celui
 * de l'adaptateur et des `?code=` libres, inchangé). */
export function genererExercice56gen37Libre(): ExerciceAssocierCourbes | ExerciceEquiv {
  return Math.random() < 0.25 ? genererEquiv() : genererExerciceAssocierCourbes();
}

export function variante56gen37(id: string): ExerciceAssocierCourbes | ExerciceEquiv {
  return id === "equivalentes" ? genererEquiv() : construireAvecVariante(id);
}

export function App56gen37() {
  return (
    <AppMixte56<ExerciceAssocierCourbes, ExerciceEquiv, PhaseEquiv>
      catalogue={CATALOGUE_56GEN37}
      genererLibreAdaptateur={genererExerciceAssocierCourbes}
      genererLibre={genererExercice56gen37Libre}
      genererVariante={variante56gen37}
      estNouvelle={estEquiv}
      genererLibreNouvelle={genererEquiv}
      rendreAncienne={(p) => <App56gen37Ancienne key={p.key} premier={p.premier} controle={p.controle} />}
      configNouvelle={{ id: "56gen37", titre: "Associer formules et courbes", eyebrow: "5e (6h) — Entraînement", sousTitre: "Fonctions trigonométriques", definition: DEFINITION_EQUIV, largeurFigure: 360 }}
    />
  );
}
